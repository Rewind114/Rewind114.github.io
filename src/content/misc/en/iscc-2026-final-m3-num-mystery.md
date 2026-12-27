---
title: "Numerical Mystery"
event: "ISCC 2026 · Finals"
category: "Reversing & VM Misc"
difficulty: "Insane"
summary: "A PNG disguised as challenge.bin hides a buggy extended Brainfuck VM in its tEXt chunks and IEND tail; fixing its floating-point truncation off-by-one bug lets CRT merge the residues into the key, which XOR-decrypts the flag via salted SHA-256."
keyChain: "ID .bin as PNG → extract tEXt & IEND-tail Brainfuck VM → fix float truncation bug → CRT merge (3364132) → SHA256(key:salt) XOR"
date: 2026-05-24
tools:
  - "Python"
  - "SymPy (CRT)"
  - "Brainfuck VM"
  - "SHA-256"
flag: "ISCC{WwX4wJgxZH5TDe65jFGThCRpcCk5pePm}"
featured: true
draft: false
---

## 1. Challenge Overview & Entry Point

Extracting `attachment-65.zip` yields a single file `challenge.bin`, whose header `89 50 4E 47 0D 0A 1A 0A` immediately exposes it as a renamed PNG image.

Parsing its PNG `tEXt` chunks reveals the entire puzzle blueprint:
- `SYNC_CODE`: Brainfuck bytecode augmented with custom instructions `*` and `#`
- `PERIODS = [444, 680, 291, 78, 1848, 1837, 1774, 1577]`
- `SYNC_HINT = payload=base64;encryption=xor;key=merged_result;method=crt`
- `SYNC_PAYLOAD = /BHowHpqcEIByIP15o1OGZBc1f3Iau0SLav9vvgCnJyAMs7TbEA=`
- `README` explicitly warns: **`If data looks incorrect, check vm.py for bugs`**.

## 2. Step-by-Step Solution

1. **Carve the Trailing VM Source & Patch the Bug**:
   - Carve the extended Brainfuck interpreter source appended after PNG `IEND`. The culprit sits in two opcodes:
     ```python
     elif cmd == "*":
         self.fp_reg = self.memory[self.ptr] * 0.1
     elif cmd == "#":
         val = int(self.fp_reg)  # Float precision error + truncation undercounts every term by 1!
     ```
   - Due to binary floating-point representation (multiplying by `0.1` then truncating with `int()`), running as-is outputs `[387, 171, 171, 69, 771, 584, 627, 390]`. Switching to exact decimal rounding yields the true residues `[388, 172, 172, 70, 772, 585, 628, 391]`.
2. **Chinese Remainder Theorem (CRT) Merge**: Feed all 8 congruences into `sympy.ntheory.modular.solve_congruence` to obtain the unique solution **`merged_result = 3364132`**.
3. **Multi-Layer Base64 Salt + SHA-256 Stream XOR**:
   - Iteratively Base64-decoding the prompt hint `VTFWT1Fsb3diRVJSVjJSS1VraENWVll4VlRGU1JtZDRWR3RhVldKRk5WRldWM2MwWlZVeFJWTlVSVDA9` yields the salt suffix `:SYNC_SENSOR_2025`.
   - Concatenate `3364132:SYNC_SENSOR_2025`, take its raw 32-byte `SHA-256` digest, and repeating-key XOR against `base64.b64decode(SYNC_PAYLOAD)` to recover the flag.

## 3. Core Exploit Script

```python
import base64, hashlib
from sympy.ntheory.modular import solve_congruence

residues = [388, 172, 172, 70, 772, 585, 628, 391]
moduli   = [444, 680, 291, 78, 1848, 1837, 1774, 1577]
merged_result, _ = solve_congruence(*zip(residues, moduli))

salt = ":SYNC_SENSOR_2025"
key = hashlib.sha256(f"{merged_result}{salt}".encode()).digest()
ct = base64.b64decode("/BHowHpqcEIByIP15o1OGZBc1f3Iau0SLav9vvgCnJyAMs7TbEA=")
flag = bytes(b ^ key[i % len(key)] for i, b in enumerate(ct))
print("merged_result =", merged_result)
print("flag =", flag.decode())
```

## 4. Key Takeaways

- IEEE-754 multiplication by `0.1` followed by `int()` truncation is a classic subtle ±1 precision trap. Whenever a congruence system comes back unsolvable—or the prompt hints "check for bugs"—audit floating-point truncation and integer division boundaries first.
- When moduli are not pairwise coprime (e.g., `444`, `680`, and `78` share common factors), `sympy.ntheory.modular.solve_congruence` handles generalized CRT cleanly via extended Euclidean merging and automatically catches inconsistencies.
