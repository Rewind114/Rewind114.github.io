---
title: "签到题-损坏的压缩包（archive_07）"
event: "2026 御网杯"
category: "压缩包与编码"
difficulty: "入门"
summary: "ZIP 中央目录版本字节被人为篡改（0x14 → 0x01）导致常规工具报错，提取内部 data.txt 后经 Base64 解码得到答案。"
keyChain: "定位 ZIP 中央目录 version_needed 异常字节 (0x14→0x01) → 提取 data.txt → Base64 解码 (bmR0Zw== → ndtg)"
date: 2026-04-12
tools:
  - "Python zipfile"
  - "010 Editor"
  - "Base64"
flag: "Flag{ndtg}"
featured: false
draft: false
---

## 1. 题目画像与突破口

附件 `archive_07.zip` 仅 122 字节，用常规压缩软件直接打开会提示结构异常。排查 ZIP 十六进制头后发现：中央目录区偏移 `52` 处的 `version needed to extract` 字段被从常规的 `0x14` 篡改为 `0x01`。

## 2. 精炼解题步骤

1. **绕过或修复版本字节**：使用 Python `zipfile` 直接读取或将偏移 `52` 处改回 `0x14`，提取压缩包内唯一文件 `data.txt`。
2. **解码内部载荷**：`data.txt` 内容为 `bmR0Zw==`，直接 Base64 解码得到 `ndtg`。
3. **延伸核验**：脚本同时验证了将 `[compress_size, file_size, 0x01 ^ create_version, flag_bits]` 拼成 4 字节密钥 `08081500` 与 `ndtg` 异或恰好可还原字符串 `flag`，反向印证了结构篡改位置。

## 3. 核心 EXP 脚本

```python
import base64, zipfile
from pathlib import Path

path = Path("archive_07.zip")
data = path.read_bytes()

with zipfile.ZipFile(path) as zf:
    info = zf.infolist()[0]
    encoded = zf.read(info)
    payload = base64.b64decode(encoded)

print("entry:", info.filename)
print("base64:", encoded.decode(), "->", payload.decode())
print(f"Flag{{{payload.decode()}}}")
```

## 4. 复盘要点

- 遇到“损坏的 ZIP”签到题，优先核对四个常见篡改位：魔数 `50 4B 03 04`、伪加密标志位、压缩方式字段以及中央目录版本字段。
- Python 的 `zipfile` 对部分非致命元数据异常比图形化解压软件更宽容，常可直接读出内容。
