---
title: "Cursor Studio：本地离线角色动态鼠标指针工坊（v1.0.0rc10）"
cardCover: "/images/cursor-studio/card.svg"
cardTitle: "Cursor Studio"
cardSummary: "一张角色图离线生成 17 态 Windows .ani / macOS .cape 动态指针、表情包与静态展板。"
summary: "开源、离线、纯 CPU 运行的角色动态鼠标指针与透明表情包制作工坊：仅凭 Pillow + NumPy 与自研 MotionRig v5 引擎，即可将一张角色图制作为 17 态 Windows .ani、macOS Mousecape .cape、透明 PNG/GIF 表情包与独立离线展板，已完成 216/216 回归测试与 Windows 免安装便携版构建。"
date: 2026-12-27
status: "持续迭代"
category: "Web 与工具"
techStack:
  - "Python 3.10+"
  - "Pillow / NumPy"
  - "MotionRig v5"
  - "Windows .ani / macOS .cape"
  - "Local Web UI"
  - "PyInstaller"
highlights:
  - "本地零门槛离线制作：核心仅依赖 Pillow 与 NumPy，无需账号、API Key、Node.js 或独显，纯 CPU 将一张角色图生成 17 态动态指针与透明表情包"
  - "自研 MotionRig v5 动画编辑器：支持关键点估计与手动校正、区域画笔保护道具、40 种动作 + 5 种模式 + 25 种装饰特效 + 8 种指针风格及逐帧 APNG 实时试播"
  - "发行级工程验收：216/216 pytest 全绿，187/187 .ani 与 WinAPI 内存加载/热点全过，打包 29.29 MiB 免安装 Windows x64 便携版且实现零隐私泄漏"
featured: true
repoUrl: "https://github.com/Rewind114/cursor-studio"
cover: "/images/cursor-studio/cover.svg"
draft: false
---

## 1. 项目定位与核心能力

想把喜欢的角色图变成一套在桌面上会轻轻眨眼、帮助时冒出问号、忙碌时慌张张望的动态鼠标指针，过去往往需要在多个软件间手工逐帧抠图、换算多档 DPI 热点再分别打包 Windows 与 macOS 格式。

**Cursor Studio** 就是为了把这条链路压缩成「**一张图、五步走、全离线**」的开源桌面工坊：

- **默认免费全离线（`manual` 模式）**：核心运行仅依赖 `Pillow` 与 `NumPy`，在普通 CPU 本机浏览器中打开本地工作台即可完成抠图、姿态动画、热点检查与打包，**无需账号、无需 API Key、无需 Node.js，也不会私自上传任何作品素材**。
- **一次制作，四类交付物**：同步输出 **Windows 17 态 7 档分辨率 `.ani` 主题包**（附事务性安装与还原脚本）、**macOS Mousecape `.cape` 主题**（15 态映射 44 个 Apple 光标标识）、**17 态透明 PNG / 循环 GIF 表情包**，以及无需启动服务即可分享预览的**独立静态 HTML 离线展板**。
- **内置 5 款原创 MIT 协议示例角色**：晴空小狐（Sunny Fox）、星尘小机（PixelBot）、青岚小灵（Misty Leaf）、水墨雀（Ink Finch）与像素兔（Bit Bunny），打开即可直接体验全流程。

---

## 2. 工作台界面与原创角色实机画廊

以下 4 张均为 `Cursor Studio v1.0.0rc10` 本地工作台与离线渲染管线的真实截图，点击任意图片可查看原图。

<figure class="shot-card" style="margin: 1.4em 0;">
  <a href="/images/cursor-studio/workbench-home.png" target="_blank" rel="noreferrer">
    <img src="/images/cursor-studio/workbench-home.png" alt="Cursor Studio 本地工作台首页：选图入口、中英双语切换与五款原创内置角色示例" loading="lazy" style="max-height: 490px;" />
  </a>
  <figcaption><strong>本地工作台首页</strong>：极简单图拖拽/粘贴入口，支持「我的作品」搜索收藏与中英双语即时切换；右侧提供 5 款原创角色一键试用示例，全部默认在本机处理、无需登录。</figcaption>
</figure>

<figure class="shot-card" style="margin: 1.4em 0;">
  <a href="/images/cursor-studio/before-after.png" target="_blank" rel="noreferrer">
    <img src="/images/cursor-studio/before-after.png" alt="五款原创角色从单张参考图到多态动态指针及透明表情包对比展示" loading="lazy" style="max-height: 520px;" />
  </a>
  <figcaption><strong>五款原创角色单图产出对比</strong>：涵盖 Q 版粗线、科技像素、扁平清新、水墨笔触与霓虹像素 5 种画风，每套自动合成指针主体、状态装饰与配套透明 PNG/GIF 表情包。</figcaption>
</figure>

