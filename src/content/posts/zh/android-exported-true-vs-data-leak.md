---
title: "为什么 android:exported=\"true\" 不必然等同于数据泄露？——Android 16 实测与纵深防御拆解"
summary: "结合 Android 16（API 36）双应用实测日志，拆解 Activity 导出风险中的控制流与数据流解耦、ATMS -92 阻断机制、必须导出时的纵深防御原则与八步审计闭环。"
date: 2026-11-16
tags:
  - "Android 安全"
  - "CWE-926"
  - "漏洞分析"
project: "android-exported-activity-lab"
draft: false
---

在移动安全扫描报告里，`ExportedActivity`（CWE-926）几乎是最常见的高频告警。很多初学者看到 `android:exported="true"` 就直接划等号：“这个页面肯定会泄露数据！”

其实在真实工程与安全审计里，**组件可被外部拉起（控制流可达）** 与 **敏感数据流向调用方（数据流外泄）** 是两件彼此解耦的事。本文结合我在 Android 16（API 36）上搭建的 [Android 16 Activity 导出配置安全研究实验平台](/zh/projects/android-exported-activity-lab/) 的一手实测数据，把这件事从机制到防御讲透。

## 1. 先破除一个常见误区：配置 ≠ 漏洞

`android:exported="true"` 本身只是 Android 组件通信模型里的公开声明：

- 主入口 `MainActivity`、OAuth 回调页、系统分享接收页，本身就需要对外暴露，导出是**正当需求**；
- 真正的隐患在于：**原本只该在应用内部流转的敏感页面**（例如订单详情、凭证配置、高危操作确认页），因为开发适配 Android 12+（API 31+）时的“随手过编译”习惯，被设成了 `exported="true"` 且未附加访问控制。

## 2. 实测揭示的三个反直觉现象

### 现象一：拉起界面 ≠ 自动泄露数据

在我们的受控实验中，`CallerApp`（UID `10218`，无任何额外权限）构造显式 `Intent` 直接拉起了 `TargetApp`（UID `10217`）的内部敏感页 `SensitiveActivity`。

- **实验 C（按返回键取消）**：因为 `SensitiveActivity` 在 `onCreate()` 中不预先调用 `setResult()`，系统默认回传 `Activity.RESULT_CANCELED (0)`，`CallerApp` 的回调未拿到任何敏感数据（泄露状态 `0/1`）。
- **实验 D（用户点击回传按钮）**：页面执行 `setResult(RESULT_OK, resultIntent)` 并 `finish()` 后，`CallerApp` 立刻拿到了 `extra_secret_data = "TEST_SECRET_2026"`。

这说明：<strong>导出配置决定了攻击者能否“推开这扇门”，而组件内部是否在生命周期自动 <code>setResult()</code>、是否泄露界面信息、是否缺乏操作确认，决定了推开门之后会不会“搬走东西”。</strong>

### 现象二：跨进程回调比 `onDestroy()` 整整早了 1.016 秒

翻看原始 Logcat（`v1_raw_logcat.txt`），你会看到一段很有意思的时序：

```text
14:03:18.814  TARGET_SENSITIVE: Step 3: Return button clicked | setResult(RESULT_OK, extra_secret_data=TEST_SECRET_2026) | invoking finish()
14:03:18.957  CALLER_ATTACK:    Step 5: ActivityResultCallback received RESULT_OK | receivedSecret=TEST_SECRET_2026
14:03:19.973  TARGET_SENSITIVE: Step 4: SensitiveActivity onDestroy() completed | isFinishing=true
```

在 `finish()` 触发后的短短 `143ms` 内，结果就已经通过 Binder 跨进程送到了调用端回调里；而目标 Activity 真正的 `onDestroy()` 直到 **1.016 秒之后**才执行。

这给我们的安全编码启示非常直接：**千万不要在 `onCreate()` / `onResume()` 里不加身份校验就自动 `setResult()` + `finish()`**，也不要把拦截或清理逻辑寄托在 `onDestroy()` 阶段——到那个时间点，数据早就已经落进对方进程内存了。

### 现象三：私有化阻断在 Android 16 上抛出的是 `ActivityNotFoundException`

把 `.SensitiveActivity` 改为 `android:exported="false"`（唯一变量，零代码改动）后，再次运行完全相同的 `CallerApp` APK，原生日志记录了完整的阻断链：

