---
title: "CET-6 Listening Sentence Trainer (Zero-Dependency PWA + Offline Single-File Edition)"
cardCover: "/images/cet6-listening-lab/pixel.png"
cardTitle: "CET-6 Listening Trainer"
cardSummary: "Sentence-level blind listening, cloze drills, and bilingual review — with audio and dictionary packed into one offline HTML file."
summary: "A dual-platform CET-6 intensive listening trainer built with zero frontend dependencies (vanilla HTML/CSS/JS) and a Python audio-and-dictionary pipeline: featuring 3-stage blind-to-cloze playback, exam-faithful hidden-stem audio questions, 100%-coverage offline tap-to-lookup dictionary, and browser-side Web Audio VAD sentence splitting."
date: 2026-12-09
updatedDate: 2026-12-13
status: "Completed"
category: "Web & Tools"
techStack:
  - "Vanilla JS / PWA"
  - "Web Audio API"
  - "Python / HTTP 206"
  - "edge-tts"
  - "FFmpeg"
highlights:
  - "1,489-line zero-build, zero-dependency single-page app shipping 8 real exam passages, 124 millisecond-aligned sentences, and 284 curated 3-stage cloze blanks"
  - "Reproduces real exam hidden-stem listening with 28 dedicated question audio tracks plus a 1,142-entry offline dictionary (100% passage & option coverage with spoiler protection during quizzes)"
  - "Dual delivery modes: LAN QR-code streaming (custom HTTP 206 Range server fixing iOS Safari seeking) and an 8.45 MB fully offline single-file HTML — plus drag-and-drop VAD auto-splitting for any local MP3"
featured: true
cover: "/images/cet6-listening-lab/cover-en.svg"
draft: false
---

## 1. Motivation & Exam-Prep Pain Points

Preparing for the CET-6 English listening exam with standard audio players or traditional quiz apps usually runs into four practical frustrations:

1. **Passage-only playback breaks focus**: Constantly scrubbing a tiny progress bar just to replay one tricky sentence ruins concentration.
2. **All-or-nothing transcripts**: Either you listen completely blind and feel lost, or the full script sits on screen and turns listening practice into reading — missing the crucial **"full blind → catch key words → bilingual verification"** ladder.
3. **Quiz UIs spoil real exam conditions**: Most digital question banks print the question stem right above the choices, whereas the real CET-6 booklet **prints only options and never the question** — forcing you to catch the spoken prompt live.
4. **High friction for lookups and mobile use**: Switching apps to check unfamiliar words breaks flow, and switching between desktop and phone (or studying completely offline) rarely works seamlessly.

To fix all four at once, I built a cross-device intensive listening tool from scratch using **zero-build, zero-dependency vanilla web code paired with an offline Python audio and dictionary pipeline**.

---

## 2. Live Screenshots

Click any screenshot to inspect the original `1280×800` capture.

<figure class="shot-card" style="margin: 1.4em 0;">
  <a href="/images/cet6-listening-lab/desktop-three-stage.png" target="_blank" rel="noreferrer">
    <img src="/images/cet6-listening-lab/desktop-three-stage.png" alt="Main interface of the CET-6 listening trainer showing the 3-stage cinema player and sentence-by-sentence breakdown list" loading="lazy" style="max-height: 480px;" />
  </a>
  <figcaption><strong>3-Stage Cinema Player &amp; Millisecond Sentence List</strong>: The dark cinema stage automatically cycles each sentence through ① Full Blind → ② Cloze Focus → ③ Highlighted Bilingual Review. Below it sit single-sentence / full-passage modes, dictation grading, and a dropzone to auto-split any local MP3 via Web Audio VAD.</figcaption>
</figure>

