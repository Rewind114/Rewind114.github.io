---
title: "Android 16 Activity 导出配置安全研究与双应用实验平台（CWE-926）"
cardCover: "/images/android-exported-activity-lab/pixel.png"
cardTitle: "Android 组件安全实验"
cardSummary: "用两个小应用对照测试 Android 16 的组件访问权限，记录配置变化带来的影响。"
summary: "在 Android 16（API 36）环境下搭建零权限双应用受控实验平台，通过单一变量对照验证 android:exported 缺陷引发的跨应用越权与数据回传时序，并完成四层核验与系统级阻断实证。"
date: 2026-11-15
updatedDate: 2026-12-13
status: "已完成"
category: "移动安全"
techStack:
  - "Android 16 (API 36)"
  - "Kotlin 2.0"
  - "AGP 9.5 / Gradle 9.6"
  - "ADB / AAPT2"
  - "CWE-926"
highlights:
  - "严格单变量受控对照：CallerApp APK 字节级复用、TargetApp Kotlin 代码零修改，仅切换 android:exported 布尔值"
  - "通过实验 B/C/D 实证控制流可达与数据泄露解耦，并测得跨进程结果回调早于 onDestroy() 1.016 秒"
  - "四层静态/运行时核验（源码、合并清单、AAPT2 0x01010010、PMS）+ ATMS result code=-92 系统层拦截验证"
featured: true
cover: "/images/android-exported-activity-lab/cover.svg"
draft: false
---

## 1. 研究背景与受控实验设计

自 Android 12（API 31）强制要求含 `<intent-filter>` 的组件显式声明 `android:exported` 以来，不少开发者在适配高版本 SDK 时为求快速通过编译，习惯性给内部页面加上 `android:exported="true"`，从而诱发典型的 **CWE-926（Android 应用组件不当导出）** 安全风险。

为了在最新的 **Android 16（API 36）** 平台上用可复现、无噪音的证据讲清楚两个核心问题——「**组件被外部拉起后，敏感数据究竟在什么条件下、以什么时序泄露？**」以及「**将 `exported` 设为 `false` 后，系统究竟在哪个层级阻断、对端内业务有无副作用？**」——我设计并构建了一套双应用受控实验平台 `AndroidExportedComponentLab`。

### 实验环境与基线配置

| 配置维度 | 实际采用参数 |
| --- | --- |
| 虚拟设备与系统 | `Pixel_6_API_36` 模拟器 · Android 16（API 36，`BE2A.250530.026.F3`） |
| 构建工具链 | AGP `9.5.1` · Gradle `9.6.0` · JBR `25.0.4` · Kotlin `2.0.21` |
| SDK 与字节码目标 | `compileSdk = 36` · `targetSdk = 36` · `minSdk = 26` · `JavaVersion.VERSION_17` |
| 靶标应用 `TargetApp` | `com.example.targetapp` · Linux UID `10217` · 持有虚构敏感常量 `TEST_SECRET_2026` |
| 外部调用端 `CallerApp` | `com.example.callerapp` · Linux UID `10218` · **零额外权限声明** |

### 严格的单一变量控制

为了让 V1（缺陷态）与 V2（修复态）的差异完全归因于导出配置，两阶段实验锁定了以下不变量：

1. **沙箱 UID 零漂移**：覆盖安装（`adb install -r`）后，`TargetApp` 始终为 UID `10217`，`CallerApp` 始终为 UID `10218`。
2. **攻击端字节级复用**：`CallerApp` 在 V1 与 V2 阶段 **100% 复用同一份 APK**（SHA-256：`6E9B4AFEBFEF5F7EBF99B9B3744A0A398A3FDC0706A5A9227E8B89F4AA30D32A`）。
3. **业务代码零改动**：`TargetApp` 的 `MainActivity.kt` 与 `SensitiveActivity.kt` 一行未改，唯一生效的安全变更就是 `AndroidManifest.xml` 中 `.SensitiveActivity` 的 `android:exported` 从 `"true"` 改为 `"false"`。

---

## 2. 系统架构与 V1 / V2 调度机制对比

