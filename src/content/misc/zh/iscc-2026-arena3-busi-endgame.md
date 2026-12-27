---
title: "卜肆残局"
event: "ISCC 2026 区域赛擂台"
category: "隐写取证"
difficulty: "高难"
summary: "大型三段式多载体杂项题：先排除 6 处伪线索，从 SVG/TXT/BMP-LSB/CSV 四件旧物拼出中间串做 MD5 解开第一层 ZIP；再以 ZIP Comment 作 Base64 索引表从 64 个文本抽字符解开 7z；最终以两层密钥前 16 字节做 AES-CBC 解密。"
keyChain: "四象(SVG/TXT/BMP/CSV)拼串 MD5 解 ZIP → ZIP Comment Base64 查表抽 64 文本得 7z 密码 → mid[:16] + pwd[:16] 做 AES-CBC"
date: 2026-05-10
tools:
  - "Python"
  - "zipfile / 7z"
  - "BMP LSB"
  - "AES-CBC"
flag: "ISCC{cd1e6a3c-8348-4d9e-a26c-59c269004f84}"
featured: false
draft: false
---

## 1. 题目画像与突破口

附件构造了“城南旧庙怪卦摊”的完整叙事，包含四件旧物（`SVG`、`TXT`、`BMP`、`CSV`）、数份干扰笔记以及 `窥得天机.zip`、`终局.7z` 两层加密压缩包。

首先要识别并果断跳过 6 处刻意设计的干扰项（如 `flag{meta_lovers_die_first}`、`qian_kun_kan_li`、`should_start_in_meta`、`ceasar+3` 等），按 **四象碎片 → 注释索引 → AES 终局** 三阶段逐层拆解。

## 2. 精炼解题步骤

1. **阶段一 · 四象旧物还原中间密钥 `mid`**（按天 → 人 → 地 → 时拼接）：
   - **天象（SVG 铜钱阵）**：洛书九宫数字按方位重排映射到 Base64 表 → `qW2O0z`
   - **人言（TXT 签筒残册）**：取第 `3, 6, 9, 12, 15, 18` 号签辞首字符 → `5bnImG`
   - **地盘（BMP 洛书盘）**：忽略头部元数据诱饵，取像素行尾 LSB 抽有效字符 → `4yFuUc`
   - **时令（CSV 漏刻历盘）**：筛选 12 个“节”气时间小数前两位映射 Base64 → `4Y0nV9`
   - 拼接得 `mid = "qW2O0z5bnImG4yFuUc4Y0nV9"`，计算 `MD5(mid) = 228a53da12c42a65235ca2ebefa826c1` 解压 `窥得天机.zip`。
2. **阶段二 · ZIP Comment 查表索引隐写**：
   - 解压得到 `0.txt` ~ `63.txt` 共 64 个文本，而 `窥得天机.zip` 的注释字段恰好是一个 64 字符的 Base64 字母表排列：
     `q7LxP0aR9Yv+u1kC3wFjI2sQmD4oJ6GfXr5hN8KpTtUVeBylHcSgZdWiEOAbMn/z`
   - 将第 `i` 个注释字符在标准 Base64 字符表中的下标 `idx` 作为索引，从第 `i` 个 TXT 中取出第 `idx` 个字符，拼出 64 位长密码 `seven_pwd` 解压 `终局.7z`。
3. **阶段三 · AES-CBC 终局解密**：
   - `终局.txt` 为 Base64 密文，取 `key = mid[:16]`、`iv = seven_pwd[:16]` 做 AES-128-CBC + PKCS7 解密即得最终 UUID Flag。

## 3. 核心 EXP 片段（阶段二 + 阶段三）

```python
import hashlib, re, zipfile
from base64 import b64decode
from pathlib import Path
from Crypto.Cipher import AES
from Crypto.Util.Padding import unpad

B64 = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/"
mid = "qW2O0z5bnImG4yFuUc4Y0nV9"
pwd1 = hashlib.md5(mid.encode()).hexdigest()

with zipfile.ZipFile("窥得天机.zip") as zf:
    comment = zf.comment.decode()
    zf.extractall("out", pwd=pwd1.encode())

txts = sorted(Path("out").rglob("*.txt"), key=lambda p: int(re.findall(r"\d+", p.stem)[0]))
seven_pwd = "".join(txts[i].read_text(errors="ignore")[B64.index(ch)] for i, ch in enumerate(comment))

ct = b64decode("7jgRTVRxS/HSsI673SWW2yglLJbYZq295x7Eu6qCEvymWnnhkwyDg/8CduA2gQpF")
flag = unpad(AES.new(mid.encode()[:16], AES.MODE_CBC, seven_pwd.encode()[:16]).decrypt(ct), 16)
print(flag.decode())
```

## 4. 复盘要点

- ZIP Comment 恰好等于 64 字符且落在标准 Base64 字符集、同时包内恰好有 64 个编号文本时，高度指向「字符表下标查表抽位」而非直接 Base64 解码。
- 多层套娃题的前置中间密钥别用完就丢，最终对称解密的 Key 与 IV 往往直接截取自前两层密钥。
