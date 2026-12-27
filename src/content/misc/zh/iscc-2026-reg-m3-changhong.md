---
title: "长虹守卫（LX517）"
event: "ISCC 2026 区域赛"
category: "流量分析"
difficulty: "进阶"
summary: "由日志末尾 Base64 提示锁定规则，结合 PCAP 首包 TCP SYN 时间戳与跨国际日期变更线（UTC+14 / UTC-11）日志事件时间校正，构造 keymat 并通过 SHA256-CTR-XOR 解密。"
keyChain: "LX517.txt 尾部 Base64 规则 → PCAP 提取 CIPH 与 SYN 时间戳 (EVT_A) → 日界线时区校正 EVT_B/EVT_C → SHA256-CTR-XOR 解密"
date: 2026-05-09
tools:
  - "Python"
  - "PCAP 解析"
  - "SHA256-CTR"
flag: "ISCC{e86eac53cf9d1142587dfefcafaec1aa}"
featured: false
draft: false
---

## 1. 题目画像与突破口

附件包含 `LX517.txt`、`LX517.pcap`、`LX517.png` 三件套（其中 PNG 为干扰项）。在 `LX517.txt` 尾部可找到一段 Base64 规则提示，解码后给出核心解密模板与事件约束：

- `keymat` 模板：`AURORA-ER|flight=LX-517|syn=<A>|idl=<B>|a2=<C>`
- 加密方式：`SHA256(keymat + uint32_be(counter))` 生成流密钥逐块 XOR（`counter` 从 `0` 递增）
- 特殊规则：`idx26_applied_to_idx>=27_only`（`DATE_CORR=-1DAY` 仅对 `idx >= 27` 生效）

## 2. 精炼解题步骤

1. **从 PCAP 提取密文与 `EVT_A`**：在 `LX517.pcap` 中匹配 `CIPH:<hex>` 拿到密文，并读取首条纯 `TCP SYN` 包抓包 Unix 时间戳（原生 UTC），直接确定 `EVT_A = 1768863252`。
2. **精准换算 `EVT_B`**：日志 `idx26` 为本地时间 `2026-01-19 12:27:33`，按规则不对自身回拨日期；结合位于国际日期变更线东侧（`UTC+14`），换算 UTC 得到 `EVT_B = 1768775253`。
3. **枚举收敛 `EVT_C`**：日志中存在 `X9 / A2 / Z1` 多条候选（`A2` 是诱饵命名），联合是否应用日期回拨与西侧时区（`UTC-13 ~ -10`）做小空间枚举，唯一命中 `idx33` 对应 `X9`（`UTC-11`、不回拨），得到 `EVT_C = 1768862526`。
4. **SHA256-CTR-XOR 解密**：代回 `keymat`（注意不含 `KEYMAT:` 前缀），生成密钥流异或密文即出 Flag。

## 3. 核心 EXP 片段（SHA256-CTR 解密）

```python
import hashlib, struct

def sha256_ctr_xor(keymat: bytes, cipher: bytes) -> bytes:
    out = bytearray()
    for ctr, offset in enumerate(range(0, len(cipher), 32)):
        ks = hashlib.sha256(keymat + struct.pack(">I", ctr)).digest()
        block = cipher[offset : offset + 32]
        out.extend(a ^ b for a, b in zip(block, ks))
    return bytes(out)

keymat = b"AURORA-ER|flight=LX-517|syn=1768863252|idl=1768775253|a2=1768862526"
# cipher 从 LX517.pcap 的 CIPH:<hex> 提取
# print(sha256_ctr_xor(keymat, cipher).decode())
```

## 4. 复盘要点

- 多文件杂项题先评估信息密度：带规则提示的日志和带原始流量的 PCAP 优先级远高于普通装饰 PNG。
- 涉及跨时区/日期变更线且存在语义诱饵（如把真事件标成 `X9`、假事件标成 `A2`）时，写脚本对小范围时区 + 候选行做全枚举并用 `ISCC{...}` 正则收敛最稳妥。
