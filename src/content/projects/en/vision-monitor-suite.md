---
title: "From Desktop Vision Prototype to a General Read-Only Telemetry Core: Vision Monitor Suite"
cardCover: "/images/vision-monitor-suite/pixel.png"
cardTitle: "Vision Monitor Suite"
cardSummary: "Reads desktop frames with bounded OCR and consolidates recognition telemetry, performance metrics, and fault diagnostics in one console."
summary: "An engineering chronicle of a desktop vision prototype: after triggering an ACE anti-cheat warning during live testing, I halted the automation track, stripped out all game control and sensitive paths, and refactored the bounded multi-threaded RapidOCR pipeline, leak-proof telemetry, 8-class fact-vs-inference diagnostics, and PySide6 console into a clean 6-layer acyclic framework — Vision Monitor Suite."
date: 2026-12-13
status: "Archived"
category: "Systems & Engineering"
techStack:
  - "Python"
  - "PySide6"
  - "OpenCV"
  - "RapidOCR"
  - "ONNXRuntime"
  - "Pytest"
highlights:
  - "Respected the security boundary: immediately halted client automation upon encountering an ACE anti-cheat warning — zero bypass, process injection, or memory-tampering work"
  - "Vision & performance engineering: multi-band ROI stitching plus bounded ONNX threading cut full-screen OCR latency from 5.68s to a 30-minute soak P95 of 674.67ms and average CPU to 38.89%"
  - "Memory governance & automated QA: capped strong frame references at 1, bringing 30-minute RAM from a 30× spike (831.78 MB) down to 55.15 MB; 22 core modules passed 32/32 automated checks"
featured: true
cover: "/images/vision-monitor-suite/cover-en.svg"
draft: false
---

## 1. Background & Honest Project Status

This project began as a desktop computer-vision experiment: exploring how offline CV, an OCR state machine, and decision scripts could sense complex auto-battler and emulator UIs reliably over long sessions.

**However, the original client-automation track was deliberately halted and archived**: during Stage 3, when transitioning toward live matches, the environment triggered a security warning from **ACE (Anti-Cheat Expert)**. Respecting account and system security boundaries, I **stopped immediately outside the red line — abandoning all game-client automation and input-simulation experiments**, without ever touching anti-cheat bypasses, memory editing, or security-disabling paths.

Even though the application track was shelved, the hardest engineering problems solved along the way were completely domain-agnostic: **high-DPI OCR latency control, long-soak memory-leak prevention, read-only telemetry sampling, fault diagnostics that strictly separate facts from hypotheses, and a non-blocking PySide6 console**. I therefore executed a clean asset-preservation refactor: leaving every game strategy, ADB bridge, and keyboard/mouse input module sealed in the archived prototype (with 100% unchanged file SHA-256 hashes), while extracting the clean, read-only, non-intrusive infrastructure into a standalone library — **`Vision Monitor Suite` (`vms`)**.

---

## 2. Evolution Timeline, Live Console & Key Benchmarks

### 2.1 Four-Stage Actual Progress Snapshot

| Stage | Core Deliverables | Actual Status |
| --- | --- | --- |
| **Stage 1 · Prototype Audit** | Audited dual-source capture, 4D batched NCC template matching, RapidOCR state machine, and local rules; exposed full-screen OCR stalls, memory bloat, and open-loop blind spots | **Completed** |
| **Stage 2 · Common Infra & OCR Tuning** | Shipped multi-resolution scaling, 3-band ROI stitching with inverse Y-coordinate mapping, dual-path full-screen fallback, and `create_bounded_rapidocr` ONNX thread capping | **Completed** |
| **Stage 3 · Observability & Diagnostics** | Launched `MonitorSnapshot`, `MonitorService`, 8-class `DiagnosticEngine`, and PySide6 console; closed 6 P0–P2 fixes and a 30-minute static soak re-test | **30m static soak closed; 2h live match aborted on ACE warning** |
| **Stage 4 · Read-Only Core Extraction (`vms`)** | Stripped all game logic, ADB, and input simulation; refactored 22 core modules into a strictly acyclic, read-only framework (0 SHA-256 diffs in original repo) | **Refactor complete; 32/32 automated tests passed** |

### 2.2 PySide6 Read-Only Monitoring Console

Below is the standalone `vms.gui.console.MonitorConsoleWindow` running in pure read-only sample playback mode using canonical RGB synthetic test frames and injected fault events (click for full resolution):

