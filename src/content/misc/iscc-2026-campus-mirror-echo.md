---
title: "镜厅中的回响"
event: "ISCC 2026 校赛"
category: "信号与音频"
difficulty: "进阶"
summary: "先清除 ZIP 本地/中央目录伪加密标志位提取出 task.mp4，剥离双声道 WAV 后对混合单声道做倒谱分析（Cepstrum）检测回声延迟（d0=100 vs d1=130）还原比特流，再经摩斯解码与标准 Atbash 镜像得到 Flag。"
keyChain: "修复 ZIP 伪加密 → 分离 MP4 音轨 WAV → 倒谱分析提取回声隐藏 (d0=100/d1=130) → 摩斯解码 → 标准 Atbash 镜像"
date: 2026-04-20
tools:
  - "FFmpeg"
  - "NumPy / SciPy"
  - "倒谱 (Cepstrum)"
  - "Atbash"
flag: "ISCC{0ZI-'4LOU=WN\",N}"
featured: false
draft: false
---

## 1. 题目画像与突破口

题面关键词是“镜厅”与“重复播放的音乐”，附件为 `attachment-4.zip`：

- **坑点排除**：视频画面（`task.mp4`，40s）为高度对称的镜面长廊，检查帧 LSB 与镜像差分均无有效信息；音频 `L-R` 频谱虽有块状干扰，但真正稳定的隐藏通道是呼应题名“回响”的 **音频回声隐藏（Echo Hiding）**，且“镜厅”对应最后的 **Atbash 镜像替换**。

## 2. 精炼解题步骤

1. **修复 ZIP 伪加密**：清除本地文件头（`PK\x03\x04` 偏移 +6）与中央目录头（`PK\x01\x02` 偏移 +8）的加密位（`&= 0xFE`），无密码解压出 `task.mp4`。
2. **分离音轨**：`ffmpeg -i task.mp4 -vn -acodec pcm_s16le audio.wav` 导出无损 WAV。
3. **倒谱（Cepstrum）提取回声比特**：将双声道平均为单声道降低立体声噪声，按每帧 `ws = 2205` 采样点（50ms）切窗计算实倒谱 `irfft(log(|rfft(seg)|² + 1e-10))`，比较延迟 `d0 = 100` 与 `d1 = 130` 附近的倒谱峰值大小判定 `0 / 1`，每 8 bit 拼成 ASCII 摩斯串。
4. **摩斯 + Atbash 解码**：按标准摩斯表还原字符串 `0AR-'4OLF=DM",M`，再对字母做标准 Atbash 镜像（`A↔Z`，数字与标点不变）即得最终 Flag 内容。

## 3. 核心 EXP 片段（伪加密修复 + 倒谱解回声）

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

## 4. 复盘要点

- 题名含 **回声 / 回响 / Echo** 且给的是音频或视频时，别只看常规 STFT 频谱图，直接做**实倒谱（Cepstrum）**找两个固定延迟峰（`d0 / d1`）往往一击命中。
- 题名含 **镜子 / 镜厅** 在密码学与编码中常暗示 **Atbash 镜像替换**（`A↔Z`）或字节反转。