<div class="shot-grid">
  <figure class="shot-card">
    <a href="/images/cursor-studio/workbench-eye-editor.png" target="_blank" rel="noreferrer">
      <img src="/images/cursor-studio/workbench-eye-editor.png" alt="MotionRig v5 动画与眼神编辑器：24帧逐帧播放、40种动作、装饰特效与画笔调节" loading="lazy" />
    </a>
    <figcaption><strong>MotionRig v5 动画编辑器</strong>：支持 17 态单选逐帧试播（24 帧循环）、动作风格/人物动作/装饰/眼神/幅度调节、撤销重做，并可展开「调整人物动作」手动标定关键点或用画笔保护道具与固定区。</figcaption>
  </figure>
  <figure class="shot-card">
    <a href="/images/cursor-studio/workbench-export.png" target="_blank" rel="noreferrer">
      <img src="/images/cursor-studio/workbench-export.png" alt="五步门禁打包与导出界面：离线展板、Windows主题包与macOS多档.cape下载" loading="lazy" />
    </a>
    <figcaption><strong>五步人工门禁与双平台打包页</strong>：顶部进度条严格约束「设计 → 试做 → 静态 → 动画 → 下载」审核状态，一键导出校验后的离线展板、Windows 完整主题包与 macOS A–E 五档 <code>.cape</code> 主题。</figcaption>
  </figure>
</div>

---

## 3. 核心架构与三大工程设计亮点

CLI、免安装便携版 `CursorStudio.exe` 与本地 Web 工作台共用同一套 Python 服务内核，确保命令行批量构建与图形化编辑的行为和校验规则完全一致：

