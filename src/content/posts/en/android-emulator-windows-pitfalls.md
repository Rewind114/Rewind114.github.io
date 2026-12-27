---
title: "Setting Up an Android 16 Lab on Windows: Detached Cold Boots & NTFS 8.3 Short Paths for Non-ASCII Directories"
summary: "A postmortem of two classic Windows engineering pitfalls encountered while running the Android 16 (API 36) emulator and Gradle 9.6: Job Object termination leaving stale locks behind, and Gradle/QEMU failures under Chinese-character paths."
date: 2026-11-18
tags:
  - "Android"
  - "Windows"
  - "Troubleshooting"
project: "android-exported-activity-lab"
draft: false
---

While building the [Android 16 Activity Export Security Lab](/projects/android-exported-activity-lab), the experiment code itself stayed remarkably clean. What actually consumed the bulk of my debugging time were **Android emulator lifecycle quirks and path-encoding pitfalls on Windows**. This post captures the root causes and copy-pasteable fixes from both incidents so future environment setups avoid the same traps.

## Pitfall 1: Script-Launched Emulator Exits Silently + `adb wait-for-device` Hangs Forever

### Symptom
After launching the `Pixel_6_API_36` emulator from an automated terminal task and immediately calling `adb wait-for-device` to wait for boot completion, the job hung for nearly an hour without a single line of progress—yet checking the process list showed `qemu-system-x86_64.exe` wasn't even running.

### Root Cause (A Three-Hit Combo)
1. **Parent task exit silently kills the emulator**: Spawning `emulator.exe` as an ordinary child process binds it to the current task's Windows Job Object. As soon as the startup command returns, Windows signals child processes to terminate, causing QEMU to dump a 3.2 GB QuickBoot snapshot and shut down immediately.
2. **Orphaned lock files linger on disk**: After that abrupt exit, the AVD directory is left with a `hardware-qemu.ini.lock\pid` referencing the dead PID and a 0-byte `multiinstance.lock`, causing subsequent launches to fail right away with an instance-conflict error.
3. **An unbounded wait amplifies the failure**: Bare `adb wait-for-device` has no built-in timeout—the device had vanished long ago, yet `adb` kept waiting indefinitely.

### The Fix
1. **Verify the recorded PID is genuinely dead before cleaning stale lock files** (never delete lock files blindly while an emulator process is still running).
2. **Launch a detached cold-boot instance via WMI (`Win32_Process.Create`)** so the emulator attaches to the Windows system process tree and survives independently, and pass `-no-snapshot-load` to bypass any damaged snapshot:
   ```cmd
   cmd.exe /c "emulator.exe -avd Pixel_6_API_36 -no-snapshot-load -gpu host > emulator_boot.log 2>&1"
   ```
3. **Retire bare `adb wait-for-device` completely**. Replace it with a bounded polling loop (for example, a 180-second total timeout) that checks three conditions every 3 seconds: the QEMU process is still alive, `adb get-state` returns `device`, and `sys.boot_completed` equals `1` while `init.svc.bootanim` reports `stopped`. In testing, cold boots reliably settle in **17.8 seconds**.

---

## Pitfall 2: Moving Android SDK / AVD into a Chinese-Character Path (`F:\安卓环境`) Breaks Both Gradle and the Emulator

Later, to free up space on the system drive, I migrated the entire Android SDK, AVD folder, and Gradle cache into `F:\安卓环境`—and immediately ran headfirst into the Windows ecosystem's most classic non-ASCII path compatibility bugs.

### Issue A: Gradle `local.properties` Garbles Chinese Characters and Cannot Find the SDK
The Java `.properties` specification parses files as **ISO-8859-1** by default, so putting raw Chinese characters in `local.properties` prevents Gradle from locating `Sdk`.

**Fix**: Convert the Chinese directory name into Unicode escape sequences (`\uXXXX`) inside `local.properties`:

```properties
sdk.dir=F\:\\\u5B89\u5353\u73AF\u5883\\Sdk
```

### Issue B: The Android Emulator / QEMU / `netsimd` Fail to Start Under Non-ASCII Paths
Even after Gradle builds cleanly, `emulator.exe`'s underlying QEMU binary and `netsimd` network-simulation daemon on Windows still stumble when `ANDROID_SDK_ROOT` or `ANDROID_AVD_HOME` contains Chinese characters—often failing during network bridge initialization or exiting outright.

**Fix**: Leverage NTFS's built-in **8.3 short filenames (Short Path)** as a transparent pure-ASCII alias—no need to reinstall anything or move directories back!

First, look up the short path mapped to your Chinese directory in Command Prompt:

```cmd
dir /x F:\
```

Once you confirm that `F:\安卓环境` resolves to `F:\39FD~1`, create a minimal launcher script `start_emu.bat`:

```bat
@echo off
chcp 65001 >nul
set ANDROID_AVD_HOME=F:\39FD~1\avd
set ANDROID_SDK_ROOT=F:\39FD~1\Sdk
set ANDROID_HOME=F:\39FD~1\Sdk
set GRADLE_USER_HOME=F:\安卓环境\.gradle
"F:\39FD~1\Sdk\emulator\emulator.exe" -avd Pixel_6_API_36 -no-boot-anim -no-audio
```

> The mechanism is simple: inside NTFS, `F:\39FD~1` and `F:\安卓环境` resolve to the exact same directory node. Passing the pure-ASCII short path to C/C++ binaries like QEMU and `netsimd` keeps your human-readable local folder structure intact while cleanly bypassing command-line encoding and path-parsing bugs.

## Takeaways

- For automated Android emulator startups on Windows, **process detachment + `-no-snapshot-load` + bounded readiness polling** form the reliable three-piece baseline.
- Keeping Windows dev tooling on pure-ASCII paths is always best—but if you have already moved into a Chinese-character directory, remember two immediate fixes: **use `\uXXXX` escapes in `.properties` files, and NTFS 8.3 short paths for native binaries**.
