---
title: "Cursor Studio: Local Offline Animated Character Cursor Workshop (v1.0.0rc10)"
cardCover: "/images/cursor-studio/card.svg"
cardTitle: "Cursor Studio"
cardSummary: "Turn one character sprite into 17-state animated Windows .ani & macOS .cape cursors, stickers, and an offline gallery."
summary: "An open-source, offline, CPU-only workshop for turning a single character image into animated desktop cursors and transparent sticker packs. Built purely on Pillow + NumPy and the custom MotionRig v5 engine, it outputs 17-state Windows .ani themes, macOS Mousecape .cape files, transparent PNG/GIF stickers, and a standalone offline gallery — validated with 216/216 passing regression tests and a portable Windows x64 build."
date: 2026-12-27
status: "In Progress"
category: "Web & Tools"
techStack:
  - "Python 3.10+"
  - "Pillow / NumPy"
  - "MotionRig v5"
  - "Windows .ani / macOS .cape"
  - "Local Web UI"
  - "PyInstaller"
highlights:
  - "Zero-barrier local offline creation: core runtime depends only on Pillow and NumPy — no accounts, API keys, Node.js, or GPU required to turn one character image into 17-state animated cursors and transparent stickers on CPU"
  - "Custom MotionRig v5 animation editor: keypoint estimation with manual calibration, region-brush prop protection, 40 motions, 5 modes, 25 decorative FX, 8 pointer styles, and frame-by-frame live APNG playback"
  - "Release-grade engineering QA: 216/216 pytest tests green, 187/187 .ani files verified via WinAPI in-memory load and hotspot checks, packaged into a 29.29 MiB portable Windows x64 build with zero privacy leaks"
featured: true
repoUrl: "https://github.com/Rewind114/cursor-studio"
cover: "/images/cursor-studio/cover-en.svg"
draft: false
---

## 1. Project Positioning & Core Capabilities

Turning a favorite character illustration into an animated desktop cursor set — one that gently blinks at idle, pops a question mark on help, and glances nervously when busy — traditionally meant juggling multiple tools for frame-by-frame cutouts, recalculating multi-DPI hotspots, and manually packaging separate Windows and macOS formats.

**Cursor Studio** collapses that entire pipeline into a **"one image, five steps, fully offline"** open-source desktop workshop:

- **Free, offline-first by default (`manual` mode)**: Core execution requires only `Pillow` and `NumPy`. Open the local workbench in any browser on a standard CPU to handle cutouts, motion rigging, hotspot inspection, and packaging — **no login, no API key, no Node.js, and zero background uploads of your artwork**.
- **One build, four deliverables**: Simultaneously exports a **17-state, 7-resolution Windows `.ani` theme pack** (complete with transactional install/restore scripts), a **macOS Mousecape `.cape` theme** (15 states mapped to 44 Apple cursor IDs), **17-state transparent PNG / looping GIF sticker packs**, and a **standalone static HTML offline gallery** ready to share without running a server.
- **Five original MIT-licensed built-in characters**: Sunny Fox, PixelBot, Misty Leaf, Ink Finch, and Bit Bunny — available out of the box to try the entire workflow immediately.

---

## 2. Workbench UI & Original Character Showcase

All four screenshots below are real captures from the `Cursor Studio v1.0.0rc10` local workbench and offline rendering pipeline. Click any image to view the full-resolution original.

<figure class="shot-card" style="margin: 1.4em 0;">
  <a href="/images/cursor-studio/workbench-home.png" target="_blank" rel="noreferrer">
    <img src="/images/cursor-studio/workbench-home.png" alt="Cursor Studio local workbench home page with image import, bilingual toggle, and five built-in original character samples" loading="lazy" style="max-height: 490px;" />
  </a>
  <figcaption><strong>Local Workbench Home</strong>: Minimal single-image drag-and-drop / paste entry point with searchable &amp; favoritable project library and instant English/Chinese i18n toggle. Five original sample characters on the right let you test the entire pipeline locally with no login.</figcaption>
</figure>

<figure class="shot-card" style="margin: 1.4em 0;">
  <a href="/images/cursor-studio/before-after.png" target="_blank" rel="noreferrer">
    <img src="/images/cursor-studio/before-after.png" alt="Before-and-after showcase of five original characters turned from single reference images into multi-state animated cursors and transparent sticker packs" loading="lazy" style="max-height: 520px;" />
  </a>
  <figcaption><strong>Single-Image Output Across Five Original Characters</strong>: Spanning chibi bold-line, tech pixel, clean flat, ink-wash, and neon pixel art styles — automatically compositing pointer tips, state decorations, and matching transparent PNG/GIF sticker packs.</figcaption>
</figure>

