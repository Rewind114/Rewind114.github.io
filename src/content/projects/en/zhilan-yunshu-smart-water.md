---
title: "Zhilan Yunshu · Smart Water Decision Dashboard (Challenge Cup Project)"
cardCover: "/images/zhilan-yunshu-smart-water/pixel.png"
cardTitle: "Zhilan Yunshu · Smart Water Dashboard"
cardSummary: "Interactive Haikou GIS dashboard linking water supply/demand forecasts, district usage, joint allocation, and flood warnings."
summary: "The interactive smart-water decision platform for the Challenge Cup project 'Zhilan Yunshu: Coordinated Water Allocation via Multi-Algorithm Optimization & Integrated Governance'. Built on a 1920×1080 full-screen AMap GIS canvas, it delivers four operational cabins: supply/demand forecasting, Haikou 4-district spatial linkage, conventional/non-conventional joint allocation optimization, and AI flood scenario alerts for Songtao Reservoir on the Nandu River."
date: 2025-06-09
updatedDate: 2026-12-13
status: "Completed"
category: "Data Visualization"
techStack:
  - "Axure RP 11"
  - "AMap JS API"
  - "Axhub Charts"
  - "Lottie / DataV"
  - "GIS Spatial Linkage"
  - "Smart Water Dashboard"
highlights:
  - "Led end-to-end delivery of the interactive smart-water web dashboard for the Challenge Cup team, turning multi-algorithm forecasting and allocation outputs into a live 1920×1080 decision cockpit"
  - "Integrated live AMap GIS tiles of Haikou with a custom 4-district vector radar minimap (Meilan, Qiongshan, Longhua, Xiuying) driving click-to-highlight state and dynamic 12-month supply/demand tables"
  - "Visualized 95% vs. 75% water-guarantee rate comparisons, Interval TOPSIS optimal plan metrics (0.990 system coordination / 36.0% non-conventional water share), and Songtao Reservoir live carousel & 2026 AI flood warnings"
featured: true
cover: "/images/zhilan-yunshu-smart-water/cover-en.svg"
draft: false
---

## 1. Challenge Cup Context & My Role

**"Zhilan Yunshu — Coordinated Allocation via Multi-Algorithm Optimization & Integrated Governance"** is an interdisciplinary Challenge Cup competition project targeting uneven spatial-temporal water distribution, underutilized non-conventional water sources, siloed agency data, and delayed flood warnings during typhoon season.

Within the team, the algorithms subgroup developed three core models:

1. **Interval Water Supply & Demand Forecasting**: A non-dominated sorting genetic algorithm paired with a fractional-order reverse-accumulated grey model (NSGA-II-FORAGM) to curb overfitting on sparse, oscillatory usage series and output 2025 / 2030 planning horizons.
2. **Conventional & Non-Conventional Joint Water Allocation**: A three-tier allocation framework (INHCAM) combining non-cooperative game theory, cooperative game theory, and power indices, paired with an interval hierarchical multi-objective GA and improved Interval TOPSIS ranking to select the optimal allocation plan.
3. **AI-Driven Flood Monitoring & Scenario Simulation**: Combining deep time-series forecasting, reinforcement learning, and hydrological runoff modeling to project water levels and extreme typhoon rainfall alerts for Songtao Reservoir on the Nandu River.

My core responsibility was **designing and building the interactive Smart Water Visualization Platform from scratch** — translating dense interval optimization matrices, five-source × five-sector tables, and reservoir projections into a crisp `1920×1080` decision cockpit that judges and water-resources planners could read at a glance and drill into live on stage.

> All screenshots and module structures below come exclusively from our team's self-built deliverables (modularized into `供需水插件.rp` and `地图.rp`, then integrated in `六月九日大屏.rp` and exported as the standalone runnable `页面_智慧水利大屏.html`), excluding any third-party reference templates reviewed during early research.

---

## 2. Live Runtime Gallery (`1920×1080`)

All four screenshots below are captured directly from the exported standalone web build running at its native `1920×1080` canvas resolution. Click any image to view the full-resolution original.

<figure class="shot-card" style="margin: 1.4em 0;">
  <a href="/images/zhilan-yunshu-smart-water/01-supply-forecast.png" target="_blank" rel="noreferrer">
    <img src="/images/zhilan-yunshu-smart-water/01-supply-forecast.png" alt="Zhilan Yunshu smart water dashboard showing water supply forecast over a live Haikou AMap GIS base layer" loading="lazy" style="max-height: 490px;" />
  </a>
  <figcaption><strong>Cabin ① · Water Supply Forecast &amp; Full-Screen GIS Cockpit</strong>: The header integrates a live digital clock and weather HUD over a pan/zoom Haikou AMap GIS basemap. On the left, an Axhub dual-series chart compares 2025 vs. 2030 supply trends across five sources (surface water, groundwater, mine water, rainwater, reclaimed water), paired with a 12-month district supply table below and a dark-cyan Haikou 4-district radar minimap in the top right.</figcaption>
