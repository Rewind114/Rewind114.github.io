---
title: "PNG 尾随雕刻与 LCG 流密（image_05）"
event: "2026 御网杯"
category: "隐写取证"
difficulty: "中等"
summary: "64×64 纯白 PNG 在 IEND 块后藏有 64 字节尾随结构（reserved | seed | cipher），用经典 32 位 LCG 生成低 8 位密钥流异或后再做 Base62 解码。"
keyChain: "解析 PNG Chunk 定位 IEND 末尾 0xb5 → 雕刻 64B 尾随数据 → 大端 seed (0x69cb3441) 驱动 LCG 异或 → Base62 解码"
date: 2026-04-12
tools:
  - "Python"
  - "PNG Carving"
  - "LCG"
  - "Base62"
flag: "flag{file_carving_skill}"
featured: true
draft: false
---

## 1. 题目画像与突破口

解压 `image_05.zip` 后得到一张 `64×64` 纯白 PNG（`image_05.png`），像素层面无视觉信息。按 PNG Chunk 规范逐块解析：

```text
0x0008  IHDR  len=13   end=0x21
0x0021  IDAT  len=124  end=0xa9
0x00a9  IEND  len=0    end=0xb5 (181)
```

但文件实际大小为 `245` 字节，说明 `IEND` 之后多出了 **64 字节尾随数据**（File Carving 入口）。

## 2. 精炼解题步骤

1. **拆解 64 字节结构**：观察尾随数据的前 8 字节 `00000000 69cb3441`，自然拆分为：
   - `reserved`（4B）：`00000000`
   - `seed`（4B 大端）：`0x69cb3441`
   - `cipher`（56B）：剩余密文字节
2. **32 位 LCG 密钥流异或**：采用经典 Numerical Recipes 参数递推，每轮取低 8 位与密文异或：
   - `x = (1664525 * x + 1013904223) & 0xffffffff`
   - 去除末尾 `\x00` 填充后得到纯字母数字串：`16vPI4pqYkxq33FsdItrG9pL5jAc3GLk9`
3. **Base62 解码**：按 `0-9a-zA-Z` 字符表转为大整数并还原字节，得到 `flag{file_carving_skill}`。

## 3. 核心 EXP 脚本

```python
import struct, zipfile

ALPHABET = "0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ"

def b62_decode(s: str) -> bytes:
    num = 0
    for ch in s:
        num = num * 62 + ALPHABET.index(ch)
    return num.to_bytes((num.bit_length() + 7) // 8, "big")

with zipfile.ZipFile("image_05.zip") as zf:
    raw = zf.read("image_05.png")

tail = raw[raw.index(b"IEND") + 8 :]
seed = struct.unpack(">I", tail[4:8])[0]
cipher = tail[8:]

x, plain = seed, bytearray()
for b in cipher:
    x = (1664525 * x + 1013904223) & 0xFFFFFFFF
    plain.append(b ^ (x & 0xFF))

b62_str = bytes(plain).rstrip(b"\x00").decode("ascii")
print("base62:", b62_str)
print("flag:", b62_decode(b62_str).decode())
```

## 4. 复盘要点

- 纯色小图（如 64×64 纯白 PNG）十有八九不是像素隐写，第一步直接核对 `IEND + 8` 偏移与文件总长度差值。
- `1664525` 与 `1013904223` 是 CTF 题目中最常见的 32 位 LCG 魔数对，遇到 `4B seed + 乱码` 的轻量自定义封装时值得优先试探。
