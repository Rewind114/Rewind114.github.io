---
title: "先声夺人（showtime_01）"
event: "ISCC 2026 区域赛擂台"
category: "压缩包与编码"
difficulty: "进阶"
summary: "从乱码文本中提取四类零宽字符按四进制还原出隐藏字节流，跳过 4 字节头部用 zlib 解出 JSON 配置，多进程求解 26-bit SHA256 PoW 后用 PBKDF2 + AES-256-CBC 解密 Flag。"
keyChain: "4 类零宽字符 2-bit 映射 → 偏移 4 zlib (78 9C) 解出 JSON → 多进程求解 26-bit SHA256 PoW (s=39235849) → PBKDF2 + AES-256-CBC"
date: 2026-05-10
tools:
  - "Python"
  - "零宽隐写"
  - "zlib"
  - "PBKDF2 / AES-CBC"
flag: "ISCC{Eb0TOol7GZ0YEHI38VjhYjtofGDIRC}"
featured: false
draft: false
---

## 1. 题目画像与突破口

解压 `showtime_01.zip` 后只有一个看似乱码的 `challenge.txt`。统计字符频次可立刻发现正文混入了大量 4 种 Unicode 零宽字符：

```text
U+200B (ZWSP) -> 00    U+200C (ZWNJ) -> 01
U+200D (ZWJ)  -> 10    U+FEFF (BOM)  -> 11
```

每 4 个零宽字符正好拼出 1 个字节（四进制编码）。

## 2. 精炼解题步骤

1. **零宽提取与 zlib 解压**：按上述 2-bit 映射还原 648 字节隐藏流，在偏移 `4` 处识别出标准 zlib 头 `78 9C`，解压得到完整 JSON 参数：
   - `nonce = "inst_000_42ba6c3fb9863dfa"`
   - `difficulty_bits = 26`（`SHA256(nonce || str(s))` 前 26 bit 全为 0）
   - `PBKDF2-HMAC-SHA256`（10000 轮，32 字节）+ `AES-256-CBC / PKCS7`
2. **多进程求解 26-bit PoW**：使用 `multiprocessing.Pool` 从 `s = 0` 起并行搜索最小整数 `s`，命中 `s = 39235849`（对应哈希 `0000003a61bb5cf1...`）。
3. **派生密钥并解密**：以 `str(s)` 为 password、`nonce` 为 salt 派生 32 字节 AES-256 密钥，结合 JSON 中的 `iv` 解密 `ciphertext` 并去 PKCS7 填充即得 Flag。

## 3. 核心 EXP 片段

```python
import hashlib, json, zlib
from Crypto.Cipher import AES
from Crypto.Util.Padding import unpad

MAP = {"\u200b": 0, "\u200c": 1, "\u200d": 2, "\ufeff": 3}

def extract_cfg(text: str) -> dict:
    digits = [MAP[c] for c in text if c in MAP]
    blob = bytes(
        (digits[i] << 6) | (digits[i+1] << 4) | (digits[i+2] << 2) | digits[i+3]
        for i in range(0, len(digits) // 4 * 4, 4)
    )
    start = blob.index(b"\x78\x9c")
    return json.loads(zlib.decompress(blob[start:]).decode("utf-8"))

def decrypt_flag(cfg: dict, answer_s: int) -> str:
    key = hashlib.pbkdf2_hmac(
        "sha256", str(answer_s).encode(), cfg["nonce"].encode(),
        int(cfg["key_derivation"]["iterations"]), dklen=32
    )
    iv = bytes.fromhex(cfg["encrypted_flag"]["iv"])
    ct = bytes.fromhex(cfg["encrypted_flag"]["ciphertext"])
    return unpad(AES.new(key, AES.MODE_CBC, iv).decrypt(ct), 16).decode()
```

## 4. 复盘要点

- 零宽字符隐写常见两种套路：2 种零宽字符映射 `0/1`，或 4 种零宽字符按 2-bit 四进制映射；还原字节流后若直接看不懂，优先搜索 `78 9C` / `50 4B` / `1F 8B` 等压缩魔数。
- 26-bit PoW 期望计算量约 `2^26 ≈ 6.7 × 10^7` 次哈希，Python 单线程太慢，切记用多进程分片扫描。