</figure>

<div class="shot-grid">
  <figure class="shot-card">
    <a href="/images/zhilan-yunshu-smart-water/02-demand-district-linkage.png" target="_blank" rel="noreferrer">
      <img src="/images/zhilan-yunshu-smart-water/02-demand-district-linkage.png" alt="Water demand forecast view with Qiongshan District highlighted on the minimap and synced to the sector usage table" loading="lazy" />
    </a>
    <figcaption><strong>Cabin ② · Demand Forecast &amp; 4-District Spatial Linkage</strong>: Clicking <code>Qiongshan District (琼山区)</code> on the top-right minimap immediately highlights its polygon in bright cyan and refreshes the left 12-month sector demand table (agriculture, industry, domestic, tertiary, ecology) to Qiongshan's figures.</figcaption>
  </figure>
  <figure class="shot-card">
    <a href="/images/zhilan-yunshu-smart-water/03-water-allocation.png" target="_blank" rel="noreferrer">
      <img src="/images/zhilan-yunshu-smart-water/03-water-allocation.png" alt="Joint water allocation recommendation view toggling 95% and 75% guarantee rates with Interval TOPSIS analysis metrics" loading="lazy" />
    </a>
    <figcaption><strong>Cabin ③ · Conventional &amp; Non-Conventional Joint Allocation</strong>: Toggle between <code>95%</code> (dry-year) and <code>75%</code> (normal-year) guarantee rates in one click to compare sector shortage rates live. Clicking <code>Detailed Analysis</code> expands the Interval TOPSIS evaluation card above a holographic status base.</figcaption>
  </figure>
</div>

<figure class="shot-card" style="margin: 1.4em 0;">
  <a href="/images/zhilan-yunshu-smart-water/04-flood-monitoring.png" target="_blank" rel="noreferrer">
    <img src="/images/zhilan-yunshu-smart-water/04-flood-monitoring.png" alt="Flood monitoring cabin displaying Songtao Reservoir real-time carousel telemetry and 2026 AI flood scenario warnings" loading="lazy" style="max-height: 490px;" />
  </a>
  <figcaption><strong>Cabin ④ · Nandu River Songtao Reservoir Flood Monitoring &amp; AI Forecast</strong>: Displays Songtao Reservoir's engineering baseline (3.345 billion m³ storage capacity, 100-year flood standard) with an auto-scrolling daily water-level / storage / inflow telemetry table, plus 2026 AI flood-stage warnings informed by IPCC climate models and 30 years of Hainan typhoon rainfall statistics, accented with Lottie and DataV radar motion.</figcaption>
</figure>

---

## 3. Platform Architecture & Interactive State Machine

To deliver both strong visual impact on stage and crisp responsiveness whenever judges click through drill-downs, the dashboard is decoupled into three layers — **Algorithm Data Mapping → GIS & Dynamic Rendering Engine → Four Decision Cabins**:

