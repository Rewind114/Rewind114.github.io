---
title: "Warmup — Corrupted Archive (archive_07)"
event: "2026 YWB"
category: "Archives & Encoding"
difficulty: "Easy"
summary: "A tampered version-needed byte in the ZIP central directory (0x14 → 0x01) breaks GUI archive tools; reading the lone entry data.txt via Python zipfile and Base64-decoding yields the flag."
keyChain: "Spot tampered ZIP central-dir version_needed byte (0x14→0x01) → extract data.txt → Base64 decode (bmR0Zw== → ndtg)"
date: 2026-04-12
tools:
  - "Python zipfile"
  - "010 Editor"
  - "Base64"
flag: "Flag{ndtg}"
featured: false
draft: false
---

## 1. Challenge Overview & Entry Point

`archive_07.zip` is only 122 bytes long, yet GUI extractors reject it as structurally corrupted. A hex inspection of the ZIP headers pinpoints the fault immediately: at offset `52` in the Central Directory, `version needed to extract` was altered from the normal `0x14` to `0x01`.

## 2. Step-by-Step Solution

1. **Bypass or Patch the Version Byte**: Either read the archive directly with Python's `zipfile` module or patch offset `52` back to `0x14` to extract the single member `data.txt`.
2. **Decode the Payload**: `data.txt` holds `bmR0Zw==`, which Base64-decodes straight to `ndtg`.
3. **Cross-Check Verification**: Packing `[compress_size, file_size, 0x01 ^ create_version, flag_bits]` forms the 4-byte key `08081500`; XORing it with `ndtg` yields `flag`, confirming the tampered header offset.

## 3. Core Exploit Script

```python
import base64, zipfile
from pathlib import Path

path = Path("archive_07.zip")
data = path.read_bytes()

with zipfile.ZipFile(path) as zf:
    info = zf.infolist()[0]
    encoded = zf.read(info)
    payload = base64.b64decode(encoded)

print("entry:", info.filename)
print("base64:", encoded.decode(), "->", payload.decode())
print(f"Flag{{{payload.decode()}}}")
```

## 4. Key Takeaways

- For "corrupted ZIP" warmups, check the four classic tamper spots first: magic bytes `50 4B 03 04`, fake-encryption flag bits, compression method, and Central Directory version fields.
- Python's `zipfile` is much more forgiving of non-fatal header inconsistencies than desktop archive managers and can frequently extract payloads untouched.
