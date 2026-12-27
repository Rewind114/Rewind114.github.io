---
title: "First Strike (showtime_01)"
event: "ISCC 2026 · Arena"
category: "Archives & Encoding"
difficulty: "Hard"
summary: "Extract four Unicode zero-width characters from garbled text as base-4 digits to recover a hidden byte stream, skip the 4-byte header to zlib-decompress a JSON config, solve a 26-bit SHA-256 PoW with multiprocessing, and decrypt the flag with PBKDF2 + AES-256-CBC."
keyChain: "4 zero-width chars 2-bit map → offset 4 zlib (78 9C) to JSON → multiprocessing 26-bit SHA256 PoW (s=39235849) → PBKDF2 + AES-256-CBC"
date: 2026-05-10
tools:
  - "Python"
  - "Zero-Width Stego"
  - "zlib"
  - "PBKDF2 / AES-CBC"
flag: "ISCC{Eb0TOol7GZ0YEHI38VjhYjtofGDIRC}"
featured: false
draft: false
---

## 1. Challenge Overview & Entry Point

Extracting `showtime_01.zip` yields a single garbled file, `challenge.txt`. Running a character frequency count immediately reveals a heavy mix of four Unicode zero-width characters embedded throughout the text:

```text
U+200B (ZWSP) -> 00    U+200C (ZWNJ) -> 01
U+200D (ZWJ)  -> 10    U+FEFF (BOM)  -> 11
```

Every 4 zero-width characters pack cleanly into 1 byte via base-4 (2-bit) encoding.

## 2. Step-by-Step Solution

1. **Zero-Width Extraction & zlib Decompression**: Map the four zero-width characters to 2-bit values to recover a 648-byte hidden stream. At offset `4`, locate the standard zlib header `78 9C` and decompress to obtain the full JSON configuration:
   - `nonce = "inst_000_42ba6c3fb9863dfa"`
   - `difficulty_bits = 26` (`SHA256(nonce || str(s))` has 26 leading zero bits)
   - `PBKDF2-HMAC-SHA256` (10,000 iterations, 32 bytes) + `AES-256-CBC / PKCS7`
2. **Multiprocessing 26-bit PoW Solver**: Use `multiprocessing.Pool` to search in parallel starting from `s = 0` for the smallest integer `s`, hitting `s = 39235849` (hash `0000003a61bb5cf1...`).
3. **Key Derivation & Decryption**: Derive the 32-byte AES-256 key using `str(s)` as password and `nonce` as salt, then decrypt `ciphertext` with the JSON `iv` and strip PKCS7 padding to recover the flag.

## 3. Core Exploit Snippet

```python
import hashlib, json, zlib
from Crypto.Cipher import AES
from Crypto.Util.Padding import unpad

MAP = {"\u200b": 0, "\u200c": 1, "\u200d": 2, "\ufeff": 3}

def extract_cfg(text: str) -> dict:
    digits = [MAP[c] for c in text if c in MAP]
    blob = bytes(
        (digits[i] << 6) | (digits[i+1] << 4) | (digits[i+2] << 2) | digits[i+3]
        for i in range(0, len(digits) // 4 * 4, 4)
    )
    start = blob.index(b"\x78\x9c")
    return json.loads(zlib.decompress(blob[start:]).decode("utf-8"))

def decrypt_flag(cfg: dict, answer_s: int) -> str:
    key = hashlib.pbkdf2_hmac(
        "sha256", str(answer_s).encode(), cfg["nonce"].encode(),
        int(cfg["key_derivation"]["iterations"]), dklen=32
    )
    iv = bytes.fromhex(cfg["encrypted_flag"]["iv"])
    ct = bytes.fromhex(cfg["encrypted_flag"]["ciphertext"])
    return unpad(AES.new(key, AES.MODE_CBC, iv).decrypt(ct), 16).decode()
```

## 4. Key Takeaways

- Zero-width stego typically follows one of two patterns: 2 zero-width characters mapped to `0/1`, or 4 characters mapped to 2-bit base-4 digits. If the reconstructed bytes look unreadable, scan for compression magic headers like `78 9C`, `50 4B`, or `1F 8B`.
- A 26-bit PoW requires roughly `2^26 ≈ 6.7 × 10^7` hash evaluations in expectation—far too slow for single-threaded Python, so shard the search space across processes right away.