<div class="diagram-card">
  <svg viewBox="0 0 820 356" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Three-layer architecture and state-machine diagram for the Zhilan Yunshu Smart Water Visualization Platform">
    <rect x="12" y="14" width="234" height="328" rx="14" fill="var(--bg-subtle)" stroke="var(--border-strong)" stroke-width="1.5"/>
    <text x="129" y="42" text-anchor="middle" fill="var(--accent)" font-size="12.5" font-weight="700">Algorithm Data Mapping</text>
    <rect x="28" y="62" width="202" height="72" rx="10" fill="var(--bg-elevated)" stroke="var(--border)"/>
    <text x="129" y="86" text-anchor="middle" fill="var(--text)" font-size="11.5" font-weight="600">NSGA-II Fractional Grey</text>
    <text x="129" y="106" text-anchor="middle" fill="var(--text-secondary)" font-size="9.8">2025 vs 2030 supply &amp; demand</text>
    <text x="129" y="123" text-anchor="middle" fill="var(--text-secondary)" font-size="9.8">5 sources × 5 sectors × 12 mos</text>
    <rect x="28" y="150" width="202" height="76" rx="10" fill="var(--bg-elevated)" stroke="var(--border)"/>
    <text x="129" y="174" text-anchor="middle" fill="var(--text)" font-size="11.5" font-weight="600">INHCAM + Interval TOPSIS</text>
    <text x="129" y="194" text-anchor="middle" fill="var(--text-secondary)" font-size="9.8">95% / 75% allocation matrices</text>
    <text x="129" y="211" text-anchor="middle" fill="var(--text-secondary)" font-size="9.8">Economy · COD · Coordination</text>
    <rect x="28" y="242" width="202" height="82" rx="10" fill="var(--bg-elevated)" stroke="var(--border)"/>
    <text x="129" y="266" text-anchor="middle" fill="var(--text)" font-size="11.5" font-weight="600">AI Hybrid Flood Scenarios</text>
    <text x="129" y="286" text-anchor="middle" fill="var(--text-secondary)" font-size="9.8">Songtao level &amp; inflow stream</text>
    <text x="129" y="304" text-anchor="middle" fill="var(--text-secondary)" font-size="9.8">50 / 100-yr warning stage pred.</text>
    <line x1="246" y1="178" x2="280" y2="178" stroke="var(--accent)" stroke-width="2"/>
    <polygon points="276,173 286,178 276,183" fill="var(--accent)"/>
    <rect x="288" y="14" width="244" height="328" rx="14" fill="var(--bg-subtle)" stroke="var(--accent)" stroke-opacity="0.58" stroke-width="1.5"/>
    <text x="410" y="42" text-anchor="middle" fill="var(--accent)" font-size="12.5" font-weight="700">1920×1080 Render Engine</text>
    <rect x="304" y="62" width="212" height="72" rx="10" fill="var(--bg-elevated)" stroke="var(--accent)" stroke-opacity="0.52"/>
    <text x="410" y="86" text-anchor="middle" fill="var(--text)" font-size="11.5" font-weight="700">Live AMap GIS Base Layer</text>
    <text x="410" y="106" text-anchor="middle" fill="var(--text-secondary)" font-size="9.8">AMap JS API injected Haikou map</text>
    <text x="410" y="123" text-anchor="middle" fill="var(--accent)" font-size="9.8" font-weight="600">4-district vector radar overlay</text>
    <rect x="304" y="150" width="212" height="76" rx="10" fill="var(--accent-soft)" stroke="var(--accent)" stroke-opacity="0.52"/>
    <text x="410" y="174" text-anchor="middle" fill="var(--accent-soft-text)" font-size="11.5" font-weight="700">20-State Nested Panel FSM</text>
    <text x="410" y="194" text-anchor="middle" fill="var(--text-secondary)" font-size="9.8">5 main views × 8 district states</text>
    <text x="410" y="211" text-anchor="middle" fill="var(--text-secondary)" font-size="9.8">Carousel · Collapse to full map</text>
    <rect x="304" y="242" width="212" height="82" rx="10" fill="var(--bg-elevated)" stroke="var(--border)"/>
    <text x="410" y="266" text-anchor="middle" fill="var(--text)" font-size="11.5" font-weight="600">Axhub + Lottie / DataV FX</text>
    <text x="410" y="286" text-anchor="middle" fill="var(--text-secondary)" font-size="9.8">Repeater-decoupled line charts</text>
    <text x="410" y="304" text-anchor="middle" fill="var(--text-secondary)" font-size="9.8">Live clock · Weather · Radar</text>
    <line x1="532" y1="178" x2="566" y2="178" stroke="var(--accent)" stroke-width="2"/>
    <polygon points="562,173 572,178 562,183" fill="var(--accent)"/>
    <rect x="574" y="14" width="234" height="328" rx="14" fill="var(--bg-subtle)" stroke="var(--border-strong)" stroke-width="1.5"/>
    <text x="691" y="42" text-anchor="middle" fill="var(--accent)" font-size="12.5" font-weight="700">Four Decision Cabins</text>
    <rect x="590" y="60" width="202" height="58" rx="10" fill="var(--bg-elevated)" stroke="var(--border)"/>
    <text x="691" y="83" text-anchor="middle" fill="var(--text)" font-size="11.5" font-weight="600">① Supply Forecast Cabin</text>
    <text x="691" y="102" text-anchor="middle" fill="var(--text-secondary)" font-size="9.8">5-source trends + monthly table</text>
    <rect x="590" y="128" width="202" height="58" rx="10" fill="var(--bg-elevated)" stroke="var(--border)"/>
    <text x="691" y="151" text-anchor="middle" fill="var(--text)" font-size="11.5" font-weight="600">② Demand Forecast Cabin</text>
    <text x="691" y="170" text-anchor="middle" fill="var(--text-secondary)" font-size="9.8">5-sector trends + 4-district map</text>
    <rect x="590" y="196" width="202" height="60" rx="10" fill="var(--bg-elevated)" stroke="var(--border)"/>
    <text x="691" y="219" text-anchor="middle" fill="var(--text)" font-size="11.5" font-weight="600">③ Joint Allocation Cabin</text>
    <text x="691" y="239" text-anchor="middle" fill="var(--text-secondary)" font-size="9.8">95%/75% toggle + TOPSIS metrics</text>
    <rect x="590" y="266" width="202" height="60" rx="10" fill="var(--bg-elevated)" stroke="var(--border)"/>
    <text x="691" y="289" text-anchor="middle" fill="var(--text)" font-size="11.5" font-weight="600">④ Songtao Flood Cabin</text>
    <text x="691" y="309" text-anchor="middle" fill="var(--text-secondary)" font-size="9.8">Live carousel + 2026 AI alerts</text>
  </svg>
  <p class="diagram-caption">Figure 1: Data mapping, interactive rendering engine, and four operational decision cabins of the Zhilan Yunshu Smart Water Dashboard.</p>
