import fs from 'node:fs';
import path from 'node:path';

const [, , kind, rawSlug, ...titleParts] = process.argv;

if (!kind || !['project', 'post', 'misc'].includes(kind) || !rawSlug) {
  console.log(`
Usage:
  npm.cmd run new:project -- <slug> [optional: title]
  npm.cmd run new:misc -- <slug> [optional: title]
  npm.cmd run new:post -- <slug> [optional: title]

Creates matched bilingual scaffolds in both en/<slug>.md (default English) and zh/<slug>.md (Chinese).
`.trim());
  process.exit(1);
}

const slug = rawSlug
  .trim()
  .toLowerCase()
  .replace(/\.md$/i, '')
  .replace(/[^a-z0-9-_]+/g, '-')
  .replace(/^-+|-+$/g, '');

if (!slug) {
  console.error('Error: Please use letters, digits, or hyphens for the slug (e.g. my-project).');
  process.exit(1);
}

const title = titleParts.join(' ').trim() || slug;
const now = new Date();
const today = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;

const dirMap = { project: 'projects', post: 'posts', misc: 'misc' };
const baseDir = path.resolve(process.cwd(), 'src', 'content', dirMap[kind]);

const templates = {
  en: {
    project: `---
title: "${title}"
summary: "One-sentence overview of the problem solved and core outcome."
date: ${today}
status: "Completed"
category: "Web & Tools"
techStack:
  - "Tech Stack"
highlights:
  - "Key highlight 1"
  - "Key highlight 2"
featured: false
repoUrl: ""
demoUrl: ""
cover: ""
draft: false
---

## 1. Background & Goals

Describe the motivation behind this project.

## 2. Live Preview

> Place screenshots under \`public/images/${slug}/\` and reference them via \`![caption](/images/${slug}/demo.png)\`.

## 3. Architecture & Implementation

Break down key modules and design decisions.

## 4. Pitfalls & Solutions

Document the most valuable debugging or optimization lessons.

## 5. Retrospective & Next Steps

Summarize takeaways and future improvements.
`,
    post: `---
title: "${title}"
summary: "One-sentence summary of the topic and main takeaway."
date: ${today}
tags:
  - "Engineering Notes"
project: ""
draft: false
---

## Context & Problem

Explain the background of the issue.

## Investigation & Solution

Walk through key steps, commands, or code.

## Takeaways

Summarize the most reusable lessons.
`,
    misc: `---
title: "${title}"
event: "2026 CTF"
category: "File Forensics"
difficulty: "Medium"
summary: "One-sentence summary of the core challenge idea and breakthrough."
keyChain: "Clue Extraction -> Key Transform -> Flag Recovery"
date: ${today}
tools:
  - "Python"
flag: "flag{...}"
featured: false
draft: false
---

## 1. Overview & Key Clues

Outline attachment structure, anomalies, and red herrings.

## 2. Solve Steps

1. Step 1...
2. Step 2...
3. Step 3...

## 3. Core Solve Script

\`\`\`python
# Core exploit / extraction script
\`\`\`

## 4. Takeaways

Distill reusable techniques for similar Misc challenges.
`,
  },
  zh: {
    project: `---
title: "${title}"
summary: "用一句话概括这个项目解决的问题与核心成果。"
date: ${today}
status: "已完成"
category: "Web 与工具"
techStack:
  - "待补充技术栈"
highlights:
  - "核心亮点 1"
  - "核心亮点 2"
featured: false
repoUrl: ""
demoUrl: ""
cover: ""
draft: false
---

## 1. 项目背景与目标

说明为什么要做这个项目，以及希望达到什么效果。

## 2. 效果展示

> 将图片放入 \`public/images/${slug}/\` 后，使用 \`![说明](/images/${slug}/demo.png)\` 引用。

## 3. 核心架构与实现

拆解关键模块与核心代码思路。

## 4. 踩坑与解决方案

记录开发中最有价值的一次排错或优化过程。

## 5. 总结与后续计划

写下项目收获和未来可以继续完善的方向。
`,
    post: `---
title: "${title}"
summary: "一句话概括这篇文章的核心主题与收获。"
date: ${today}
tags:
  - "技术笔记"
project: ""
draft: false
---

## 背景与问题

描述问题出现的上下文。

## 过程与解决

写清关键步骤、代码或命令。

## 复盘总结

提炼最值得记住的经验。
`,
    misc: `---
title: "${title}"
event: "2026 CTF"
category: "隐写取证"
difficulty: "中等"
summary: "一句话概括本题的核心考点与破局关键。"
keyChain: "线索提取 → 关键变换 → Flag 还原"
date: ${today}
tools:
  - "Python"
flag: "flag{...}"
featured: false
draft: false
---

## 1. 题目画像与关键线索

简述附件结构、异常特征与排除的干扰项。

## 2. 精炼解题步骤

1. 第一步：...
2. 第二步：...
3. 第三步：...

## 3. 核心 EXP 脚本

\`\`\`python
# 核心解题代码
\`\`\`

## 4. 考点与避坑复盘

提炼可迁移到同类 Misc 题目的经验要点。
`,
  },
};

for (const loc of ['en', 'zh']) {
  const dir = path.join(baseDir, loc);
  const file = path.join(dir, `${slug}.md`);
  if (fs.existsSync(file)) {
    console.error(`Error: file already exists -> ${file}`);
    process.exit(1);
  }
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(file, templates[loc][kind], 'utf8');
  console.log(`Created (${loc}): ${file}`);
}

if (kind === 'project') {
  const imageDir = path.resolve(process.cwd(), 'public', 'images', slug);
  fs.mkdirSync(imageDir, { recursive: true });
  console.log(`Image directory ready: ${imageDir}`);
}
