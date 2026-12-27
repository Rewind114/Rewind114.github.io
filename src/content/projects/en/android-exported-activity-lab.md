---
title: "Android 16 Exported Activity Security Study & Dual-App Controlled Lab (CWE-926)"
cardCover: "/images/android-exported-activity-lab/pixel.png"
cardTitle: "Android Exported Component Lab"
cardSummary: "Controlled two-app tests on Android 16 comparing component access boundaries before and after flipping android:exported."
summary: "A zero-permission dual-app controlled lab built on Android 16 (API 36) to empirically verify cross-app unauthorized launch and result-callback timing caused by android:exported misconfiguration (CWE-926), backed by 4-layer static/runtime verification and ATMS system-level blocking evidence."
date: 2026-11-15
updatedDate: 2026-12-13
status: "Completed"
category: "Mobile Security"
techStack:
  - "Android 16 (API 36)"
  - "Kotlin 2.0"
  - "AGP 9.5 / Gradle 9.6"
  - "ADB / AAPT2"
  - "CWE-926"
highlights:
  - "Strict single-variable control: byte-identical CallerApp APK reuse and zero Kotlin edits in TargetApp — only flipping the android:exported boolean"
  - "Experiments B/C/D empirically decouple control-flow reachability from data leakage, measuring cross-process result delivery 1.016 seconds ahead of onDestroy()"
  - "4-layer static/runtime verification (source manifest, merged manifest, AAPT2 0x01010010, PMS) plus ATMS result code=-92 system-boundary blocking proof"
featured: true
cover: "/images/android-exported-activity-lab/cover-en.svg"
draft: false
---

## 1. Research Motivation & Controlled Lab Design

Ever since Android 12 (API 31) mandated explicit `android:exported` declarations on components with `<intent-filter>`, many developers upgrading target SDKs reflexively slap `android:exported="true"` onto internal Activities just to get builds passing — introducing classic **CWE-926 (Improper Export of Android Application Components)** vulnerabilities.

To answer two core questions on the latest **Android 16 (API 36)** runtime with clean, reproducible, zero-noise evidence — **"Under what exact conditions and timing does an externally launched Activity leak sensitive data?"** and **"At which exact system boundary does `exported="false"` block access, and does it affect in-app flows?"** — I designed and built the dual-app controlled lab `AndroidExportedComponentLab`.

### Test Environment & Baseline Configuration

| Configuration Dimension | Actual Parameters |
| --- | --- |
| Virtual Device & OS | `Pixel_6_API_36` emulator · Android 16 (API 36, `BE2A.250530.026.F3`) |
| Build Toolchain | AGP `9.5.1` · Gradle `9.6.0` · JBR `25.0.4` · Kotlin `2.0.21` |
| SDK & Bytecode Target | `compileSdk = 36` · `targetSdk = 36` · `minSdk = 26` · `JavaVersion.VERSION_17` |
| Target App (`TargetApp`) | `com.example.targetapp` · Linux UID `10217` · holds synthetic secret `TEST_SECRET_2026` |
| External Caller (`CallerApp`) | `com.example.callerapp` · Linux UID `10218` · **zero extra permissions declared** |

### Strict Single-Variable Control

To ensure every behavioral difference between V1 (vulnerable) and V2 (fixed) is attributable solely to the export flag, both phases locked three invariants:

1. **Zero sandbox UID drift**: Across in-place reinstalls (`adb install -r`), `TargetApp` stayed on UID `10217` and `CallerApp` stayed on UID `10218`.
2. **Byte-identical caller APK**: `CallerApp` reused the **exact same APK** in V1 and V2 (SHA-256: `6E9B4AFEBFEF5F7EBF99B9B3744A0A398A3FDC0706A5A9227E8B89F4AA30D32A`).
3. **Zero business-logic diffs**: Neither `MainActivity.kt` nor `SensitiveActivity.kt` in `TargetApp` changed by a single line. The sole security change was flipping `.SensitiveActivity`'s `android:exported` attribute in `AndroidManifest.xml` from `"true"` to `"false"`.

---

## 2. System Dispatch Comparison: V1 vs. V2

The diagram below contrasts how **ATMS (ActivityTaskManagerService)** and the client framework process the exact same explicit cross-app Intent under V1 (allowed) versus V2 (blocked at the system boundary):

