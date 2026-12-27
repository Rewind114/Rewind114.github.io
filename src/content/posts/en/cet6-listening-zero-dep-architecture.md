---
title: "Building a Zero-Dependency CET-6 Intensive Listening App: iOS HTTP 206 Streaming, Browser VAD Splitting & 8.45 MB Single-File Offline Packaging"
summary: "A postmortem of four critical engineering details encountered while building a cross-device CET-6 intensive listening app in vanilla HTML/CSS/JS and Python—complete with reusable production code."
date: 2026-12-09
tags:
  - "Frontend Architecture"
  - "Web Audio"
  - "PWA"
  - "Debugging"
project: "cet6-listening-lab"
draft: false
---

When building the [CET-6 Intensive Listening Web App](/projects/cet6-listening-lab), I set a deliberately restrained engineering goal: **zero frontend build tools and zero third-party frameworks—fit every core interaction into a single vanilla page that runs smoothly across desktop, iPhone, and Android, and can even be dropped onto a phone as a standalone HTML file for 100% offline practice.**

It sounds lightweight on paper, yet refining it to the point where daily high-frequency listening drills actually feel effortless turned up four concrete engineering hurdles. This post documents each bottleneck alongside the exact code that solved it.

---

## 1. Broken Audio Seeking on iOS Safari: Hand-Writing an HTTP 206 Byte-Range Server

### The Bug
Serving the app over LAN with Python's standard `http.server.SimpleHTTPRequestHandler` worked seamlessly in desktop Chrome—sentence playback and arbitrary seeking (`audio.currentTime = s.start`) behaved without a hitch. The moment I opened it on iPhone Safari, however, tapping sentence #8 restarted the track from `00:00` every time, breaking sentence-by-sentence intensive listening completely.

### Root Cause & Fix
When seeking within an `<audio>` element, iOS Safari's media engine **strictly requires the server to support HTTP byte-range requests (`Accept-Ranges: bytes` and `206 Partial Content`)**, whereas Python's built-in handler only serves full `200 OK` responses.

The fix is concise: subclass `SimpleHTTPRequestHandler` in `mobile_server.py` to add `Range` header parsing, `416` out-of-bounds checks, and `64 KB` chunked streaming:

```python
class RangeHTTPRequestHandler(SimpleHTTPRequestHandler):
    """Support full HTTP 206 Partial Content byte-range requests (fixes iOS Safari audio seeking)."""

    def end_headers(self):
        self.send_header("Accept-Ranges", "bytes")
        self.send_header("Cache-Control", "no-cache")
        super().end_headers()

    def serve_range_file(self, path, range_header):
        size = os.path.getsize(path)
        m = re.match(r"bytes=(\d*)-(\d*)", range_header.strip())
        if not m:
            super().do_GET()
            return
        start = int(m.group(1)) if m.group(1) else 0
        end = min(int(m.group(2)) if m.group(2) else size - 1, size - 1)
        if start > end or start >= size:
            self.send_response(416)
            self.send_header("Content-Range", f"bytes */{size}")
            self.end_headers()
            return

        length = end - start + 1
        self.send_response(206)
        self.send_header("Content-Type", self.guess_type(path))
        self.send_header("Content-Range", f"bytes {start}-{end}/{size}")
        self.send_header("Content-Length", str(length))
        self.end_headers()
        with open(path, "rb") as f:
            f.seek(start)
            remaining = length
            while remaining > 0:
                chunk = f.read(min(65536, remaining))
                if not chunk:
                    break
                try:
                    self.wfile.write(chunk)
                except (BrokenPipeError, ConnectionResetError):
                    break
                remaining -= len(chunk)
```

While adding the handler, I also exposed a `/qr` endpoint powered by `qrcode` to render a LAN access QR code—scan it on a phone, tap "Add to Home Screen", and you get a full-screen PWA experience out of the box.

---

## 2. The 8.45 MB Single-File Offline HTML: Voice Compression & Blob Garbage Collection

