---
title: "The Maze (maze_07)"
event: "2026 YWB"
category: "Archives & Encoding"
difficulty: "Easy"
summary: "Three nested single-file ZIP layers hide vault.bin inside dot-prefixed directories; trimming the junk suffix 30 after the Base64 '=' padding unlocks the decoded flag."
keyChain: "Recursively unpack 3-layer nested ZIP (data2.zip → hidden4.zip → vault.bin) → trim junk '30' after '=' → Base64 decode"
date: 2026-04-12
tools:
  - "Python zipfile"
  - "tar"
  - "Base64"
flag: "flag{ea632c6606becd9e46c1d392f8b0e6da}"
featured: false
draft: false
---

## 1. Challenge Overview & Entry Point

Inspecting `maze_07.zip` shows a classic nested-archive Matryoshka layout with dot-prefixed hidden directories (such as `.config`) at each layer:

```text
maze_07.zip
└── layer1/data2.zip
    └── secret3/hidden4.zip
        └── .config/user/backup5/vault.bin
```

Reading `vault.bin` gives:

```text
ZWE2MzJjNjYwNmJlY2Q5ZTQ2YzFkMzkyZjhiMGU2ZGE=30
```

## 2. Step-by-Step Solution

1. **In-Memory Recursive Unpacking**: Loop `zipfile.is_zipfile()` over `io.BytesIO` buffers until the innermost non-ZIP payload `vault.bin` pops out.
2. **Spot the Trailing Noise**: Standard Base64 terminates at the `=` padding character, making the trailing `30` deliberate garbage.
3. **Slice & Decode**: Extract the valid Base64 prefix with `^([A-Za-z0-9+/]+={0,2})` and decode it to the 32-char hex string `ea632c6606becd9e46c1d392f8b0e6da`, then wrap in `flag{}`.

## 3. Core Exploit Script

```python
import base64, io, re, zipfile
from pathlib import Path

data = Path("maze_07.zip").read_bytes()
while zipfile.is_zipfile(io.BytesIO(data)):
    with zipfile.ZipFile(io.BytesIO(data)) as zf:
        files = [info for info in zf.infolist() if not info.is_dir()]
        data = zf.read(files[0])

text = data.decode("ascii").strip()
b64 = re.match(r"^([A-Za-z0-9+/]+={0,2})", text).group(1)
print(f"flag{{{base64.b64decode(b64).decode()}}}")
```

## 4. Key Takeaways

- Never unpack deeply nested archives onto disk—recursing in memory with `BytesIO` keeps the workspace clean and avoids missing hidden `.config` paths.
- Whenever Base64 decoding throws a length or padding error, check immediately for trailing junk bytes appended right after `=`.
