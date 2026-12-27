---
title: "Phantom (shadow_05)"
event: "2026 YWB"
category: "Archives & Encoding"
difficulty: "Easy"
summary: "data.bin masquerades with a fake RAR header while holding a decoy flag and a trailing Base64 blob; Base64-decoding followed by a single-byte XOR sweep (key 0xc1) recovers the real flag."
keyChain: "Unzip shadow_05.zip → skip fake RAR header & decoy flag → grab trailing Base64 → brute-force 1-byte XOR (0xc1)"
date: 2026-04-12
tools:
  - "Python"
  - "Base64"
  - "XOR"
flag: "flag{73932255-fa4b-4242-bc77-128324d76da6}"
featured: false
draft: false
---

## 1. Challenge Overview & Entry Point

Extracting `shadow_05.zip` yields a single file `data.bin`. Its leading bytes mimic a RAR signature, yet scanning the ASCII contents immediately exposes a plaintext hint and decoy flag:

```text
REMEMBER: FLAG IS HIDDEN IN BASE64 PLUS XOR!
FAKE FLAG: flag{00000000-0000-0000-0000-000000000000}
DO NOT TRUST THIS ONE.
p62gprr28vjy8/P09OynoPWj7PXz9fPso6L29uzw8/ny8/Wl9veloPe8
```

The hint could not be clearer: ignore `FAKE FLAG`, Base64-decode the final line, and XOR-decrypt it.

## 2. Step-by-Step Solution

1. **Extract & Decode Base64**: Decode `p62gprr28vjy8/P09OynoPWj7PXz9fPso6L29uzw8/ny8/Wl9veloPe8` into raw non-printable ciphertext bytes.
2. **Brute-Force Single-Byte XOR**: Sweep keys across `0x00–0xFF` and match against `flag{...}`.
3. **Key Hit**: `key = 0xc1` cleanly recovers the UUID-formatted flag.

## 3. Core Exploit Script

```python
import base64, re, zipfile

with zipfile.ZipFile("shadow_05.zip") as zf:
    text = zf.read("data.bin").decode("ascii", errors="ignore")

b64_text = re.findall(r"(?m)^[A-Za-z0-9+/]+={0,2}$", text)[-1]
cipher = base64.b64decode(b64_text)

for key in range(256):
    plain = bytes(b ^ key for b in cipher)
    m = re.search(rb"flag\{[^}]+\}", plain)
    if m:
        print(f"xor_key=0x{key:02x} => {m.group(0).decode()}")
        break
```

## 4. Key Takeaways

- Always run `strings` or a quick hex dump on supposedly corrupted archives/binaries—forged magic headers often conceal plaintext clues right behind them.
- When Base64 decodes to ~40 bytes of gibberish (typical flag length), a 256-key single-byte XOR sweep takes milliseconds and should always be your first check.
