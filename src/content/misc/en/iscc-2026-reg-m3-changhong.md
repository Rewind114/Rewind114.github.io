---
title: "Changhong Guardian (LX517)"
event: "ISCC 2026 · Regional"
category: "Traffic Analysis"
difficulty: "Hard"
summary: "Decode the Base64 rule block at the end of the flight log, combine the PCAP's first TCP SYN timestamp with International Date Line (UTC+14 / UTC-11) timezone corrections to build keymat, and decrypt the ciphertext via SHA256-CTR-XOR."
keyChain: "LX517.txt tail Base64 rules → PCAP CIPH & SYN timestamp (EVT_A) → Date-Line TZ normalization for EVT_B/EVT_C → SHA256-CTR-XOR"
date: 2026-05-09
tools:
  - "Python"
  - "PCAP Analysis"
  - "SHA256-CTR"
flag: "ISCC{e86eac53cf9d1142587dfefcafaec1aa}"
featured: false
draft: false
---

## 1. Challenge Overview & Entry Point

The bundle contains `LX517.txt`, `LX517.pcap`, and `LX517.png` (with the PNG serving as a decoy). A Base64 block at the tail of `LX517.txt` decodes into the exact decryption blueprint and event rules:

- `keymat` template: `AURORA-ER|flight=LX-517|syn=<A>|idl=<B>|a2=<C>`
- Cipher mode: `SHA256(keymat + uint32_be(counter))` keystream XORed block-by-block (`counter` starting at `0`)
- Special rule: `idx26_applied_to_idx>=27_only` (`DATE_CORR=-1DAY` applies strictly to `idx >= 27`)

## 2. Step-by-Step Solution

1. **Extract Ciphertext & `EVT_A` from PCAP**: Match `CIPH:<hex>` inside `LX517.pcap` to pull the ciphertext, and take the capture Unix timestamp (native UTC) of the first pure `TCP SYN` packet to fix `EVT_A = 1768863252`.
2. **Convert `EVT_B` Precisely**: Log `idx26` records local time `2026-01-19 12:27:33`. Per the rule, it does not apply the `-1DAY` rollback to itself; located east of the International Date Line (`UTC+14`), converting to UTC gives `EVT_B = 1768775253`.
3. **Brute-Force Converge `EVT_C`**: The log lists several candidates (`X9 / A2 / Z1`, where `A2` is a semantic decoy). Sweeping the small search space of candidates, date-correction toggle, and western timezones (`UTC-13 ~ -10`) uniquely hits `idx33` (`X9`, `UTC-11`, no rollback), giving `EVT_C = 1768862526`.
4. **SHA256-CTR-XOR Decryption**: Plug all three timestamps into `keymat` (without any `KEYMAT:` prefix) and XOR the generated keystream against the ciphertext to reveal the flag.

## 3. Core Exploit Snippet (SHA256-CTR Decryption)

```python
import hashlib, struct

def sha256_ctr_xor(keymat: bytes, cipher: bytes) -> bytes:
    out = bytearray()
    for ctr, offset in enumerate(range(0, len(cipher), 32)):
        ks = hashlib.sha256(keymat + struct.pack(">I", ctr)).digest()
        block = cipher[offset : offset + 32]
        out.extend(a ^ b for a, b in zip(block, ks))
    return bytes(out)

keymat = b"AURORA-ER|flight=LX-517|syn=1768863252|idl=1768775253|a2=1768862526"
# Extract cipher from CIPH:<hex> in LX517.pcap
# print(sha256_ctr_xor(keymat, cipher).decode())
```

## 4. Key Takeaways

- In multi-file Misc bundles, triage by information density: logs containing explicit spec hints and raw PCAPs outrank decorative PNGs every time.
- Whenever a challenge mixes timezone/Date-Line edge cases with naming decoys (labeling the true event `X9` and the trap `A2`), sweep the tiny space of candidate rows × timezone offsets and filter automatically with an `ISCC{...}` regex.
