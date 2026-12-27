---
title: "从桌面视觉实验到通用只读监控底座：Vision Monitor Suite"
cardCover: "/images/vision-monitor-suite/pixel.png"
cardTitle: "Vision Monitor Suite"
cardSummary: "用 OCR 读取桌面画面，在同一个控制台查看识别结果、性能指标和异常记录。"
summary: "记录一个桌面视觉辅助原型的真实演进：实机阶段触发 ACE 反作弊安全警告后主动止损封存，随后彻底剥离全部游戏操控与敏感链路，将有界多线程 RapidOCR、单帧防泄漏遥测、8 类事实/推测分离故障诊断与 PySide6 控制台抽离重构为 6 层无环通用底座 Vision Monitor Suite。"
date: 2026-12-13
status: "已归档"
category: "工程实战"
techStack:
  - "Python"
  - "PySide6"
  - "OpenCV"
  - "RapidOCR"
  - "ONNXRuntime"
  - "Pytest"
highlights:
  - "守住安全边界：在实机测试触发 ACE 检测警告后立刻中止自动化主线，不触碰反作弊绕过、进程注入或内存篡改链路"
  - "视觉与性能工程沉淀：多带 ROI 拼接 + ONNX 有界线程将全屏 OCR 从 5.68s 压至 30 分钟实测 P95 674.67ms，CPU 均值降至 38.89%"
  - "内存治理与完整验收：单帧强引用上限收敛至 1，30 分钟内存从暴涨 30 倍（831.78MB）降至 55.15MB；独立只读底座 22 核心模块通过 32/32 自动化验收"
featured: true
cover: "/images/vision-monitor-suite/cover.svg"
draft: false
---

## 1. 项目背景与真实进度说明

这个项目最初源于一次桌面工程实验：针对自走棋与模拟器桌面画面，探索如何用离线计算机视觉、OCR 状态机和自动化决策脚本解决复杂界面状态感知与长稳运行问题。

**但原定的客户端自动化主线并没有推进到完全体，而是主动封存归档**：在第三阶段向实机对局推进时，系统触发了 **ACE（Anti-Cheat Expert）的安全检测警告**。出于账号与系统安全边界考虑，我选择**立刻停在安全红线之外，不再推进任何面向游戏客户端的实机自动化与拟人操作实验**，也没有触碰任何关闭安全机制、内存修改或对抗反作弊的链路。

即便业务主线主动止损，前期啃下来的底层工程难题其实与具体游戏无关——真正有长期复用价值的是**高分屏 OCR 延迟治理、长稳防内存泄漏、只读遥测采样、事实与推测分离的故障诊断，以及非阻塞 PySide6 监控控制台**。于是我完成了一次彻底的资产保全重构：将全部业务策略、ADB 与键鼠模拟代码留在归档原型中，原工程文件哈希 100% 保持未动，只把干净、纯只读、无侵入的通用基础设施抽离为独立工程 **`Vision Monitor Suite` (`vms`)**。

---

## 2. 演进脉络、控制台实景与核心量化指标

### 2.1 四阶段真实进度快照

| 阶段 | 核心建设内容 | 当前真实状态 |
| --- | --- | --- |
| **阶段 1 · 原型审计** | 梳理双端捕获、4D 批量 NCC 模板匹配、RapidOCR 状态机与本地知识库，暴露全屏 OCR 阻塞、内存暴涨与开环盲点 | **已完成** |
| **阶段 2 · 公共基建与 OCR 调优** | 落地多分辨率比例映射、三带 ROI 拼接与 Y 坐标逆映射、双通道全屏兜底、`create_bounded_rapidocr` ONNX 线程限制 | **已完成** |
| **阶段 3 · 可观测与故障诊断** | 上线 `MonitorSnapshot`、`MonitorService`、8 类 `DiagnosticEngine` 与 PySide6 控制台，完成 6 项 P0-P2 修复与 30 分钟静态稳定性复测 | **30m 静态验证关闭；2h 真实对局因 ACE 警告主动中止未测** |
| **阶段 4 · 通用只读底座抽离 (`vms`)** | 剥离全部游戏策略、ADB 与键鼠控制，将 22 个核心模块重构为严格无环、纯只读通用框架（原工程 SHA-256 零改动） | **已完成重构并通过 32/32 自动化验收** |

### 2.2 PySide6 只读监控控制台实景

下图为独立框架 `vms.gui.console.MonitorConsoleWindow` 在纯只读样本回放模式下运行的实机界面（采用标准 Canonical RGB 合成测试画面与故障注入事件），点击可查看高清原图：

