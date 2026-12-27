---
title: "数字奥秘"
event: "ISCC 2026 决赛"
category: "逆向与VM杂项"
difficulty: "高难"
summary: "伪装成 challenge.bin 的 PNG 图片在 tEXt 块与 IEND 尾部藏有带 Bug 的扩展 Brainfuck VM 源码；修正其浮点截断偏差（每项差 1）后结合中国剩余定理（CRT）合并出密钥，加盐 SHA-256 异或还原 Flag。"
keyChain: "识别 .bin 实为 PNG → 提取 tEXt 与 IEND 尾 Brainfuck VM → 修浮点截断 Bug → CRT 合并 (3364132) → SHA256(key:salt) XOR"
date: 2026-05-24
tools:
  - "Python"
  - "SymPy (CRT)"
  - "Brainfuck VM"
  - "SHA-256"
flag: "ISCC{WwX4wJgxZH5TDe65jFGThCRpcCk5pePm}"
featured: true
draft: false
---

## 1. 题目画像与突破口

附件 `attachment-65.zip` 解压后仅有一个 `challenge.bin`，但文件头为 `89 50 4E 47 0D 0A 1A 0A`——本质是一张改了扩展名的 PNG 图片。

解析其 `tEXt` 文本块拿到全套线索：
- `SYNC_CODE`：一段带自定义指令 `*`、`#` 的 Brainfuck 代码
- `PERIODS = [444, 680, 291, 78, 1848, 1837, 1774, 1577]`
- `SYNC_HINT = payload=base64;encryption=xor;key=merged_result;method=crt`
- `SYNC_PAYLOAD = /BHowHpqcEIByIP15o1OGZBc1f3Iau0SLav9vvgCnJyAMs7TbEA=`
- `README` 明确提醒：**`If data looks incorrect, check vm.py for bugs`**。

## 2. 精炼解题步骤

1. **雕刻 IEND 尾随 VM 源码并修 Bug**：
   - 在 PNG `IEND` 之后切出扩展 Brainfuck 解释器源码，关键故障代码为：
     ```python
     elif cmd == "*":
         self.fp_reg = self.memory[self.ptr] * 0.1
     elif cmd == "#":
         val = int(self.fp_reg)  # 浮点误差 + 直接截断导致每项偏小 1！
     ```
   - 由于二进制浮点表示精度问题（如 `3880 * 0.1` 或临界小数经 `int()` 截断），直接运行输出 `[387, 171, 171, 69, 771, 584, 627, 390]`；将其改为精确十分位四舍五入后得到正确余数 `[388, 172, 172, 70, 772, 585, 628, 391]`。
2. **中国剩余定理（CRT）合并**：用 `sympy.ntheory.modular.solve_congruence` 联立 8 组同余方程，求得唯一解 **`merged_result = 3364132`**。
3. **多层 Base64 还原盐值 + SHA-256 流异或**：
   - 题面另附提示串 `VTFWT1Fsb3diRVJSVjJSS1VraENWVll4VlRGU1JtZDRWR3RhVldKRk5WRldWM2MwWlZVeFJWTlVSVDA9`，连续 Base64 解码得到盐值后缀 `:SYNC_SENSOR_2025`；
   - 拼成 `3364132:SYNC_SENSOR_2025`，取其 `SHA-256` 原始 32 字节摘要循环异或 `base64.b64decode(SYNC_PAYLOAD)` 即还原明文 Flag。

## 3. 核心 EXP 脚本

```python
import base64, hashlib
from sympy.ntheory.modular import solve_congruence

residues = [388, 172, 172, 70, 772, 585, 628, 391]
moduli   = [444, 680, 291, 78, 1848, 1837, 1774, 1577]
merged_result, _ = solve_congruence(*zip(residues, moduli))

salt = ":SYNC_SENSOR_2025"
key = hashlib.sha256(f"{merged_result}{salt}".encode()).digest()
ct = base64.b64decode("/BHowHpqcEIByIP15o1OGZBc1f3Iau0SLav9vvgCnJyAMs7TbEA=")
flag = bytes(b ^ key[i % len(key)] for i, b in enumerate(ct))
print("merged_result =", merged_result)
print("flag =", flag.decode())
```

## 4. 复盘要点

- IEEE-754 浮点数乘 `0.1` 再 `int()` 截断是极隐蔽的精度陷阱（常见 ±1 偏差），看到同余方程无解或题面提示“check for bugs”时，第一时间审计浮点截断与整除边界。
- 模数不两两互素（例如 `444`、`680`、`78` 含公因子）时，直接用 `sympy.ntheory.modular.solve_congruence` 做一般化 CRT（扩展欧几里得合并），既省事又不会漏校验无解情况。
