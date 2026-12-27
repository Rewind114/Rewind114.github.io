---
title: "Full Utilization (TrainModel)"
event: "ISCC 2026 · Finals"
category: "Reversing & VM Misc"
difficulty: "Insane"
summary: "Hybrid Nuitka onefile PE unpacking (KAY + zstd) and image LSB Misc: extract the MD5 formula from model_state.npz, unpack and inspect core_secret.pyd to trigger the hidden epoch=6 Recovery callback producing Output.png, and combine channel-permuted LSB strings to hash the final flag."
keyChain: "npz b64+gz hint → unpack Nuitka onefile (KAY+zstd) & inspect core_secret.pyd → edit config for 6 epochs to generate Output.png → MD5(1R || 2G)"
date: 2026-05-24
tools:
  - "LIEF"
  - "zstandard"
  - "NumPy / Pillow"
  - "Nuitka Unpack"
flag: "ISCC{21d1824215f83e798c08d356e81bcf95}"
featured: true
draft: false
---

## 1. Challenge Overview & Entry Point

Unzipping `TrainModel.zip` gives `config.json`, `Input.png` (512×512 RGB), `model_state.npz`, and a Nuitka onefile binary `train.exe`.

1. Inspecting `model_state.npz` reveals `base_aux_meta = b64+gz`; decoding `base_hint_bytes` exposes the target formula:
   `ISCC{MD5(flag1R||flag2G)}`
2. Reading RGB LSBs straight out of `Input.png` yields three strings:
   - `R`: `ISCC{OCugBNTGwq}` · `G`: `ISCC{xNYegdgeXk}` · `B`: `ISCC{LKsgMfiPhG}`
   - Hashing `Input.png`'s R and G fails submission, indicating `flag2G` must come from a second image (`Output.png`) generated under hidden runtime conditions.

## 2. Step-by-Step Solution

1. **Unpack Nuitka Onefile & Recover `core_secret.pyd`**:
   - Walk `train.exe`'s PE `.rsrc` tree with `lief` and dump the largest `RCDATA` resource, which begins with `b"KAY"` followed by the zstd magic `28 b5 2f fd`.
   - Skip the 3-byte prefix, decompress with `zstandard`, and parse sequential entries (`UTF-16LE filename + \x00\x00 + uint64 length + data`) to extract `core_secret.pyd`.
2. **Extract Hidden Recovery Switch & Constants**: Import `core_secret.pyd` directly under matching Python 3.10 to dump its hidden trigger logic:
   - `HIDDEN_TAG = "sched:resume"` (SHA-256 matches `CALLBACK_MAGIC_DIGEST` exactly)
   - `ANOMALY_EPOCH = 5` (`epoch = 6` is required for `RecoveryCallback` to repair the key: `37 → 133`)
   - In `normal` mode, logical channels `(R, G, B)` are permuted to physical `(G, B, R)` with `CHANNEL_SEEDS = {'R': 863148490, 'G': 72199925, 'B': 2239801264}`.
3. **Trigger Recovery to Produce `Output.png` & Hash**: Edit `config.json` to set `epochs: 6`, `recovery_enabled: true`, and `sched: "resume"`, then run `train.exe` to generate `Output.png` in normal mode. Extracting its physical G-channel LSB yields `ISCC{fshPgGMKiL}`.
4. Hash `OCugBNTGwq` + `fshPgGMKiL` with MD5 to obtain the final flag.

## 3. Core Exploit Snippet (Nuitka Resource Unpack + Final Hash)

```python
import hashlib, struct, zstandard
from pathlib import Path

# 1. Decompress Nuitka onefile RCDATA (starts with b"KAY" + zstd frame)
res = Path("resrc_0.bin").read_bytes()
blob = zstandard.decompress(res[3:], max_output_size=200_000_000)

ptr, out = 0, Path("nuitka_out")
while ptr + 2 <= len(blob):
    end = blob.find(b"\x00\x00", ptr)
    if end == -1:
        break
    if (end - ptr) % 2:
        end += 1
    fname = blob[ptr:end].decode("utf-16le")
    ptr = end + 2
    fsize = struct.unpack("<Q", blob[ptr : ptr + 8])[0]
    ptr += 8
    target = out / fname
    target.parent.mkdir(parents=True, exist_ok=True)
    target.write_bytes(blob[ptr : ptr + fsize])
    ptr += fsize

# 2. Combine Input.png R channel with recovered Output.png G channel
flag1R, flag2G = "OCugBNTGwq", "fshPgGMKiL"
print(f"ISCC{{{hashlib.md5((flag1R + flag2G).encode()).hexdigest()}}}")
```

## 4. Key Takeaways

- **Universal Nuitka Onefile Unpack Recipe**: Largest PE `RCDATA` → strip 3-byte `KAY` header → `zstd` decompress → walk `UTF-16LE\0\0 + uint64_le + data` records. Extracted `.pyd` modules can often be `import`ed directly in a matching Python version to introspect constants and functions—far faster than pure static disassembly.
- In black-box training binaries paired with `config.json`, disabled `callbacks` and epoch thresholds are almost always the author's intended Stage-2 entry points.