<figure class="shot-card" style="margin: 1.4em 0;">
  <a href="/images/vision-monitor-suite/console-preview.png" target="_blank" rel="noreferrer">
    <img src="/images/vision-monitor-suite/console-preview.png" alt="Vision Monitor Suite PySide6 只读监控控制台实机界面：多带 ROI 预览、性能指标与已确认事实/推测原因分离的异常诊断面板" loading="lazy" style="max-height: 500px;" />
  </a>
  <figcaption><strong>PySide6 非阻塞监控控制台实景</strong>：左侧集中展示 Canonical RGB 缩略预览（含三带 ROI 示意）、视觉识别置信度与采帧/OCR/CPU/内存实时指标；右侧提供 OCR 文本预览、结构化异常诊断表（严格区分 <code>已确认事实</code> 与 <code>推测：</code> 原因）及追加式运行日志。</figcaption>
</figure>

### 2.3 优化前后关键实测对比

| 观测维度 | 早期原型基线 | 原型 30 分钟复测（360 轮） | 独立底座 `vms` 验收表现 |
| --- | --- | --- | --- |
| **单帧 OCR 耗时** | `5.68s`（全屏直跑） | 均值 **`410.87ms`** / P95 **`674.67ms`** | 13 样本混合分辨率均值 **`122.905ms`** / P95 **`283.888ms`** |
| **CPU 占用** | 均值 `653%` / 峰值 `1199%` | 均值 **`38.89%`** / 峰值 `182.5%` | `intra=2, inter=1` 线程硬上限自检通过 |
| **进程内存稳定性** | `27.51MB → 831.78MB`（暴涨 30 倍） | 稳定 **`51.3 ~ 64.3MB`**（结束 `55.15MB`） | 500 轮 1080p 压测强引用帧数恒为 **`1`** |
| **资源误报与线程清理** | 空跑期误报 `60` 次 | 5 周期滑窗 + 60s 冷却降为 **`0` 误报** | CLI 与 GUI 退出后 **`residual_thread_delta == 0`** |
| **工程测试覆盖** | 手工肉眼翻日志 | `pytest 35` + `unittest 16` 通过 | **`32/32` 全量通过（20.47s）**，含 10 场景故障注入与 AST 环检测 |

---

## 3. 核心架构与关键工程设计

为彻底杜绝早期原型中单文件超千行、职责混杂与包级循环导入问题，重构后的 `vms` 严格执行 **6 层单向无环 DAG 分层架构**，并接入基于 Python `ast` 的三色 DFS 环检测单元测试作为常驻门禁：

