---
title: "Mystery File Plus"
event: "ISCC 2026 · Arena"
category: "Audio & Signal"
difficulty: "Insane"
summary: "Carve an encrypted 7z archive appended after Herta_1.png's IEND chunk using a 32-char password from the Red-channel LSB, then diff stereo channels across all 50 extracted WAV files to isolate 2016 delta samples (42×48) starting at 1.5s in 3.wav."
keyChain: "PNG IEND tail 7z + R-LSB 32-char password → extract 50 WAVs → stereo diff uniquely hits 3.wav (2016 samples) → map diff 1/2 to 0/1"
date: 2026-05-10
tools:
  - "Python"
  - "Pillow"
  - "py7zr"
  - "NumPy / wave"
flag: "ISCC{16c2ff3a-4443-4c1e-878a-39e74ed3544c}"
featured: false
draft: false
---

## 1. Challenge Overview & Entry Point

Unpacking the outer extensionless archive yields a challenge note and `Herta_1.png`:

- **Layer 1 (Polyglot Tail + LSB)**: Immediately after `IEND + 8` in `Herta_1.png` sits the 7z magic `37 7A BC AF 27 1C` for an encrypted archive. Following the prompt's hint, extracting the **Red-channel LSB** (MSB-first) starts right off with the 32-char hex password `9f42d1364eee400aa7620c0400110223`.
- **Layer 2 (50 WAVs & Rabbit-Hole Avoidance)**: Extracting the 7z yields `1.wav` through `50.wav` (44100 Hz, 16-bit PCM, stereo). It is easy to fall into the legacy variant's trap—trying to assemble 50 nibbles across 50 WAVs or fixating on the rhythm hint (`IV/CRX`) in `9.wav`. The real "Plus" breakthrough comes from a **stereo channel consistency sweep**.

## 2. Step-by-Step Solution

1. **Carve & Extract the Trailing 7z**: Slice everything after `IEND + 8` into `tail.7z` and unlock it with the 32-char password from R-LSB to get the 50 WAV files.
2. **Full Stereo Diff Scan**: Compare `left != right` across all 50 files. Exactly 49 files have identical left and right channels; **only `3.wav` contains `2016` differing samples**.
3. **Locate Payload Window & Decode Mapping**:
   - The differences start precisely at sample index `66150` (exactly `44100 × 1.5s`) and span `2016` contiguous samples (`42 × 48`, matching a 42-byte UUID flag structure).
   - `left - right` takes only two values, `{1, 2}`. Mapping `1 → 0` and `2 → 1` extracts the full 2016-bit payload and recovers the final UUID flag.

## 3. Core Exploit Snippet (PNG 7z Carving + Stereo Diff Sweep)

```python
import glob, os, wave
import numpy as np
from pathlib import Path
from PIL import Image

# 1. Extract password from PNG R-LSB & carve trailing 7z
raw = Path("Herta_1.png").read_bytes()
Path("tail.7z").write_bytes(raw[raw.index(b"IEND") + 8 :])

img = Image.open("Herta_1.png").convert("RGB")
bits = [r & 1 for r, _, _ in img.getdata()]
lsb_bytes = bytes(int("".join(map(str, bits[i:i+8])), 2) for i in range(0, 512, 8))
print("R-LSB head:", lsb_bytes[:32])

# 2. Scan left-right channel differences across all 50 WAV files
for fp in sorted(glob.glob("f1ag_01/*.wav"), key=lambda p: int(Path(p).stem)):
    with wave.open(fp, "rb") as w:
        pcm = np.frombuffer(w.readframes(w.getnframes()), dtype="<i2").reshape(-1, 2)
    diff = pcm[:, 0] - pcm[:, 1]
    nz = np.flatnonzero(diff)
    if len(nz):
        print(os.path.basename(fp), "diff_count=", len(nz), "vals=", sorted(set(diff[nz])))
        bits_out = "".join("0" if d == 1 else "1" for d in diff[nz])
```

## 4. Key Takeaways

- When handed dozens of homogeneous WAV files, a 10-line batch script tabulating **length, sample rate, L−R channel delta, and spectral peaks** is ten times faster than dragging files into Audacity one by one.
- "Plus" remixes frequently preserve decoy clues from older versions. Whenever an outlier statistic pops out (the sole file `3.wav` with stereo diffs totaling `2016 = 42 × 48`), pivot immediately and drill in.
