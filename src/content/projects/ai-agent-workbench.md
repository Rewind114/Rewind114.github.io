---
title: "AI Agent 工程化学习体系与本地工作台 v4.0（持续更新）"
cardCover: "/images/ai-agent-workbench/pixel.png"
cardTitle: "AI Agent 学习工作台"
cardSummary: "在本地练习工具调用、人工审批和资料检索，用实验记录每一步的学习进度。"
summary: "从 0 到 1 搭建 AI Agent 工程开发与安全防护能力的长期实战项目：涵盖 6 阶段双轨学习路线、FastAPI + SQLite 本地工作台（SSE 助教、10 个校验工具、HITL 审批与 BM25 溯源）以及 34 项实跑自动化基线，当前处于 Day 1 持续推进中。"
date: 2026-12-13
status: "持续迭代"
category: "AI 与 Agent"
techStack:
  - "Python"
  - "FastAPI / SQLite"
  - "MCP 2.x"
  - "LangGraph"
  - "Agentic RAG"
  - "OWASP Agentic"
highlights:
  - "先手写原生 Loop 再引入 MCP / LangGraph，后期在本地隔离模拟沙箱结合信息安全场景推进 OWASP Agentic 防护"
  - "已建成 v4.0 本地学习工作台：支持 SSE 流式助教、10 个 Pydantic 工具、HITL 人工审批落盘、本地 BM25 溯源与四层证据分离评估"
  - "工程基线已验通：P1/P2 单测 8/8、6 个真实 Python 实验脚本 6/6、后端集成测试 20/20 与桌面/移动双端 E2E 全绿"
featured: false
cover: "/images/ai-agent-workbench/cover.svg"
draft: false
---

## 1. 项目定位与当前进度

这是一个正在推进中的个人专项工程：不追求框架集邮，而是围绕**设计、搭建、调试、评估与安全防护 AI Agent** 主线，遵循三条硬原则：

- **先手写再上框架**：先用纯 Python 写透原生 API、Function Calling、Agent Loop 与成对上下文裁剪，再切入 MCP 与 LangGraph。
- **先通用再结合网安**：夯实通用底座后，在纯模拟数据与本地隔离沙箱中落地 OWASP Agentic Top 10 防护与安全日志研判。
- **实跑测试作准绳**：拒绝「看教程打勾」，所有阶段以真实代码运行、自动化测试与四层证据核验为准。

> **当前真实进度（Day 0 → Day 1）**：v4.0 本地学习工作台、`P1`/`P2` 工程骨架与 `Lab 1–6` 真实实验均已建成验通；个人学习数据库处于空净起点，`P3–P5` 保留为诚实的设计脚手架，将随每日实操逐步编码补全并持续更新本页。

---

## 2. 六阶段实战路线（30 天入门 / 45 天进阶）

| 阶段 | 核心能力与主线技术栈 | 实战项目 | 当前状态 |
| :--- | :--- | :--- | :--- |
| **Stage 1** | 原生 API、结构化输出、Function Calling、手写 Agent Loop（Python + Pydantic） | **P1**：纯 Python 基础闭环 Agent | ✅ 骨架与测试就绪，待复现 |
| **Stage 2** | 多工具路由、成对上下文裁剪、记忆管理与 MCP 协议（`mcp 2.x` `stdio`） | **P2**：MCP 工具与上下文管理 Agent | ✅ 骨架与测试就绪，待复现 |
| **Stage 3** | 有状态工作流、断点持久化与人工审批（LangChain v1 + LangGraph + SQLite） | **P3**：审批门禁与断点恢复 Agent | 📝 蓝图与脚手架阶段 |
| **Stage 4** | 文档切分、BM25 + 向量 + RRF 混合检索与引用溯源（Agentic RAG） | **P4**：可溯源知识库问答 Agent | 📝 蓝图与脚手架阶段 |
| **Stage 5** | 多智能体协作、链路观测、轨迹评估与服务化部署（Subgraph + FastAPI） | **P1–P4** 评估与服务化升级 | ⏳ 待推进 |
| **Stage 6** | PII 脱敏、防提示词注入、最小权限与 Time-Travel 审计（OWASP Agentic） | **P5**：模拟安全日志研判响应 Agent | 📝 蓝图与脚手架阶段 |

