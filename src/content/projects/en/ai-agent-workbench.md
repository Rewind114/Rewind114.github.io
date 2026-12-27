---
title: "AI Agent Engineering Curriculum & Local Workbench v4.0 (Ongoing)"
cardCover: "/images/ai-agent-workbench/pixel.png"
cardTitle: "AI Agent Learning Workbench"
cardSummary: "Local sandbox for practicing tool calling, human-in-the-loop approvals, and traceable retrieval with live automated labs."
summary: "A long-term hands-on engineering project to master building, debugging, evaluating, and securing AI Agents from scratch: featuring a 6-stage dual-track curriculum, a FastAPI + SQLite local workbench (SSE tutor, 10 Pydantic-validated tools, HITL approvals, BM25 traceability), and 34 passing live automation checks — actively progressing from Day 1."
date: 2026-12-13
status: "In Progress"
category: "AI & Agents"
techStack:
  - "Python"
  - "FastAPI / SQLite"
  - "MCP 2.x"
  - "LangGraph"
  - "Agentic RAG"
  - "OWASP Agentic"
highlights:
  - "Hand-rolled loop first, frameworks second: build raw Agent Loops before introducing MCP / LangGraph, then apply OWASP Agentic defenses in an isolated local security sandbox"
  - "Working v4.0 local learning workbench: SSE streaming tutor, 10 Pydantic-validated tools, persistent HITL approval gates, local BM25 citation retrieval, and 4-layer evidence separation"
  - "Verified engineering baseline: P1/P2 unit tests 8/8, 6 real Python lab scripts 6/6, backend integration suite 20/20, and desktop/mobile E2E all green"
featured: false
cover: "/images/ai-agent-workbench/cover-en.svg"
draft: false
---

## 1. Mission & Current Status

This is an actively evolving personal engineering track. Rather than collecting buzzword frameworks, it focuses on **designing, building, debugging, evaluating, and hardening AI Agents** under three strict rules:

- **Hand-build before reaching for frameworks**: Write raw API calls, structured outputs, function calling, an Agent Loop, and paired context pruning in plain Python first — then introduce MCP and LangGraph.
- **General foundations before security specialization**: Nail the general-purpose agent core first, then apply OWASP Agentic Top 10 defenses and security log triage inside a purely synthetic, locally isolated sandbox.
- **Executable tests over passive checklists**: No "watched a tutorial" checkmarks — every milestone requires runnable code, automated tests, and four-layer evidence verification.

> **Honest current progress (Day 0 → Day 1)**: The v4.0 local workbench, `P1`/`P2` project scaffolds, and `Lab 1–6` runnable Python labs are built and passing. My personal study database starts cleanly at zero, and `P3–P5` remain honest architectural blueprints to be coded incrementally and logged here as each stage ships.

---

## 2. Six-Stage Hands-On Roadmap (30-Day Core / 45-Day Advanced)

| Stage | Core Capabilities & Stack | Capstone Project | Current Status |
| :--- | :--- | :--- | :--- |
| **Stage 1** | Raw LLM APIs, structured output, Function Calling, hand-written Agent Loop (Python + Pydantic) | **P1**: Pure-Python Closed-Loop Agent | ✅ Scaffold & tests ready, queued for rebuild |
| **Stage 2** | Multi-tool routing, paired context pruning, memory management, MCP protocol (`mcp 2.x` `stdio`) | **P2**: MCP Tooling & Context-Managed Agent | ✅ Scaffold & tests ready, queued for rebuild |
| **Stage 3** | Stateful workflows, checkpoint persistence, Human-in-the-Loop approval (LangChain v1 + LangGraph + SQLite) | **P3**: Approval-Gated Resumable Agent | 📝 Blueprint & scaffold stage |
| **Stage 4** | Chunking, BM25 + vector + RRF hybrid retrieval, citation grounding (Agentic RAG) | **P4**: Traceable Knowledge-Base QA Agent | 📝 Blueprint & scaffold stage |
| **Stage 5** | Multi-agent orchestration, tracing, trajectory evaluation, API serving (Subgraph + FastAPI) | **P1–P4** Eval & Service Upgrade | ⏳ Upcoming |
| **Stage 6** | PII redaction, prompt-injection defenses, least privilege, Time-Travel audit (OWASP Agentic) | **P5**: Synthetic Security Log Triage & Response Agent | 📝 Blueprint & scaffold stage |

