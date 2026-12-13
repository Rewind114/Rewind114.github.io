import fs from 'node:fs';
import path from 'node:path';

const [, , kind, rawSlug, ...titleParts] = process.argv;

if (!kind || !['project', 'post', 'misc'].includes(kind) || !rawSlug) {
  console.log(`
用法：
  npm.cmd run new:project -- <英文文件名slug> [可选：项目标题]
  npm.cmd run new:misc -- <英文文件名slug> [可选：题目名称]
  npm.cmd run new:post -- <英文文件名slug> [可选：文章标题]

示例：
  npm.cmd run new:project -- vision-monitor "视觉监控系统"
  npm.cmd run new:misc -- iscc-signal "喧宾夺主的信号"
  npm.cmd run new:post -- astro-setup "搭建个人项目博客记录"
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
  console.error('错误：请使用字母、数字或连字符作为文件名 slug，例如 my-project');
  process.exit(1);
}

const title = titleParts.join(' ').trim() || slug;
const now = new Date();
const today = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;

const dirMap = {
  project: 'projects',
  post: 'posts',
  misc: 'misc',
};
const targetDir = path.resolve(process.cwd(), 'src', 'content', dirMap[kind]);
const targetFile = path.join(targetDir, `${slug}.md`);

if (fs.existsSync(targetFile)) {
  console.error(`错误：文件已存在 -> ${targetFile}`);
  process.exit(1);
}

const projectContent = `---
title: "${title}"
summary: "用一句话概括这个项目解决的问题与核心成果。"
date: ${today}
status: "已完成"
category: "个人项目"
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
`;

const postContent = `---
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
`;

const miscContent = `---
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
`;

const contentMap = {
  project: projectContent,
  post: postContent,
  misc: miscContent,
};

fs.mkdirSync(targetDir, { recursive: true });
fs.writeFileSync(targetFile, contentMap[kind], 'utf8');

if (kind === 'project') {
  const imageDir = path.resolve(process.cwd(), 'public', 'images', slug);
  fs.mkdirSync(imageDir, { recursive: true });
  console.log(`已创建项目文章：${targetFile}`);
  console.log(`已创建配套图片目录：${imageDir}`);
} else {
  console.log(`已创建文章：${targetFile}`);
}