---

## 3. 已落地的 v4.0 本地学习工作台

为避免资料分散、光看不练，先将规划文档、课程练习与实跑验收统一整合进了本地 **FastAPI + SQLite 工作台（v4.0）**：

<div class="diagram-card">
  <svg viewBox="0 0 820 272" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="AI Agent 本地学习工作台 v4.0 核心三层结构图">
    <rect x="14" y="16" width="244" height="240" rx="14" fill="var(--bg-subtle)" stroke="var(--border-strong)" stroke-width="1.4"/>
    <text x="136" y="44" text-anchor="middle" fill="var(--accent)" font-size="13" font-weight="700">知识库与互动教材</text>
    <rect x="30" y="62" width="212" height="52" rx="10" fill="var(--bg-elevated)" stroke="var(--border)"/>
    <text x="136" y="84" text-anchor="middle" fill="var(--text)" font-size="12" font-weight="600">8 份专题规划 + 16 课程节点</text>
    <text x="136" y="102" text-anchor="middle" fill="var(--text-secondary)" font-size="10.5">路线 · 选型去重 · 日表 · 验收标准</text>
    <rect x="30" y="126" width="212" height="52" rx="10" fill="var(--bg-elevated)" stroke="var(--border)"/>
    <text x="136" y="148" text-anchor="middle" fill="var(--text)" font-size="12" font-weight="600">6 个前端原理模拟器</text>
    <text x="136" y="166" text-anchor="middle" fill="var(--text-secondary)" font-size="10.5">Loop · 上下文裁剪 · RAG · 安全防线</text>
    <rect x="30" y="190" width="212" height="50" rx="10" fill="var(--bg-elevated)" stroke="var(--border)"/>
    <text x="136" y="212" text-anchor="middle" fill="var(--text)" font-size="12" font-weight="600">中英文 BM25 检索引擎</text>
    <text x="136" y="230" text-anchor="middle" fill="var(--text-secondary)" font-size="10.5">章节精确溯源 · 未命中诚实拒答</text>
    <line x1="258" y1="136" x2="286" y2="136" stroke="var(--accent)" stroke-width="2"/>
    <polygon points="282,131 292,136 282,141" fill="var(--accent)"/>
    <rect x="294" y="16" width="232" height="240" rx="14" fill="var(--bg-subtle)" stroke="var(--accent)" stroke-opacity="0.58" stroke-width="1.5"/>
    <text x="410" y="44" text-anchor="middle" fill="var(--accent)" font-size="13" font-weight="700">FastAPI + SQLite Agent 助教</text>
    <rect x="310" y="62" width="200" height="52" rx="10" fill="var(--accent-soft)" stroke="var(--accent)" stroke-opacity="0.48"/>
    <text x="410" y="84" text-anchor="middle" fill="var(--accent-soft-text)" font-size="12" font-weight="700">SSE 流式多会话 + 10 工具</text>
    <text x="410" y="102" text-anchor="middle" fill="var(--text-secondary)" font-size="10.5">Pydantic 校验 · 成对裁剪与摘要</text>
    <rect x="310" y="126" width="200" height="52" rx="10" fill="var(--bg-elevated)" stroke="var(--border)"/>
    <text x="410" y="148" text-anchor="middle" fill="var(--text)" font-size="12" font-weight="600">双重熔断 + HITL 审批门禁</text>
    <text x="410" y="166" text-anchor="middle" fill="var(--text-secondary)" font-size="10.5">步数/工具上限 · 写笔记人工确认</text>
    <rect x="310" y="190" width="200" height="50" rx="10" fill="var(--bg-elevated)" stroke="var(--border)"/>
    <text x="410" y="212" text-anchor="middle" fill="var(--text)" font-size="12" font-weight="600">最小权限与 403 安全防线</text>
    <text x="410" y="230" text-anchor="middle" fill="var(--text-secondary)" font-size="10.5">Key 仅留后端 · 沙箱限流防越权</text>
    <line x1="526" y1="136" x2="554" y2="136" stroke="var(--accent)" stroke-width="2"/>
    <polygon points="550,131 560,136 550,141" fill="var(--accent)"/>
    <rect x="562" y="16" width="244" height="240" rx="14" fill="var(--bg-subtle)" stroke="var(--border-strong)" stroke-width="1.4"/>
    <text x="684" y="44" text-anchor="middle" fill="var(--accent)" font-size="13" font-weight="700">真实运行与四层证据评估</text>
    <rect x="578" y="62" width="212" height="52" rx="10" fill="var(--bg-elevated)" stroke="var(--border)"/>
    <text x="684" y="84" text-anchor="middle" fill="var(--text)" font-size="12" font-weight="600">一键受控执行 P1/P2 &amp; Lab 1–6</text>
    <text x="684" y="102" text-anchor="middle" fill="var(--text-secondary)" font-size="10.5">真实 mcp 2.3.0 stdio · RRF · RBAC</text>
    <rect x="578" y="126" width="212" height="52" rx="10" fill="var(--bg-elevated)" stroke="var(--border)"/>
    <text x="684" y="148" text-anchor="middle" fill="var(--text)" font-size="12" font-weight="600">P1 → P5 前置验收门禁</text>
    <text x="684" y="166" text-anchor="middle" fill="var(--text-secondary)" font-size="10.5">以 pytest 与运行日志为通关条件</text>
    <rect x="578" y="190" width="212" height="50" rx="10" fill="var(--bg-elevated)" stroke="var(--border)"/>
    <text x="684" y="212" text-anchor="middle" fill="var(--text)" font-size="12" font-weight="600">四层证据严格分离展示</text>
    <text x="684" y="230" text-anchor="middle" fill="var(--text-secondary)" font-size="10.5">自记 / 实测 / AI Rubric / 人工核验</text>
  </svg>
  <p class="diagram-caption">图 1：AI Agent 工程化学习工作台 v4.0 的知识层、本地 Agent 后端与实跑评估架构</p>