下图总结了同一份外部显式 Intent 请求在 V1（放行）与 V2（系统级拦截）两种配置下，经过 **ATMS（ActivityTaskManagerService）** 与 **客户端框架层** 的完整路径差异：

<div class="diagram-card">
  <svg viewBox="0 0 820 430" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="V1与V2外部显式调用系统调度流程对比图">
    <rect x="10" y="12" width="388" height="406" rx="14" fill="var(--bg-subtle)" stroke="#ef4444" stroke-opacity="0.5" stroke-width="1.5"/>
    <text x="204" y="40" text-anchor="middle" fill="#dc2626" font-size="13.5" font-weight="700">V1 缺陷版：exported="true"（未授权放行）</text>
    <rect x="26" y="56" width="356" height="48" rx="10" fill="var(--bg-elevated)" stroke="var(--border-strong)"/>
    <text x="204" y="77" text-anchor="middle" fill="var(--text)" font-size="12.5" font-weight="600">CallerApp（UID 10218 · 无额外权限）</text>
    <text x="204" y="95" text-anchor="middle" fill="var(--text-secondary)" font-size="10.5">发起显式 Intent → com.example.targetapp/.SensitiveActivity</text>
    <line x1="204" y1="104" x2="204" y2="128" stroke="#ef4444" stroke-width="2"/>
    <polygon points="199,124 209,124 204,132" fill="#ef4444"/>
    <rect x="26" y="134" width="356" height="48" rx="10" fill="var(--bg-elevated)" stroke="var(--border-strong)"/>
    <text x="204" y="155" text-anchor="middle" fill="var(--text)" font-size="12.5" font-weight="600">ATMS 查询 PMS 元数据：校验通过</text>
    <text x="204" y="173" text-anchor="middle" fill="var(--text-secondary)" font-size="10.5">exported=true 且 permission=null → 放行调度</text>
    <line x1="204" y1="182" x2="204" y2="206" stroke="#ef4444" stroke-width="2"/>
    <polygon points="199,202 209,202 204,210" fill="#ef4444"/>
    <rect x="26" y="212" width="356" height="52" rx="10" fill="var(--bg-elevated)" stroke="#ef4444" stroke-opacity="0.6"/>
    <text x="204" y="234" text-anchor="middle" fill="var(--text)" font-size="12.5" font-weight="600">TargetApp（PID 5400）拉起 SensitiveActivity</text>
    <text x="204" y="253" text-anchor="middle" fill="var(--text-secondary)" font-size="10.5">前台全屏渲染，写入 callingPackage=com.example.callerapp</text>
    <line x1="204" y1="264" x2="204" y2="288" stroke="#ef4444" stroke-width="2"/>
    <polygon points="199,284 209,284 204,292" fill="#ef4444"/>
    <rect x="26" y="294" width="356" height="104" rx="10" fill="#ef4444" fill-opacity="0.09" stroke="#ef4444" stroke-opacity="0.6"/>
    <text x="204" y="318" text-anchor="middle" fill="#dc2626" font-size="12.5" font-weight="700">控制流与数据流解耦分支</text>
    <text x="204" y="340" text-anchor="middle" fill="var(--text-secondary)" font-size="10.5">实验 C（按返回键）→ RESULT_CANCELED (0)，无数据返回</text>
    <text x="204" y="362" text-anchor="middle" fill="var(--text)" font-size="10.5" font-weight="600">实验 D（点击回传）→ setResult(RESULT_OK) + finish()</text>
    <text x="204" y="383" text-anchor="middle" fill="#dc2626" font-size="10.5" font-weight="700">CallerApp 截获 TEST_SECRET_2026（早于 onDestroy 1.016s）</text>
    <rect x="422" y="12" width="388" height="406" rx="14" fill="var(--bg-subtle)" stroke="var(--accent)" stroke-opacity="0.6" stroke-width="1.5"/>
    <text x="616" y="40" text-anchor="middle" fill="var(--accent)" font-size="13.5" font-weight="700">V2 修复版：exported="false"（系统边界阻断）</text>
    <rect x="438" y="56" width="356" height="48" rx="10" fill="var(--bg-elevated)" stroke="var(--border-strong)"/>
    <text x="616" y="77" text-anchor="middle" fill="var(--text)" font-size="12.5" font-weight="600">CallerApp（UID 10218 · 相同 APK）</text>
    <text x="616" y="95" text-anchor="middle" fill="var(--text-secondary)" font-size="10.5">发起完全相同的显式 Intent 跨应用调用</text>
    <line x1="616" y1="104" x2="616" y2="128" stroke="var(--accent)" stroke-width="2"/>
    <polygon points="611,124 621,124 616,132" fill="var(--accent)"/>
    <rect x="438" y="134" width="356" height="48" rx="10" fill="var(--bg-elevated)" stroke="var(--accent)" stroke-opacity="0.7"/>
    <text x="616" y="155" text-anchor="middle" fill="var(--text)" font-size="12.5" font-weight="600">ATMS（PID 703）拒绝路由调度</text>
    <text x="616" y="173" text-anchor="middle" fill="var(--text-secondary)" font-size="10.5">callingUid (10218) ≠ targetUid (10217) 且 exported=false</text>
    <line x1="616" y1="182" x2="616" y2="206" stroke="var(--accent)" stroke-width="2"/>
    <polygon points="611,202 621,202 616,210" fill="var(--accent)"/>
    <rect x="438" y="212" width="356" height="52" rx="10" fill="var(--bg-elevated)" stroke="var(--border-strong)"/>
    <text x="616" y="234" text-anchor="middle" fill="var(--text)" font-size="12.5" font-weight="600">返回整型错误码 result code = -92</text>
    <text x="616" y="253" text-anchor="middle" fill="var(--text-secondary)" font-size="10.5">Instrumentation.java:2423 抛出 ActivityNotFoundException</text>
    <line x1="616" y1="264" x2="616" y2="288" stroke="var(--accent)" stroke-width="2"/>
    <polygon points="611,284 621,284 616,292" fill="var(--accent)"/>
    <rect x="438" y="294" width="356" height="104" rx="10" fill="var(--accent-soft)" stroke="var(--accent)" stroke-opacity="0.5"/>
    <text x="616" y="318" text-anchor="middle" fill="var(--accent-soft-text)" font-size="12.5" font-weight="700">安全拦截 + 端内无损闭环</text>
    <text x="616" y="340" text-anchor="middle" fill="var(--text-secondary)" font-size="10.5">CallerApp try-catch 捕获异常后稳定存活，无崩溃无 ANR</text>
    <text x="616" y="362" text-anchor="middle" fill="var(--text-secondary)" font-size="10.5">159s 日志窗口内未见 TargetApp 唤醒（无 Start proc）</text>
    <text x="616" y="383" text-anchor="middle" fill="var(--accent-soft-text)" font-size="10.5" font-weight="700">TargetApp 端内回归（实验 A/D）正常跳转并回传凭证</text>
  </svg>
  <p class="diagram-caption">图 1：V1 缺陷版与 V2 修复版外部显式调用调度对比示意图（结合原生日志观测与 AOSP 开源参考机理绘制）</p>