<div class="diagram-card">
  <svg viewBox="0 0 820 356" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Cursor Studio 本地工作台、MotionRig v5 引擎与双平台校验架构图">
    <rect x="12" y="14" width="234" height="328" rx="14" fill="var(--bg-subtle)" stroke="var(--border-strong)" stroke-width="1.5"/>
    <text x="129" y="42" text-anchor="middle" fill="var(--accent)" font-size="13" font-weight="700">入口层与本地安全边界</text>
    <rect x="28" y="62" width="202" height="68" rx="10" fill="var(--bg-elevated)" stroke="var(--border)"/>
    <text x="129" y="86" text-anchor="middle" fill="var(--text)" font-size="12" font-weight="600">CLI / 便携版 EXE</text>
    <text x="129" y="106" text-anchor="middle" fill="var(--text-secondary)" font-size="10.5">cli.py · portable_app.py</text>
    <text x="129" y="122" text-anchor="middle" fill="var(--text-secondary)" font-size="10.5">单实例复用 · 端口自动回退</text>
    <rect x="28" y="144" width="202" height="84" rx="10" fill="var(--accent-soft)" stroke="var(--accent)" stroke-opacity="0.52"/>
    <text x="129" y="168" text-anchor="middle" fill="var(--accent-soft-text)" font-size="12" font-weight="700">Loopback Web 工作台</text>
    <text x="129" y="188" text-anchor="middle" fill="var(--text-secondary)" font-size="10.5">Host/Origin + 会话 Token CSRF</text>
    <text x="129" y="205" text-anchor="middle" fill="var(--text-secondary)" font-size="10.5">48MB / 40MP 解压炸弹上限</text>
    <text x="129" y="222" text-anchor="middle" fill="var(--text-secondary)" font-size="10.5">零 Node.js · 中英双语 i18n</text>
    <rect x="28" y="242" width="202" height="82" rx="10" fill="var(--bg-elevated)" stroke="var(--border)"/>
    <text x="129" y="266" text-anchor="middle" fill="var(--text)" font-size="12" font-weight="600">作品库与私有备份</text>
    <text x="129" y="286" text-anchor="middle" fill="var(--text-secondary)" font-size="10.5">services/library.py</text>
    <text x="129" y="304" text-anchor="middle" fill="var(--text-secondary)" font-size="10.5">搜索 · 收藏 · 源码 ZIP 备份</text>
    <line x1="246" y1="178" x2="280" y2="178" stroke="var(--accent)" stroke-width="2"/>
    <polygon points="276,173 286,178 276,183" fill="var(--accent)"/>
    <rect x="288" y="14" width="244" height="328" rx="14" fill="var(--bg-subtle)" stroke="var(--accent)" stroke-opacity="0.58" stroke-width="1.5"/>
    <text x="410" y="42" text-anchor="middle" fill="var(--accent)" font-size="13" font-weight="700">StudioService 与动画引擎</text>
    <rect x="304" y="62" width="212" height="72" rx="10" fill="var(--bg-elevated)" stroke="var(--accent)" stroke-opacity="0.48"/>
    <text x="410" y="86" text-anchor="middle" fill="var(--text)" font-size="12" font-weight="700">ProjectManifest 五步门禁</text>
    <text x="410" y="106" text-anchor="middle" fill="var(--text-secondary)" font-size="10.5">init → pilot → static → anim</text>
    <text x="410" y="123" text-anchor="middle" fill="var(--accent)" font-size="10.5" font-weight="600">修订指纹隔离增量缓存与回滚</text>
    <rect x="304" y="148" width="212" height="82" rx="10" fill="var(--accent-soft)" stroke="var(--accent)" stroke-opacity="0.52"/>
    <text x="410" y="172" text-anchor="middle" fill="var(--accent-soft-text)" font-size="12" font-weight="700">MotionRig v5 变形与眼神</text>
    <text x="410" y="192" text-anchor="middle" fill="var(--text-secondary)" font-size="10.5">周期位移网格 · 关键点与区域画笔</text>
    <text x="410" y="209" text-anchor="middle" fill="var(--text-secondary)" font-size="10.5">40 动作 · 25 特效 · 双眼眨眼决策</text>
    <text x="410" y="224" text-anchor="middle" fill="var(--text-secondary)" font-size="10.5">内存实时 APNG 试播预览</text>
    <rect x="304" y="244" width="212" height="80" rx="10" fill="var(--bg-elevated)" stroke="var(--border)"/>
    <text x="410" y="268" text-anchor="middle" fill="var(--text)" font-size="12" font-weight="600">抠图拼图与指针合成</text>
    <text x="410" y="288" text-anchor="middle" fill="var(--text-secondary)" font-size="10.5">底色清理 · 多规格拼图裁切校验</text>
    <text x="410" y="306" text-anchor="middle" fill="var(--text-secondary)" font-size="10.5">8 种指针风格 · 热点独立锁定</text>
    <line x1="532" y1="178" x2="566" y2="178" stroke="var(--accent)" stroke-width="2"/>
    <polygon points="562,173 572,178 562,183" fill="var(--accent)"/>
    <rect x="574" y="14" width="234" height="328" rx="14" fill="var(--bg-subtle)" stroke="var(--border-strong)" stroke-width="1.5"/>
    <text x="691" y="42" text-anchor="middle" fill="var(--accent)" font-size="13" font-weight="700">双平台打包与三级验收</text>
    <rect x="590" y="62" width="202" height="68" rx="10" fill="var(--bg-elevated)" stroke="var(--border)"/>
    <text x="691" y="86" text-anchor="middle" fill="var(--text)" font-size="12" font-weight="600">Windows .ani 主题包</text>
    <text x="691" y="106" text-anchor="middle" fill="var(--text-secondary)" font-size="10.5">17 态 × 7 档 PNG-in-CUR</text>
    <text x="691" y="122" text-anchor="middle" fill="var(--text-secondary)" font-size="10.5">Install/Restore 事务备份回滚</text>
    <rect x="590" y="144" width="202" height="68" rx="10" fill="var(--bg-elevated)" stroke="var(--border)"/>
    <text x="691" y="168" text-anchor="middle" fill="var(--text)" font-size="12" font-weight="600">macOS .cape 与表情包</text>
    <text x="691" y="188" text-anchor="middle" fill="var(--text-secondary)" font-size="10.5">15 态 → 44 Apple ID 映射</text>
    <text x="691" y="204" text-anchor="middle" fill="var(--text-secondary)" font-size="10.5">17 态透明 PNG/GIF + 离线展板</text>
    <rect x="590" y="226" width="202" height="98" rx="10" fill="var(--bg-elevated)" stroke="var(--accent)" stroke-opacity="0.48"/>
    <text x="691" y="250" text-anchor="middle" fill="var(--text)" font-size="12" font-weight="700">三级离线自动化核验</text>
    <text x="691" y="270" text-anchor="middle" fill="var(--text-secondary)" font-size="10.5">结构与 65,176 PNG CRC32</text>
    <text x="691" y="288" text-anchor="middle" fill="var(--text-secondary)" font-size="10.5">WinAPI 内存加载与热点实测</text>
    <text x="691" y="306" text-anchor="middle" fill="var(--accent)" font-size="10.5" font-weight="600">全程不触碰本机鼠标与注册表</text>
  </svg>
  <p class="diagram-caption">图 1：Cursor Studio 从本地安全边界、MotionRig v5 渲染引擎到双平台打包与 WinAPI 校验的完整架构</p>
</div>

### 3.1 三个核心技术突破

1. **MotionRig v5 锚定变形网格与热点解耦**：
   相比早期的简单整体缩放/位移，`core/rig.py` + `core/motion.py` 从透明通道轮廓估计人体关键点，通过周期性位移网格驱动 40 种动作（如呼吸、耸肩、挥手、翻页感），并以斜率限制抑制过度扭曲；用户可用区域画笔标记发梢随动区、道具保护区（区内共享统一刚体位移防止道具变形）与固定区。更重要的是，**指针点击热点独立锁定在指针局部坐标系中**，角色再怎么晃动也不会漂移点击落点。
