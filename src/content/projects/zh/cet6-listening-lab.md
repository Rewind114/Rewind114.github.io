---
title: "六级听力拆分精听小程序（零依赖 PWA + 离线单文件版）"
cardCover: "/images/cet6-listening-lab/pixel.png"
cardTitle: "六级听力精听工具"
cardSummary: "逐句盲听、挖空练习，再对照双语字幕。把音频和词典装进一个离线网页。"
summary: "零第三方前端依赖、纯原生 HTML/CSS/JS + Python 音频数据管线打造的六级听力双端精听工具：涵盖三段式盲听挖空、隐藏题干仿真听题、100% 覆盖离线点词查义与浏览器端 VAD 自动拆句。"
date: 2026-12-09
updatedDate: 2026-12-13
status: "已完成"
category: "Web 与工具"
techStack:
  - "Vanilla JS / PWA"
  - "Web Audio API"
  - "Python / HTTP 206"
  - "edge-tts"
  - "FFmpeg"
highlights:
  - "1,489 行纯原生单页应用（零构建、零框架依赖），内置 8 篇真题 124 句毫秒级时间轴与 284 处三段式精选挖空"
  - "还原考场隐藏题干 + 28 条独立读题音频，并内置 1,142 词离线词典（100% 覆盖全文与选项，支持做题防剧透）"
  - "支持「局域网扫码即用（自研 HTTP 206 兼容 iOS）」与「8.45 MB 单文件完全离线 HTML」双形态，兼支持拖入任意 MP3 自动拆句"
featured: true
cover: "/images/cet6-listening-lab/cover.svg"
draft: false
---

## 1. 项目背景与备考痛点

备考英语六级听力时，常规播放器和传统刷题 App 往往卡在 4 个实际痛点上：

1. **只能听整段，难以按句精听**：拖进度条反复回听某一句极易打断专注。
2. **字幕形态割裂**：要么全盲听一头雾水，要么直接暴露全文失去辨音训练，缺少「盲听 → 抓关键词 → 双语核对」的阶梯过程。
3. **做题脱离考场节奏**：电子题库常把题干直接印在屏幕上，而真实六级考场**只印选项、不印题干**，必须靠听提问作答。
4. **查词与跨端成本高**：遇到生词要切 App 查义；同时希望电脑、手机都能随时刷，甚至完全断网离线也能打开即用。

因此，我决定用**零构建、零外部依赖的纯原生前端 + Python 离线音频与词典管线**，从零打造一款真正贴合六级精听节奏的双端工具。

---

## 2. 实机效果展示

点击任意截图均可查看 `1280×800` 高清原图。

<figure class="shot-card" style="margin: 1.4em 0;">
  <a href="/images/cet6-listening-lab/desktop-three-stage.png" target="_blank" rel="noreferrer">
    <img src="/images/cet6-listening-lab/desktop-three-stage.png" alt="六级听力精听小程序主界面：三段式放映区与拆分精听列表" loading="lazy" style="max-height: 480px;" />
  </a>
  <figcaption><strong>三段式精听放映区 + 毫秒级拆句列表</strong>：顶部影院级深色放映区自动走完「① 全空盲听 → ② 半空抓词 → ③ 黄字双语」，下方支持逐句/整篇切换、听写批改与左下角拖入本地 MP3 自动拆句。</figcaption>
</figure>

