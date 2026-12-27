---
title: "黑白琴弦"
event: "ISCC 2026 区域赛"
category: "隐写取证"
difficulty: "进阶"
summary: "21 张条形码图片把 A–U 二维码行数据分散藏在 Code128、PNG Comment 与首行 R-LSB 三处；重建 21×21 二维码解出 RAR 密码后，从曲谱 PDF 不可见文本流（3 Tr）还原最终密码。"
keyChain: "21 张图三路采集 A–U 六位 Hex → 取低 21 位重建 21×21 QR 解 RAR → 解压 PDF 流找不可见文本 (3 Tr) → Hex+Base64 定位曲谱数字"
date: 2026-05-09
tools:
  - "zxing-cpp"
  - "Pillow"
  - "zlib"
  - "7-Zip"
flag: "5GeuhlHwJKK58IT4151515"
featured: false
draft: false
---

## 1. 题目画像与突破口

解压附件得到 `barcode_00.png` ~ `barcode_20.png` 共 **21 张图片**以及一个加密压缩包 `score.rar`。直接扫条形码只能读出部分行，形如 `A1fc37fA`、`D17575dD`、`H000300H`——首尾均为 `A–U` 的同一大写字母，中间是 6 位十六进制数。

恰好 21 行（`A–U`）对应 **Version 1 二维码（21×21）**，缺失的行被出题人拆藏在了另外两个隐写位中。

## 2. 精炼解题步骤

1. **三通道补齐 A–U 全部 21 行**：对每张图片依次扫描三处来源，匹配 `^([A-U])([0-9a-fA-F]{6})\1$`：
   - **Code128 条形码**（如 `A`、`D`、`H`、`J`、`L`、`N`、`P`、`Q`、`R`）
   - **PNG `Comment` 元数据**（如 `C`、`E`、`F`、`G`、`I`、`S`、`U`）
   - **图片第 0 行 R 通道 LSB**（首字节为长度，如 `B`、`K`、`M`、`O`、`T`）
2. **重建 21×21 二维码解 RAR**：将每行 6 位 Hex 转为 24 位二进制并取低 21 位逐行绘制成黑白矩阵（四周补 4 模块静区），扫码得到 `score.rar` 密码，解压出 `music score.pdf`。
3. **提取 PDF 不可见文本层（`3 Tr`）**：用 `zlib` 解压 PDF 内容流，发现被渲染模式 `3 Tr`（不可见文字）隐藏的十六进制串：
   - `4b45592b626e5674596d567959574a76646d56736157356c33` → ASCII：`KEY+bnVtYmVyYWJvdmVsaW5l3`
   - Base64 解码主体得 `numberaboveline`，拼上尾数 `3` 即 `numberaboveline3`，对照乐谱第 3 线上方音符数字拼出最终 Flag。

## 3. 核心 EXP 片段（三路提取 + 二维码重建 + PDF 解流）

```python
import re, zlib
from pathlib import Path
from PIL import Image

ROW_RE = re.compile(r"^([A-U])([0-9a-fA-F]{6})\1$")

def read_row0_red_lsb(path: Path) -> str:
    img = Image.open(path).convert("RGBA")
    bits = [img.getpixel((x, 0))[0] & 1 for x in range(img.size[0])]
    raw = bytes(int("".join(map(str, bits[i:i+8])), 2) for i in range(0, len(bits) - 7, 8))
    return raw[1 : 1 + raw[0]].decode("ascii", errors="ignore") if raw else ""

def build_qr(rows: dict, out="rebuilt_qr.png", scale=16, quiet=4):
    n = 21
    img = Image.new("L", ((n + quiet * 2) * scale,) * 2, 255)
    for y in range(n):
        row = bin(int(rows[chr(65 + y)], 16))[2:].zfill(24)[-21:]
        for x, bit in enumerate(row):
            if bit == "1":
                for yy in range((y + quiet) * scale, (y + quiet + 1) * scale):
                    for xx in range((x + quiet) * scale, (x + quiet + 1) * scale):
                        img.putpixel((xx, yy), 0)
    img.save(out)

# 解压 PDF stream 查找 "3 Tr" 不可见文字
raw_pdf = Path("music score.pdf").read_bytes()
for m in re.finditer(rb"stream\r?\n(.*?)\r?\nendstream", raw_pdf, re.S):
    try:
        text = zlib.decompress(m.group(1)).decode("latin1", errors="replace")
        if "3 Tr" in text:
            print(text)
    except Exception:
        pass
```

## 4. 复盘要点

- **21 组 6 位 Hex（24 bit）** 是重建 Version 1 二维码（21×21）的经典信号，画图时切记加 `4` 格白色静区（Quiet Zone），否则多数扫码器会识别失败。
- PDF 中的 `3 Tr`（Text Rendering Mode = Invisible）属于标准语法隐写，肉眼看不到但文本流里清清楚楚，解压 `stream` 检查即可一网打尽。