<div class="shot-grid">
  <figure class="shot-card">
    <a href="/images/cet6-listening-lab/desktop-word-popup.png" target="_blank" rel="noreferrer">
      <img src="/images/cet6-listening-lab/desktop-word-popup.png" alt="Tap any English word to display offline phonetic transcription, definitions, and original exam audio example" loading="lazy" />
    </a>
    <figcaption><strong>Instant Offline Tap-to-Lookup Dictionary</strong>: Tap any English word inside the player, sentence list, or quiz options to reveal IPA phonetics, audio pronunciation, Chinese glosses, and the exact exam sentence with the word highlighted — complete with one-tap original-clip playback.</figcaption>
  </figure>
  <figure class="shot-card">
    <a href="/images/cet6-listening-lab/desktop-quiz-hidden-stem.png" target="_blank" rel="noreferrer">
      <img src="/images/cet6-listening-lab/desktop-quiz-hidden-stem.png" alt="Exam-faithful hidden-stem quiz mode with dedicated question audio buttons" loading="lazy" />
    </a>
    <figcaption><strong>Exam-Faithful Hidden-Stem Quiz Mode</strong>: All 28 exam questions hide their written stems by default, pairing each question with an independent <code>Play Question</code> audio channel that never loses your passage playback position.</figcaption>
  </figure>
</div>

---

## 3. Architecture & Dual-Mode Delivery

The project splits cleanly into an **offline Python asset pipeline** and a **pure vanilla cross-device runtime**. You can serve it over LAN with a scannable QR code (and install it to your home screen as a PWA) or bundle everything into a single **8.45 MB offline HTML file** that runs with airplane mode on:

<div class="diagram-card">
  <svg viewBox="0 0 820 350" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Architecture diagram of the CET-6 listening trainer showing Python offline pipeline, dual delivery modes, and vanilla PWA modules">
    <rect x="12" y="14" width="236" height="322" rx="14" fill="var(--bg-subtle)" stroke="var(--border-strong)" stroke-width="1.5"/>
    <text x="130" y="42" text-anchor="middle" fill="var(--accent)" font-size="12.5" font-weight="700">Python Offline Pipeline</text>
    <rect x="28" y="60" width="204" height="58" rx="10" fill="var(--bg-elevated)" stroke="var(--border)"/>
    <text x="130" y="83" text-anchor="middle" fill="var(--text)" font-size="11.5" font-weight="600">edge-tts Synthesis &amp; Stitch</text>
    <text x="130" y="102" text-anchor="middle" fill="var(--text-secondary)" font-size="9.8">8 passages + 28 Qs · ms timeline</text>
    <rect x="28" y="132" width="204" height="58" rx="10" fill="var(--bg-elevated)" stroke="var(--border)"/>
    <text x="130" y="155" text-anchor="middle" fill="var(--text)" font-size="11.5" font-weight="600">ECDICT + Core Lexicon</text>
    <text x="130" y="174" text-anchor="middle" fill="var(--text-secondary)" font-size="9.8">dict.js (1,142 entries · 100% hit)</text>
    <rect x="28" y="204" width="204" height="58" rx="10" fill="var(--bg-elevated)" stroke="var(--border)"/>
    <text x="130" y="227" text-anchor="middle" fill="var(--text)" font-size="11.5" font-weight="600">FFmpeg Speech Compression</text>
    <text x="130" y="246" text-anchor="middle" fill="var(--text-secondary)" font-size="9.8">48 kbps / 24 kHz mono · 3× smaller</text>
    <rect x="28" y="276" width="204" height="44" rx="10" fill="var(--bg-elevated)" stroke="var(--border)"/>
    <text x="130" y="302" text-anchor="middle" fill="var(--text-secondary)" font-size="10.2">Exports companion .docx workbook</text>
    <line x1="248" y1="115" x2="282" y2="115" stroke="var(--accent)" stroke-width="2"/>
    <polygon points="278,110 288,115 278,120" fill="var(--accent)"/>
    <line x1="248" y1="235" x2="282" y2="235" stroke="var(--accent)" stroke-width="2"/>
    <polygon points="278,230 288,235 278,240" fill="var(--accent)"/>
    <rect x="290" y="14" width="224" height="322" rx="14" fill="var(--bg-subtle)" stroke="var(--accent)" stroke-opacity="0.55" stroke-width="1.5"/>
    <text x="402" y="42" text-anchor="middle" fill="var(--accent)" font-size="12.5" font-weight="700">Zero-Friction Delivery</text>
    <rect x="306" y="64" width="192" height="110" rx="10" fill="var(--bg-elevated)" stroke="var(--accent)" stroke-opacity="0.55"/>
    <text x="402" y="87" text-anchor="middle" fill="var(--text)" font-size="11.5" font-weight="700">Mode A · LAN QR Server</text>
    <text x="402" y="109" text-anchor="middle" fill="var(--text-secondary)" font-size="9.8">mobile_server.py auto QR page</text>
    <text x="402" y="129" text-anchor="middle" fill="var(--text-secondary)" font-size="9.8">Full HTTP Range / 206 streaming</text>
    <text x="402" y="151" text-anchor="middle" fill="var(--accent)" font-size="9.8" font-weight="600">Fixes iOS Safari audio seeking</text>
    <rect x="306" y="194" width="192" height="122" rx="10" fill="var(--accent-soft)" stroke="var(--accent)" stroke-opacity="0.55"/>
    <text x="402" y="217" text-anchor="middle" fill="var(--accent-soft-text)" font-size="11.5" font-weight="700">Mode B · Single Offline HTML</text>
    <text x="402" y="239" text-anchor="middle" fill="var(--text-secondary)" font-size="9.8">8.45 MB inline audio &amp; dict</text>
    <text x="402" y="259" text-anchor="middle" fill="var(--text-secondary)" font-size="9.8">Base64 → Blob ObjectURL boot</text>
    <text x="402" y="279" text-anchor="middle" fill="var(--text-secondary)" font-size="9.8">Deletes raw strings to free RAM</text>
    <text x="402" y="301" text-anchor="middle" fill="var(--accent-soft-text)" font-size="9.8" font-weight="600">Works offline on mobile, no install</text>
    <line x1="514" y1="175" x2="548" y2="175" stroke="var(--accent)" stroke-width="2"/>
    <polygon points="544,170 554,175 544,180" fill="var(--accent)"/>
    <rect x="556" y="14" width="252" height="322" rx="14" fill="var(--bg-subtle)" stroke="var(--border-strong)" stroke-width="1.5"/>
    <text x="682" y="42" text-anchor="middle" fill="var(--accent)" font-size="12.5" font-weight="700">Vanilla PWA Core Modules</text>
    <rect x="572" y="60" width="220" height="54" rx="10" fill="var(--bg-elevated)" stroke="var(--border)"/>
    <text x="682" y="83" text-anchor="middle" fill="var(--text)" font-size="11.5" font-weight="600">3-Stage Cinema &amp; Swipe Nav</text>
    <text x="682" y="101" text-anchor="middle" fill="var(--text-secondary)" font-size="9.8">① Blind → ② Cloze → ③ Highlighted</text>
    <rect x="572" y="126" width="220" height="54" rx="10" fill="var(--bg-elevated)" stroke="var(--border)"/>
    <text x="682" y="149" text-anchor="middle" fill="var(--text)" font-size="11.5" font-weight="600">Dual-Channel Hidden-Stem Quiz</text>
    <text x="682" y="167" text-anchor="middle" fill="var(--text-secondary)" font-size="9.8">Dedicated qAudio + offline TTS fallback</text>
    <rect x="572" y="192" width="220" height="54" rx="10" fill="var(--bg-elevated)" stroke="var(--border)"/>
    <text x="682" y="215" text-anchor="middle" fill="var(--text)" font-size="11.5" font-weight="600">Spoiler-Safe Word Lookup</text>
    <text x="682" y="233" text-anchor="middle" fill="var(--text-secondary)" font-size="9.8">Lemmatization · IPA · Original clip</text>
    <rect x="572" y="258" width="220" height="62" rx="10" fill="var(--bg-elevated)" stroke="var(--border)"/>
    <text x="682" y="281" text-anchor="middle" fill="var(--text)" font-size="11.5" font-weight="600">Client Web Audio VAD Splitter</text>
    <text x="682" y="300" text-anchor="middle" fill="var(--text-secondary)" font-size="9.8">20 ms sliding RMS · Auto-split MP3</text>
  </svg>
  <p class="diagram-caption">Figure 1: Offline data pipeline, dual delivery architecture, and four core frontend modules of the CET-6 Listening Trainer.</p>
