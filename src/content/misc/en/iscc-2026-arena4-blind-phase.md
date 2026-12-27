---
title: "Blind Phase Array"
event: "ISCC 2026 · Arena"
category: "Audio & Signal"
difficulty: "Insane"
summary: "Hardcore DSP/SDR Misc challenge: square-law spectral estimation recovers +1700 Hz CFO and phase offset on 48 kHz / 1200 baud complex I/Q samples, 80-symbol preamble correlation locks symbol timing at offset=17, followed by PN8 descrambling, 16-lane DMA deinterleaving, and Hamming(7,4) FEC to verify the BP1 frame and CRC32."
keyChain: "I/Q square-law CFO (+1700Hz) → 40sps timing sync (offset=17) → PN8 descramble → 16×35 deinterleave → Hamming(7,4) FEC → BP1+CRC32"
date: 2026-05-10
tools:
  - "Python"
  - "NumPy / Pandas"
  - "DSP / BPSK"
  - "Hamming(7,4)"
flag: "ISCC{R7!q_Z@4m^T9?p$V%k&2*n~L#x}"
featured: true
draft: false
---

## 1. Challenge Overview & Entry Point

The attachment provides complex sample data `array_iq.csv` alongside receiver notes `rx_note.txt`, laying out the exact signal chain:

- **PHY Parameters**: `48000 Hz` sample rate, `1200 baud` symbol rate (`40 sps`), residual carrier frequency offset around `+1700 Hz`, and an `80`-symbol training/sync preamble.
- **Pipeline Order**: `PN mask → 16-lane column DMA → H(7,4) nibbles → BP1 frame + CRC32`, with a note indicating single-bit errors in several codewords.

## 2. Step-by-Step Solution

1. **BPSK Square-Law CFO & Phase Recovery**: The complex sequence `z[n]` spins continuously in the IQ plane. Computing `z[n]²` strips off BPSK's ±1 phase flips, revealing a dominant spectral tone at `3400 Hz`—halving gives `+1700 Hz` CFO along with the residual phase angle for complex baseband down-conversion.
2. **Symbol Timing Synchronization**: Sweep all 40 candidate sample offsets (`0..39`), scoring against the alternating training pattern (`0101...`) and real-part amplitude to lock onto **`offset = 17`**, cleanly aligning sync word `0x1A5D`.
3. **PN8 Descrambling + 16-Lane Column DMA Deinterleaving**:
   - Run the 8-bit LFSR from seed `0xA5` with feedback taps `bit0 ^ bit2 ^ bit3 ^ bit4`, taking `MSB ^ 1` per step to generate the 560-bit XOR mask.
   - Reverse the 16-lane column DMA interleave with `reshape(16, 35).T.flatten()`.
4. **Hamming(7,4) Error Correction & BP1 Frame Verification**: Compute 3-bit even-parity syndromes over `[p1, p2, d1, p4, d2, d3, d4]`, automatically flipping 5 single-bit errors (`[(9,5), (26,6), (43,5), (60,0), (77,1)]`) to reconstruct the 40-byte frame: `BP1 ` + Flag + big-endian CRC32 (`0xA60A993C` verified).

## 3. Core Exploit Snippet

```python
import zlib
import numpy as np

H = np.array([
    [1, 0, 1, 0, 1, 0, 1],
    [0, 1, 1, 0, 0, 1, 1],
    [0, 0, 0, 1, 1, 1, 1],
], dtype=np.uint8)

def pn8_mask(nbits: int) -> np.ndarray:
    state, out = 0xA5, []
    for _ in range(nbits):
        out.append(((state >> 7) & 1) ^ 1)
        fb = ((state >> 0) ^ (state >> 2) ^ (state >> 3) ^ (state >> 4)) & 1
        state = (state >> 1) | (fb << 7)
    return np.array(out, dtype=np.uint8)

def decode_payload(payload_bits: np.ndarray) -> bytes:
    unmasked = payload_bits ^ pn8_mask(560)
    hbits = unmasked.reshape(16, 35).T.flatten()
    nibbles = []
    for cw in hbits.reshape(-1, 7).copy():
        syn_bits = (cw @ H.T) & 1
        syn = int(syn_bits[0] | (syn_bits[1] << 1) | (syn_bits[2] << 2))
        if syn:
            cw[syn - 1] ^= 1
        nibbles.append((cw[2] << 3) | (cw[4] << 2) | (cw[5] << 1) | cw[6])
    frame = bytes((nibbles[i] << 4) | nibbles[i + 1] for i in range(0, len(nibbles), 2))
    assert zlib.crc32(frame[4:-4]) == int.from_bytes(frame[-4:], "big")
    return frame[4:-4]
```

## 4. Key Takeaways

- **Power-law modulation stripping** (`z ** 2` for BPSK, `z ** 4` for QPSK) is the textbook method for blind carrier frequency and phase recovery in SDR/I-Q Misc challenges.
- Whenever the sample rate is an exact integer multiple of the baud rate (`48000 / 1200 = 40`) with an unknown symbol boundary, brute-forcing `0..sps-1` against preamble correlation locks the optimal sampling instant with 100% reliability.
