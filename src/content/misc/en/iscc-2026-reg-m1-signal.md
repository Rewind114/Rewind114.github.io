---
title: "The Decoy Signal"
event: "ISCC 2026 · Regional"
category: "Traffic Analysis"
difficulty: "Medium"
summary: "A flood of UDP broadcasts acts as a smokescreen while the real encrypted ZIP hides inside an HTTP JSON payload—yet its password is tucked back inside Base64 chunks of the UDP stream. Unzipping reveals a 100×100 PNG carrying the flag in LSB."
keyChain: "Split PCAP HTTP/UDP → Base64 encrypted ZIP in HTTP JSON → dedup & decode UDP Base64 for pwd (ShengDongJiXi@36-1-6) → PNG LSB stego"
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

## 1. Challenge Overview & Entry Point

Opening `attachment-17.pcapng` immediately floods the screen with repetitive UDP broadcast packets (living up to the challenge title's feint-and-decoy theme). Checking Protocol Hierarchy isolates a single HTTP exchange whose JSON body spells it out plainly:

```text
note: This is the real command.
```

The true payload rides over HTTP—yet the UDP flood isn't pure noise either, because it hides the password needed to unlock the HTTP archive.

## 2. Step-by-Step Solution

1. **Extract the Encrypted ZIP from HTTP**: Parse the `instruction` field from the HTTP JSON body and Base64-decode it to recover a password-protected ZIP archive.
2. **Fish the Password Out of UDP Broadcasts**: Dump all UDP `Raw` payloads, deduplicate the noise, reassemble and Base64-decode the embedded fragments to recover the password `ShengDongJiXi@36-1-6` (Stratagem #6 of the Thirty-Six Stratagems: "Make a sound in the east, strike in the west").
3. **PNG LSB Extraction**: Unlock the ZIP to extract a `100×100` `image.png`, then inspect its low bit planes in Stegsolve to read the full flag.

## 3. Core Exploit Snippet (Splitting HTTP & UDP Payloads)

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

## 4. Key Takeaways

- In PCAP Misc challenges, the highest-volume protocol is almost always a distraction—check `Protocol Hierarchy` and `Conversations` first to pinpoint rare protocols (a lone HTTP, DNS, or ICMP stream).
- Once the primary channel yields a locked archive without a password, circle back to the "noise" traffic with deduplication and frequency counting—the key is often hiding in plain sight there.
