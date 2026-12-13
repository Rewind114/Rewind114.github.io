---
title: "喧宾夺主的信号"
event: "ISCC 2026 区域赛"
category: "流量分析"
difficulty: "中等"
summary: "流量包中大量 UDP 广播充当烟雾弹，真正的加密 ZIP 藏在 HTTP JSON 指令中，而解压密码则反向隐藏在 UDP 负载的 Base64 片段里，解压后从 100×100 PNG LSB 提取 Flag。"
keyChain: "PCAP 分离 HTTP/UDP → HTTP JSON 取 Base64 加密 ZIP → UDP 广播拼接解码取密码 (ShengDongJiXi@36-1-6) → PNG LSB 隐写"
date: 2026-05-09
tools:
  - "tshark"
  - "Scapy"
  - "Stegsolve"
  - "Python"
flag: "ISCC{1cd3f1c4t10nL_1s_th3_k3y_t0A7_v1act0rZy}"
featured: false
draft: false
---

## 1. 题目画像与突破口

打开流量包 `attachment-17.pcapng` 后，视觉上会被海量重复的 UDP 广播包刷屏（呼应题名“喧宾夺主 / 声东击西”）。但在协议分级中过滤出唯一一条 HTTP 通信，其 JSON Body 中直接写明：

```text
note: This is the real command.
```

真正的数据载体在 HTTP，而 UDP 并非完全无用——它藏着解开 HTTP 附件的密码。

## 2. 精炼解题步骤

1. **提取 HTTP 中的加密 ZIP**：解析 HTTP JSON 的 `instruction` 字段并 Base64 解码，还原出一个带密码的 ZIP 压缩包。
2. **从 UDP 广播中捞出密码**：抽取全部 UDP `Raw` 负载，剔除重复干扰项后拼接其中的 Base64 片段并解码，命中密码 `ShengDongJiXi@36-1-6`（声东击西 · 三十六计第一套第六计）。
3. **PNG LSB 隐写提取**：用该密码解压得到 `100×100` 的 `image.png`，放入 Stegsolve 检查低位平面即可读出完整 Flag。

## 3. 核心 EXP 片段（分离 HTTP 与 UDP）

```python
import base64, json
from scapy.all import rdpcap, UDP, TCP, Raw

pkts = rdpcap("attachment-17.pcapng")
udp_payloads = []
http_json = None

for pkt in pkts:
    if pkt.haslayer(UDP) and pkt.haslayer(Raw):
        udp_payloads.append(bytes(pkt[Raw].load))
    if pkt.haslayer(TCP) and pkt.haslayer(Raw):
        raw = bytes(pkt[Raw].load)
        if b"application/json" in raw and b"\r\n\r\n" in raw:
            http_json = json.loads(raw.split(b"\r\n\r\n", 1)[1].decode())

zip_bytes = base64.b64decode(http_json["instruction"])
open("extracted.zip", "wb").write(zip_bytes)
print("UDP packet count:", len(udp_payloads))
```

## 4. 复盘要点

- 流量题里“数量最多的协议”往往是干扰背景板，务必先看 `Protocol Hierarchy` 或 `Conversations` 找稀有协议（如单条 HTTP/DNS/ICMP）。
- 当主通道给出加密压缩包而缺密码时，回过头在干扰流量中做去重与频次统计，往往能秒出隐藏密钥。