</div>

---

## 4. Data Landing & Interactive Highlights Across All Four Cabins

### 4.1 Supply & Demand Forecasts: Axhub Repeater Charts + Haikou 4-District Linkage

- **Decoupled chart data & styling**: Both forecasting modules load dynamic line charts through Axhub Charts' dual-repeater mechanism (`axhub-line-data` and `axhub-line-config`), cleanly contrasting **2025 (blue)** against **2030 (green)** — highlighting projected growth by 2030 in domestic demand (~50,000) and tertiary-sector demand (~57,000).
- **Spatial hotspot linkage**: A custom dark-cyan Haikou 4-district radar minimap sits in the upper right, binding independent highlighted polygons and pulsing pins to **Meilan, Qiongshan, Longhua, and Xiuying**. Clicking any district refreshes the 12-month scrollable table (in 10⁴ m³) without page reloads — for example:
  - **Meilan District (Jan supply)**: surface water `262`, groundwater `60`, rainwater `4`, reclaimed water `75`;
  - **Qiongshan District (Jan supply)**: surface water `380`, groundwater `95`, mine water `12`, rainwater `7`, reclaimed water `47`;
  - **Qiongshan District (Jan sector demand)**: agriculture `25`, industry `15`, domestic `32`, tertiary `18`, ecology `9`.

### 4.2 Joint Conventional / Non-Conventional Allocation: 95% vs. 75% Toggle & Interval TOPSIS

This cabin showcases the competition team's core optimization value. Judges can click **Change Guarantee Rate** live to switch between **95% (dry-year high reliability)** and **75% (normal-year reliability)** and inspect how joint dispatch lowers sector shortage rates:

| Water Sector | Demand | 95% Conventional | 95% Non-Conv. | 95% Shortage (%) | 75% Conventional | 75% Non-Conv. | 75% Shortage (%) |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Domestic | 1,911 | 1,911 | 0 | 0.00 | 1,911 | 0 | 0.00 |
| Agriculture | 13,206 | 10,506 | 2,494 | 1.56 | 10,494 | 2,710 | 0.02 |
| Industry | 12,426 | 6,141 | 4,829 | 11.72 | 7,410 | 4,613 | 3.24 |
| Tertiary | 5,138 | 4,510 | 0 | 12.22 | 4,997 | 0 | 2.74 |
| Ecology | 989 | 0 | 989 | 0.00 | 0 | 989 | 0.00 |

Under both 95% and 75% scenarios, **domestic demand is 100% protected by conventional water (0% shortage)** and **ecological demand is 100% met by non-conventional water (0% shortage)**, while heavy-consumption industrial and agricultural sectors leverage non-conventional water to sharply compress overall deficit risk.

Clicking **Detailed Analysis** opens the Interval TOPSIS composite evaluation of the recommended plan:

| Evaluation Metric | Recommended Plan Output | Operational Meaning |
| --- | --- | --- |
| Non-Conventional Water Share | **0.360** (36.0%) | Substantially expands reclaimed/rain/mine water share in total supply |
| Economic Benefit | **25,180,472.2 × 10⁴ CNY** | Balances multi-sector economic output with cooperative game compensation |
| Water Deficit | **3,420 × 10⁴ m³** | Kept within acceptable deficit bounds under two-stage stochastic programming |
| COD Discharge | **317,245.0 kg** | Enforces basin pollutant discharge caps to safeguard watershed ecology |
| System Coordination Degree | **0.990** | Near 1.0, reflecting tight alignment among regulators, suppliers, and consumers |
| Interval TOPSIS Score | **0.127** | Optimal relative closeness benchmark from Interval TOPSIS ranking |

