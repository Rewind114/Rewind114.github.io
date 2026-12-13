---
title: "物尽其用（TrainModel）"
event: "ISCC 2026 决赛"
category: "逆向与VM杂项"
difficulty: "高难"
summary: "结合 Nuitka onefile PE 资源拆解（KAY + zstd）与图片 LSB 隐写的综合杂项：先由 model_state.npz 还原 MD5 组合规则，再逆向 core_secret.pyd 触发 epoch=6 的隐藏 Recovery 回调生成 Output.png，结合通道置换算出最终 Flag。"
keyChain: "npz 解 b64+gz 提示 → 拆 Nuitka onefile (KAY+zstd) 逆 core_secret.pyd → 改 config 跑 6 轮出 Output.png → MD5(1R || 2G)"
date: 2026-05-24
tools:
  - "LIEF"
  - "zstandard"
  - "NumPy / Pillow"
  - "Nuitka Unpack"
flag: "ISCC{21d1824215f83e798c08d356e81bcf95}"
featured: true
draft: false
---

## 1. 题目画像与突破口

解压 `TrainModel.zip` 得到 `config.json`、`Input.png`（512×512 RGB）、`model_state.npz` 与 Nuitka onefile 打包的 `train.exe`。

1. 检查 `model_state.npz` 发现 `base_aux_meta = b64+gz`，解码 `base_hint_bytes` 得到公式：
   `ISCC{MD5(flag1R||flag2G)}`
2. 直接读 `Input.png` 的 RGB LSB 得到三段串：
   - `R`: `ISCC{OCugBNTGwq}` · `G`: `ISCC{xNYegdgeXk}` · `B`: `ISCC{LKsgMfiPhG}`
   - 直接拿 `Input.png` 的 R 和 G 算 MD5 提交报错，说明 `flag2G` 来自程序在特定隐藏条件下生成的第二张图 `Output.png`。

## 2. 精炼解题步骤

1. **拆解 Nuitka onefile 提取 `core_secret.pyd`**：
   - 用 `lief` 遍历 `train.exe` 的 PE `.rsrc` 树，导出最大的 `RCDATA` 资源，头部为 `b"KAY"` + zstd 魔数 `28 b5 2f fd`；
   - 跳过前 3 字节用 `zstandard` 解压后，按 `UTF-16LE 文件名 + \x00\x00 + uint64 大小 + 文件内容` 解析出核心模块 `core_secret.pyd`。
2. **提取隐藏恢复开关与常量**：使用同版本 Python 3.10 直接导入 `core_secret.pyd`，读出关键触发条件：
   - `HIDDEN_TAG = "sched:resume"`（SHA-256 精确匹配 `CALLBACK_MAGIC_DIGEST`）
   - `ANOMALY_EPOCH = 5`（必须在 `epoch = 6` 才能完成 `RecoveryCallback` 密钥修复：`37 → 133`）
   - `normal` 模式下将逻辑通道 `(R, G, B)` 置换为物理 `(G, B, R)`，且 `CHANNEL_SEEDS = {'R': 863148490, 'G': 72199925, 'B': 2239801264}`。
3. **触发隐藏回调生成 `Output.png` 并算 MD5**：修改 `config.json` 设置 `epochs: 6`、`recovery_enabled: true`、`sched: "resume"`，运行 `train.exe` 输出正常模式的 `Output.png`，提取其物理 G 通道 LSB 得 `ISCC{fshPgGMKiL}`。
4. 拼接 `OCugBNTGwq` + `fshPgGMKiL` 取 MD5 即得最终 Flag。

## 3. 核心 EXP 片段（Nuitka 资源解包 + 最终计算）

```python
import hashlib, struct, zstandard
from pathlib import Path

# 1. 解压 Nuitka onefile RCDATA (开头 b"KAY" + zstd frame)
res = Path("resrc_0.bin").read_bytes()
blob = zstandard.decompress(res[3:], max_output_size=200_000_000)

ptr, out = 0, Path("nuitka_out")
while ptr + 2 <= len(blob):
    end = blob.find(b"\x00\x00", ptr)
    if end == -1:
        break
    if (end - ptr) % 2:
        end += 1
    fname = blob[ptr:end].decode("utf-16le")
    ptr = end + 2
    fsize = struct.unpack("<Q", blob[ptr : ptr + 8])[0]
    ptr += 8
    target = out / fname
    target.parent.mkdir(parents=True, exist_ok=True)
    target.write_bytes(blob[ptr : ptr + fsize])
    ptr += fsize

# 2. 组合 Input.png R 通道与恢复后 Output.png G 通道
flag1R, flag2G = "OCugBNTGwq", "fshPgGMKiL"
print(f"ISCC{{{hashlib.md5((flag1R + flag2G).encode()).hexdigest()}}}")
```

## 4. 复盘要点

- **Nuitka onefile 通用拆包公式**：PE 最大 `RCDATA` → 去 `KAY` 3 字节头 → `zstd` 解压 → `UTF-16LE\0\0 + uint64_le + data` 序列解包；拆出的 `.pyd` 往往可以直接用对应版本 Python `import` 检查导出常量与函数，比纯静态反汇编省力得多。
- 遇到“带 `config.json` 的黑盒训练程序”，参数里关闭的 `callbacks` 与 epoch 阈值往往是出题人留下的“第二阶段入口”。
