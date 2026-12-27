---
title: "智澜云枢 · 智慧水利可视化决策大屏（挑战杯项目）"
cardCover: "/images/zhilan-yunshu-smart-water/pixel.png"
cardTitle: "智澜云枢 · 智慧水利大屏"
cardSummary: "在一张海口地图上联动查看供需预测、区域用水、资源配置和洪水预警。"
summary: "挑战杯项目「智澜云枢——基于多重算法与综合治理的协同配置」的交互式智慧水利可视化平台：以 1920×1080 全屏高德 GIS 地图为底座，落地供需水预测、海口四区空间联动、常规/非常规水协同配置优选与南渡江松涛水库洪水 AI 预警四大业务舱。"
date: 2025-06-09
updatedDate: 2026-12-13
status: "已完成"
category: "数据可视化"
techStack:
  - "Axure RP 11"
  - "AMap JS API"
  - "Axhub Charts"
  - "Lottie / DataV"
  - "GIS 空间联动"
  - "智慧水利大屏"
highlights:
  - "在挑战杯团队中核心负责智慧水利可视化平台搭建，将供需水预测与水资源协同配置算法成果转化为 1920×1080 可实时交互的 Web 决策大屏"
  - "集成高德地图（海口市实时地理底图）与海口四区矢量雷达小地图，实现美兰、琼山、龙华、秀英四区点击高亮与 12 个月供需水明细动态联动"
  - "完整呈现 95% 与 75% 保证率水平对比、区间 TOPSIS 推荐方案评价（系统协调度 0.990 / 非常规水占比 36.0%）及南渡江松涛水库实时轮播与 2026 洪水 AI 情景预警"
featured: true
cover: "/images/zhilan-yunshu-smart-water/cover.svg"
draft: false
---

## 1. 挑战杯项目背景与我的职责定位

「**智澜云枢——基于多重算法与综合治理的协同配置**」是我参与的一项挑战杯跨学科竞赛项目，聚焦区域水资源时空分布不均、非常规水资源利用率偏低、多部门数据孤岛以及汛期洪水预警滞后等行业痛点。

在团队分工中，算法组负责攻关三大核心模型：

1. **供需水量区间预测**：基于非支配遗传算法与分数阶反向累加灰色模型（NSGA-II-FORAGM），在贫信息、小样本且具震荡性的用水序列下抑制过拟合，输出 2025 / 2030 规划期供需水预测。
2. **常规与非常规水资源协同配置**：结合非合作博弈、合作博弈与权力指数法构建三层协同配置模型（INHCAM），再通过区间分层多目标遗传算法与改进区间 TOPSIS 法完成最优配置方案优选。
3. **AI 驱动洪水监测与情景推演**：融合深度学习时序分析、强化学习与水文产流机理，对南渡江松涛水库开展水位演进与极端台风降雨情景预警。

而我核心负责的是**智慧水利可视化平台（Web 交互大屏）的从零搭建与集成落地**——如何把晦涩的多目标区间数字、五水源/五行业矩阵与水库预警推演，转化为评委和水利决策者在 `1920×1080` 大屏上一眼看懂、现场点得动的交互式可视化驾驶舱。

> 本页展示的全部截图与模块结构均来自团队自研大屏交付产物（模块化拆分为 `供需水插件.rp`、`地图.rp`，最终在 `六月九日大屏.rp` 集成并导出独立可运行的 `页面_智慧水利大屏.html`），已排除前期调研参考的第三方大屏模板素材。

---

## 2. 实机运行效果画廊（1920×1080）

以下 4 张截图均为大屏导出后的独立 Web 工程在浏览器 `1920×1080` 原生画布下的真实运行画面，点击任意截图可查看高清原图。

<figure class="shot-card" style="margin: 1.4em 0;">
  <a href="/images/zhilan-yunshu-smart-water/01-supply-forecast.png" target="_blank" rel="noreferrer">
    <img src="/images/zhilan-yunshu-smart-water/01-supply-forecast.png" alt="智澜云枢智能水利大屏：供水预测与海口市高德实时地图底图" loading="lazy" style="max-height: 490px;" />
  </a>
  <figcaption><strong>业务舱 ① · 供水预测与全屏 GIS 驾驶舱</strong>：顶部集成实时数字时钟与天气 HUD，底层为可缩放拖拽的海口市高德地图，左侧以 Axhub 双折线对比 2025 年与 2030 年五大水源（地表水、地下水、矿井水、雨水、再生水）供水趋势，下方联动展示 1–12 月各区供水明细表，右上角搭载海口四区暗青色雷达小地图。</figcaption>
</figure>

