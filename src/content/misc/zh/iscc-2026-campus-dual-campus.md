---
title: "双校区来信"
event: "ISCC 2026 校赛"
category: "信号与音频"
difficulty: "入门"
summary: "经典三段式组合签到杂项：Audacity 音频频谱图直接读出压缩包密码，从 JPG 尾部分离隐藏 RAR 解压出 8 个拼音碎片文件，最后按上海师范大学校训顺序拼出完整 Flag。"
keyChain: "Audacity 频谱图取密码 → 分离 JPG 尾部隐藏 RAR → 按上海师大校训（厚德/博学/求是/笃行）拼碎片"
date: 2026-04-20
tools:
  - "Audacity"
  - "010 Editor / binwalk"
  - "WinRAR / 7-Zip"
flag: "ISCC{wE3rT5yU7iO9pL0kJ2hG4fD6sA8qQ}"
featured: false
draft: false
---

## 1. 题目画像与突破口

本题是典型的多载体入门杂项，把一条链路拆成了「音频频谱 + 图种分离 + 文化背景排序」三小步。

## 2. 精炼解题步骤

1. **音频频谱找密码**：用 Audacity 打开音频切换到频谱视图（Spectrogram），直接在高频段读出压缩包密码字符串。
2. **图种分离隐藏 RAR**：检查图片文件尾部（`binwalk` / `010 Editor` 搜 `Rar!` 魔数 `52 61 72 21`），分离出隐藏的加密 RAR 压缩包，并用上一步频谱密码解压。
3. **按校训顺序拼碎片**：解压得到 8 个以拼音命名的碎片文件（`hou`、`de`、`bo`、`xue`、`qiu`、`shi`、`du`、`xing`），分别用 010 Editor 读取其内容，按上海师范大学校训 **「厚德 · 博学 · 求是 · 笃行」**（`hou → de → bo → xue → qiu → shi → du → xing`）依次拼接即得完整 Flag。

## 3. 核心整理脚本（一键按校训拼碎片）

```python
from pathlib import Path

order = ["hou", "de", "bo", "xue", "qiu", "shi", "du", "xing"]
root = Path("campus_fragments")
body = "".join((root / name).read_text(encoding="utf-8").strip() for name in order)
print(f"ISCC{{{body}}}")
```

## 4. 复盘要点

- 校赛或趣味 Misc 题遇到无序的中文拼音命名碎片（如 8 个 3–4 字节小文件）时，先拼读拼音对应主办高校的**校训、校名或地标**，几乎瞬间就能确定正确排序。
- 拿到「音频 + 图片」双附件组合，黄金起手式就是：**音频看频谱、图片查尾随与 LSB**。
