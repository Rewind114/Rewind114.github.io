---
title: "迷宫（maze_07）"
event: "2026 御网杯"
category: "压缩包与编码"
difficulty: "入门"
summary: "三层单文件嵌套 ZIP 藏匿最终载荷 vault.bin，识别并截断 Base64 等号填充后的干扰尾巴 30 后成功解码。"
keyChain: "递归解包三层嵌套 ZIP (data2.zip → hidden4.zip → vault.bin) → 截断 '=' 后干扰字符 30 → Base64 解码"
date: 2026-04-12
tools:
  - "Python zipfile"
  - "tar"
  - "Base64"
flag: "flag{ea632c6606becd9e46c1d392f8b0e6da}"
featured: false
draft: false
---

## 1. 题目画像与突破口

查看 `maze_07.zip` 结构后发现是典型的嵌套压缩包套娃路径，且每一层都包含隐藏目录名（如 `.config`）：

```text
maze_07.zip
└── layer1/data2.zip
    └── secret3/hidden4.zip
        └── .config/user/backup5/vault.bin
```

最终读出 `vault.bin` 的文本为：

```text
ZWE2MzJjNjYwNmJlY2Q5ZTQ2YzFkMzkyZjhiMGU2ZGE=30
```

## 2. 精炼解题步骤

1. **内存递归解包**：利用 `io.BytesIO` + `zipfile.is_zipfile()` 在内存中循环解包，直至拿到非 ZIP 载荷 `vault.bin`。
2. **识别尾部噪声**：标准 Base64 遇到填充符 `=` 即应结束，末尾多出的 `30` 为干扰字符。
3. **提取有效串解码**：用正则 `^([A-Za-z0-9+/]+={0,2})` 截出合法 Base64 段解码，得到 32 位十六进制字符串 `ea632c6606becd9e46c1d392f8b0e6da`，套上 `flag{}` 即可。

## 3. 核心 EXP 脚本

```python
import base64, io, re, zipfile
from pathlib import Path

data = Path("maze_07.zip").read_bytes()
while zipfile.is_zipfile(io.BytesIO(data)):
    with zipfile.ZipFile(io.BytesIO(data)) as zf:
        files = [info for info in zf.infolist() if not info.is_dir()]
        data = zf.read(files[0])

text = data.decode("ascii").strip()
b64 = re.match(r"^([A-Za-z0-9+/]+={0,2})", text).group(1)
print(f"flag{{{base64.b64decode(b64).decode()}}}")
```

## 4. 复盘要点

- 多层套娃压缩包不必落盘解压，在内存中用 `BytesIO` 递归解包更干净且不易受 `.config` 等隐藏路径影响。
- Base64 字符串解码报错时，先检查长度是否被塞了尾随字符（特别是 `=` 之后的数字或空白）。