<figure class="shot-card" style="margin: 1.4em 0;">
  <a href="/images/vision-monitor-suite/console-preview.png" target="_blank" rel="noreferrer">
    <img src="/images/vision-monitor-suite/console-preview.png" alt="Vision Monitor Suite PySide6 read-only console showing multi-band ROI preview, live performance metrics, and structured fault diagnostics separating confirmed facts from inferred causes" loading="lazy" style="max-height: 500px;" />
  </a>
  <figcaption><strong>Non-Blocking PySide6 Monitoring Console</strong>: The left panel displays the canonical RGB thumbnail preview (illustrating the three ROI bands), vision confidence, and live capture/OCR/CPU/memory metrics. The right panel shows the OCR text preview, a structured diagnostics table (strictly separating <code>confirmed facts</code> from <code>inferred</code> causes), and an append-only runtime log.</figcaption>
</figure>

### 2.3 Before vs. After Benchmark Comparison

| Metric | Early Prototype Baseline | Prototype 30m Soak (360 Cycles) | Standalone `vms` Acceptance |
| --- | --- | --- | --- |
| **Per-Frame OCR Latency** | `5.68s` (raw full-screen) | Mean **`410.87 ms`** / P95 **`674.67 ms`** | 13 mixed-resolution samples: Mean **`122.905 ms`** / P95 **`283.888 ms`** |
| **CPU Utilization** | Mean `653%` / Peak `1199%` | Mean **`38.89%`** / Peak **`182.5%`** | `intra=2, inter=1` hard thread cap self-check passed |
| **Memory Stability** | `27.51 MB → 831.78 MB` (30× spike) | Steady **`51.3–64.3 MB`** (final `55.15 MB`) | 500-round 1080p stress test: strong frame refs held at **`1`** |
| **False Alerts & Thread Cleanup** | `60` false alerts during idle run | 5-cycle window + 60s cooldown → **`0` false alerts** | **`residual_thread_delta == 0`** after CLI and GUI exit |
| **Automated Test Coverage** | Manual log inspection | `pytest 35` + `unittest 16` passed | **`32/32` full pass (20.47s)** incl. 10 fault scenarios & AST cycle gate |

---

## 3. Architecture & Key Engineering Decisions

To permanently eliminate the early prototype's 1,000+-line god files, tangled responsibilities, and package-level circular imports, the refactored `vms` enforces a **strict 6-layer unidirectional acyclic DAG**, guarded in CI by a Python `ast` three-color DFS cycle detector:

<div class="diagram-card">
  <svg viewBox="0 0 820 398" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Vision Monitor Suite 6-layer strict unidirectional acyclic DAG architecture">
    <rect x="24" y="14" width="772" height="50" rx="12" fill="var(--bg-subtle)" stroke="var(--accent)" stroke-opacity="0.65" stroke-width="1.5"/>
    <text x="110" y="44" text-anchor="middle" fill="var(--accent)" font-size="11.5" font-weight="700">Layer 5 · Facade</text>
    <line x1="196" y1="24" x2="196" y2="54" stroke="var(--border-strong)"/>
    <text x="496" y="44" text-anchor="middle" fill="var(--text)" font-size="11" font-weight="600">vms.pipeline — VisionMonitorPipeline facade · JSON config loader · run_console.py CLI/GUI entry</text>
    <line x1="410" y1="64" x2="410" y2="82" stroke="var(--accent)" stroke-width="1.8"/>
    <polygon points="405,78 415,78 410,85" fill="var(--accent)"/>
    <rect x="24" y="86" width="376" height="54" rx="12" fill="var(--bg-elevated)" stroke="var(--border-strong)" stroke-width="1.3"/>
    <text x="212" y="109" text-anchor="middle" fill="var(--accent)" font-size="11.5" font-weight="700">Layer 4A · vms.gui (PySide6 Console)</text>
    <text x="212" y="128" text-anchor="middle" fill="var(--text-secondary)" font-size="10">MonitorConsoleWindow · Non-blocking QTimer · UI fault isolation</text>
    <rect x="420" y="86" width="376" height="54" rx="12" fill="var(--bg-elevated)" stroke="var(--border-strong)" stroke-width="1.3"/>
    <text x="608" y="109" text-anchor="middle" fill="var(--accent)" font-size="11.5" font-weight="700">Layer 4B · vms.soak_runner (Soak Runner)</text>
    <text x="608" y="128" text-anchor="middle" fill="var(--text-secondary)" font-size="10">ReadOnlyPassiveProbe · Headless preflight &amp; soak aggregation</text>
    <line x1="212" y1="140" x2="212" y2="158" stroke="var(--accent)" stroke-width="1.8"/>
    <polygon points="207,154 217,154 212,161" fill="var(--accent)"/>
    <line x1="608" y1="140" x2="608" y2="158" stroke="var(--accent)" stroke-width="1.8"/>
    <polygon points="603,154 613,154 608,161" fill="var(--accent)"/>
    <rect x="24" y="162" width="772" height="50" rx="12" fill="var(--accent-soft)" stroke="var(--accent)" stroke-opacity="0.55" stroke-width="1.4"/>
    <text x="110" y="192" text-anchor="middle" fill="var(--accent-soft-text)" font-size="11.5" font-weight="700">Layer 3 · Diagnostics</text>
    <line x1="196" y1="172" x2="196" y2="202" stroke="var(--accent)" stroke-opacity="0.35"/>
    <text x="496" y="192" text-anchor="middle" fill="var(--text)" font-size="11" font-weight="600">vms.diagnostics — 8 generic fault classes · confirmed_facts vs inferred causes · PNG dedup archive</text>
    <line x1="410" y1="212" x2="410" y2="230" stroke="var(--accent)" stroke-width="1.8"/>
    <polygon points="405,226 415,226 410,233" fill="var(--accent)"/>
    <rect x="24" y="234" width="772" height="50" rx="12" fill="var(--bg-elevated)" stroke="var(--border-strong)" stroke-width="1.3"/>
    <text x="110" y="264" text-anchor="middle" fill="var(--accent)" font-size="11.5" font-weight="700">Layer 2 · Monitor</text>
    <line x1="196" y1="244" x2="196" y2="274" stroke="var(--border-strong)"/>
    <text x="496" y="264" text-anchor="middle" fill="var(--text)" font-size="11" font-weight="600">vms.monitor — MonitorSnapshot (calibrated confidence) · Read-only adapters · 1-frame MonitorService</text>
    <line x1="410" y1="284" x2="410" y2="302" stroke="var(--accent)" stroke-width="1.8"/>
    <polygon points="405,298 415,298 410,305" fill="var(--accent)"/>
    <rect x="24" y="306" width="376" height="76" rx="12" fill="var(--bg-subtle)" stroke="var(--border-strong)" stroke-width="1.3"/>
    <text x="212" y="331" text-anchor="middle" fill="var(--accent)" font-size="11.5" font-weight="700">Layer 1 · vms.vision (Vision &amp; Bounded OCR)</text>
    <text x="212" y="351" text-anchor="middle" fill="var(--text-secondary)" font-size="10">Canonical RGB · dHash64 · Vectorized NCC matching</text>
    <text x="212" y="369" text-anchor="middle" fill="var(--text-secondary)" font-size="10">Bounded RapidOCR · Multi-band ROI remap · CaptureSource</text>
    <rect x="420" y="306" width="376" height="76" rx="12" fill="var(--bg-subtle)" stroke="var(--border-strong)" stroke-width="1.3"/>
    <text x="608" y="331" text-anchor="middle" fill="var(--accent)" font-size="11.5" font-weight="700">Layer 0 · vms.common (Shared Infra)</text>
    <text x="608" y="351" text-anchor="middle" fill="var(--text-secondary)" font-size="10">CoordinateTransformer (anti-double-scale) · Append logger</text>
    <text x="608" y="369" text-anchor="middle" fill="var(--text-secondary)" font-size="10">TaskWatchdog · Hashed fault-shot archive · StateTracker</text>
  </svg>
  <p class="diagram-caption">Figure 1: Strict 6-layer unidirectional acyclic DAG architecture of Vision Monitor Suite (zero back-edges enforced by AST static checks).</p>
</div>

### 3.1 Three Core Technical Decisions

1. **Multi-Band ROI Vertical Stitching + Exact Inverse Y-Mapping + Full-Screen Fallback**
   In most monitored UIs, critical text appears only in the top status strip, central prompt region, and bottom bar. `FrameAnalyzer` crops the active ROI bands, stitches them vertically for a single RapidOCR pass, and maps detected bounding-box Y coordinates back into original image coordinates using per-band offsets. Only when the first pass still resolves to `UNKNOWN` with no matched ROI anchors does it trigger a one-shot full-screen OCR fallback — balancing speed and recall.