<div class="diagram-card">
  <svg viewBox="0 0 820 430" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Comparison diagram of V1 allowed launch versus V2 ATMS system-level blocking for external explicit Intents">
    <rect x="10" y="12" width="388" height="406" rx="14" fill="var(--bg-subtle)" stroke="#ef4444" stroke-opacity="0.5" stroke-width="1.5"/>
    <text x="204" y="40" text-anchor="middle" fill="#dc2626" font-size="12.5" font-weight="700">V1 Vulnerable: exported="true" (Allowed)</text>
    <rect x="26" y="56" width="356" height="48" rx="10" fill="var(--bg-elevated)" stroke="var(--border-strong)"/>
    <text x="204" y="77" text-anchor="middle" fill="var(--text)" font-size="11.5" font-weight="600">CallerApp (UID 10218 · Zero Permissions)</text>
    <text x="204" y="95" text-anchor="middle" fill="var(--text-secondary)" font-size="10">Explicit Intent → com.example.targetapp/.SensitiveActivity</text>
    <line x1="204" y1="104" x2="204" y2="128" stroke="#ef4444" stroke-width="2"/>
    <polygon points="199,124 209,124 204,132" fill="#ef4444"/>
    <rect x="26" y="134" width="356" height="48" rx="10" fill="var(--bg-elevated)" stroke="var(--border-strong)"/>
    <text x="204" y="155" text-anchor="middle" fill="var(--text)" font-size="11.5" font-weight="600">ATMS Queries PMS Metadata: Check Passes</text>
    <text x="204" y="173" text-anchor="middle" fill="var(--text-secondary)" font-size="10">exported=true and permission=null → Dispatch granted</text>
    <line x1="204" y1="182" x2="204" y2="206" stroke="#ef4444" stroke-width="2"/>
    <polygon points="199,202 209,202 204,210" fill="#ef4444"/>
    <rect x="26" y="212" width="356" height="52" rx="10" fill="var(--bg-elevated)" stroke="#ef4444" stroke-opacity="0.6"/>
    <text x="204" y="234" text-anchor="middle" fill="var(--text)" font-size="11.5" font-weight="600">TargetApp (PID 5400) Launches SensitiveActivity</text>
    <text x="204" y="253" text-anchor="middle" fill="var(--text-secondary)" font-size="10">Renders foreground UI; callingPackage=com.example.callerapp</text>
    <line x1="204" y1="264" x2="204" y2="288" stroke="#ef4444" stroke-width="2"/>
    <polygon points="199,284 209,284 204,292" fill="#ef4444"/>
    <rect x="26" y="294" width="356" height="104" rx="10" fill="#ef4444" fill-opacity="0.09" stroke="#ef4444" stroke-opacity="0.6"/>
    <text x="204" y="317" text-anchor="middle" fill="#dc2626" font-size="11.5" font-weight="700">Control-Flow vs. Data-Flow Decoupling</text>
    <text x="204" y="339" text-anchor="middle" fill="var(--text-secondary)" font-size="9.8">Exp C (Back key) → RESULT_CANCELED (0), zero data returned</text>
    <text x="204" y="361" text-anchor="middle" fill="var(--text)" font-size="9.8" font-weight="600">Exp D (Return tap) → setResult(RESULT_OK) + finish()</text>
    <text x="204" y="383" text-anchor="middle" fill="#dc2626" font-size="9.8" font-weight="700">CallerApp gets TEST_SECRET_2026 (1.016s before onDestroy)</text>
    <rect x="422" y="12" width="388" height="406" rx="14" fill="var(--bg-subtle)" stroke="var(--accent)" stroke-opacity="0.6" stroke-width="1.5"/>
    <text x="616" y="40" text-anchor="middle" fill="var(--accent)" font-size="12.5" font-weight="700">V2 Fixed: exported="false" (System Block)</text>
    <rect x="438" y="56" width="356" height="48" rx="10" fill="var(--bg-elevated)" stroke="var(--border-strong)"/>
    <text x="616" y="77" text-anchor="middle" fill="var(--text)" font-size="11.5" font-weight="600">CallerApp (UID 10218 · Identical APK)</text>
    <text x="616" y="95" text-anchor="middle" fill="var(--text-secondary)" font-size="10">Sends identical cross-app explicit Intent</text>
    <line x1="616" y1="104" x2="616" y2="128" stroke="var(--accent)" stroke-width="2"/>
    <polygon points="611,124 621,124 616,132" fill="var(--accent)"/>
    <rect x="438" y="134" width="356" height="48" rx="10" fill="var(--bg-elevated)" stroke="var(--accent)" stroke-opacity="0.7"/>
    <text x="616" y="155" text-anchor="middle" fill="var(--text)" font-size="11.5" font-weight="600">ATMS (PID 703) Rejects Activity Routing</text>
    <text x="616" y="173" text-anchor="middle" fill="var(--text-secondary)" font-size="10">callingUid (10218) ≠ targetUid (10217) &amp; exported=false</text>
    <line x1="616" y1="182" x2="616" y2="206" stroke="var(--accent)" stroke-width="2"/>
    <polygon points="611,202 621,202 616,210" fill="var(--accent)"/>
    <rect x="438" y="212" width="356" height="52" rx="10" fill="var(--bg-elevated)" stroke="var(--border-strong)"/>
    <text x="616" y="234" text-anchor="middle" fill="var(--text)" font-size="11.5" font-weight="600">Returns Integer Error result code = -92</text>
    <text x="616" y="253" text-anchor="middle" fill="var(--text-secondary)" font-size="10">Instrumentation.java:2423 throws ActivityNotFoundException</text>
    <line x1="616" y1="264" x2="616" y2="288" stroke="var(--accent)" stroke-width="2"/>
    <polygon points="611,284 621,284 616,292" fill="var(--accent)"/>
    <rect x="438" y="294" width="356" height="104" rx="10" fill="var(--accent-soft)" stroke="var(--accent)" stroke-opacity="0.5"/>
    <text x="616" y="317" text-anchor="middle" fill="var(--accent-soft-text)" font-size="11.5" font-weight="700">Clean Block + Intact In-App Flow</text>
    <text x="616" y="339" text-anchor="middle" fill="var(--text-secondary)" font-size="9.8">CallerApp catches exception cleanly — no crash, no ANR</text>
    <text x="616" y="361" text-anchor="middle" fill="var(--text-secondary)" font-size="9.8">0 TargetApp spawns observed in 159s window (no Start proc)</text>
    <text x="616" y="383" text-anchor="middle" fill="var(--accent-soft-text)" font-size="9.8" font-weight="700">TargetApp in-app regression (Exp A/D) launches &amp; returns OK</text>
  </svg>
  <p class="diagram-caption">Figure 1: Dispatch flow comparison for external explicit Intents in V1 (vulnerable) vs. V2 (fixed), synthesized from native logcat traces and AOSP source semantics.</p>
