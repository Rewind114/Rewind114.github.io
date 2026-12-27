---
title: "神秘文件 Plus"
event: "ISCC 2026 区域赛擂台"
category: "信号与音频"
difficulty: "高难"
summary: "从 Herta_1.png IEND 尾部分离 7z 压缩包并由 R 通道 LSB 拿到 32 位解压密码，解出 50 个双声道 WAV 后全局扫描声道差异，锁定 3.wav 自 1.5s 起的 2016 个差值点（42×48）提取载荷。"
keyChain: "PNG IEND 尾部切 7z + R-LSB 取 32 位密码 → 解出 50 个 WAV → 扫描左右声道差异唯一命中 3.wav (2016 点) → diff 1/2 映射 0/1"
date: 2026-05-10
tools:
  - "Python"
  - "Pillow"
  - "py7zr"
  - "NumPy / wave"
flag: "ISCC{16c2ff3a-4443-4c1e-878a-39e74ed3544c}"
featured: false
draft: false
---

## 1. 题目画像与突破口

解开外层无后缀压缩包得到题目描述与 `Herta_1.png`：

- **第一层（文件拼接 + LSB）**：在 `Herta_1.png` 的 `IEND + 8` 尾部发现 `37 7A BC AF 27 1C`（7z 魔数），且该 7z 加密；按“三要素”提示提取图片 **R 通道 LSB**（MSB-first），开头直接给出 32 位十六进制密码 `9f42d1364eee400aa7620c0400110223`。
- **第二层（50 个 WAV 防踩坑）**：解压 7z 得到 `1.wav` ~ `50.wav`（44100 Hz、16-bit PCM、双声道）。容易误入“50 个 wav 拼 50 个 nibble”的旧版老套路，以及只盯着 `9.wav` 节奏提示（`IV/CRX`）。真正的 Plus 层突破口在**双声道一致性扫描**。

## 2. 精炼解题步骤

1. **提取并解压尾部 7z**：切出 `IEND + 8` 后数据存为 `tail.7z`，用 R-LSB 提取的 32 位密码解压得到 50 个 WAV 文件。
2. **全量扫描左右声道差异**：逐一对比每个 WAV 的 `left != right`，发现其余 49 个文件左右声道完全一致，**唯独 `3.wav` 存在 `2016` 个差异采样点**。
3. **定位隐藏区间与映射规则**：
   - 差异严格始于第 `66150` 采样点（恰好 `44100 × 1.5s`），连续覆盖 `2016` 个点（恰好 `42 × 48`，对应 42 字节 UUID Flag 结构）；
   - `left - right` 差值仅出现 `{1, 2}` 两种取值，按 `1 → 0`、`2 → 1` 映射提取出完整 2016 bit 载荷并还原最终 UUID Flag。

## 3. 核心 EXP 片段（PNG 拆 7z + 声道差分扫描）

```python
import glob, os, wave
import numpy as np
from pathlib import Path
from PIL import Image

# 1. PNG R-LSB 提取密码 & 切出尾部 7z
raw = Path("Herta_1.png").read_bytes()
Path("tail.7z").write_bytes(raw[raw.index(b"IEND") + 8 :])

img = Image.open("Herta_1.png").convert("RGB")
bits = [r & 1 for r, _, _ in img.getdata()]
lsb_bytes = bytes(int("".join(map(str, bits[i:i+8])), 2) for i in range(0, 512, 8))
print("R-LSB head:", lsb_bytes[:32])

# 2. 扫描 50 个 WAV 的左右声道差异
for fp in sorted(glob.glob("f1ag_01/*.wav"), key=lambda p: int(Path(p).stem)):
    with wave.open(fp, "rb") as w:
        pcm = np.frombuffer(w.readframes(w.getnframes()), dtype="<i2").reshape(-1, 2)
    diff = pcm[:, 0] - pcm[:, 1]
    nz = np.flatnonzero(diff)
    if len(nz):
        print(os.path.basename(fp), "diff_count=", len(nz), "vals=", sorted(set(diff[nz])))
        bits_out = "".join("0" if d == 1 else "1" for d in diff[nz])
```

## 4. 复盘要点

- 面对批量同构 WAV 文件（几十个音频），写个 10 行脚本把**文件长度、采样率、左右声道差分、频谱峰值**一次性跑表统计，比手工逐个拖进 Audacity 效率高十倍。
- `Plus` 魔改题常保留旧题的假线索（如旧版提示层），看到非预期异常统计值（唯一有声道差的 `3.wav` 且点数 `2016 = 42 × 48`）一定要果断切过去深挖。