<div class="shot-grid">
  <figure class="shot-card">
    <a href="/images/cet6-listening-lab/desktop-word-popup.png" target="_blank" rel="noreferrer">
      <img src="/images/cet6-listening-lab/desktop-word-popup.png" alt="点击任意英文单词弹出离线释义与真题原声例句" loading="lazy" />
    </a>
    <figcaption><strong>即点即查离线词典弹窗</strong>：点击放映区、句表或真题选项里的任意英文词，瞬间弹出音标、发音、中文释义及高亮该词的真题双语例句，支持一键「▶ 听原声」。</figcaption>
  </figure>
  <figure class="shot-card">
    <a href="/images/cet6-listening-lab/desktop-quiz-hidden-stem.png" target="_blank" rel="noreferrer">
      <img src="/images/cet6-listening-lab/desktop-quiz-hidden-stem.png" alt="还原考场隐藏题干听题模式" loading="lazy" />
    </a>
    <figcaption><strong>仿真考场隐藏题干听题</strong>：全部 28 道真题默认隐藏题干，每题配备独立 <code>🔊 播放题目</code> 音频通道（不丢失正文进度），还原考场“看选项、听问题”的真实节奏。</figcaption>
  </figure>
</div>

---

## 3. 系统架构与双形态部署设计

整个项目分为「离线构建管线」与「纯原生双端运行时」两层，既支持电脑开局域网给手机扫码使用（PWA 添加到主屏幕），也能一键打包成 **8.45 MB 单文件 HTML** 传到手机完全断网运行：