---

## 3. Built & Running: Local Learning Workbench v4.0

To keep notes, interactive simulations, and runnable acceptance checks in one place instead of scattered across folders, I first built a local **FastAPI + SQLite workbench (v4.0)**:

<div class="diagram-card">
  <svg viewBox="0 0 820 272" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Three-tier architecture of AI Agent Local Learning Workbench v4.0">
    <rect x="14" y="16" width="244" height="240" rx="14" fill="var(--bg-subtle)" stroke="var(--border-strong)" stroke-width="1.4"/>
    <text x="136" y="44" text-anchor="middle" fill="var(--accent)" font-size="12.5" font-weight="700">Curriculum &amp; Interactive Labs</text>
    <rect x="30" y="62" width="212" height="52" rx="10" fill="var(--bg-elevated)" stroke="var(--border)"/>
    <text x="136" y="84" text-anchor="middle" fill="var(--text)" font-size="11.5" font-weight="600">8 Guides + 16 Course Nodes</text>
    <text x="136" y="102" text-anchor="middle" fill="var(--text-secondary)" font-size="9.8">Roadmap · Stack dedup · Rubrics</text>
    <rect x="30" y="126" width="212" height="52" rx="10" fill="var(--bg-elevated)" stroke="var(--border)"/>
    <text x="136" y="148" text-anchor="middle" fill="var(--text)" font-size="11.5" font-weight="600">6 Frontend Simulators</text>
    <text x="136" y="166" text-anchor="middle" fill="var(--text-secondary)" font-size="9.8">Loop · Pruning · RAG · Guardrails</text>
    <rect x="30" y="190" width="212" height="50" rx="10" fill="var(--bg-elevated)" stroke="var(--border)"/>
    <text x="136" y="212" text-anchor="middle" fill="var(--text)" font-size="11.5" font-weight="600">Bilingual BM25 Search Engine</text>
    <text x="136" y="230" text-anchor="middle" fill="var(--text-secondary)" font-size="9.8">Section citations · Honest refusal</text>
    <line x1="258" y1="136" x2="286" y2="136" stroke="var(--accent)" stroke-width="2"/>
    <polygon points="282,131 292,136 282,141" fill="var(--accent)"/>
    <rect x="294" y="16" width="232" height="240" rx="14" fill="var(--bg-subtle)" stroke="var(--accent)" stroke-opacity="0.58" stroke-width="1.5"/>
    <text x="410" y="44" text-anchor="middle" fill="var(--accent)" font-size="12.5" font-weight="700">FastAPI + SQLite Agent Tutor</text>
    <rect x="310" y="62" width="200" height="52" rx="10" fill="var(--accent-soft)" stroke="var(--accent)" stroke-opacity="0.48"/>
    <text x="410" y="84" text-anchor="middle" fill="var(--accent-soft-text)" font-size="11.5" font-weight="700">SSE Multi-Session + 10 Tools</text>
    <text x="410" y="102" text-anchor="middle" fill="var(--text-secondary)" font-size="9.8">Pydantic checks · Paired trim</text>
    <rect x="310" y="126" width="200" height="52" rx="10" fill="var(--bg-elevated)" stroke="var(--border)"/>
    <text x="410" y="148" text-anchor="middle" fill="var(--text)" font-size="11.5" font-weight="600">Dual Breakers + HITL Gate</text>
    <text x="410" y="166" text-anchor="middle" fill="var(--text-secondary)" font-size="9.8">Step/tool caps · Note approvals</text>
    <rect x="310" y="190" width="200" height="50" rx="10" fill="var(--bg-elevated)" stroke="var(--border)"/>
    <text x="410" y="212" text-anchor="middle" fill="var(--text)" font-size="11.5" font-weight="600">Least Privilege &amp; 403 Shield</text>
    <text x="410" y="230" text-anchor="middle" fill="var(--text-secondary)" font-size="9.8">Server-only keys · Path sandbox</text>
    <line x1="526" y1="136" x2="554" y2="136" stroke="var(--accent)" stroke-width="2"/>
    <polygon points="550,131 560,136 550,141" fill="var(--accent)"/>
    <rect x="562" y="16" width="244" height="240" rx="14" fill="var(--bg-subtle)" stroke="var(--border-strong)" stroke-width="1.4"/>
    <text x="684" y="44" text-anchor="middle" fill="var(--accent)" font-size="12.5" font-weight="700">Live Runs &amp; 4-Layer Evidence</text>
    <rect x="578" y="62" width="212" height="52" rx="10" fill="var(--bg-elevated)" stroke="var(--border)"/>
    <text x="684" y="84" text-anchor="middle" fill="var(--text)" font-size="11.5" font-weight="600">One-Click P1/P2 &amp; Lab 1–6</text>
    <text x="684" y="102" text-anchor="middle" fill="var(--text-secondary)" font-size="9.8">Real mcp 2.3.0 stdio · RRF · RBAC</text>
    <rect x="578" y="126" width="212" height="52" rx="10" fill="var(--bg-elevated)" stroke="var(--border)"/>
    <text x="684" y="148" text-anchor="middle" fill="var(--text)" font-size="11.5" font-weight="600">P1 → P5 Acceptance Gates</text>
    <text x="684" y="166" text-anchor="middle" fill="var(--text-secondary)" font-size="9.8">Gated by pytest &amp; live run logs</text>
    <rect x="578" y="190" width="212" height="50" rx="10" fill="var(--bg-elevated)" stroke="var(--border)"/>
    <text x="684" y="212" text-anchor="middle" fill="var(--text)" font-size="11.5" font-weight="600">Strict 4-Layer Evidence UI</text>
    <text x="684" y="230" text-anchor="middle" fill="var(--text-secondary)" font-size="9.8">Self / Live / AI Rubric / Human</text>
  </svg>
  <p class="diagram-caption">Figure 1: Curriculum layer, local FastAPI + SQLite Agent backend, and live 4-layer evaluation pipeline in Workbench v4.0.</p>