<div class="shot-grid">
  <figure class="shot-card">
    <a href="/images/cursor-studio/workbench-eye-editor.png" target="_blank" rel="noreferrer">
      <img src="/images/cursor-studio/workbench-eye-editor.png" alt="MotionRig v5 animation and eye editor with 24-frame playback, 40 motions, decorative FX, and region brush controls" loading="lazy" />
    </a>
    <figcaption><strong>MotionRig v5 Animation Editor</strong>: Live 24-frame looping preview per state across all 17 states, with controls for motion style, character motion, decorative FX, eye expressions, amplitude, undo/redo, plus expandable keypoint calibration and region-brush painting to lock props and anchor zones.</figcaption>
  </figure>
  <figure class="shot-card">
    <a href="/images/cursor-studio/workbench-export.png" target="_blank" rel="noreferrer">
      <img src="/images/cursor-studio/workbench-export.png" alt="Five-step gated packaging and export view with offline gallery, Windows theme pack, and macOS tiered .cape downloads" loading="lazy" />
    </a>
    <figcaption><strong>Five-Step Review Gates &amp; Dual-OS Export</strong>: The top progress bar enforces the <code>Design → Pilot → Static → Animation → Download</code> approval flow, exporting the verified offline gallery, full Windows theme pack, and macOS tier A–E <code>.cape</code> bundles in one click.</figcaption>
  </figure>
</div>

---

## 3. System Architecture & Core Engineering Highlights

The CLI, portable `CursorStudio.exe`, and local web workbench all share the same Python service core, guaranteeing identical rendering behavior and validation rules across batch builds and interactive editing:

