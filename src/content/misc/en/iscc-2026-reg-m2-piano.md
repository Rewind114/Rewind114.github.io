---
title: "Black & White Strings"
event: "ISCC 2026 · Regional"
category: "Stego & Forensics"
difficulty: "Hard"
summary: "21 barcode PNGs split QR rows A–U across three channels: Code128 barcodes, PNG Comment metadata, and row-0 Red LSB. Reconstructing the 21×21 QR unlocks score.rar, and decompressing the sheet-music PDF stream uncovers invisible text (3 Tr) pointing to the final flag."
keyChain: "3-channel harvest of rows A–U (6-hex) → low 21 bits rebuild 21×21 QR for RAR pwd → decompress PDF stream for invisible text (3 Tr) → Hex+Base64 maps score digits"
date: 2026-05-09
tools:
  - "zxing-cpp"
  - "Pillow"
  - "zlib"
  - "7-Zip"
flag: "5GeuhlHwJKK58IT4151515"
featured: false
draft: false
---

## 1. Challenge Overview & Entry Point

Unpacking the archive yields **21 images** (`barcode_00.png` ~ `barcode_20.png`) plus an encrypted archive `score.rar`. Scanning the barcodes directly recovers only a subset of rows formatted like `A1fc37fA`, `D17575dD`, `H000300H`—matching uppercase letters `A–U` wrapping a 6-digit hex value.

21 rows (`A–U`) is an exact fit for a **Version 1 QR code (21×21)**; the missing rows are stashed across two additional steganographic channels.

## 2. Step-by-Step Solution

1. **Harvest All 21 Rows (A–U) Across Three Channels**: Scan every image against `^([A-U])([0-9a-fA-F]{6})\1$` across three sources:
   - **Code128 Barcode** (`A`, `D`, `H`, `J`, `L`, `N`, `P`, `Q`, `R`)
   - **PNG `Comment` Metadata** (`C`, `E`, `F`, `G`, `I`, `S`, `U`)
   - **Row-0 Red-Channel LSB** (length-prefixed first byte: `B`, `K`, `M`, `O`, `T`)
2. **Rebuild the 21×21 QR & Unlock the RAR**: Convert each 6-hex string to 24-bit binary, keep the lower 21 bits, plot them row by row into a monochrome matrix (with a 4-module white quiet zone), and scan to obtain the password for `score.rar`, extracting `music score.pdf`.
3. **Extract Invisible PDF Text (`3 Tr`)**: `zlib`-decompress the PDF content streams to locate hex text hidden under rendering mode `3 Tr` (invisible text):
   - `4b45592b626e5674596d567959574a76646d56736157356c33` → ASCII: `KEY+bnVtYmVyYWJvdmVsaW5l3`
   - Base64-decoding the body gives `numberaboveline`; appending the trailing `3` yields `numberaboveline3`. Reading the note numbers above staff line 3 on the sheet music assembles the final flag.

## 3. Core Exploit Snippet (3-Channel Extraction + QR Rebuild + PDF Stream Dump)

```python
import re, zlib
from pathlib import Path
from PIL import Image

ROW_RE = re.compile(r"^([A-U])([0-9a-fA-F]{6})\1$")

def read_row0_red_lsb(path: Path) -> str:
    img = Image.open(path).convert("RGBA")
    bits = [img.getpixel((x, 0))[0] & 1 for x in range(img.size[0])]
    raw = bytes(int("".join(map(str, bits[i:i+8])), 2) for i in range(0, len(bits) - 7, 8))
    return raw[1 : 1 + raw[0]].decode("ascii", errors="ignore") if raw else ""

def build_qr(rows: dict, out="rebuilt_qr.png", scale=16, quiet=4):
    n = 21
    img = Image.new("L", ((n + quiet * 2) * scale,) * 2, 255)
    for y in range(n):
        row = bin(int(rows[chr(65 + y)], 16))[2:].zfill(24)[-21:]
        for x, bit in enumerate(row):
            if bit == "1":
                for yy in range((y + quiet) * scale, (y + quiet + 1) * scale):
                    for xx in range((x + quiet) * scale, (x + quiet + 1) * scale):
                        img.putpixel((xx, yy), 0)
    img.save(out)

# Decompress PDF streams to locate "3 Tr" invisible text
raw_pdf = Path("music score.pdf").read_bytes()
for m in re.finditer(rb"stream\r?\n(.*?)\r?\nendstream", raw_pdf, re.S):
    try:
        text = zlib.decompress(m.group(1)).decode("latin1", errors="replace")
        if "3 Tr" in text:
            print(text)
    except Exception:
        pass
```

## 4. Key Takeaways

- **21 groups of 6-digit hex (24 bits)** is a dead giveaway for reconstructing a Version 1 (21×21) QR code. Always add a `4`-module white quiet zone when rendering, or most QR decoders will silently fail.
- PDF `3 Tr` (Text Rendering Mode = Invisible) is pure syntax-level stego—completely invisible on screen, yet sitting in plaintext once you `zlib`-decompress the `stream` objects.