<div class="shot-grid">
  <figure class="shot-card">
    <a href="/images/zhilan-yunshu-smart-water/02-demand-district-linkage.png" target="_blank" rel="noreferrer">
      <img src="/images/zhilan-yunshu-smart-water/02-demand-district-linkage.png" alt="用水预测视图：点击海口四区小地图琼山区高亮联动刷新产业用水明细" loading="lazy" />
    </a>
    <figcaption><strong>业务舱 ② · 用水预测与海口四区空间联动</strong>：点击右上角小地图中的 <code>琼山区</code>，该区行政多边形即时高亮为亮青蓝，左侧 1–12 月各产业（农业、工业、生活、三产、生态）用水明细表同步切换为琼山区数据。</figcaption>
  </figure>
  <figure class="shot-card">
    <a href="/images/zhilan-yunshu-smart-water/03-water-allocation.png" target="_blank" rel="noreferrer">
      <img src="/images/zhilan-yunshu-smart-water/03-water-allocation.png" alt="水资源配置推荐方案：95%与75%保证率水平切换及详情分析指标" loading="lazy" />
    </a>
    <figcaption><strong>业务舱 ③ · 常规与非常规水协同配置优选</strong>：支持一键切换 <code>95%</code>（枯水）与 <code>75%</code>（平水）保证率水平，实时对比各行业缺水率；点击 <code>详情分析</code> 展开区间 TOPSIS 综合评价指标，底部配有数据状态全息指示底座。</figcaption>
  </figure>
</div>

<figure class="shot-card" style="margin: 1.4em 0;">
  <a href="/images/zhilan-yunshu-smart-water/04-flood-monitoring.png" target="_blank" rel="noreferrer">
    <img src="/images/zhilan-yunshu-smart-water/04-flood-monitoring.png" alt="洪水监测视图：南渡江松涛水库实时轮播监测与洪水AI智能预测" loading="lazy" style="max-height: 490px;" />
  </a>
  <figcaption><strong>业务舱 ④ · 南渡江松涛水库洪水监测与 AI 预测</strong>：顶部展示松涛水库工程基线（库容 33.45 亿 m³，100 年一遇防洪标准）与自动轮播的库水位/蓄水量/入库流量监测表，下方集成基于 IPCC 气候模型与海南 30 年台风降雨统计的 2026 年洪水情景水位预警，辅以 Lottie 与 DataV 雷达动效。</figcaption>
</figure>

---

## 3. 平台整体架构与交互状态机设计

为了让大屏在挑战杯路演现场既具备高视觉冲击力、又能顺畅响应评委任意点击下钻，我将整套可视化平台按「**算法数据映射层 → GIS 与动态渲染引擎 → 四大交互业务舱**」三层解耦搭建：