### 4.3 Nandu River · Songtao Reservoir Flood Monitoring & 2026 AI Scenario Alerts

Tailored to Hainan's typhoon flood-control realities, Cabin ④ centers on Hainan's largest hydraulic hub — **Songtao Reservoir on the Nandu River** (**3.345 billion m³** total capacity, **100-year** design flood standard):

- **Seamless live-carousel hydrology table**: A cycling dynamic panel streams daily monitoring records (e.g., `2025-01-01`: level `170.23 m`, storage `19.85 million m³`, inflow `85` through `2025-01-10`: level `169.95 m`, storage `19.27 million m³`, inflow `60`), mirroring a real dispatch center feed.
- **AI climate & extreme flood-stage projections**: Combining IPCC climate trajectories (2026 ENSO transition window) with 30-year Hainan Meteorological Service statistics (~5% mean annual rainfall growth and +0.8 typhoon landfalls per decade), the model outputs two quantitative warning tiers:
  - **Most Likely Scenario (50-year rainfall)**: projected flood stage `184.8 ± 0.3 m` (Wusong datum);
  - **Extreme Scenario (100-year / Super Typhoon Rammasun 2014 analog, >400 mm / 24 h rainfall)**: projected stage rises to `186.2 ± 0.5 m` — inches below the reservoir's `187 m` design ceiling — giving flood-control teams lead time for pre-release dispatch.

---

## 5. Engineering Craft & Retrospective

### 5.1 Three Key Build Techniques

1. **Modular prototyping before final integration**: Rather than cramming every widget into one giant canvas from day one, I iterated on `供需水插件.rp` (validating Axhub repeaters and guarantee-rate switches) and `地图.rp` (validating AMap JS API injection and 4-district hotspots) independently before merging them into `六月九日大屏.rp` for static web export — dramatically reducing debugging friction.
2. **Dynamic live GIS map injection**: Custom frontend JavaScript locates `[data-label=container]` and mounts the AMap JS API centered on Haikou (`[110.348168, 20.020924]`, `zoom: 12`) with `AMap.ToolBar`, turning the backdrop into a genuine pan/zoom map rather than a frozen screenshot. A bottom-left **Collapse Panel** toggle folds all overlays away on demand for an unobstructed GIS view.
3. **Stage-ready dark cockpit ergonomics**: Built specifically for `1920×1080` projection with a deep-blue telemetry top bar, live clock (`YYYY-MM-DD HH:mm:ss`), Haikou weather HUD, translucent left data panels, and a subtle cyan radar animation in the lower right so data tables and spatial geography stay readable simultaneously.

### 5.2 Honest Retrospective & Production Evolution Path

Looking back at a platform built under tight competition deadlines, three concrete engineering upgrades stand out:

1. **From interactive demo to real-time production backend**: Exporting static HTML + repeaters from Axure is ideal for competition pitches; moving into live water-utility production calls for rebuilding on the team's planned **Vue + ECharts + Django REST / WebSockets** stack wired directly to telemetry sensors and Python optimization services.
2. **Offline resilience for demo venues**: Auditing browser console logs during this review surfaced a CORS failure on an external CDN numeric font (`DIN_Alternate.otf`, which gracefully fell back to system fonts), and AMap tiles depend on internet connectivity. Future presentation builds should inline all fonts, Lottie JSON, and offline map tiles locally.
3. **Map-to-overlay contrast tuning**: Dense street labels on AMap's default light road style occasionally bleed through translucent panels; switching to AMap's dark theme (`amap://styles/darkblue`) or increasing backdrop blur opacity would noticeably sharpen table legibility.

---

## 6. Deliverable Inventory

| Category | Artifact | Description |
| --- | --- | --- |
| Standalone Web Dashboard | `网页大屏/页面_智慧水利大屏.html` (1.5 MB) + assets | Full `1920×1080` exported web package with 20-state interactive panels and Axhub / AMap / Lottie runtimes |
| Master Prototype Source | `六月九日大屏.rp` (4.92 MB) | Final integrated Axure RP 11 dashboard project |
| Modular Component Sources | `供需水插件.rp` (953 KB) / `地图.rp` (57 KB) | Standalone supply/demand widget and Haikou 4-district GIS map prototypes |
| Competition Dossier | Challenge Cup written submission for *Zhilan Yunshu* | Full mathematical formulations, model benchmarks, and smart-water digital-twin roadmap |
