---
title: "零依赖手搓六级听力精听工具：iOS 206 字节流、前端 VAD 拆句与 8.45 MB 单文件离线打包实践"
summary: "复盘用纯原生 HTML/CSS/JS 与 Python 打造六级听力双端精听工具过程中踩过的 4 个关键工程细节，附真实可复用代码实现。"
date: 2026-12-09
tags:
  - "前端工程"
  - "Web Audio"
  - "PWA"
  - "踩坑复盘"
project: "cet6-listening-lab"
draft: false
---

在开发 [六级听力拆分精听小程序](/zh/projects/cet6-listening-lab/) 时，我给自己定了一个“克制但好用”的工程目标：**不引入任何前端构建工具和第三方框架，所有核心交互写进一个纯原生单页里，同时做到电脑、iPhone、安卓都能流畅精听，甚至发一个单文件 HTML 到手机就能完全断网使用。**

听起来很轻量，但真要打磨到“日常高频刷题不难受”，有 4 个非常具体的技术细节绕不开。这篇笔记把每处坑点和对应的真实代码实现整理出来。

---

## 1. iOS Safari 音频无法精准 Seek：手写 HTTP 206 字节流服务

### 踩坑现象
用 Python 标准库 `http.server.SimpleHTTPRequestHandler` 起一个局域网服务，桌面端 Chrome 播放与单句跳转（设置 `audio.currentTime = s.start`）完全正常；结果一换到 iPhone Safari，点击第 8 句音频永远从 `00:00` 重头播放，逐句精听直接失效。

### 根因与解法
iOS Safari 的媒体引擎对 `<audio>` 执行随机定位（Seek）时，**强制依赖服务端支持 HTTP 字节范围请求（`Accept-Ranges: bytes` 与 `206 Partial Content`）**，而 Python 标准库默认只返回 `200 OK` 全量响应。

解法非常干脆：继承 `SimpleHTTPRequestHandler`，在 `mobile_server.py` 中补齐 `Range` 头解析、`416` 越界校验和 `64 KB` 分块流式返回：

```python
class RangeHTTPRequestHandler(SimpleHTTPRequestHandler):
    """支持完整 206 Partial Content 字节范围请求（解决 iOS Safari 音频 Seek 问题）"""

    def end_headers(self):
        self.send_header("Accept-Ranges", "bytes")
        self.send_header("Cache-Control", "no-cache")
        super().end_headers()

    def serve_range_file(self, path, range_header):
        size = os.path.getsize(path)
        m = re.match(r"bytes=(\d*)-(\d*)", range_header.strip())
        if not m:
            super().do_GET()
            return
        start = int(m.group(1)) if m.group(1) else 0
        end = min(int(m.group(2)) if m.group(2) else size - 1, size - 1)
        if start > end or start >= size:
            self.send_response(416)
            self.send_header("Content-Range", f"bytes */{size}")
            self.end_headers()
            return

        length = end - start + 1
        self.send_response(206)
        self.send_header("Content-Type", self.guess_type(path))
        self.send_header("Content-Range", f"bytes {start}-{end}/{size}")
        self.send_header("Content-Length", str(length))
        self.end_headers()
        with open(path, "rb") as f:
            f.seek(start)
            remaining = length
            while remaining > 0:
                chunk = f.read(min(65536, remaining))
                if not chunk:
                    break
                try:
                    self.wfile.write(chunk)
                except (BrokenPipeError, ConnectionResetError):
                    break
                remaining -= len(chunk)
```

顺手在同一个服务里挂了 `/qr` 路由自动用 `qrcode` 生成局域网访问二维码，手机扫码后「添加到主屏幕」就能获得全屏 PWA 体验。

---

## 2. 8.45 MB 单文件离线 HTML：音频压缩与 Blob 内存回收

为了让手机彻底脱离电脑也能随时断网刷题，需要把 **8 条长音频（总计 15.5 分钟）+ 28 条独立读题音频 + 1,142 条离线词典** 全部塞进单个 HTML 文件里。

这里做了两步关键优化：

1. **语音专用重编码**：用 FFmpeg 将所有 MP3 统一压缩为 `48 kbps / 24 kHz / 单声道` 语音规格——英语人声清晰度几乎无损，音频体积直接缩小约 **3 倍**，整包（含 Base64 膨胀）控制在 **8.45 MB**。
2. **启动期转 `Blob ObjectURL` 并立刻释放 Base64 字符串**：直接把几兆长的 `data:audio/mpeg;base64,...` 赋给 `<audio src>` 在移动端既吃内存又拖慢 Seek。改成启动时一次性转为内存 `Blob`，转完立即 `delete` 掉原始 Base64 属性让 GC 回收：

```javascript
(function hydrateBlobs() {
  function b64ToUrl(b64) {
    var bin = atob(b64);
    var arr = new Uint8Array(bin.length);
    for (var i = 0; i < bin.length; i++) arr[i] = bin.charCodeAt(i);
    return URL.createObjectURL(new Blob([arr], { type: 'audio/mpeg' }));
  }

  (window.CET6_LISTENING_DATA || []).forEach(function (item) {
    if (item.audio_b64 && !item.audio) {
      item.audio = b64ToUrl(item.audio_b64);
      delete item.audio_b64; // 立刻释放长字符串引用
    }
    (item.questions || []).forEach(function (q) {
      if (q.q_audio_b64 && !q.q_audio) {
        q.q_audio = b64ToUrl(q.q_audio_b64);
        delete q.q_audio_b64;
      }
    });
  });
})();
```

---

## 3. 点词查义的三重细节：防乱码、防误触、防剧透

