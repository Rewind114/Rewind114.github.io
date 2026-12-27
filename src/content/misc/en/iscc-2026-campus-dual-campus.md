---
title: "Letter from Twin Campuses"
event: "ISCC 2026 · Campus"
category: "Audio & Signal"
difficulty: "Easy"
summary: "Classic three-stage warmup combo: read the archive password straight from an Audacity spectrogram, carve a hidden RAR appended to a JPG to unpack 8 pinyin-named fragment files, and assemble the flag following Shanghai Normal University's motto."
keyChain: "Audacity spectrogram password → carve trailing RAR from JPG → order fragments by SHNU motto (hou/de/bo/xue/qiu/shi/du/xing)"
date: 2026-04-20
tools:
  - "Audacity"
  - "010 Editor / binwalk"
  - "WinRAR / 7-Zip"
flag: "ISCC{wE3rT5yU7iO9pL0kJ2hG4fD6sA8qQ}"
featured: false
draft: false
---

## 1. Challenge Overview & Entry Point

A textbook beginner multi-carrier Misc challenge split neatly into three steps: **audio spectrogram + polyglot image carving + cultural ordering**.

## 2. Step-by-Step Solution

1. **Read Password from Audio Spectrogram**: Open the audio clip in Audacity and switch to Spectrogram view—the archive password is drawn directly in the high-frequency band.
2. **Carve Hidden RAR from the JPG**: Inspect the image tail (`binwalk` or `010 Editor` searching for the `Rar!` magic `52 61 72 21`), carve out the embedded encrypted RAR, and unlock it with the spectrogram password.
3. **Order Fragments by University Motto**: Extraction produces 8 pinyin-named fragment files (`hou`, `de`, `bo`, `xue`, `qiu`, `shi`, `du`, `xing`). Read each file's bytes in 010 Editor and concatenate them in the exact order of Shanghai Normal University's motto **「厚德 · 博学 · 求是 · 笃行」** (`hou → de → bo → xue → qiu → shi → du → xing`) to recover the full flag.

## 3. Core Assembly Script (One-Shot Motto Concatenation)

```python
from pathlib import Path

order = ["hou", "de", "bo", "xue", "qiu", "shi", "du", "xing"]
root = Path("campus_fragments")
body = "".join((root / name).read_text(encoding="utf-8").strip() for name in order)
print(f"ISCC{{{body}}}")
```

## 4. Key Takeaways

- In campus or themed CTF challenges, unordered pinyin-named fragments (e.g., eight 3–4 byte files) almost always spell out the host university's **motto, name, or landmarks**—sound them out first to lock in the ordering instantly.
- Whenever you receive an **audio + image** pair, the golden opening move is: **spectrogram for audio, tail carving + LSB for the image**.