<div class="diagram-card">
  <svg viewBox="0 0 820 398" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Vision Monitor Suite 6层严格单向无环DAG架构图">
    <rect x="24" y="14" width="772" height="50" rx="12" fill="var(--bg-subtle)" stroke="var(--accent)" stroke-opacity="0.65" stroke-width="1.5"/>
    <text x="112" y="44" text-anchor="middle" fill="var(--accent)" font-size="12" font-weight="700">Layer 5 · 门面层</text>
    <line x1="196" y1="24" x2="196" y2="54" stroke="var(--border-strong)"/>
    <text x="492" y="44" text-anchor="middle" fill="var(--text)" font-size="11.5" font-weight="600">vms.pipeline — VisionMonitorPipeline 统一门面 · JSON 配置加载 · run_console.py CLI/GUI 入口</text>
    <line x1="410" y1="64" x2="410" y2="82" stroke="var(--accent)" stroke-width="1.8"/>
    <polygon points="405,78 415,78 410,85" fill="var(--accent)"/>
    <rect x="24" y="86" width="376" height="54" rx="12" fill="var(--bg-elevated)" stroke="var(--border-strong)" stroke-width="1.3"/>
    <text x="212" y="109" text-anchor="middle" fill="var(--accent)" font-size="12" font-weight="700">Layer 4A · vms.gui（PySide6 控制台）</text>
    <text x="212" y="128" text-anchor="middle" fill="var(--text-secondary)" font-size="10.5">MonitorConsoleWindow · QTimer 非阻塞刷新 · UI 异常隔离</text>
    <rect x="420" y="86" width="376" height="54" rx="12" fill="var(--bg-elevated)" stroke="var(--border-strong)" stroke-width="1.3"/>
    <text x="608" y="109" text-anchor="middle" fill="var(--accent)" font-size="12" font-weight="700">Layer 4B · vms.soak_runner（长稳验证器）</text>
    <text x="608" y="128" text-anchor="middle" fill="var(--text-secondary)" font-size="10.5">ReadOnlyPassiveProbe · 无界面预检与 Soak 指标聚合</text>
    <line x1="212" y1="140" x2="212" y2="158" stroke="var(--accent)" stroke-width="1.8"/>
    <polygon points="207,154 217,154 212,161" fill="var(--accent)"/>
    <line x1="608" y1="140" x2="608" y2="158" stroke="var(--accent)" stroke-width="1.8"/>
    <polygon points="603,154 613,154 608,161" fill="var(--accent)"/>
    <rect x="24" y="162" width="772" height="50" rx="12" fill="var(--accent-soft)" stroke="var(--accent)" stroke-opacity="0.55" stroke-width="1.4"/>
    <text x="112" y="192" text-anchor="middle" fill="var(--accent-soft-text)" font-size="12" font-weight="700">Layer 3 · 诊断层</text>
    <line x1="196" y1="172" x2="196" y2="202" stroke="var(--accent)" stroke-opacity="0.35"/>
    <text x="492" y="192" text-anchor="middle" fill="var(--text)" font-size="11.5" font-weight="600">vms.diagnostics — 8 类泛化异常分类 · 严格分离 confirmed_facts 与「推测：」原因 · PNG 去重归档</text>
    <line x1="410" y1="212" x2="410" y2="230" stroke="var(--accent)" stroke-width="1.8"/>
    <polygon points="405,226 415,226 410,233" fill="var(--accent)"/>
    <rect x="24" y="234" width="772" height="50" rx="12" fill="var(--bg-elevated)" stroke="var(--border-strong)" stroke-width="1.3"/>
    <text x="112" y="264" text-anchor="middle" fill="var(--accent)" font-size="12" font-weight="700">Layer 2 · 监控层</text>
    <line x1="196" y1="244" x2="196" y2="274" stroke="var(--border-strong)"/>
    <text x="492" y="264" text-anchor="middle" fill="var(--text)" font-size="11.5" font-weight="600">vms.monitor — MonitorSnapshot（诚实置信度） · 只读适配器 · 单帧强引用轮换 MonitorService</text>
    <line x1="410" y1="284" x2="410" y2="302" stroke="var(--accent)" stroke-width="1.8"/>
    <polygon points="405,298 415,298 410,305" fill="var(--accent)"/>
    <rect x="24" y="306" width="376" height="76" rx="12" fill="var(--bg-subtle)" stroke="var(--border-strong)" stroke-width="1.3"/>
    <text x="212" y="331" text-anchor="middle" fill="var(--accent)" font-size="12" font-weight="700">Layer 1 · vms.vision（视觉与有界 OCR）</text>
    <text x="212" y="351" text-anchor="middle" fill="var(--text-secondary)" font-size="10.5">Canonical RGB · dHash64 · 向量化 NCC 模板匹配</text>
    <text x="212" y="369" text-anchor="middle" fill="var(--text-secondary)" font-size="10.5">有界 RapidOCR · 多带 ROI 逆映射 · CaptureSource</text>
    <rect x="420" y="306" width="376" height="76" rx="12" fill="var(--bg-subtle)" stroke="var(--border-strong)" stroke-width="1.3"/>
    <text x="608" y="331" text-anchor="middle" fill="var(--accent)" font-size="12" font-weight="700">Layer 0 · vms.common（公共基础设施）</text>
    <text x="608" y="351" text-anchor="middle" fill="var(--text-secondary)" font-size="10.5">CoordinateTransformer 防二次缩放 · 追加式日志</text>
    <text x="608" y="369" text-anchor="middle" fill="var(--text-secondary)" font-size="10.5">TaskWatchdog · 异常截图哈希归档 · 状态追踪器</text>
  </svg>
  <p class="diagram-caption">图 1：Vision Monitor Suite 的 6 层严格单向无环（DAG）架构与职责边界（AST 静态验环保证零回边）</p>
</div>

### 3.1 三个核心技术决策

1. **多带 ROI 纵向拼接 + Y 坐标精确逆映射 + 双通道全屏兜底**
   多数监控画面的核心文字只落在顶部状态栏、中部提示区与底部栏。`FrameAnalyzer` 先裁剪有效 ROI 条带并纵向拼接送入 RapidOCR，识别完成后按条带偏移把文本框 Y 坐标精确逆映射回原图坐标系；仅当配置规则下首次识别仍为 `UNKNOWN` 且 ROI 未命中要素时，才触发一次全屏 OCR 兜底，兼顾速度与召回率。
2. **带底层自检的 ONNX 有界线程初始化（`create_bounded_rapidocr`）**
   即便外层传入线程参数，推理库升级后仍可能静默退化为 `intra_op_num_threads=0`（瞬间吃满全核 CPU）。因此在初始化后反向读取底层 `SessionOptions`，把限制是否真正生效显式打标暴露给监控层：
   ```python
   checked_ok, act_intra, act_inter = verify_rapidocr_thread_bounds(ocr, max_intra=max_allowed_intra)
   if ocr is None or not checked_ok:
       # 若原生参数不被支持，采用作用域限定方式注入受控 SessionOptions 后立即恢复原类
       ...
   ocr.bounded_ok = bool(checked_ok)
   ocr.actual_intra_threads = act_intra
   ocr.actual_inter_threads = act_inter
   ```