<div class="diagram-card">
  <svg viewBox="0 0 820 350" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="六级听力精听小程序架构与双形态部署图">
    <rect x="12" y="14" width="236" height="322" rx="14" fill="var(--bg-subtle)" stroke="var(--border-strong)" stroke-width="1.5"/>
    <text x="130" y="42" text-anchor="middle" fill="var(--accent)" font-size="13" font-weight="700">Python 离线数据管线</text>
    <rect x="28" y="60" width="204" height="58" rx="10" fill="var(--bg-elevated)" stroke="var(--border)"/>
    <text x="130" y="84" text-anchor="middle" fill="var(--text)" font-size="12" font-weight="600">edge-tts 按句合成与拼接</text>
    <text x="130" y="104" text-anchor="middle" fill="var(--text-secondary)" font-size="10.5">8 篇真题 + 28 条读题 · 毫秒时间轴</text>
    <rect x="28" y="132" width="204" height="58" rx="10" fill="var(--bg-elevated)" stroke="var(--border)"/>
    <text x="130" y="156" text-anchor="middle" fill="var(--text)" font-size="12" font-weight="600">ECDICT + 核心词表抽取</text>
    <text x="130" y="176" text-anchor="middle" fill="var(--text-secondary)" font-size="10.5">dict.js（1,142 词 · 100% 命中）</text>
    <rect x="28" y="204" width="204" height="58" rx="10" fill="var(--bg-elevated)" stroke="var(--border)"/>
    <text x="130" y="228" text-anchor="middle" fill="var(--text)" font-size="12" font-weight="600">FFmpeg 语音压缩内联</text>
    <text x="130" y="248" text-anchor="middle" fill="var(--text-secondary)" font-size="10.5">48 kbps / 24 kHz 单声道 · 体积 ÷3</text>
    <rect x="28" y="276" width="204" height="44" rx="10" fill="var(--bg-elevated)" stroke="var(--border)"/>
    <text x="130" y="302" text-anchor="middle" fill="var(--text-secondary)" font-size="11">同步导出配套 Word 挖空手册</text>
    <line x1="248" y1="115" x2="282" y2="115" stroke="var(--accent)" stroke-width="2"/>
    <polygon points="278,110 288,115 278,120" fill="var(--accent)"/>
    <line x1="248" y1="235" x2="282" y2="235" stroke="var(--accent)" stroke-width="2"/>
    <polygon points="278,230 288,235 278,240" fill="var(--accent)"/>
    <rect x="290" y="14" width="224" height="322" rx="14" fill="var(--bg-subtle)" stroke="var(--accent)" stroke-opacity="0.55" stroke-width="1.5"/>
    <text x="402" y="42" text-anchor="middle" fill="var(--accent)" font-size="13" font-weight="700">双形态零门槛部署</text>
    <rect x="306" y="64" width="192" height="110" rx="10" fill="var(--bg-elevated)" stroke="var(--accent)" stroke-opacity="0.55"/>
    <text x="402" y="88" text-anchor="middle" fill="var(--text)" font-size="12" font-weight="700">形态 A · 局域网扫码版</text>
    <text x="402" y="110" text-anchor="middle" fill="var(--text-secondary)" font-size="10.5">mobile_server.py 自动生成二维码</text>
    <text x="402" y="130" text-anchor="middle" fill="var(--text-secondary)" font-size="10.5">完整实现 HTTP Range / 206 响应</text>
    <text x="402" y="152" text-anchor="middle" fill="var(--accent)" font-size="10.5" font-weight="600">彻底修复 iOS Safari Seek 定位</text>
    <rect x="306" y="194" width="192" height="122" rx="10" fill="var(--accent-soft)" stroke="var(--accent)" stroke-opacity="0.55"/>
    <text x="402" y="218" text-anchor="middle" fill="var(--accent-soft-text)" font-size="12" font-weight="700">形态 B · 单文件离线版</text>
    <text x="402" y="240" text-anchor="middle" fill="var(--text-secondary)" font-size="10.5">8.45 MB 单 HTML 内联全部音频词典</text>
    <text x="402" y="260" text-anchor="middle" fill="var(--text-secondary)" font-size="10.5">启动时 Base64 → Blob ObjectURL</text>
    <text x="402" y="280" text-anchor="middle" fill="var(--text-secondary)" font-size="10.5">转换完毕立即 delete 释放内存</text>
    <text x="402" y="302" text-anchor="middle" fill="var(--accent-soft-text)" font-size="10.5" font-weight="600">手机断网随时刷题，零安装</text>
    <line x1="514" y1="175" x2="548" y2="175" stroke="var(--accent)" stroke-width="2"/>
    <polygon points="544,170 554,175 544,180" fill="var(--accent)"/>
    <rect x="556" y="14" width="252" height="322" rx="14" fill="var(--bg-subtle)" stroke="var(--border-strong)" stroke-width="1.5"/>
    <text x="682" y="42" text-anchor="middle" fill="var(--accent)" font-size="13" font-weight="700">纯原生 PWA 四大核心模块</text>
    <rect x="572" y="60" width="220" height="54" rx="10" fill="var(--bg-elevated)" stroke="var(--border)"/>
    <text x="682" y="83" text-anchor="middle" fill="var(--text)" font-size="12" font-weight="600">三段式盲听放映与左右滑切句</text>
    <text x="682" y="101" text-anchor="middle" fill="var(--text-secondary)" font-size="10.5">① 全空 → ② 半空抓词 → ③ 黄字双语</text>
    <rect x="572" y="126" width="220" height="54" rx="10" fill="var(--bg-elevated)" stroke="var(--border)"/>
    <text x="682" y="149" text-anchor="middle" fill="var(--text)" font-size="12" font-weight="600">双通道仿真隐藏题干听题</text>
    <text x="682" y="167" text-anchor="middle" fill="var(--text-secondary)" font-size="10.5">独立 qAudio 通道 + TTS 断网兜底</text>
    <rect x="572" y="192" width="220" height="54" rx="10" fill="var(--bg-elevated)" stroke="var(--border)"/>
    <text x="682" y="215" text-anchor="middle" fill="var(--text)" font-size="12" font-weight="600">防乱码、防剧透点词查义</text>
    <text x="682" y="233" text-anchor="middle" fill="var(--text-secondary)" font-size="10.5">原形还原 · 音标发音 · 原声例句回放</text>
    <rect x="572" y="258" width="220" height="62" rx="10" fill="var(--bg-elevated)" stroke="var(--border)"/>
    <text x="682" y="281" text-anchor="middle" fill="var(--text)" font-size="12" font-weight="600">客户端 Web Audio VAD 拆句</text>
    <text x="682" y="301" text-anchor="middle" fill="var(--text-secondary)" font-size="10.5">20ms 滑窗 RMS · 任意 MP3 自动切分</text>
  </svg>
  <p class="diagram-caption">图 1：六级听力拆分精听小程序离线数据管线、双形态交付与前端核心模块架构</p>