把页面上每一处英文单词变成可点击查词的 `<span class="cw">`，看着简单，落地时很快会遇到三个细节坑：

### 细节 A：先按词边界分词，再分别 HTML 转义
如果先 `escapeHtml(text)` 再用正则给英文单词包 `<span>`，字符串里的 `&amp;`、`&lt;` 会被误识别成英文单词 `amp`、`lt` 导致页面直接乱码！正确做法是在原始文本上按正则推进切片，非词段与词段各自独立转义：

```javascript
function wrapClickableWords(text) {
  const s = text || '';
  const re = /[A-Za-z]+(?:['’-][A-Za-z]+)*/g;
  let out = '', last = 0, m;
  while ((m = re.exec(s)) !== null) {
    if (m.index > last) out += escapeHtml(s.slice(last, m.index));
    const raw = m[0];
    const clean = raw.replace(/’/g, "'").replace(/^['-]+|['-]+$/g, '');
    out += clean
      ? `<span class="cw" data-w="${escapeHtml(clean)}">${escapeHtml(raw)}</span>`
      : escapeHtml(raw);
    last = re.lastIndex;
  }
  if (last < s.length) out += escapeHtml(s.slice(last));
  return out;
}
```

### 细节 B：卡片点击与点词查义零冲突
句子卡片整张可点（用于切换当前句播放），真题选项整行可点（用于勾选 A/B/C/D）。只要在父容器点击监听的入口加一行放行判断：

```javascript
if (e.target.closest('.cw')) return;
```

再由全局委托捕获 `.cw` 点击并调用 `e.stopPropagation()`，就能丝滑实现「点空白处切句/选答案，点单词出词典弹窗」。

### 细节 C：做题模式下查词防剧透
真题页里，用户在还没点击「核对答案」前，如果顺手点了一下选项里的某个生词，词典弹窗如果把本篇原文里包含该词的原句给展示出来，就直接剧透答案了！

所以在例句聚合函数 `collectWordExamples()` 里专门加了一道闸门：

```javascript
// 只有在非做题语境，或用户已核对答案后，才允许展示本篇原文例句
const allowSpoilerRisk = !ctx.quizText || app.quizChecked;
if (allowSpoilerRisk && app.curItem) {
  app.curItem.sentences.forEach((s, idx) => {
    if (examples.length >= 3 || idx === ctx.sentIdx) return;
    if (matchWordInText(s.en, forms)) {
      pushEx(`📖 本篇例句 · #${idx + 1}`, s.en, s.zh, idx);
    }
  });
}
```

未交卷前，选项查词只会展示「当前题目语境」以及「其他篇章里的真题例句」，既不影响查词，又完全不破坏刷题体验。

---

## 4. 纯前端免后端 VAD：20 ms 滑窗 RMS 自动拆句

为了不让工具局限在内置的 8 篇真题，我希望用户直接把历年四六级、雅思或托福 MP3 拖进浏览器，就能自动切成一句一句来精听。

借助浏览器原生 **Web Audio API** 的 `AudioContext.decodeAudioData()` 解码单声道 PCM 采样后，按 **20 ms 帧长**计算每帧 RMS（均方根短时能量），当连续静音帧数达到用户设定的停顿阈值（默认 `450 ms`）时自动切分，并对首尾各留一点缓冲余量避免切吞辅音：

```javascript
function splitAudioBufferBySilence(audioBuffer, minSilenceMs = 450, rmsThresh = 0.018) {
  const data = audioBuffer.getChannelData(0);
  const sr = audioBuffer.sampleRate;
  const winSize = Math.floor(sr * 0.02); // 20ms 滑窗
  const totalFrames = Math.floor(data.length / winSize);
  const isSilent = new Uint8Array(totalFrames);

  for (let f = 0; f < totalFrames; f++) {
    let sum = 0;
    const base = f * winSize;
    for (let k = 0; k < winSize; k++) {
      const v = data[base + k];
      sum += v * v;
    }
    if (Math.sqrt(sum / winSize) < rmsThresh) isSilent[f] = 1;
  }

  const minSilFrames = Math.max(4, Math.floor(minSilenceMs / 20));
  const segments = [];
  let inSpeech = false, segStart = 0, silRun = 0;

  for (let f = 0; f < totalFrames; f++) {
    if (!isSilent[f]) {
      if (!inSpeech) {
        inSpeech = true;
        segStart = Math.max(0, (f - 2) * 0.02); // 提前 40ms 防吞音
      }
      silRun = 0;
    } else if (inSpeech) {
      silRun++;
      if (silRun >= minSilFrames) {
        const segEnd = Math.min(audioBuffer.duration, (f - silRun + 4) * 0.02);
        if (segEnd - segStart >= 0.8) {
          segments.push({ start: Number(segStart.toFixed(2)), end: Number(segEnd.toFixed(2)) });
        }
        inSpeech = false;
        silRun = 0;
      }
    }
  }
  return segments;
}
```

用户拖入 MP3 后，界面还保留了「最短停顿时长」和「静音灵敏度」两个滑块，调完点一下「重新拆句」就能直接复用已解码的 `AudioBuffer` 秒级重切，无需重新上传文件。

---

## 小结

做完这个小工具最大的体会是：**对个人效率工具来说，克制技术栈反而能把精力全花在体验细节上。** 没有打包器和框架包袱，1,489 行原生代码换来的是秒开、零维护、跨平台、8.45 MB 单文件离线随身带——每一个解决掉的小毛刺（iOS 206 跳转、做题防剧透、40ms 防吞音余量），都是每天真正在用的时候打磨出来的。