</div>

---

## 3. 实机对照截图：从越权回传到系统拦截

点击任意截图可查看原始 `1080×2400` 高清证据图。

### 3.1 V1 缺陷态：拉起、取消与越权回传对比

<div class="shot-grid cols-3">
  <figure class="shot-card">
    <a href="/images/android-exported-activity-lab/v1-b-external-launch.png" target="_blank" rel="noreferrer">
      <img src="/images/android-exported-activity-lab/v1-b-external-launch.png" alt="V1实验B：外部显式拉起SensitiveActivity" loading="lazy" />
    </a>
    <figcaption><strong>V1 实验 B：越权拉起</strong><br/>外部 CallerApp 绕过主界面直接启动 SensitiveActivity，<code>callingPackage</code> 显示为 <code>com.example.callerapp</code>。</figcaption>
  </figure>
  <figure class="shot-card">
    <a href="/images/android-exported-activity-lab/v1-c-canceled.png" target="_blank" rel="noreferrer">
      <img src="/images/android-exported-activity-lab/v1-c-canceled.png" alt="V1实验C：取消返回RESULT_CANCELED" loading="lazy" />
    </a>
    <figcaption><strong>V1 实验 C：取消返回</strong><br/>直接按系统返回键后返回 <code>RESULT_CANCELED (0)</code>，未回传敏感数据——证明界面可达不等于自动泄露。</figcaption>
  </figure>
  <figure class="shot-card">
    <a href="/images/android-exported-activity-lab/v1-d-data-leaked.png" target="_blank" rel="noreferrer">
      <img src="/images/android-exported-activity-lab/v1-d-data-leaked.png" alt="V1实验D：数据越权回传成功" loading="lazy" />
    </a>
    <figcaption><strong>V1 实验 D：越权回传</strong><br/>触发页面回传按钮后，UID 10218 收到来自 UID 10217 的 <code>TEST_SECRET_2026</code>。</figcaption>
  </figure>
