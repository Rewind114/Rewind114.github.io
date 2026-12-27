---
title: "Why android:exported=\"true\" Doesn't Automatically Mean a Data Leak: Android 16 Empirical Findings & Defense in Depth"
summary: "Drawing on live dual-app logs from Android 16 (API 36), this post breaks down why Activity exposure decouples control flow from data flow, how ATMS blocks cross-UID access with result code -92, how to harden legitimately exported Activities, and an eight-step audit loop."
date: 2026-11-16
tags:
  - "Android Security"
  - "CWE-926"
  - "Vulnerability Analysis"
project: "android-exported-activity-lab"
draft: false
---

In mobile security scan reports, `ExportedActivity` (CWE-926) is almost always one of the most frequent warnings. Many newcomers see `android:exported="true"` and immediately equate it with a data breach: *"This screen is guaranteed to leak sensitive data!"*

In real-world engineering and security audits, however, **external launchability (control-flow reachability)** and **sensitive data flowing back to the caller (data-flow exfiltration)** are two distinct, decoupled properties. Drawing on firsthand measurements from my [Android 16 Activity Export Security Lab](/projects/android-exported-activity-lab) on Android 16 (API 36), this post breaks down the exact runtime mechanics and how to defend against them cleanly.

## 1. Clearing Up a Common Misconception: Configuration ≠ Vulnerability

By itself, `android:exported="true"` is simply a visibility declaration inside Android's inter-component communication model:

- Entry-point `MainActivity` screens, OAuth callback Activities, and system share targets genuinely need to be reachable from outside the app—exporting them is a **legitimate requirement**.
- The real hazard occurs when **sensitive internal screens** (such as order details, credential configurations, or high-privilege confirmation pages) get set to `exported="true"` with no access controls, often out of a quick "just get it to compile" habit while targeting Android 12+ (API 31+).

## 2. Three Counterintuitive Findings from Live Testing

### Finding 1: Launching a Screen Does Not Automatically Leak Data

In our controlled experiment, `CallerApp` (UID `10218`, holding zero extra permissions) constructed an explicit `Intent` to launch `TargetApp`'s (UID `10217`) internal screen, `SensitiveActivity`.

- **Experiment C (user presses Back to cancel)**: Because `SensitiveActivity` does not preemptively call `setResult()` inside `onCreate()`, Android returns `Activity.RESULT_CANCELED (0)` by default, and `CallerApp`'s callback receives no sensitive data (leak status `0/1`).
- **Experiment D (user taps the return button)**: Once the screen invokes `setResult(RESULT_OK, resultIntent)` followed by `finish()`, `CallerApp` immediately receives `extra_secret_data = "TEST_SECRET_2026"`.

In short: **the export attribute decides whether an attacker can push the door open, while whether the component automatically calls `setResult()` during its lifecycle, exposes sensitive UI content, or lacks user confirmation decides whether anything actually walks out.**

### Finding 2: The Cross-Process Callback Arrives a Full 1.016 Seconds Before `onDestroy()`

Inspecting the raw Logcat capture (`v1_raw_logcat.txt`) reveals an eye-opening sequence of timestamps:

```text
14:03:18.814  TARGET_SENSITIVE: Step 3: Return button clicked | setResult(RESULT_OK, extra_secret_data=TEST_SECRET_2026) | invoking finish()
14:03:18.957  CALLER_ATTACK:    Step 5: ActivityResultCallback received RESULT_OK | receivedSecret=TEST_SECRET_2026
14:03:19.973  TARGET_SENSITIVE: Step 4: SensitiveActivity onDestroy() completed | isFinishing=true
```

Within just `143ms` of calling `finish()`, the result payload has already crossed the Binder boundary into the caller's callback—whereas the target Activity's `onDestroy()` does not complete until **1.016 seconds later**.

The secure-coding takeaway is straightforward: **never automatically call `setResult()` + `finish()` inside `onCreate()` or `onResume()` without validating caller identity**, and never rely on `onDestroy()` for interception or cleanup—by that point, the data is already sitting in the caller's process memory.

### Finding 3: Privatization Throws `ActivityNotFoundException` on Android 16

After flipping `.SensitiveActivity` to `android:exported="false"` (the only changed variable, with zero code edits) and running the exact same `CallerApp` APK, raw Logcat recorded the entire enforcement chain:

```text
15:25:18.331 I/ActivityTaskManager(  703): START u0 {xflg=0x4 cmp=com.example.targetapp/.SensitiveActivity} ... from uid 10218 ... result code=-92
15:25:18.439 E/CALLER_ATTACK( 6591): Access blocked with exception | exceptionClass=android.content.ActivityNotFoundException
```

