---
title: "幻影（shadow_05）"
event: "2026 御网杯"
category: "压缩包与编码"
difficulty: "入门"
summary: "伪装成 RAR 文件头的 data.bin 内含假 Flag 与 Base64 密文，经 Base64 解码与单字节 XOR 枚举（0xc1）还原真 Flag。"
keyChain: "解压 shadow_05.zip → 忽略伪 RAR 头与 Fake Flag → 提取末尾 Base64 → 枚举单字节 XOR (0xc1)"
date: 2026-04-12
tools:
  - "Python"
  - "Base64"
  - "XOR"
flag: "flag{73932255-fa4b-4242-bc77-128324d76da6}"
featured: false
draft: false
---

## 1. 题目画像与突破口

解压附件 `shadow_05.zip` 后得到单一文件 `data.bin`。文件头部伪装为 RAR 魔数，但查看 ASCII 文本可直接看到明文提示与假 Flag：

```text
REMEMBER: FLAG IS HIDDEN IN BASE64 PLUS XOR!
FAKE FLAG: flag{00000000-0000-0000-0000-000000000000}
DO NOT TRUST THIS ONE.
p62gprr28vjy8/P09OynoPWj7PXz9fPso6L29uzw8/ny8/Wl9veloPe8
```

提示非常直接：跳过 `FAKE FLAG`，对最后一行 Base64 解码后再做异或。

## 2. 精炼解题步骤

1. **提取并解码 Base64**：对 `p62gprr28vjy8/P09OynoPWj7PXz9fPso6L29uzw8/ny8/Wl9veloPe8` 解码，得到不可直接打印的密文字节流。
2. **爆破单字节 XOR Key**：在 `0x00–0xFF` 范围枚举异或密钥，匹配 `flag{...}` 正则。
3. **命中密钥**：当 `key = 0xc1` 时直接输出 UUID 格式 Flag。

## 3. 核心 EXP 脚本

```python
import base64, re, zipfile

with zipfile.ZipFile("shadow_05.zip") as zf:
    text = zf.read("data.bin").decode("ascii", errors="ignore")

b64_text = re.findall(r"(?m)^[A-Za-z0-9+/]+={0,2}$", text)[-1]
cipher = base64.b64decode(b64_text)

for key in range(256):
    plain = bytes(b ^ key for b in cipher)
    m = re.search(rb"flag\{[^}]+\}", plain)
    if m:
        print(f"xor_key=0x{key:02x} => {m.group(0).decode()}")
        break
```

## 4. 复盘要点

- 遇到疑似损坏的压缩包或二进制文件，先用 `strings` / 十六进制预览扫一遍，常能直接绕过伪造魔数发现明文提示。
- Base64 解码后为乱码且长度接近常规 Flag（约 40 字节）时，优先尝试单字节 XOR（256 次枚举瞬间出结果）。