</div>

---

## 4. 从原型到完整工具的 5 轮演进

| 迭代阶段 | 解决的核心问题 | 关键交付与改动 |
| :---: | --- | --- |
| **阶段 1** | 整段音频无法按句精听 | 整理 Section A/B/C 共 8 篇真题；用 `edge-tts` 生成毫秒级 `[start, end]` 时间轴（`data.js`），实现单句复读、倍速、整篇高亮跟随、听写批改与前端 VAD 拆句 |
| **阶段 2** | 字幕要么全盲要么全露 | 参考 B 站三段式挖空精听法（`BV15AAHzrEhZ`），打造影院级三段式放映区（284 处核心实词挖空），同步生成配套 Word 学习手册 |
| **阶段 3** | 手机端体验与断网刚需 | 重构移动优先 PWA 抽屉布局与拇指底栏、支持滑动切句；新增局域网扫码服务（`mobile_server.py`）与 8.45 MB 离线单文件 HTML |
| **阶段 4** | 电子题库直接露题干 | 全部 28 道真题默认隐藏题干，单独合成 28 条读题 MP3 并采用独立 `<audio id="qAudio">` 通道播题，不打断正文进度 |
| **阶段 5** | 遇生词切 App 查词打断专注 | 基于 ECDICT + 六级核心词表生成 `dict.js`（1,142 词），实现全页单词即点即查、原形归并、真题原声例句回放与做题防剧透 |

---

## 5. 量化成果与交付物总览

| 维度 | 实测量化结果 |
| --- | --- |
| 核心主程序 | `index.html`（1,489 行纯原生 HTML/CSS/JS，**零第三方前端依赖**） |
| 内置真题语料 | **8 篇**六级真题（Section A 3 篇 / B 3 篇 / C 2 篇），总时长 **15.5 分钟** |
| 精听拆句与挖空 | **124 个**毫秒级对齐单句 · **284 处**精选挖空 · **101 条**核心词与连读提示 |
| 仿真听题模块 | **28 道**隐藏题干选择题 + **28 条**独立读题音频（`data.js` 90.7 KB） |
| 离线词典覆盖 | `dict.js` 共 **1,142** 条词目（124.5 KB），覆盖正文与题干选项 **1,088 / 1,088** 词形（**100%** 命中） |
| 离线单文件产物 | `六级听力精听_手机离线单文件版.html`（**8.45 MB**，内联全部音频、题库与词典） |
| 局域网与辅助脚本 | `mobile_server.py`（自研 HTTP 206 + 二维码引导页）、一键启动 `.bat`、配套 `.docx` 手册 |

---

## 6. 推荐刷题流程与深度技术解析

日常刷题推荐按这 4 步走完闭环：

1. **三段式精听过原文**：开「B 站三段式」，每句自动走完盲听 → 半空抓词 → 黄字双语；
2. **隐藏题干仿真自测**：切到「真题」页，只看选项点 `🔊 播放题目` 听问题作答，再统一核对答案；
3. **即点即查巩固生词**：遇到卡壳词直接点一下看音标、释义与本篇原声例句，点「▶ 听原声」当场磨耳朵；
4. **考前导入真题 MP3**：直接拖入最新真题 MP3，用内置浏览器 VAD 自动拆句继续精听。

关于 **iOS Safari 206 字节流排坑、8.45 MB 单文件 Blob 内存优化、防乱码/防剧透点词分词与前端 20ms RMS 静音拆句** 的完整源码剖析，欢迎阅读配套深度技术文章：

- 👉 [零依赖手搓六级听力精听工具：iOS 206 字节流、前端 VAD 拆句与 8.45 MB 单文件离线打包实践](/zh/blog/cet6-listening-zero-dep-architecture/)