To let phones run completely decoupled from a desktop server or internet connection, **8 full-length listening tracks (15.5 minutes total), 28 standalone question-prompt clips, and a 1,142-entry offline dictionary** all had to be bundled inside one standalone HTML file.

Two targeted optimizations made that feasible:

1. **Voice-tuned transcoding**: Re-encoding every MP3 with FFmpeg at `48 kbps / 24 kHz / mono` preserves crisp spoken English intelligibility while cutting audio size by roughly **3x**, keeping the entire package (even including Base64 overhead) down to **8.45 MB**.
2. **Converting to `Blob ObjectURL` on startup and immediately releasing Base64 strings**: Assigning multi-megabyte `data:audio/mpeg;base64,...` data URIs directly to `<audio src>` wastes mobile memory and degrades seek responsiveness. Instead, the startup script hydrates them once into in-memory `Blob` URLs and immediately runs `delete` on the raw Base64 fields so the GC can reclaim them:

```javascript
(function hydrateBlobs() {
  function b64ToUrl(b64) {
    var bin = atob(b64);
    var arr = new Uint8Array(bin.length);
    for (var i = 0; i < bin.length; i++) arr[i] = bin.charCodeAt(i);
    return URL.createObjectURL(new Blob([arr], { type: 'audio/mpeg' }));
  }

  (window.CET6_LISTENING_DATA || []).forEach(function (item) {
    if (item.audio_b64 && !item.audio) {
      item.audio = b64ToUrl(item.audio_b64);
      delete item.audio_b64; // Immediately release the large string reference
    }
    (item.questions || []).forEach(function (q) {
      if (q.q_audio_b64 && !q.q_audio) {
        q.q_audio = b64ToUrl(q.q_audio_b64);
        delete q.q_audio_b64;
      }
    });
  });
})();
```

---

## 3. Tap-to-Lookup Dictionary Details: Preventing Garbled Entities, Click Collisions & Quiz Spoilers

Wrapping every English word on the page in a tappable `<span class="cw">` for instant lookups looks deceptively simple, yet three subtle pitfalls show up immediately in practice:

### Detail A: Tokenize Word Boundaries First, Escape HTML Separately
If you run `escapeHtml(text)` first and then match English words with a regex to wrap them in `<span>` tags, HTML entities such as `&amp;` and `&lt;` get misidentified as words (`amp`, `lt`), breaking the rendered markup. The right approach is to walk regex matches across the raw string and escape non-word slices and word tokens independently:

```javascript
function wrapClickableWords(text) {
  const s = text || '';
  const re = /[A-Za-z]+(?:['’-][A-Za-z]+)*/g;
  let out = '', last = 0, m;
  while ((m = re.exec(s)) !== null) {
    if (m.index > last) out += escapeHtml(s.slice(last, m.index));
    const raw = m[0];
    const clean = raw.replace(/’/g, "'").replace(/^['-]+|['-]+$/g, '');
    out += clean
      ? `<span class="cw" data-w="${escapeHtml(clean)}">${escapeHtml(raw)}</span>`
      : escapeHtml(raw);
    last = re.lastIndex;
  }
  if (last < s.length) out += escapeHtml(s.slice(last));
  return out;
}
```

### Detail B: Zero Conflict Between Card Clicks and Word Lookups
Whole sentence cards are clickable (to switch playback to that sentence), and entire exam option rows are clickable (to select A/B/C/D). Placing a single early-return guard at the top of each parent click handler keeps the two interactions cleanly separated:

```javascript
if (e.target.closest('.cw')) return;
```

A global delegated listener then intercepts `.cw` clicks and calls `e.stopPropagation()`, delivering an effortless interaction: tap open space to switch lines or select an answer, and tap any word to inspect its dictionary entry.

### Detail C: Spoiler Prevention in Quiz Mode
On the exam-practice view, if a learner taps an unfamiliar word inside an answer option before clicking "Check Answers", showing the matching transcript sentence from the current passage inside the dictionary popup would give away the answer on the spot!