</div>

### 3.2 V2 修复态：外部拦截与端内业务无损回归

<div class="shot-grid">
  <figure class="shot-card">
    <a href="/images/android-exported-activity-lab/v2-b-blocked.png" target="_blank" rel="noreferrer">
      <img src="/images/android-exported-activity-lab/v2-b-blocked.png" alt="V2实验B：CallerApp调用被拦截界面" loading="lazy" />
    </a>
    <figcaption><strong>V2 实验 B：系统级拦截</strong><br/>相同显式 Intent 未发生跳转，<code>CallerApp</code> 捕获 <code>ActivityNotFoundException</code> 并保持稳定存活（注：重截截图运行在 PID 4862，原生日志会话为 PID 6591，UID 均为 10218）。</figcaption>
  </figure>
  <figure class="shot-card">
    <a href="/images/android-exported-activity-lab/v2-d-internal-regression.png" target="_blank" rel="noreferrer">
      <img src="/images/android-exported-activity-lab/v2-d-internal-regression.png" alt="V2实验D：内部回传数据闭环复测成功" loading="lazy" />
    </a>
    <figcaption><strong>V2 实验 D：端内回归通过</strong><br/><code>.SensitiveActivity</code> 显示 <code>exported=false</code>，但 <code>TargetApp</code> 同 UID（10217）内部跳转与回传 <code>TEST_SECRET_2026</code> 完全正常。</figcaption>
  </figure>
</div>

---

## 4. 核心实现与四层核验证据

### 4.1 唯一变更点：清单文件 `android:exported`

```xml
<!-- V1 缺陷态：内部敏感页被错误导出且无权限保护 -->
<activity
    android:name=".SensitiveActivity"
    android:exported="true" />

<!-- V2 修复态：遵循最小特权原则，仅允许同 UID 内部访问 -->
<activity
    android:name=".SensitiveActivity"
    android:exported="false" />
```

### 4.2 关键代码设计

为了把“界面被拉起”与“数据被回传”解耦观察，`SensitiveActivity` 在 `onCreate()` 中刻意不预置 `setResult()`，仅在点击按钮时打包结果并结束自身：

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

而在外部调用端 `CallerApp` 中，使用显式 `ComponentName` 直接穿透入口，并仅在收到 `RESULT_OK` 时读取数据，同时用 `try-catch` 如实记录框架层抛出的真实异常：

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

### 4.3 四层静态 / 运行时核验与实验 A–D 对照

| 检验维度 | V1 缺陷版（基线组） | V2 修复版（对照组） |
| --- | --- | --- |
| 源码清单 `AndroidManifest.xml` | `android:exported="true"` | `android:exported="false"` |
| Gradle 合并清单 `merged_manifest.xml` | `exported="true"` | `exported="false"` |
| AAPT2 二进制 XML（`0x01010010`） | `true`（APK: `DEC6749E...`） | `false`（APK: `DCF012B7...`） |
| 运行时 PMS（`cmd package resolve-activity`） | `exported=true` | `exported=false` |
| **实验 A（端内调用基准）** | PASS（正常打开并回传） | PASS（端内业务零破坏） |
| **实验 B（外部显式调用）** | 被外部拉起至前台 | ATMS 阻断（`result code=-92`），抛 `ActivityNotFoundException` |
| **实验 C（取消 / 容错观察）** | `RESULT_CANCELED`，无数据泄露 | `CallerApp` 稳定存活，159s 内无 `TargetApp` 进程唤醒 |
| **实验 D（交互回传 / 业务回归）** | 截获 `TEST_SECRET_2026`（早于 `onDestroy` 1.016s） | 外部零泄露；冷启动 `TargetApp` 端内回传闭环 PASS |