</div>

---

## 3. Side-by-Side Emulator Evidence: Unauthorized Return vs. System Blocking

Click any screenshot to inspect the original `1080×2400` evidence image.

### 3.1 V1 Vulnerable State: Launch, Cancel, and Unauthorized Data Return

<div class="shot-grid cols-3">
  <figure class="shot-card">
    <a href="/images/android-exported-activity-lab/v1-b-external-launch.png" target="_blank" rel="noreferrer">
      <img src="/images/android-exported-activity-lab/v1-b-external-launch.png" alt="V1 Experiment B: External app explicitly launching SensitiveActivity" loading="lazy" />
    </a>
    <figcaption><strong>V1 Exp B · Unauthorized Launch</strong><br/>External CallerApp bypasses TargetApp's entry screen and opens SensitiveActivity directly; <code>callingPackage</code> reports <code>com.example.callerapp</code>.</figcaption>
  </figure>
  <figure class="shot-card">
    <a href="/images/android-exported-activity-lab/v1-c-canceled.png" target="_blank" rel="noreferrer">
      <img src="/images/android-exported-activity-lab/v1-c-canceled.png" alt="V1 Experiment C: Pressing back returns RESULT_CANCELED with no data" loading="lazy" />
    </a>
    <figcaption><strong>V1 Exp C · Canceled Return</strong><br/>Pressing system Back returns <code>RESULT_CANCELED (0)</code> with no payload — proving UI reachability alone does not automatically leak secrets.</figcaption>
  </figure>
  <figure class="shot-card">
    <a href="/images/android-exported-activity-lab/v1-d-data-leaked.png" target="_blank" rel="noreferrer">
      <img src="/images/android-exported-activity-lab/v1-d-data-leaked.png" alt="V1 Experiment D: CallerApp receives sensitive data via setResult" loading="lazy" />
    </a>
    <figcaption><strong>V1 Exp D · Unauthorized Data Return</strong><br/>Tapping the return button delivers <code>TEST_SECRET_2026</code> from UID 10217 straight across the sandbox boundary to UID 10218.</figcaption>
  </figure>
