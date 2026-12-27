---
title: "Diviner's Endgame"
event: "ISCC 2026 · Arena"
category: "Stego & Forensics"
difficulty: "Insane"
summary: "Three-stage multi-carrier Misc challenge: discard 6 red herrings, assemble an intermediate key from SVG/TXT/BMP-LSB/CSV relics and hash via MD5 to unlock the first ZIP, use the ZIP comment as a Base64 index table across 64 text files to recover the 7z password, and decrypt the final AES-CBC payload with prefixes of both keys."
keyChain: "Four relics (SVG/TXT/BMP/CSV) → MD5 unlocks ZIP → ZIP Comment Base64 lookup across 64 TXTs for 7z pwd → AES-CBC with mid[:16] & pwd[:16]"
date: 2026-05-10
tools:
  - "Python"
  - "zipfile / 7z"
  - "BMP LSB"
  - "AES-CBC"
flag: "ISCC{cd1e6a3c-8348-4d9e-a26c-59c269004f84}"
featured: false
draft: false
---

## 1. Challenge Overview & Entry Point

The attachment builds an elaborate "old temple divination stall" narrative containing four relics (`SVG`, `TXT`, `BMP`, `CSV`), several decoy notes, and two encrypted archives: `窥得天机.zip` and `终局.7z`.

Step zero is spotting and discarding 6 deliberate red herrings (such as `flag{meta_lovers_die_first}`, `qian_kun_kan_li`, `should_start_in_meta`, and `ceasar+3`), then working cleanly through three stages: **Four-Relic Fragments → Comment Index Lookup → AES Endgame**.

## 2. Step-by-Step Solution

1. **Stage 1 · Reconstruct Intermediate Key `mid` from the Four Relics** (ordered Heaven → Human → Earth → Time):
   - **Heaven (SVG Coin Array)**: Reorder the Luoshu 3×3 magic-square numbers by compass position and map to the Base64 alphabet → `qW2O0z`
   - **Human (TXT Divination Lots)**: Take the first character of lots `3, 6, 9, 12, 15, 18` → `5bnImG`
   - **Earth (BMP Luoshu Plate)**: Ignore header metadata decoys and extract valid characters from row-end pixel LSBs → `4yFuUc`
   - **Time (CSV Water-Clock Calendar)**: Filter the 12 "Jie" solar terms and map the first two fractional digits of each timestamp to Base64 → `4Y0nV9`
   - Concatenating yields `mid = "qW2O0z5bnImG4yFuUc4Y0nV9"`. Its hash `MD5(mid) = 228a53da12c42a65235ca2ebefa826c1` unlocks `窥得天机.zip`.
2. **Stage 2 · ZIP Comment Base64 Index Lookup**:
   - Unpacking produces 64 text files (`0.txt` ~ `63.txt`), while `窥得天机.zip`'s archive comment is an exact 64-character permutation of the standard Base64 alphabet:
     `q7LxP0aR9Yv+u1kC3wFjI2sQmD4oJ6GfXr5hN8KpTtUVeBylHcSgZdWiEOAbMn/z`
   - For each position `i`, take the index `idx` of comment character `i` in the standard Base64 table, then pick character `idx` from file `i` to build the 64-character password `seven_pwd` that unlocks `终局.7z`.
3. **Stage 3 · AES-CBC Endgame Decryption**:
   - `终局.txt` contains Base64 ciphertext. Decrypting with AES-128-CBC + PKCS7 using `key = mid[:16]` and `iv = seven_pwd[:16]` yields the final UUID flag.

## 3. Core Exploit Snippet (Stage 2 + Stage 3)

```python
import hashlib, re, zipfile
from base64 import b64decode
from pathlib import Path
from Crypto.Cipher import AES
from Crypto.Util.Padding import unpad

B64 = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/"
mid = "qW2O0z5bnImG4yFuUc4Y0nV9"
pwd1 = hashlib.md5(mid.encode()).hexdigest()

with zipfile.ZipFile("窥得天机.zip") as zf:
    comment = zf.comment.decode()
    zf.extractall("out", pwd=pwd1.encode())

txts = sorted(Path("out").rglob("*.txt"), key=lambda p: int(re.findall(r"\d+", p.stem)[0]))
seven_pwd = "".join(txts[i].read_text(errors="ignore")[B64.index(ch)] for i, ch in enumerate(comment))

ct = b64decode("7jgRTVRxS/HSsI673SWW2yglLJbYZq295x7Eu6qCEvymWnnhkwyDg/8CduA2gQpF")
flag = unpad(AES.new(mid.encode()[:16], AES.MODE_CBC, seven_pwd.encode()[:16]).decrypt(ct), 16)
print(flag.decode())
```

## 4. Key Takeaways

- When a ZIP comment is exactly 64 characters long, draws solely from the Base64 alphabet, and accompanies exactly 64 numbered text files, think **alphabet-index lookup** rather than direct Base64 decoding.
- Never throw away intermediate keys in multi-layer Matryoshka challenges—the final symmetric cipher's Key and IV are frequently sliced directly from earlier stage secrets.