---

## 5. 原生 Logcat 微观时序实证

### V1 外部越权回传时序（节选自 `v1_raw_logcat.txt`，UTC）

```text
11-09 14:03:15.681  5537  5537 I CALLER_ATTACK: Step 1: Launching explicit Intent | component=com.example.targetapp/.SensitiveActivity | callerUid=10218
11-09 14:03:16.352  5400  5400 I TARGET_SENSITIVE: Step 2: SensitiveActivity onCreate() entered | targetUid=10217 | targetPid=5400 | callingPackage=com.example.callerapp | ...
11-09 14:03:18.814  5400  5400 I TARGET_SENSITIVE: Step 3: Return button clicked | setResult(RESULT_OK, extra_secret_data=TEST_SECRET_2026) executed | invoking finish() to return result to com.example.callerapp
11-09 14:03:18.957  5537  5537 I CALLER_ATTACK: Step 5: ActivityResultCallback received RESULT_OK | resultCode=-1 | receivedSecret=TEST_SECRET_2026 | targetUid=10217 | callerUid=10218
11-09 14:03:19.973  5400  5400 I TARGET_SENSITIVE: Step 4: SensitiveActivity onDestroy() completed | isFinishing=true | targetUid=10217
```

> 关键发现：`CallerApp` 在 `14:03:18.957` 就已经拿到回传字符串，比 `SensitiveActivity.onDestroy()`（`14:03:19.973`）整整**提前 1.016 秒**——说明跨进程结果分发是在 `finish()` 调度期异步送达，而不是等到目标组件销毁完成之后。

### V2 系统层阻断日志（节选自 `v2_raw_logcat.txt`，UTC）

```text
11-09 15:25:18.191 I/CALLER_ATTACK( 6591): Step 1: Launching explicit Intent | component=com.example.targetapp/.SensitiveActivity | callerUid=10218
11-09 15:25:18.331 I/ActivityTaskManager(  703): START u0 {xflg=0x4 cmp=com.example.targetapp/.SensitiveActivity} with LAUNCH_MULTIPLE from uid 10218 (rr=13272036) result code=-92
11-09 15:25:18.439 E/CALLER_ATTACK( 6591): Access blocked with exception | exceptionClass=android.content.ActivityNotFoundException | message=Unable to find explicit activity class {com.example.targetapp/com.example.targetapp.SensitiveActivity}; ...
```

对照 AOSP 源码（`ActivityManager.java`），`-92` 对应整型常量 `START_CLASS_NOT_FOUND`，并由客户端 `Instrumentation.checkStartActivityResult(Instrumentation.java:2423)` 转译为 `ActivityNotFoundException`。

---

## 6. 研究边界与延伸阅读

<div class="callout">
  <strong>实验结论的客观边界</strong>：本实验全部实测数据均基于原生 Android 16 模拟器（<code>Pixel_6_API_36</code>）与自研微型双应用原型，覆盖无特权第三方显式调用场景；未测试国内厂商 OEM 定制 ROM 拦截策略、未对 <code>system_server</code> 做 Frida/eBPF 插桩、未测无交互后台静默外传，且对跨应用合法导出时的签名权限与证书指纹校验仅作理论架构推演。
</div>

围绕本项目的两篇延伸文章已同步整理至博客：

- 深度分析与防御实践：[为什么 `android:exported="true"` 不必然等同于数据泄露？](/zh/blog/android-exported-true-vs-data-leak/)
- 环境搭建排错复盘：[Windows 搭建 Android 16 实验环境踩坑复盘：模拟器脱钩冷启动与中文路径 8.3 短路径解法](/zh/blog/android-emulator-windows-pitfalls/)