</div>

### 当前自动化验证基线

| 验证维度 | 实测结果 | 覆盖核心项 |
| --- | --- | --- |
| **P1 + P2 项目单测** | **`8 / 8 passed`** | 真实 `mcp 2.3.0` `stdio` 子进程握手、越权路径拦截、成对上下文裁剪 |
| **6 个真实实验脚本** | **`6 / 6` 退出码 `0`** | Loop 熔断、裁剪清洗、MCP 联调、SQLite Time-Travel、BM25+RRF、PII/防注入/RBAC |
| **后端集成测试** | **`20 / 20 passed`** | 本地 Mock SSE 工具闭环、参数校验恢复、熔断、HITL 门禁、403 敏感路径拦截与备份 |
| **前端与双端 E2E** | **语法 `3/3` + E2E 全绿** | 桌面 `1440×900` 与移动 `390×844` 零溢出、零未捕获 JS 报错 |

---

## 4. 近期里程碑与更新日志

### 下一步行动清单（持续勾选）

- [ ] 接入 OpenAI 兼容模型接口（DeepSeek / 通义千问 / 本地 Ollama），打通日常助教与 AI Rubric 批改。
- [ ] **Stage 1（Day 1–7）**：手写复现原生 Function Calling 与 P1 `Agent Loop`，沉淀首批排错记录。
- [ ] **Stage 2（Day 8–14）**：吃透 MCP `stdio` 与成对裁剪，独立扩展 P2 自定义安全工具并通过验收。
- [ ] **Stage 3–4（Day 15–28）**：编码实现 P3（LangGraph 状态工作流 + HITL）与 P4（可溯源 Agentic RAG）。
- [ ] **Stage 5–6（Day 29–45）**：完成模拟环境下的 P5 安全日志研判与合规响应多智能体，沉淀完整复盘。

### Changelog

- **2026-12-13**：完成 6 阶段学习体系设计、v4.0 本地工作台开发与全量自动化/E2E 基线验证，正式开启 Day 1 实战迭代。