</div>

### Current Automated Verification Baseline

| Test Suite | Measured Result | Key Coverage |
| --- | --- | --- |
| **P1 + P2 Unit Tests** | **`8 / 8 passed`** | Live `mcp 2.3.0` `stdio` subprocess handshake, unauthorized path blocking, paired context pruning |
| **6 Runnable Lab Scripts** | **`6 / 6` exit code `0`** | Loop circuit breaker, message-pair sanitization, MCP integration, SQLite Time-Travel, BM25+RRF, PII/injection/RBAC |
| **Backend Integration Suite** | **`20 / 20 passed`** | Local mock SSE tool loop, argument-validation recovery, circuit breakers, HITL gates, 403 sensitive-path blocking & backups |
| **Frontend & Dual-Viewport E2E** | **Syntax `3/3` + E2E green** | Desktop `1440×900` and mobile `390×844` — zero overflow, zero uncaught JS errors |

---

## 4. Upcoming Milestones & Changelog

### Next Action Checklist (Continuously Updated)

- [ ] Connect OpenAI-compatible model endpoints (DeepSeek / Qwen / local Ollama) to power the live tutor and AI Rubric grading.
- [ ] **Stage 1 (Days 1–7)**: Hand-code raw Function Calling and the P1 `Agent Loop` from scratch and log initial debugging notes.
- [ ] **Stage 2 (Days 8–14)**: Master MCP `stdio` and paired pruning, extend P2 with custom security tools, and pass acceptance checks.
- [ ] **Stages 3–4 (Days 15–28)**: Implement P3 (LangGraph stateful workflows + HITL) and P4 (citation-grounded Agentic RAG).
- [ ] **Stages 5–6 (Days 29–45)**: Build P5 (multi-agent synthetic security log triage & compliant response) and publish a full retrospective.

### Changelog

- **2026-12-13**: Completed the 6-stage curriculum design, shipped Local Workbench v4.0, verified the full automated/E2E baseline, and kicked off Day 1 hands-on iterations.