Two easily misunderstood details stand out:

1. The `-92` result code returned by ATMS corresponds to AOSP's `ActivityManager.START_CLASS_NOT_FOUND` (not `START_PERMISSION_DENIED`), which the client-side `Instrumentation.checkStartActivityResult(Instrumentation.java:2423)` translates into `ActivityNotFoundException`.
2. Even with Android 11's (API 30) package visibility filtering in effect, an explicit `ComponentName` launch remains resolvable—yet **visibility and accessibility are architecturally decoupled**. ATMS still rejects cross-UID launches directly at the system-service boundary; across a 159-second continuous observation window, it never even spawned the `TargetApp` process, while same-UID internal navigation and result delivery inside `TargetApp` continued functioning normally.

## 3. Putting Defense into Practice: Two Business Scenarios

### Scenario A: Strictly Internal Navigation (Most Common; Empirically Verified in This Project)

Explicitly mark the Activity private and remove any unnecessary `<intent-filter>`:

```xml
<activity
    android:name=".SensitiveActivity"
    android:exported="false" />
```

Pair this with `lint.xml` in CI so accidental exports are promoted to fatal build errors:

```xml
<lint>
    <issue id="ExportedActivity" severity="fatal" />
    <issue id="IntentFilterExportedReceiver" severity="fatal" />
</lint>
```

### Scenario B: Legitimate Cross-App Invocation (Defense-in-Depth Theoretical Design)

<div class="callout">
  <strong>Note</strong>: The signature-level permissions, certificate fingerprint checks, and Android 14+ identity-sharing mechanisms discussed below are <strong>theoretical architectural recommendations</strong> grounded in official Android security specifications; they were not empirically attack-tested in this two-app prototype.
</div>

1. **Multi-app suites from the same development team**: Define a custom `signature`-level permission so ATMS verifies signing-certificate parity before starting the component:
   ```xml
   <permission
       android:name="com.example.targetapp.permission.ACCESS_SENSITIVE"
       android:protectionLevel="signature" />

   <activity
       android:name=".SharedSensitiveActivity"
       android:exported="true"
       android:permission="com.example.targetapp.permission.ACCESS_SENSITIVE" />
   ```
2. **Exposing to third-party apps with different signing certificates**:
   - **Never call `Binder.getCallingUid()` inside `Activity.onCreate()`**—because Activity starts pass through ATMS in a two-phase dispatch model, `Binder.getCallingUid()` returns your own UID or the system UID rather than the calling app.
   - Do not validate the `callingPackage` string alone (under a standard `startActivity()`, it is `null` anyway). Inspect the caller's signing certificate SHA-256 digest and compare it against an explicit allowlist.
   - If you rely on Android 14's (API 34+) `getLaunchedFromUid()` / `getLaunchedFromPackage()`, keep in mind that the caller must explicitly opt in via `ActivityOptions.setShareIdentityEnabled(true)`. The receiving side must enforce a **default-deny** policy (rejecting whenever caller identity is unavailable).
3. **Minimize sensitive payloads in Activity results**: Avoid packing long-lived tokens or static plaintext secrets into `resultIntent`. Prefer single-use handles, and gate high-risk returns behind biometric verification or explicit re-confirmation.

## 4. A Reusable Eight-Step Audit & Regression Loop

Writing `exported="false"` in your source manifest does not guarantee safety—third-party SDKs can silently overwrite attributes during manifest merging. Run through this full verification loop on every hardening pass:

| Step | Action | Verification Criterion |
| :---: | --- | --- |
| 1 | Source manifest audit | `AndroidManifest.xml` explicitly sets `android:exported="false"` |
| 2 | Merged manifest review | `merged_manifest.xml` shows no overrides introduced by third-party dependencies |
| 3 | Binary AXML inspection | `aapt2 dump xmltree` confirms attribute `0x01010010=false` |
| 4 | Runtime PMS verification | `adb shell cmd package resolve-activity` resolves `exported=false` |
| 5 | External penetration test | Unprivileged external app's explicit launch is rejected with zero UI transition |
| 6 | Internal regression test | Target app's own internal navigation and result callback work 100% as expected |
| 7 | Caller resilience check | Exception is caught cleanly with no unhandled crash or ANR |
| 8 | Evidence archival | Archive APK SHA-256 hashes, raw Logcat logs, and UI screenshots |