<div class="diagram-card">
  <svg viewBox="0 0 820 356" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Cursor Studio architecture diagram covering local security boundary, MotionRig v5 engine, and dual-platform validation">
    <rect x="12" y="14" width="234" height="328" rx="14" fill="var(--bg-subtle)" stroke="var(--border-strong)" stroke-width="1.5"/>
    <text x="129" y="42" text-anchor="middle" fill="var(--accent)" font-size="12.5" font-weight="700">Entry &amp; Security Boundary</text>
    <rect x="28" y="62" width="202" height="68" rx="10" fill="var(--bg-elevated)" stroke="var(--border)"/>
    <text x="129" y="85" text-anchor="middle" fill="var(--text)" font-size="11.5" font-weight="600">CLI / Portable EXE</text>
    <text x="129" y="104" text-anchor="middle" fill="var(--text-secondary)" font-size="10">cli.py · portable_app.py</text>
    <text x="129" y="120" text-anchor="middle" fill="var(--text-secondary)" font-size="9.8">Single-instance · Port fallback</text>
    <rect x="28" y="144" width="202" height="84" rx="10" fill="var(--accent-soft)" stroke="var(--accent)" stroke-opacity="0.52"/>
    <text x="129" y="167" text-anchor="middle" fill="var(--accent-soft-text)" font-size="11.5" font-weight="700">Loopback Web Workbench</text>
    <text x="129" y="187" text-anchor="middle" fill="var(--text-secondary)" font-size="9.8">Host/Origin + Session CSRF token</text>
    <text x="129" y="204" text-anchor="middle" fill="var(--text-secondary)" font-size="9.8">48 MB / 40 MP decompression cap</text>
    <text x="129" y="220" text-anchor="middle" fill="var(--text-secondary)" font-size="9.8">Zero Node.js · EN/ZH i18n</text>
    <rect x="28" y="242" width="202" height="82" rx="10" fill="var(--bg-elevated)" stroke="var(--border)"/>
    <text x="129" y="266" text-anchor="middle" fill="var(--text)" font-size="11.5" font-weight="600">Library &amp; Local Backup</text>
    <text x="129" y="286" text-anchor="middle" fill="var(--text-secondary)" font-size="10">services/library.py</text>
    <text x="129" y="304" text-anchor="middle" fill="var(--text-secondary)" font-size="9.8">Search · Favorites · ZIP backup</text>
    <line x1="246" y1="178" x2="280" y2="178" stroke="var(--accent)" stroke-width="2"/>
    <polygon points="276,173 286,178 276,183" fill="var(--accent)"/>
    <rect x="288" y="14" width="244" height="328" rx="14" fill="var(--bg-subtle)" stroke="var(--accent)" stroke-opacity="0.58" stroke-width="1.5"/>
    <text x="410" y="42" text-anchor="middle" fill="var(--accent)" font-size="12.5" font-weight="700">StudioService &amp; Rig Engine</text>
    <rect x="304" y="62" width="212" height="72" rx="10" fill="var(--bg-elevated)" stroke="var(--accent)" stroke-opacity="0.48"/>
    <text x="410" y="85" text-anchor="middle" fill="var(--text)" font-size="11.5" font-weight="700">ProjectManifest 5-Gate Flow</text>
    <text x="410" y="105" text-anchor="middle" fill="var(--text-secondary)" font-size="10">init → pilot → static → anim</text>
    <text x="410" y="122" text-anchor="middle" fill="var(--accent)" font-size="9.8" font-weight="600">Revision hashes isolate cache</text>
    <rect x="304" y="148" width="212" height="82" rx="10" fill="var(--accent-soft)" stroke="var(--accent)" stroke-opacity="0.52"/>
    <text x="410" y="171" text-anchor="middle" fill="var(--accent-soft-text)" font-size="11.5" font-weight="700">MotionRig v5 Warp &amp; Eyes</text>
    <text x="410" y="191" text-anchor="middle" fill="var(--text-secondary)" font-size="9.8">Periodic warp grid · Keypoints</text>
    <text x="410" y="207" text-anchor="middle" fill="var(--text-secondary)" font-size="9.8">40 motions · 25 FX · Blink logic</text>
    <text x="410" y="223" text-anchor="middle" fill="var(--text-secondary)" font-size="9.8">In-memory live APNG preview</text>
    <rect x="304" y="244" width="212" height="80" rx="10" fill="var(--bg-elevated)" stroke="var(--border)"/>
    <text x="410" y="268" text-anchor="middle" fill="var(--text)" font-size="11.5" font-weight="600">Cutout, Sheet &amp; Compositor</text>
    <text x="410" y="288" text-anchor="middle" fill="var(--text-secondary)" font-size="9.8">Matte cleanup · Grid slice checks</text>
    <text x="410" y="305" text-anchor="middle" fill="var(--text-secondary)" font-size="9.8">8 pointer styles · Locked hotspot</text>
    <line x1="532" y1="178" x2="566" y2="178" stroke="var(--accent)" stroke-width="2"/>
    <polygon points="562,173 572,178 562,183" fill="var(--accent)"/>
    <rect x="574" y="14" width="234" height="328" rx="14" fill="var(--bg-subtle)" stroke="var(--border-strong)" stroke-width="1.5"/>
    <text x="691" y="42" text-anchor="middle" fill="var(--accent)" font-size="12.5" font-weight="700">Dual-OS Pack &amp; 3-Tier QA</text>
    <rect x="590" y="62" width="202" height="68" rx="10" fill="var(--bg-elevated)" stroke="var(--border)"/>
    <text x="691" y="85" text-anchor="middle" fill="var(--text)" font-size="11.5" font-weight="600">Windows .ani Theme Pack</text>
    <text x="691" y="104" text-anchor="middle" fill="var(--text-secondary)" font-size="9.8">17 states × 7 PNG-in-CUR tiers</text>
    <text x="691" y="120" text-anchor="middle" fill="var(--text-secondary)" font-size="9.8">Transactional Install / Restore</text>
    <rect x="590" y="144" width="202" height="68" rx="10" fill="var(--bg-elevated)" stroke="var(--border)"/>
    <text x="691" y="167" text-anchor="middle" fill="var(--text)" font-size="11.5" font-weight="600">macOS .cape &amp; Stickers</text>
    <text x="691" y="186" text-anchor="middle" fill="var(--text-secondary)" font-size="9.8">15 states → 44 Apple IDs</text>
    <text x="691" y="203" text-anchor="middle" fill="var(--text-secondary)" font-size="9.8">17 PNG/GIF + Offline Gallery</text>
    <rect x="590" y="226" width="202" height="98" rx="10" fill="var(--bg-elevated)" stroke="var(--accent)" stroke-opacity="0.48"/>
    <text x="691" y="249" text-anchor="middle" fill="var(--text)" font-size="11.5" font-weight="700">3-Tier Offline Verification</text>
    <text x="691" y="269" text-anchor="middle" fill="var(--text-secondary)" font-size="9.8">Structure &amp; 65,176 PNG CRC32</text>
    <text x="691" y="287" text-anchor="middle" fill="var(--text-secondary)" font-size="9.8">WinAPI in-memory load &amp; hotspot</text>
    <text x="691" y="305" text-anchor="middle" fill="var(--accent)" font-size="9.8" font-weight="600">Never alters host cursor/registry</text>
  </svg>
  <p class="diagram-caption">Figure 1: End-to-end architecture of Cursor Studio — from the loopback security boundary and MotionRig v5 engine to dual-platform packaging and WinAPI verification.</p>
</div>

### 3.1 Three Key Engineering Breakthroughs

1. **MotionRig v5 Anchored Warp Grid & Hotspot Decoupling**:
   Rather than relying on crude global translate/scale transforms, `core/rig.py` and `core/motion.py` estimate character keypoints from the alpha silhouette and drive 40 distinct motions (breathing, shrugging, waving, page-flip sway, etc.) through a periodic displacement grid with gradient clamping to prevent over-distortion. Users can paint region masks for secondary hair sway, prop-protection zones (sharing a single rigid transform so held items never warp), and pinned anchor areas. Crucially, **the cursor click hotspot stays locked in the pointer's local coordinate frame**, ensuring accurate clicks no matter how lively the character animation gets.