To block leaks, the example-sentence aggregator `collectWordExamples()` adds an explicit spoiler gate:

```javascript
// Only display transcript examples from the current passage outside quiz mode or after checking answers
const allowSpoilerRisk = !ctx.quizText || app.quizChecked;
if (allowSpoilerRisk && app.curItem) {
  app.curItem.sentences.forEach((s, idx) => {
    if (examples.length >= 3 || idx === ctx.sentIdx) return;
    if (matchWordInText(s.en, forms)) {
      pushEx(`📖 本篇例句 · #${idx + 1}`, s.en, s.zh, idx); // "Current passage"
    }
  });
}
```

Before submitting answers, option-word lookups show only the current question context alongside real exam examples from *other* passages—preserving instant lookups without spoiling the test.

---

## 4. Pure-Frontend, Backend-Free VAD: 20 ms Sliding-Window RMS Sentence Splitting

Rather than restricting the app to its 8 built-in exam passages, I wanted users to drag any past CET-4/6, IELTS, or TOEFL MP3 directly into the browser and get automatic sentence-by-sentence slicing.

Using the browser's native **Web Audio API** (`AudioContext.decodeAudioData()`) to decode mono PCM samples, the splitter computes short-time RMS (root-mean-square) energy across **20 ms frames**. Whenever a consecutive run of silent frames reaches the user-configured pause threshold (default `450 ms`), it cuts a segment—keeping slight lead-in and tail padding so initial consonants never get clipped:

```javascript
function splitAudioBufferBySilence(audioBuffer, minSilenceMs = 450, rmsThresh = 0.018) {
  const data = audioBuffer.getChannelData(0);
  const sr = audioBuffer.sampleRate;
  const winSize = Math.floor(sr * 0.02); // 20 ms sliding window
  const totalFrames = Math.floor(data.length / winSize);
  const isSilent = new Uint8Array(totalFrames);

  for (let f = 0; f < totalFrames; f++) {
    let sum = 0;
    const base = f * winSize;
    for (let k = 0; k < winSize; k++) {
      const v = data[base + k];
      sum += v * v;
    }
    if (Math.sqrt(sum / winSize) < rmsThresh) isSilent[f] = 1;
  }

  const minSilFrames = Math.max(4, Math.floor(minSilenceMs / 20));
  const segments = [];
  let inSpeech = false, segStart = 0, silRun = 0;

  for (let f = 0; f < totalFrames; f++) {
    if (!isSilent[f]) {
      if (!inSpeech) {
        inSpeech = true;
        segStart = Math.max(0, (f - 2) * 0.02); // 40 ms lead-in padding to avoid clipping consonants
      }
      silRun = 0;
    } else if (inSpeech) {
      silRun++;
      if (silRun >= minSilFrames) {
        const segEnd = Math.min(audioBuffer.duration, (f - silRun + 4) * 0.02);
        if (segEnd - segStart >= 0.8) {
          segments.push({ start: Number(segStart.toFixed(2)), end: Number(segEnd.toFixed(2)) });
        }
        inSpeech = false;
        silRun = 0;
      }
    }
  }
  return segments;
}
```

Once an MP3 is dropped in, two live sliders remain on screen—"Minimum Pause Duration" and "Silence Sensitivity". Tweaking either and clicking "Re-split" reuses the already-decoded `AudioBuffer` to re-segment the file in under a second with no re-upload required.

---

## Takeaways

The biggest takeaway from building this tool is that **for personal productivity software, restraining your tech stack frees you to invest all your effort in user-experience details**. With zero bundler or framework baggage, 1,489 lines of vanilla code delivered instant startup, zero maintenance, cross-platform compatibility, and an 8.45 MB single-file offline bundle you can carry anywhere—and every tiny paper cut that got smoothed away (iOS HTTP 206 seeking, spoiler-safe quiz lookups, 40 ms anti-clipping padding) was uncovered through real daily use.