<div class="diagram-card">
  <svg viewBox="0 0 820 356" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="智澜云枢智慧水利可视化平台三层架构与状态机流转图">
    <rect x="12" y="14" width="234" height="328" rx="14" fill="var(--bg-subtle)" stroke="var(--border-strong)" stroke-width="1.5"/>
    <text x="129" y="42" text-anchor="middle" fill="var(--accent)" font-size="13" font-weight="700">团队多算法结果映射层</text>
    <rect x="28" y="62" width="202" height="72" rx="10" fill="var(--bg-elevated)" stroke="var(--border)"/>
    <text x="129" y="87" text-anchor="middle" fill="var(--text)" font-size="12" font-weight="600">NSGA-II 分数阶灰色预测</text>
    <text x="129" y="107" text-anchor="middle" fill="var(--text-secondary)" font-size="10.5">2025 vs 2030 供需水预测</text>
    <text x="129" y="124" text-anchor="middle" fill="var(--text-secondary)" font-size="10.5">5 水源 × 5 行业 × 12 月份</text>
    <rect x="28" y="150" width="202" height="76" rx="10" fill="var(--bg-elevated)" stroke="var(--border)"/>
    <text x="129" y="175" text-anchor="middle" fill="var(--text)" font-size="12" font-weight="600">INHCAM + 区间 TOPSIS</text>
    <text x="129" y="195" text-anchor="middle" fill="var(--text-secondary)" font-size="10.5">95% / 75% 保证率配水矩阵</text>
    <text x="129" y="212" text-anchor="middle" fill="var(--text-secondary)" font-size="10.5">经济 · COD · 协调度优选指标</text>
    <rect x="28" y="242" width="202" height="82" rx="10" fill="var(--bg-elevated)" stroke="var(--border)"/>
    <text x="129" y="267" text-anchor="middle" fill="var(--text)" font-size="12" font-weight="600">AI 混合洪水情景推演</text>
    <text x="129" y="287" text-anchor="middle" fill="var(--text-secondary)" font-size="10.5">松涛水库实时水位与入库流量</text>
    <text x="129" y="305" text-anchor="middle" fill="var(--text-secondary)" font-size="10.5">50 / 100 年一遇警戒水位预测</text>
    <line x1="246" y1="178" x2="280" y2="178" stroke="var(--accent)" stroke-width="2"/>
    <polygon points="276,173 286,178 276,183" fill="var(--accent)"/>
    <rect x="288" y="14" width="244" height="328" rx="14" fill="var(--bg-subtle)" stroke="var(--accent)" stroke-opacity="0.58" stroke-width="1.5"/>
    <text x="410" y="42" text-anchor="middle" fill="var(--accent)" font-size="13" font-weight="700">1920×1080 Web 交互渲染引擎</text>
    <rect x="304" y="62" width="212" height="72" rx="10" fill="var(--bg-elevated)" stroke="var(--accent)" stroke-opacity="0.52"/>
    <text x="410" y="86" text-anchor="middle" fill="var(--text)" font-size="12" font-weight="700">高德 GIS 实时地理底座</text>
    <text x="410" y="106" text-anchor="middle" fill="var(--text-secondary)" font-size="10.5">AMap JS API 注入海口实景底图</text>
    <text x="410" y="123" text-anchor="middle" fill="var(--accent)" font-size="10.5" font-weight="600">叠加海口四区矢量热区小地图</text>
    <rect x="304" y="150" width="212" height="76" rx="10" fill="var(--accent-soft)" stroke="var(--accent)" stroke-opacity="0.52"/>
    <text x="410" y="174" text-anchor="middle" fill="var(--accent-soft-text)" font-size="12" font-weight="700">20 态嵌套动态面板状态机</text>
    <text x="410" y="194" text-anchor="middle" fill="var(--text-secondary)" font-size="10.5">主视图 5 态 × 四区切换 8 态</text>
    <text x="410" y="212" text-anchor="middle" fill="var(--text-secondary)" font-size="10.5">轮播监控 · 收起面板全屏沉浸</text>
    <rect x="304" y="242" width="212" height="82" rx="10" fill="var(--bg-elevated)" stroke="var(--border)"/>
    <text x="410" y="266" text-anchor="middle" fill="var(--text)" font-size="12" font-weight="600">Axhub + Lottie / DataV 动效</text>
    <text x="410" y="286" text-anchor="middle" fill="var(--text-secondary)" font-size="10.5">中继器驱动折线图配置与数据解耦</text>
    <text x="410" y="305" text-anchor="middle" fill="var(--text-secondary)" font-size="10.5">实时时钟 · 天气 HUD · 雷达扫描</text>
    <line x1="532" y1="178" x2="566" y2="178" stroke="var(--accent)" stroke-width="2"/>
    <polygon points="562,173 572,178 562,183" fill="var(--accent)"/>
    <rect x="574" y="14" width="234" height="328" rx="14" fill="var(--bg-subtle)" stroke="var(--border-strong)" stroke-width="1.5"/>
    <text x="691" y="42" text-anchor="middle" fill="var(--accent)" font-size="13" font-weight="700">四大核心决策业务舱</text>
    <rect x="590" y="60" width="202" height="58" rx="10" fill="var(--bg-elevated)" stroke="var(--border)"/>
    <text x="691" y="84" text-anchor="middle" fill="var(--text)" font-size="12" font-weight="600">① 供水预测驾驶舱</text>
    <text x="691" y="103" text-anchor="middle" fill="var(--text-secondary)" font-size="10.5">五大水源趋势对比 + 分区月度表</text>
    <rect x="590" y="128" width="202" height="58" rx="10" fill="var(--bg-elevated)" stroke="var(--border)"/>
    <text x="691" y="152" text-anchor="middle" fill="var(--text)" font-size="12" font-weight="600">② 用水预测驾驶舱</text>
    <text x="691" y="171" text-anchor="middle" fill="var(--text-secondary)" font-size="10.5">五大产业需求走势 + 四区点选联动</text>
    <rect x="590" y="196" width="202" height="60" rx="10" fill="var(--bg-elevated)" stroke="var(--border)"/>
    <text x="691" y="220" text-anchor="middle" fill="var(--text)" font-size="12" font-weight="600">③ 非常规水协同配置舱</text>
    <text x="691" y="240" text-anchor="middle" fill="var(--text-secondary)" font-size="10.5">95%/75% 保证率切换 + 详情评价</text>
    <rect x="590" y="266" width="202" height="60" rx="10" fill="var(--bg-elevated)" stroke="var(--border)"/>
    <text x="691" y="290" text-anchor="middle" fill="var(--text)" font-size="12" font-weight="600">④ 松涛水库洪水监测舱</text>
    <text x="691" y="310" text-anchor="middle" fill="var(--text-secondary)" font-size="10.5">水情自动轮播 + 2026 AI 预警</text>
  </svg>
  <p class="diagram-caption">图 1：智澜云枢智慧水利可视化平台的数据映射、交互渲染引擎与四大业务舱架构</p>