3. **单帧强引用上限 = 1 的快照轮换与零硬编码规则注入**
   核心源码 `src/vms/` 不含任何具体窗口名、进程名或业务关键词，状态判定通过 JSON 的 `state_rules` 或外部 `StateEvaluator` 注入；采样服务在写入新快照前主动释放历史队列里全部大图像引用，确保长时间监控不 OOM：
   ```python
   def collect_once(self) -> MonitorSnapshot:
       """采集单次快照，清空历史帧大数组强引用，避免长稳运行 OOM。"""
       snap = self._collector_fn()
       with self._lock:
           if self._latest_snapshot is not None and self._latest_snapshot is not snap:
               self._latest_snapshot.latest_frame = None
           for old_snap in self._history:
               if old_snap is not snap:
                   old_snap.latest_frame = None
           self._history.append(snap)
           self._latest_snapshot = snap
           history_copy = list(self._history)

       self._persist_snapshot_jsonl(snap)
       if self._diagnostic_engine is not None:
           self._diagnostic_engine.evaluate(snap, history=history_copy)
       return snap
   ```

---

## 4. 踩坑记录、止损决策与工程解法

| 问题现象 / 关键节点 | 根因定位 | 最终决策与解决方式 |
| --- | --- | --- |
| **实机推进触发 ACE 检测警告** | 游戏反作弊系统对客户端运行环境与自动化交互行为存在严格风控检测 | **不绕过、不对抗反作弊**：出于账号与系统安全主动中止客户端自动化开发，剥离出纯只读、非侵入式视觉监控通用底座 |
| **30 分钟内存暴涨 30 倍（27.51MB → 831.78MB）** | 分析缓存、监控历史队列、诊断写盘各自持有高分屏原始帧数组强引用 | 缓存与预览一律压缩为 `<=480×270` RGB 缩略图；`MonitorService` 采样前主动置空旧快照 `latest_frame`；编码落盘后显式 `del buf` |
| **RGB 与 BGR 通道混用及 `QImage` 悬空指针风险** | `cv2.imdecode` 默认 BGR，而 `QImage.Format_RGB888` 期望 RGB，且直接传 `rgb.data` 在 NumPy GC 后易崩 | 全库统一以 `(H, W, 3)` **RGB** 为内部标准格式；仅在写出 PNG 前显式 `RGB->BGR`；Qt 侧统一执行 `QImage(...).copy()` |
| **重构突发包级循环导入 (`ImportError`)** | `vms.monitor.__init__` 重导出了依赖诊断层的 `soak_runner`，而诊断引擎反向依赖 `monitor.snapshot` | 将 `soak_runner.py` 上提至 Layer 4 独立编排层，并常驻基于 Python `ast` 的零循环依赖测试门禁 |
| **磁盘异常静默吞错与帧号类型冲突** | 原写盘异常直接 `except: pass` 掩盖故障；快照模型假设 `frame_id` 必为纯整数，不兼容哈希帧编号 | 日志器与诊断引擎全部增加可观测错误计数器（`write_errors` / `persist_error_count`）；`frame_id` 兼容 `Union[int, str]` |
| **精简环境无 `mss` 且高分屏坐标偏移** | 缺少高速截屏库 `mss` 时初始化报错；Windows DPI 缩放易导致客户区坐标被二次缩放 | 捕获 `ImportError` 自动优雅降级至 `PIL.ImageGrab`；采集器初始化显式启用 Per-Monitor DPI 感知并增加防二次缩放保护 |

---

## 5. 复盘与后续方向

从结果看，最初的客户端自动化设想因为 **ACE 安全检测警告** 半途封存，是一个没有走到终点的实验；但站在软件工程视角，这次及时刹车和抽离重构留下的收获反而比硬跑通一个脚本扎实得多：

1. **清楚边界、果断止损也是工程判断力**：遇到反作弊与系统安全红线时，最合理的做法不是硬怼对抗，而是立刻停手，把完全不触及风险红线的通用技术资产抽离保全。
2. **用自动化测试门禁把底层质量做厚**：AST 无环校验、10 场景故障注入、500 轮强引用压测、多分辨率离线样本回放与 offscreen PySide6 生命周期测试，在重构期提前抓出了循环依赖、静默吞错与边界丢要素等隐藏缺陷。
3. **后续合法合规扩展计划**：未来可将 `Vision Monitor Suite` 复用到本地应用巡检、桌面 UI 自动化测试观测与日志诊断场景中，补充 `config/presets/*.json` 规则模板并按需接入只读 `Windows Graphics Capture` 采集后端。
