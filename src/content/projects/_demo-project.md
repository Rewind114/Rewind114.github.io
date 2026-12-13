---
title: "示例项目：个人项目作品集博客系统"
summary: "基于 Astro Content Collections 搭建的零运维静态项目博客，支持分类筛选、自动目录、深浅色主题与命令行一键建稿。"
date: 2026-12-12
status: "已完成"
category: "Web 与工具"
techStack:
  - "Astro 7"
  - "TypeScript"
  - "Markdown"
  - "CSS Variables"
highlights:
  - "新增项目只需写一个 Markdown 文件，首页、项目库与技术栈统计全自动更新"
  - "内置分类筛选、实时关键词搜索、滚动高亮目录（TOC）与一键复制代码"
  - "零后端依赖，写完后可随时免费部署到 GitHub Pages / Cloudflare Pages / Vercel"
featured: true
draft: true
---

> 这是一篇**示例项目文章**，用来演示项目详情页的排版效果。当你写完自己的第一个真实项目后，可以直接删除 `src/content/projects/demo-project.md`，或者把它的内容替换掉。

## 1. 为什么要做这个结构

很多同学做过不少课程设计、工具脚本、游戏或研究项目，但它们散落在电脑的各个文件夹里：

- 过几个月自己都忘了怎么运行、当时解决过什么难题；
- 简历或面试里写了一行项目名，却没有一个直观的页面展示截图与架构；
- 传统博客往往只按时间流排文章，**不够突出“作品集”质感**。

因此，这个博客把内容刻意拆成了两大块：

1. **项目库（`src/content/projects/`）**：以作品卡片为核心，展示分类、状态、技术栈、核心亮点与完整复盘。
2. **技术文章（`src/content/posts/`）**：以时间线为主，适合记录踩坑排错、论文拆解和阶段学习总结。

## 2. 核心设计亮点

### 内容与界面解耦

所有的项目元数据都通过 `src/content.config.ts` 中的 Zod Schema 做强校验，既保证字段统一，又避免了每次新增项目都要手动改路由或菜单配置。

```ts
// src/content.config.ts
const projects = defineCollection({
  loader: glob({ pattern: '**/[^_]*.{md,mdx}', base: './src/content/projects' }),
  schema: z.object({
    title: z.string(),
    summary: z.string(),
    date: z.coerce.date(),
    category: z.string().default('个人项目'),
    techStack: z.array(z.string()).default([]),
  }),
});
```

### 一键生成文章骨架

不用手动复制模板和改日期，在项目目录下执行一条命令就能新建规范的 Markdown 文件：

```powershell
npm.cmd run new:project -- my-first-project "我的第一个项目"
```

## 3. 项目文件怎么组织

| 路径 | 作用 | 你需要常改吗？ |
| --- | --- | --- |
| `src/site.config.ts` | 修改你的昵称、简介、导航和链接 | 初始化改一次即可 |
| `src/content/projects/*.md` | 放你所有的项目展示文章 | **最常用** |
| `src/content/posts/*.md` | 放技术复盘与开发随笔 | 常用 |
| `public/images/<项目名>/` | 放项目截图与封面图 | 常用 |

## 4. 下一步怎么做

1. 打开 `src/site.config.ts`，把昵称和简介改成你的信息。
2. 运行 `npm.cmd run new:project -- <英文slug> "<项目标题>"` 创建你的第一篇真实项目。
3. 等写完 2～3 个项目后，再决定是否发布到 Cloudflare Pages、Vercel 或 GitHub Pages。