</div>

---

## 4. 四大核心模块的数据落地与交互亮点

### 4.1 供水预测 & 用水预测：Axhub 中继器图表 + 海口四区空间联动

- **数据与图表解耦**：在供水与用水预测模块中，采用 Axhub Charts 的 `axhub-line-data` 与 `axhub-line-config` 双中继器机制加载动态折线图，清晰呈现 **2025 年（蓝线）与 2030 年（绿线）** 的跨年份横向对比——例如在用水预测中直观反映出 2030 年生活用水（约 50,000）与第三产业用水（约 57,000）相对 2025 年的显著抬升趋势。
- **分区空间热区联动**：右上角自绘海口市四区暗青色雷达小地图，并为 **美兰区、琼山区、龙华区、秀英区** 分别绑定独立行政边界高亮态与脉冲定位点；点击任意行政区，下方 1–12 月滚动数据表（单位：万立方米）立即无刷新切换为对应区域明细。例如：
  - **美兰区（1 月供水）**：地表水 `262`、地下水 `60`、雨水 `4`、再生水 `75`；
  - **琼山区（1 月供水）**：地表水 `380`、地下水 `95`、矿井水 `12`、雨水 `7`、再生水 `47`；
  - **琼山区（1 月产业用水）**：农业 `25`、工业 `15`、生活 `32`、三产 `18`、生态 `9`。

### 4.2 常规与非常规水协同配置：95% / 75% 保证率动态切换与区间 TOPSIS 优选

这是全平台最能体现挑战杯算法价值的交互模块。评委可以现场点击 **更改保证率水平**，在 **95%（枯水高保证率）** 与 **75%（平水保证率）** 两种情景之间切换，实时观察常规水与非常规水协同调配后各行业缺水率的变化：

| 用水部门 | 需水量 | 95% 常规供水 | 95% 非常规供水 | 95% 缺水率 (%) | 75% 常规供水 | 75% 非常规供水 | 75% 缺水率 (%) |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| 生活用水 | 1,911 | 1,911 | 0 | 0.00 | 1,911 | 0 | 0.00 |
| 农业用水 | 13,206 | 10,506 | 2,494 | 1.56 | 10,494 | 2,710 | 0.02 |
| 工业用水 | 12,426 | 6,141 | 4,829 | 11.72 | 7,410 | 4,613 | 3.24 |
| 三产用水 | 5,138 | 4,510 | 0 | 12.22 | 4,997 | 0 | 2.74 |
| 生态用水 | 989 | 0 | 989 | 0.00 | 0 | 989 | 0.00 |

可以看到：无论 95% 还是 75% 情景，**生活用水优先由常规水 100% 保障（缺水率 0）**，**生态用水由非常规水 100% 替代（缺水率 0）**，而高耗水的工业与农业部门通过引入非常规水源大幅压低了整体缺水风险。

点击 **详情分析** 按钮，进一步展开区间 TOPSIS 法给出的推荐配置方案综合评价：

| 评价维度 | 推荐方案实测输出 | 业务含义 |
| --- | --- | --- |
| 非常规水资源占比 | **0.360**（36.0%） | 显著提升再生水/雨水/矿井水在总供水结构中的占比 |
| 经济效益 | **25,180,472.2 万元** | 兼顾多部门产出效率与常规/非常规合作博弈补偿机制 |
| 缺水量 | **3,420 × 10⁴ m³** | 两阶段随机规划下控制在可承受缺水红线内 |
| COD 排放量 | **317,245.0 kg** | 严格纳入污染物排放约束，保障流域水生态目标 |
| 系统协调度 | **0.990** | 接近 1.0，表征管理者、供水与用水三方利益高度协同 |
| 区间评价参考值 | **0.127** | 区间 TOPSIS 排序最优贴近度参考指标 |

### 4.3 南渡江 · 松涛水库洪水监测与 2026 AI 情景预警

面向海南防汛防台风实际场景，第四业务舱聚焦海南省最大水利枢纽——**南渡江 · 松涛水库**（总库容 **33.45 亿 m³**，设计防洪标准 **100 年一遇**）：