</div>

### 3.2 V2 Fixed State: External Blocking & Lossless In-App Regression

<div class="shot-grid">
  <figure class="shot-card">
    <a href="/images/android-exported-activity-lab/v2-b-blocked.png" target="_blank" rel="noreferrer">
      <img src="/images/android-exported-activity-lab/v2-b-blocked.png" alt="V2 Experiment B: CallerApp launch attempt blocked with ActivityNotFoundException" loading="lazy" />
    </a>
    <figcaption><strong>V2 Exp B · System-Level Block</strong><br/>The exact same explicit Intent fails to route; <code>CallerApp</code> catches <code>ActivityNotFoundException</code> and remains responsive (note: re-captured screenshot ran under PID 4862 while the primary log session was PID 6591; both ran under UID 10218).</figcaption>
  </figure>
  <figure class="shot-card">
    <a href="/images/android-exported-activity-lab/v2-d-internal-regression.png" target="_blank" rel="noreferrer">
      <img src="/images/android-exported-activity-lab/v2-d-internal-regression.png" alt="V2 Experiment D: In-app navigation and secret return regression passes" loading="lazy" />
    </a>
    <figcaption><strong>V2 Exp D · In-App Regression Pass</strong><br/><code>.SensitiveActivity</code> reports <code>exported=false</code>, yet same-UID (10217) internal launches and <code>TEST_SECRET_2026</code> round-trip callbacks inside <code>TargetApp</code> continue working without issue.</figcaption>
  </figure>
</div>

---

## 4. Core Implementation & Four-Layer Verification Matrix

### 4.1 The Sole Configuration Diff: `android:exported`

```xml
<!-- V1 Vulnerable: internal sensitive page exported with no permission guard -->
<activity
    android:name=".SensitiveActivity"
    android:exported="true" />

<!-- V2 Fixed: least privilege enforced — restricted to same-UID internal callers -->
<activity
    android:name=".SensitiveActivity"
    android:exported="false" />
```

### 4.2 Core Instrumentation Code

To separate "screen opened" from "data returned", `SensitiveActivity` intentionally avoids pre-populating `setResult()` inside `onCreate()`, only packaging and returning the payload when the return button is explicitly tapped:

```kotlin
// targetapp/.../SensitiveActivity.kt
btnReturnAndFinish.setOnClickListener {
    val resultIntent = Intent().apply {
        putExtra(EXTRA_SECRET_KEY, SECRET_TEST_DATA) // "TEST_SECRET_2026"
        putExtra(EXTRA_TARGET_UID_KEY, currentUid)
    }
    setResult(Activity.RESULT_OK, resultIntent)
    Log.i(
        LOG_TAG,
        "Step 3: Return button clicked | setResult(RESULT_OK, $EXTRA_SECRET_KEY=$SECRET_TEST_DATA) " +
            "executed | invoking finish() to return result to $callerPkg"
    )
    finish()
}
```

On the external side, `CallerApp` targets the component directly via explicit `ComponentName`, reads extras only on `RESULT_OK`, and logs the exact framework exception inside a `try-catch` block:

```kotlin
// callerapp/.../MainActivity.kt
private fun launchExplicitIntentToTarget() {
    val explicitIntent = Intent().apply {
        component = ComponentName(TARGET_PACKAGE, TARGET_CLASS)
    }
    try {
        externalTargetLauncher.launch(explicitIntent)
    } catch (e: ActivityNotFoundException) {
        recordActualException(e)
    } catch (e: SecurityException) {
        recordActualException(e)
    }
}
```

### 4.3 Four-Layer Static / Runtime Verification & Experiments A–D