2. **五阶段人工审核门禁与修订版指纹**：
   作品状态沿 `init → planned → pilot → static → animated → packaged` 严格推进，每个审核门禁（Gate 1–4）绑定具体设计或引擎版本的修订指纹（`ANIMATION_ENGINE_VERSION` 与包版本解耦）：修改动画参数不会导致已确认的静态图失效，而引擎升级则会精准标出过期预览提醒复查，彻底杜绝脏缓存导出。
3. **本地零信任防护与事务性 Windows 安装还原**：
   本地工作台默认仅绑定环回地址，写接口强制校验 `Host`/`Origin`/`Referer`/`Sec-Fetch-Site` 与单会话 `X-Cursor-Studio-Token`，并对上传体积（48 MB）与解压像素（40 MP）设防；如用户主动启用可选 CLI 远端适配器，传输参考图（`--confirm-upload`）与付费调用（`--confirm-paid`）采用双授权分离。Windows 主题包内置 SHA-256 预检与 `%LOCALAPPDATA%\CursorStudio\backup_previous_cursors.json` 注册表备份，异常时可原子回滚。

---

## 4. `v1.0.0rc10` 实测验收基线与发行矩阵

在从 `rc1` 演进至 `1.0.0rc10` 的过程中，本轮候选版已完成独立干净公开镜像库同步（157 个公开文件、与开发库 Git 树哈希逐字节一致）和全量发行前审计：

| 验收维度 | 实测结果 | 关键量化证据 |
| --- | --- | --- |
| **全量自动化回归** | **PASS** | Python 3.13.1 下 **`216 / 216`** `pytest` 全绿（0 失败，0 跳过） |
| **隐私与公开库隔离审计** | **PASS** | **0 密钥、0 本机绝对路径、0 失效文档链接**；私人作品与内部验收文档 100% 隔离 |
| **双平台样包深度校验** | **PASS** | **187/187** `.ani`、**2,694** 动画帧、**18,858** 分辨率层级、**65,176** PNG CRC32、**10/10** `.cape`、**187/187** WinAPI 内存加载与热点全通过 |
| **源码包与 Wheel 独立验证** | **PASS** | 干净 Git 快照构建 `sdist` → `wheel`，`audit_dist.py` 0 泄漏，纯核心依赖空虚拟环境安装自检通过 |
| **Windows 便携版极限路径冒烟** | **PASS** | 解压至含中文、空格与单引号的目录实机运行 `CursorStudio.exe`，`--check-resources`、`/api/health`、`/api/meta`（8 风格）、`/api/style-preview` 及带令牌优雅退出与锁清理全通过 |

### 已构建完成并逐字节校验 SHA-256 的 6 项发行产物

| 发行文件 | 体积 | 定位说明 |
| --- | ---: | --- |
| `Cursor-Studio-v1.0.0rc10-Windows-x64.zip` | 29.29 MiB | **Windows x64 免安装便携版**（内置 Python/Pillow/NumPy，双击即用） |
| `Cursor-Studio-v1.0.0rc10-Demo-Themes.zip` | 357.88 MiB | 5 款原创内置角色全档位成品鼠标主题包 |
| `Cursor-Studio-v1.0.0rc10-Gallery.zip` | 24.98 MiB | 独立静态 HTML 离线演示展板（无需起服务） |
| `cursor_studio-1.0.0rc10-py3-none-any.whl` | 2.07 MiB | Python 3.10+ Wheel 分发包 |
| `cursor_studio-1.0.0rc10.tar.gz` | 4.50 MiB | Python 源码分发包（sdist） |
| `SHA256SUMS.release` | 521 B | 上述 5 份发行产物的完整 SHA-256 校验清单 |

---

## 5. 演进历程与下一步计划

从 `rc1` 确立开放式 `manual` 优先流与五步门禁，到 `rc6` 落地免安装便携版 EXE、中英双语 i18n 与环回安全加固，再到 `rc8–rc10` 迭代出 **MotionRig v5 动画引擎、8 种指针风格、素材清理预览、作品库备份与独立离线展板**，项目已经打磨出完整的个人开源产品形态。

**下一步迈向 `v1.0.0` 正式版**：
- [ ] 完成 GitHub 公开仓库推送与 `v1.0.0rc10` Pre-release 正式上架，并在本页补充公开仓库与下载直链；
- [ ] 补齐 Windows 实机 `Install.bat` / `Restore.bat` 全流程实测与 macOS Mousecape 实机播放验收；
- [ ] 持续扩充姿势提示词库与社区常见异常素材的自动纠偏规则。