</div>

---

## 4. Five-Iteration Evolution from Prototype to Product

| Iteration | Core Problem Solved | Key Deliverables & Changes |
| :---: | --- | --- |
| **Phase 1** | Whole-track audio prevented sentence-level drilling | Curated 8 CET-6 passages across Sections A/B/C; synthesized millisecond `[start, end]` timestamps via `edge-tts` (`data.js`); added single-sentence loop, playback speed, live passage tracking, dictation check, and client-side VAD splitting |
| **Phase 2** | Transcripts were either 100% hidden or 100% exposed | Inspired by the Bilibili 3-stage cloze listening method (`BV15AAHzrEhZ`), built the cinema-style 3-stage player (284 curated content-word blanks) alongside a generated Word study workbook |
| **Phase 3** | Mobile ergonomics and offline reliability | Rebuilt the UI as a mobile-first PWA with drawer navigation, thumb-zone controls, and swipe sentence switching; added LAN QR server (`mobile_server.py`) and the 8.45 MB single-file offline HTML |
| **Phase 4** | Digital quizzes spoiled written question stems | Hid all 28 question stems by default, synthesized 28 standalone question MP3s, and routed question playback through an independent `<audio id="qAudio">` channel without resetting passage progress |
| **Phase 5** | Switching apps for vocabulary broke focus | Built `dict.js` (1,142 entries) from ECDICT + CET-6 core wordlists, enabling tap-anywhere lookups with lemmatization, original-clip example playback, and quiz spoiler protection |

---

## 5. Quantitative Results & Deliverables

| Dimension | Measured Output |
| --- | --- |
| Core Web App | `index.html` (1,489 lines of pure vanilla HTML/CSS/JS, **zero third-party frontend dependencies**) |
| Built-in Exam Corpus | **8** CET-6 passages (Section A: 3 / B: 3 / C: 2), total runtime **15.5 minutes** |
| Sentence Alignment & Cloze | **124** millisecond-aligned sentences · **284** curated cloze blanks · **101** core-word & liaison notes |
| Exam-Faithful Quiz Bank | **28** hidden-stem multiple-choice questions + **28** dedicated question audio clips (`data.js`, 90.7 KB) |
| Offline Dictionary Coverage | `dict.js` with **1,142** entries (124.5 KB), matching **1,088 / 1,088** word forms across passages & options (**100%** hit rate) |
| Offline Single-File Bundle | `六级听力精听_手机离线单文件版.html` (**8.45 MB**, all audio, quiz data, and dictionary inlined) |
| LAN & Companion Utilities | `mobile_server.py` (custom HTTP 206 + QR launch page), one-click `.bat` launcher, printable `.docx` workbook |

---

## 6. Recommended Study Flow & Technical Deep Dive

A clean four-step loop for daily exam prep:

1. **Three-stage intensive pass**: Turn on 3-stage mode so each sentence automatically progresses through blind listening → cloze focus → highlighted bilingual review.
2. **Hidden-stem self-test**: Switch to the Quiz tab, scan only the options, tap `Play Question` to hear the spoken prompt, and check answers afterward.
3. **Tap-to-reinforce vocabulary**: Tap any unfamiliar word right in place to inspect phonetics, meaning, and its real sentence context, then replay the original audio clip immediately.
4. **Drop in fresh exam MP3s**: Drag any new past-paper MP3 straight into the page to split it into sentences locally via Web Audio VAD.

For the full source-level deep dive into **iOS Safari HTTP 206 byte-range pitfalls, 8.45 MB Blob memory cleanup, spoiler-safe tokenization, and 20 ms RMS silence-based splitting**, check out the companion engineering article:

- 👉 [Building a Zero-Dependency CET-6 Listening Trainer: iOS HTTP 206 Streaming, Browser VAD Splitting, and 8.45 MB Single-File Packaging](/blog/cet6-listening-zero-dep-architecture)