- **自动无缝轮播水情表**：以动态面板轮播机制持续滚动展示每日监测记录（如 `2025-01-01` 库水位 `170.23 m`、蓄水量 `19.85 百万 m³`、入库流量 `85` 至 `2025-01-10` 库水位 `169.95 m`、蓄水量 `19.27 百万 m³`、入库流量 `60`），模拟真实调度中心大屏的实时数据流观感。
- **AI 气候与极端洪水水位情景推演**：结合 IPCC 气候模型（2026 年处于厄尔尼诺-拉尼娜周期转换期）与海南省气象局近 30 年统计规律（年均降雨量增长约 5%、台风登陆频率每 10 年增加 0.8 次），给出两档定量预警水位：
  - **最可能情景（50 年一遇降雨）**：预测洪水水位 `184.8 ± 0.3 m`（吴淞高程）；
  - **极端情景（100 年一遇 / 类 2014 年威马逊台风，24 小时降雨 400 mm 以上）**：预测水位升至 `186.2 ± 0.5 m`，距离水库设计上限 `187 m` 仅一步之遥，辅助防汛部门提前开展预泄调度。

---

## 5. 搭建过程中的工程细节与复盘

### 5.1 平台搭建里的 3 个关键实现技巧

1. **先分模块原型攻坚，再总装集成**：没有把所有组件堆进单一画布蛮干，而是先分别独立打磨 `供需水插件.rp`（验证 Axhub 中继器与保证率切换逻辑）和 `地图.rp`（验证高德 JS API 注入与四区交互热区），稳定后再合并总装到 `六月九日大屏.rp` 导出静态 Web 包，大大降低了后期调试与排错成本。
2. **动态脚本注入真实 GIS 地图**：通过前端脚本定位页面画布容器 `[data-label=container]`，动态挂载高德地图 JS API（中心点定位于海口 `[110.348168, 20.020924]`，`zoom: 12`，叠加 `AMap.ToolBar` 控件），让大屏底层不再是死板的静态底图，而是真正可拖拽、可无级缩放的实时电子地图；同时左下角提供 **收起面板** 按钮，随时一键收拢数据浮层进入纯净地图视口。
3. **沉浸式大屏氛围与路演适配**：围绕 `1920×1080` 全高清投影比例设计深蓝科技顶栏、实时动态时钟（`年-月-日 时:分:秒`）、海口天气卡片以及右下角透明青色雷达扫描动效，配合左侧半透明浮层，让业务数据与地理空间关系同屏可读。

### 5.2 复盘反思与后续工程化演进方向

回头审视这套在挑战杯紧迫周期内赶工落地的可视化平台，也有 3 处非常清晰的工程迭代空间：

1. **从竞赛交互原型走向真后端实时驱动**：当前大屏通过 Axure 导出静态 Web 工程与中继器承接算法离线计算结果，最适合竞赛答辩演示；若推向真实水利生产环境，下一步应按团队规划的 **Vue + ECharts + Django REST / WebSockets** 架构重构，打通水文传感器与 Python 算法服务的实时推送闭环。
2. **弱网与完全离线环境兜底**：本次实机复盘检查控制台日志时发现，外部 CDN 数字字体（`DIN_Alternate.otf`）存在跨域报错（好在已平滑降级为系统字体），且高德底图依赖公网瓦片；后续打包演示版时应将字体、Lottie JSON 与离线瓦片全部本地化内联，避免答辩现场无网翻车。
3. **地图与悬浮层对比度精细化**：亮色默认高德道路底图叠加半透明磨砂面板时，部分密集道路文字会轻微穿透表格背景；切换为高德深色暗夜地图样式（`amap://styles/darkblue`）或加深浮层毛玻璃不透明度后，数据阅读清晰度还能再上一个台阶。

---

## 6. 交付清单汇总

| 产物类别 | 文件与形态 | 说明 |
| --- | --- | --- |
| 独立可运行 Web 大屏 | `网页大屏/页面_智慧水利大屏.html`（1.5 MB）及配套资源 | `1920×1080` 完整导出包，含 20 态交互面板与 Axhub / AMap / Lottie 运行时 |
| 总装原型源文件 | `六月九日大屏.rp`（4.92 MB） | 智慧水利大屏终版完整设计工程 |
| 独立组件源文件 | `供需水插件.rp`（953 KB） / `地图.rp`（57 KB） | 拆分研发的供需水插件与海口四区 GIS 地图原型 |
| 配套竞赛申报文档 | 挑战杯《智澜云枢——基于多重算法与综合治理的协同配置》文字材料 | 含完整算法推导、模型对比实验与数字孪生智慧水利应用规划 |
