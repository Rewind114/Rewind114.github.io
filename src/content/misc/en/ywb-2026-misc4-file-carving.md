---
title: "PNG Tail Carving & LCG Stream Cipher (image_05)"
event: "2026 YWB"
category: "Stego & Forensics"
difficulty: "Medium"
summary: "A blank 64×64 white PNG hides a 64-byte trailing payload (reserved | seed | cipher) past its IEND chunk; XORing with the low byte of a classic 32-bit LCG keystream followed by Base62 decoding recovers the flag."
keyChain: "Walk PNG chunks to IEND end 0xb5 → carve 64B tail → big-endian seed (0x69cb3441) drives LCG XOR → Base62 decode"
date: 2026-04-12
tools:
  - "Python"
  - "PNG Carving"
  - "LCG"
  - "Base62"
flag: "flag{file_carving_skill}"
featured: true
draft: false
---

## 1. Challenge Overview & Entry Point

Extracting `image_05.zip` gives a solid-white `64×64` PNG (`image_05.png`) with nothing visible in its pixels. Walking its PNG chunks by spec shows:

```text
0x0008  IHDR  len=13   end=0x21
0x0021  IDAT  len=124  end=0xa9
0x00a9  IEND  len=0    end=0xb5 (181)
```

Yet the file is `245` bytes long—leaving **64 bytes of trailing data** right after `IEND` (classic file-carving territory).

## 2. Step-by-Step Solution

1. **Parse the 64-Byte Tail Structure**: Inspecting the leading 8 bytes `00000000 69cb3441` cleanly splits the payload into:
   - `reserved` (4B): `00000000`
   - `seed` (4B big-endian): `0x69cb3441`
   - `cipher` (56B): remaining ciphertext bytes
2. **32-Bit LCG Keystream XOR**: Step the classic Numerical Recipes LCG and XOR each ciphertext byte with the low 8 bits:
   - `x = (1664525 * x + 1013904223) & 0xffffffff`
   - Stripping trailing `\x00` padding produces the alphanumeric string `16vPI4pqYkxq33FsdItrG9pL5jAc3GLk9`.
3. **Base62 Decode**: Decode against the `0-9a-zA-Z` alphabet into a big integer and convert to bytes to recover `flag{file_carving_skill}`.

## 3. Core Exploit Script

```python
import struct, zipfile

ALPHABET = "0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ"

def b62_decode(s: str) -> bytes:
    num = 0
    for ch in s:
        num = num * 62 + ALPHABET.index(ch)
    return num.to_bytes((num.bit_length() + 7) // 8, "big")

with zipfile.ZipFile("image_05.zip") as zf:
    raw = zf.read("image_05.png")

tail = raw[raw.index(b"IEND") + 8 :]
seed = struct.unpack(">I", tail[4:8])[0]
cipher = tail[8:]

x, plain = seed, bytearray()
for b in cipher:
    x = (1664525 * x + 1013904223) & 0xFFFFFFFF
    plain.append(b ^ (x & 0xFF))

b62_str = bytes(plain).rstrip(b"\x00").decode("ascii")
print("base62:", b62_str)
print("flag:", b62_decode(b62_str).decode())
```

## 4. Key Takeaways

- Tiny solid-color PNGs (like a 64×64 white square) rarely hide pixel stego—check the byte gap between `IEND + 8` and total file size first.
- `1664525` and `1013904223` are the most common 32-bit LCG constants in CTFs; try them immediately whenever you carve a lightweight `4B seed + ciphertext` blob.
