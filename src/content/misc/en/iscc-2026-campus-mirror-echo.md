---
title: "Echoes in the Hall of Mirrors"
event: "ISCC 2026 · Campus"
category: "Audio & Signal"
difficulty: "Hard"
summary: "Clear ZIP fake-encryption flags in both local and central headers to extract task.mp4, strip the stereo WAV, run real Cepstrum analysis on the mono downmix to detect echo delays (d0=100 vs d1=130) into a bitstream, and pass through Morse + standard Atbash to get the flag."
keyChain: "Fix ZIP fake encryption → demux MP4 WAV → Cepstrum echo-hiding decode (d0=100/d1=130) → Morse decode → standard Atbash mirror"
date: 2026-04-20
tools:
  - "FFmpeg"
  - "NumPy / SciPy"
  - "Cepstrum"
  - "Atbash"
flag: "ISCC{0ZI-'4LOU=WN\",N}"
featured: false
draft: false
---

## 1. Challenge Overview & Entry Point

The prompt highlights "Hall of Mirrors" and "repeating music" alongside `attachment-4.zip`:

- **Eliminating Decoys**: The 40-second video (`task.mp4`) shows a symmetrical mirrored corridor, yet frame LSBs and mirror diffs contain nothing. While the `L-R` audio spectrogram exhibits blocky artifacts, the actual covert channel matches the title "Echoes"—**Audio Echo Hiding**—while "Hall of Mirrors" hints at a final **Atbash mirror cipher**.

## 2. Step-by-Step Solution

1. **Repair ZIP Fake Encryption**: Clear bit 0 (`&= 0xFE`) of the general-purpose bit flag in both Local File Headers (`PK\x03\x04` at offset +6) and Central Directory Headers (`PK\x01\x02` at offset +8), then unpack `task.mp4` with no password.
2. **Demux Lossless Audio**: Run `ffmpeg -i task.mp4 -vn -acodec pcm_s16le audio.wav` to extract raw PCM audio.
3. **Cepstrum Echo-Hiding Extraction**: Downmix stereo to mono to suppress stereo noise, slice into frames of `ws = 2205` samples (50 ms), compute the real cepstrum `irfft(log(|rfft(seg)|² + 1e-10))`, and compare peak heights around delays `d0 = 100` vs `d1 = 130` to decide `0 / 1`. Packing every 8 bits yields an ASCII Morse string.
4. **Morse + Atbash Decode**: Standard Morse decoding produces `0AR-'4OLF=DM",M`; applying standard Atbash mirroring (`A↔Z`, digits and punctuation untouched) recovers the final flag body.

## 3. Core Exploit Snippet (Fake-Encryption Fix + Cepstrum Echo Decoder)

```python
import numpy as np
import scipy.io.wavfile as wav
from pathlib import Path

def clear_zip_fake_encrypt(src: Path, dst: Path):
    data = bytearray(src.read_bytes())
    for sig, off in ((b"PK\x03\x04", 6), (b"PK\x01\x02", 8)):
        i = 0
        while (j := data.find(sig, i)) >= 0:
            data[j + off] &= 0xFE
            i = j + 4
    dst.write_bytes(data)

def echo_decode(audio_path: Path, ws=2205, d0=100, d1=130) -> str:
    sr, x = wav.read(audio_path)
    sig = (x[:, 0].astype(np.float64) + x[:, 1].astype(np.float64)) / 2.0
    bits = []
    for off in range(0, len(sig) - ws + 1, ws):
        seg = sig[off : off + ws]
        seg -= seg.mean()
        cep = np.fft.irfft(np.log(np.abs(np.fft.rfft(seg)) ** 2 + 1e-10))
        p0 = float(np.max(cep[d0 - 2 : d0 + 3]))
        p1 = float(np.max(cep[d1 - 2 : d1 + 3]))
        bits.append(0 if p0 > p1 else 1)
    raw = bytes(int("".join(map(str, bits[i:i+8])), 2) for i in range(0, len(bits) - 7, 8))
    return raw.split(b"\x00", 1)[0].decode("ascii", errors="ignore")
```

## 4. Key Takeaways

- Whenever an audio/video challenge title mentions **Echo / Reverberation**, look beyond standard STFT spectrograms—run a **Real Cepstrum** to spot dual fixed-delay peaks (`d0 / d1`) immediately.
- Titles referencing **Mirrors / Hall of Mirrors** frequently signal an **Atbash substitution** (`A↔Z`) or byte reversal at the encoding layer.