2. **Five-Stage Human Review Gates & Revision Fingerprinting**:
   Project state progresses strictly through `init → planned → pilot → static → animated → packaged`. Each approval gate (Gates 1–4) binds to a specific design or engine revision fingerprint (`ANIMATION_ENGINE_VERSION` is decoupled from the package version): tweaking animation parameters never invalidates approved static cutouts, whereas an engine upgrade precisely flags stale previews for re-review, eliminating dirty-cache exports.
3. **Zero-Trust Local Boundary & Transactional Windows Install/Restore**:
   The local web server binds strictly to loopback, enforces `Host`/`Origin`/`Referer`/`Sec-Fetch-Site` checks plus a per-session `X-Cursor-Studio-Token` on all mutating endpoints, and enforces upload size (48 MB) and decompressed pixel (40 MP) caps against image bombs. When users opt into remote CLI adapters, reference-image uploads (`--confirm-upload`) and paid API calls (`--confirm-paid`) require separate explicit flags. Generated Windows theme packs perform SHA-256 preflight verification and snapshot existing registry cursors to `%LOCALAPPDATA%\CursorStudio\backup_previous_cursors.json` for atomic rollback on failure.

---

## 4. `v1.0.0rc10` Verification Baseline & Release Matrix

Evolving from `rc1` to `1.0.0rc10`, this release candidate has completed clean public-mirror synchronization (157 public files, byte-identical Git tree hash against the development repository) and a full pre-release audit:

| Verification Dimension | Result | Quantitative Evidence |
| --- | --- | --- |
| **Full Automated Regression** | **PASS** | **`216 / 216`** `pytest` tests passing under Python 3.13.1 (0 failed, 0 skipped) |
| **Privacy & Public-Mirror Audit** | **PASS** | **0 secrets, 0 host absolute paths, 0 broken doc links**; private projects and internal QA notes 100% isolated |
| **Dual-Platform Sample Deep Check** | **PASS** | **187/187** `.ani` files, **2,694** frames, **18,858** resolution entries, **65,176** PNG CRC32 checks, **10/10** `.cape` bundles, and **187/187** WinAPI in-memory loads & hotspot checks passed |
| **sdist & Wheel Isolated Check** | **PASS** | Built `sdist` → `wheel` from a clean Git snapshot; `audit_dist.py` reported 0 leaks; clean-venv core-only installation self-check passed |
| **Portable Windows Stress-Path Smoke Test** | **PASS** | Extracted and executed `CursorStudio.exe` inside a directory containing CJK characters, spaces, and single quotes; `--check-resources`, `/api/health`, `/api/meta` (8 styles), `/api/style-preview`, token-gated graceful shutdown, and lock cleanup all passed |

### Six Built & SHA-256 Verified Release Artifacts

| Release File | Size | Purpose |
| --- | ---: | --- |
| `Cursor-Studio-v1.0.0rc10-Windows-x64.zip` | 29.29 MiB | **Portable Windows x64 build** (bundled Python/Pillow/NumPy, double-click ready) |
| `Cursor-Studio-v1.0.0rc10-Demo-Themes.zip` | 357.88 MiB | Full multi-tier finished cursor themes for all 5 built-in original characters |
| `Cursor-Studio-v1.0.0rc10-Gallery.zip` | 24.98 MiB | Standalone static HTML offline showcase gallery (no server required) |
| `cursor_studio-1.0.0rc10-py3-none-any.whl` | 2.07 MiB | Python 3.10+ Wheel package |
| `cursor_studio-1.0.0rc10.tar.gz` | 4.50 MiB | Python source distribution (`sdist`) |
| `SHA256SUMS.release` | 521 B | Complete SHA-256 checksum manifest for all 5 artifacts above |

---

## 5. Evolution & Roadmap to `v1.0.0`

From `rc1` (establishing the open `manual`-first flow and five-gate workflow), through `rc6` (delivering the portable EXE, EN/ZH i18n, and loopback hardening), to `rc8–rc10` (introducing **MotionRig v5, 8 pointer styles, matte cleanup preview, local library backups, and the standalone offline gallery**), the project has matured into a self-contained open-source desktop product.

**Next steps toward `v1.0.0` GA**:
- [ ] Push the public GitHub repository, publish the `v1.0.0rc10` Pre-release, and add direct repository & download links to this page.
- [ ] Complete end-to-end bare-metal validation of `Install.bat` / `Restore.bat` on Windows and live playback verification in macOS Mousecape.
- [ ] Expand the pose prompt library and add auto-correction rules for common tricky community character cutouts.