| Verification Layer | V1 Vulnerable (Baseline) | V2 Fixed (Control) |
| --- | --- | --- |
| Source `AndroidManifest.xml` | `android:exported="true"` | `android:exported="false"` |
| Gradle `merged_manifest.xml` | `exported="true"` | `exported="false"` |
| AAPT2 Binary XML (`0x01010010`) | `true` (APK: `DEC6749E...`) | `false` (APK: `DCF012B7...`) |
| Runtime PMS (`cmd package resolve-activity`) | `exported=true` | `exported=false` |
| **Exp A (In-App Baseline)** | PASS (opens & returns normally) | PASS (zero in-app regression) |
| **Exp B (External Explicit Launch)** | Launched directly to foreground | Blocked by ATMS (`result code=-92`), throws `ActivityNotFoundException` |
| **Exp C (Cancel / Fault Tolerance)** | `RESULT_CANCELED`, no data leaked | `CallerApp` stays stable; 0 `TargetApp` spawns in 159s window |
| **Exp D (Interactive Return / Regression)** | Captured `TEST_SECRET_2026` (1.016s before `onDestroy`) | Zero external leak; cold-start in-app return loop PASS |

---

## 5. Raw Logcat Micro-Timing Evidence

### V1 Unauthorized Return Timeline (excerpt from `v1_raw_logcat.txt`, UTC)

```text
11-09 14:03:15.681  5537  5537 I CALLER_ATTACK: Step 1: Launching explicit Intent | component=com.example.targetapp/.SensitiveActivity | callerUid=10218
11-09 14:03:16.352  5400  5400 I TARGET_SENSITIVE: Step 2: SensitiveActivity onCreate() entered | targetUid=10217 | targetPid=5400 | callingPackage=com.example.callerapp | ...
11-09 14:03:18.814  5400  5400 I TARGET_SENSITIVE: Step 3: Return button clicked | setResult(RESULT_OK, extra_secret_data=TEST_SECRET_2026) executed | invoking finish() to return result to com.example.callerapp
11-09 14:03:18.957  5537  5537 I CALLER_ATTACK: Step 5: ActivityResultCallback received RESULT_OK | resultCode=-1 | receivedSecret=TEST_SECRET_2026 | targetUid=10217 | callerUid=10218
11-09 14:03:19.973  5400  5400 I TARGET_SENSITIVE: Step 4: SensitiveActivity onDestroy() completed | isFinishing=true | targetUid=10217
```

> Key observation: `CallerApp` received the secret payload at `14:03:18.957` — a full **1.016 seconds before** `SensitiveActivity.onDestroy()` completed (`14:03:19.973`). Cross-process Activity result delivery is dispatched asynchronously during `finish()` scheduling, well ahead of target teardown.

### V2 System-Layer Blocking Trace (excerpt from `v2_raw_logcat.txt`, UTC)

```text
11-09 15:25:18.191 I/CALLER_ATTACK( 6591): Step 1: Launching explicit Intent | component=com.example.targetapp/.SensitiveActivity | callerUid=10218
11-09 15:25:18.331 I/ActivityTaskManager(  703): START u0 {xflg=0x4 cmp=com.example.targetapp/.SensitiveActivity} with LAUNCH_MULTIPLE from uid 10218 (rr=13272036) result code=-92
11-09 15:25:18.439 E/CALLER_ATTACK( 6591): Access blocked with exception | exceptionClass=android.content.ActivityNotFoundException | message=Unable to find explicit activity class {com.example.targetapp/com.example.targetapp.SensitiveActivity}; ...
```

Cross-referencing AOSP (`ActivityManager.java`), `-92` maps to `START_CLASS_NOT_FOUND`, which client-side `Instrumentation.checkStartActivityResult(Instrumentation.java:2423)` translates into `ActivityNotFoundException`.

---

## 6. Scope Boundaries & Companion Reading

<div class="callout">
  <strong>Objective Scope Boundaries</strong>: All empirical measurements come from a stock Android 16 emulator (<code>Pixel_6_API_36</code>) running a minimal custom dual-app testbed under unprivileged explicit Intent invocation. Custom OEM ROM policies, <code>system_server</code> Frida/eBPF instrumentation, and non-interactive silent background exfiltration were not tested; signature-level permissions and certificate-digest verification for legitimate cross-app exports are treated only at the architectural level.
</div>

Two companion writeups expand on this lab:

- Deep-dive analysis & defenses: [Why `android:exported="true"` Doesn't Automatically Equal a Data Leak](/blog/android-exported-true-vs-data-leak)
- Windows setup retrospective: [Android 16 Emulator Pitfalls on Windows: Detached Cold Starts and 8.3 Short Paths for Non-ASCII Directories](/blog/android-emulator-windows-pitfalls)