```text
15:25:18.331 I/ActivityTaskManager(  703): START u0 {xflg=0x4 cmp=com.example.targetapp/.SensitiveActivity} ... from uid 10218 ... result code=-92
15:25:18.439 E/CALLER_ATTACK( 6591): Access blocked with exception | exceptionClass=android.content.ActivityNotFoundException
```

这里有两个容易写错的细节：

1. ATMS 返回的 `-92` 对应 AOSP `ActivityManager.START_CLASS_NOT_FOUND`（不是 `START_PERMISSION_DENIED`），随后由客户端 `Instrumentation.checkStartActivityResult(Instrumentation.java:2423)` 转译抛出 `ActivityNotFoundException`。
2. 自 Android 11（API 30）引入包可见性过滤后，显式 `ComponentName` 调用虽然具备解析可见性，但 <strong>“可见”与“可访问”在架构上是完全解耦的</strong>——ATMS 依然会在系统服务边界直接阻断跨 UID 访问，在 159 秒的持续观察窗口内甚至不会唤醒 `TargetApp` 进程，同时完全不影响 `TargetApp` 端内（同 UID）的正常跳转与数据回传。

## 3. 防御怎么落地？分两种业务场景

### 场景 A：仅限应用内部流转（最常见，已在本项目实测验证）

直接显式私有化，并移除不必要的 `<intent-filter>`：

```xml
<activity
    android:name=".SensitiveActivity"
    android:exported="false" />
```

同时在 CI 中配合 `lint.xml` 把误导出升级为构建阻断错误：

```xml
<lint>
    <issue id="ExportedActivity" severity="fatal" />
    <issue id="IntentFilterExportedReceiver" severity="fatal" />
</lint>
```

### 场景 B：业务上必须对外开放跨应用调用（纵深防御理论方案）

<div class="callout">
  <strong>说明</strong>：以下跨应用开放场景的签名权限、证书指纹校验与 Android 14+ 身份共享机制，属于基于 Android 官方安全规范的<strong>理论架构推导</strong>，未在本次双应用原型中做攻击复测。
</div>

1. **同一开发团队的多应用套件**：使用自定义 `signature` 级权限，让系统在 ATMS 阶段直接校验证书签名一致性：
   ```xml
   <permission
       android:name="com.example.targetapp.permission.ACCESS_SENSITIVE"
       android:protectionLevel="signature" />

   <activity
       android:name=".SharedSensitiveActivity"
       android:exported="true"
       android:permission="com.example.targetapp.permission.ACCESS_SENSITIVE" />
   ```
2. **向不同签名的第三方开放**：
   - **不要在 `Activity.onCreate()` 里用 `Binder.getCallingUid()`**——Activity 启动是经由 ATMS 转发的两阶段模型，此时拿到的是自身或系统 UID，而不是发起方 App；
   - 不要只校验 `callingPackage` 字符串（且普通 `startActivity()` 下它甚至为 `null`），应进一步读取其签名证书 SHA-256 与白名单比对；
   - 若使用 Android 14（API 34+）的 `getLaunchedFromUid()` / `getLaunchedFromPackage()`，需注意调用方必须主动开启 `ActivityOptions.setShareIdentityEnabled(true)`，服务端务必遵循 **Default-Deny（拿不到身份即拒绝）**。
3. **敏感结果返回最小化**：不要把长期 Token 或静态明文塞进 `resultIntent`，优先返回一次性句柄，并对高危回传叠加生物识别或二次确认。

## 4. 可直接复用的八步审计与回归闭环

源码里写了 `exported="false"` 并不代表万事大吉（第三方 SDK 合并清单时可能悄悄覆盖属性）。每次加固建议走完这套闭环：

| 步骤 | 动作 | 核验标准 |
| :---: | --- | --- |
| 1 | 源码清单审计 | `AndroidManifest.xml` 显式配置 `android:exported="false"` |
| 2 | 合并清单审查 | `merged_manifest.xml` 无第三方依赖库覆盖污染 |
| 3 | 二进制 AXML 核验 | `aapt2 dump xmltree` 确认属性 `0x01010010=false` |
| 4 | 运行时 PMS 核验 | `adb shell cmd package resolve-activity` 解析为 `exported=false` |
| 5 | 外部突防测试 | 低特权外部应用发起显式调用被拒、零界面跳转 |
| 6 | 端内业务回归 | 目标应用自身内部跳转与结果回传 100% 正常 |
| 7 | 调用端容错检查 | 捕获异常后无未处理 Crash / ANR |
| 8 | 证据归档 | 留存 APK SHA-256、原生 Logcat 与界面截图 |