2. **Self-Verifying Bounded ONNX Thread Initialization (`create_bounded_rapidocr`)**
   Even when thread limits are passed at the wrapper level, inference runtime upgrades can silently fall back to `intra_op_num_threads=0` (instantly saturating every CPU core). After initialization, the factory inspects the underlying `SessionOptions` directly and exposes verification flags to the monitoring layer:
   ```python
   checked_ok, act_intra, act_inter = verify_rapidocr_thread_bounds(ocr, max_intra=max_allowed_intra)
   if ocr is None or not checked_ok:
       # If native kwargs are ignored, inject bounded SessionOptions within a tight scope and immediately restore the class
       ...
   ocr.bounded_ok = bool(checked_ok)
   ocr.actual_intra_threads = act_intra
   ocr.actual_inter_threads = act_inter
   ```
3. **Single-Frame Strong-Reference Cap & Zero Hardcoded Domain Rules**
   Core source under `src/vms/` contains zero hardcoded window titles, process names, or domain keywords — state rules are injected via JSON `state_rules` or an external `StateEvaluator`. Before appending a fresh snapshot, `MonitorService` proactively clears every historical frame buffer reference so long soak runs never OOM:
   ```python
   def collect_once(self) -> MonitorSnapshot:
       """Capture one snapshot and clear historical frame references to prevent OOM during long soak runs."""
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

## 4. Pitfalls, Stop-Loss Decisions & Engineering Fixes

| Issue / Pivot Point | Root Cause | Final Decision & Fix |
| --- | --- | --- |
| **ACE anti-cheat warning during live testing** | Anti-cheat systems apply strict risk checks to client runtime environments and automated interaction patterns | **No bypass, no adversarial escalation**: halted client automation to protect account & system safety, and extracted a clean, read-only, non-intrusive vision telemetry core |
| **30× memory spike in 30 minutes (27.51 MB → 831.78 MB)** | Analysis caches, monitoring history queues, and diagnostic writers each retained strong references to full-resolution raw frames | Downscaled all caches and previews to `<=480×270` RGB thumbnails; cleared previous `latest_frame` refs before each sample; explicitly called `del buf` after PNG encoding |
| **RGB/BGR channel mix-ups & dangling `QImage` pointers** | `cv2.imdecode` outputs BGR while `QImage.Format_RGB888` expects RGB, and wrapping raw `rgb.data` risks segfaults once NumPy garbage-collects | Standardized on `(H, W, 3)` **RGB** everywhere internally; convert `RGB->BGR` solely right before PNG disk writes; always call `QImage(...).copy()` on the Qt side |
| **Circular package import during refactor (`ImportError`)** | `vms.monitor.__init__` re-exported `soak_runner` (which depended on diagnostics), while diagnostics imported `monitor.snapshot` | Promoted `soak_runner.py` to Layer 4 orchestration and added a permanent Python `ast` zero-cycle test gate |
| **Silent disk-write failures & `frame_id` type mismatch** | Bare `except: pass` hid persistence failures; snapshot models assumed strictly integer `frame_id` values incompatible with hash IDs | Added observable error counters (`write_errors` / `persist_error_count`) across loggers and diagnostics; widened `frame_id` to `Union[int, str]` |
| **Missing `mss` on minimal hosts & high-DPI offset drift** | Missing `mss` caused capture init failures; Windows DPI scaling risked double-scaling client-area coordinates | Caught `ImportError` for graceful fallback to `PIL.ImageGrab`; enabled Per-Monitor DPI awareness at capture init with anti-double-scaling guards |

---

## 5. Retrospective & Future Directions

Judged solely by the original client-automation idea, halting upon an **ACE security warning** meant leaving that experiment unfinished. From a software engineering perspective, however, knowing when to stop and distill the reusable core produced far more durable value than forcing a brittle script across the finish line:

1. **Knowing where to draw the line is part of engineering judgment**: When you hit an anti-cheat or security red line, the right call isn't escalation — it's halting cleanly and preserving the safe, domain-independent infrastructure you built.
2. **Automated quality gates pay for themselves during refactors**: AST cycle checks, 10-scenario fault injection, 500-round strong-reference stress tests, multi-resolution offline playback, and offscreen PySide6 lifecycle tests caught hidden circular imports, swallowed I/O errors, and edge-case dropped anchors before release.
3. **Compliant future applications**: `Vision Monitor Suite` can be reused directly for local desktop app health checks, UI automation observability, and log-correlated diagnostics — with room to add `config/presets/*.json` rule packs and a read-only `Windows Graphics Capture` backend as needed.
