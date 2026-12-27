---
title: "盲相阵列"
event: "ISCC 2026 区域赛擂台"
category: "信号与音频"
difficulty: "高难"
summary: "硬核数字通信与无线电杂项题：对 48kHz/1200baud 复数 I/Q 采样做平方谱恢复 +1700Hz 频偏与相偏，通过 80 符号训练序列对齐码元边界 offset=17，再依次经 PN8 去扰、16 路 DMA 反交织与 Hamming(7,4) 纠错解出 BP1 帧与 CRC32。"
keyChain: "I/Q 平方谱估频偏 (+1700Hz) → 40sps 定时同步 (offset=17) → PN8 去扰 → 16×35 反交织 → Hamming(7,4) 纠错 → BP1+CRC32"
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

## 1. 题目画像与突破口

附件包含复数采样表 `array_iq.csv` 与接收机说明 `rx_note.txt`，参数与完整链路相当清晰：

- **物理层参数**：采样率 `48000 Hz`、码元速率 `1200 baud`（即每符号 `40 sps`）、残留载波频偏约 `+1700 Hz`、前 `80` 符号为训练/同步头。
- **链路顺序**：`PN mask → 16-lane column DMA → H(7,4) nibbles → BP1 frame + CRC32`，且说明部分码字存在 1 bit 错误。

## 2. 精炼解题步骤

1. **BPSK 平方律频偏与相偏恢复**：复数序列 `z[n]` 在复平面持续旋转；计算 `z[n]²` 可消除 BPSK 的 ±1 跳变，其频谱主峰在 `3400 Hz`，除以 2 确认频偏 `+1700 Hz`，同时求得残余相位并做复指数下变频校正。
2. **码元定时同步**：遍历 `0..39` 全部 40 个采样偏移，按训练序列交替特征（`0101...`）和实部幅值打分，定位最佳边界 **`offset = 17`**，同步头 `0x1A5D` 精准对齐。
3. **PN8 去扰 + 16 路列式 DMA 反交织**：
   - 8 位 LFSR 初始态 `0xA5`，反馈多项式 `bit0 ^ bit2 ^ bit3 ^ bit4`，输出取 `MSB ^ 1` 得到 560 bit 掩码与载荷异或；
   - 按 `reshape(16, 35).T.flatten()` 完成 16 通道列式反交织。
4. **Hamming(7,4) 纠错与 BP1 帧校验**：按 `[p1, p2, d1, p4, d2, d3, d4]` 偶校验矩阵计算 3-bit 综合症，自动纠正 5 处单比特错（`[(9,5), (26,6), (43,5), (60,0), (77,1)]`），拼出 40 字节帧：`BP1 ` + Flag + 大端 CRC32（`0xA60A993C` 校验一致）。

## 3. 核心 EXP 片段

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

## 4. 复盘要点

- **平方律去调制**（`z ** 2` 对 BPSK、`z ** 4` 对 QPSK）是无线电/I-Q Misc 题估计未知载波频偏和相偏的教科书级技巧。
- 当码元速率与采样率整除（`48000 / 1200 = 40`）但边界未知时，直接枚举 `0..sps-1` 配合训练头相关性即可 100% 锁定最佳抽样点。
