import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const projects = defineCollection({
  // 以 "_" 开头的文件（例如 _project-template.md）会被自动忽略，用作写作模板
  loader: glob({ pattern: '**/[^_]*.{md,mdx}', base: './src/content/projects' }),
  schema: z.object({
    title: z.string(),
    summary: z.string(),
    date: z.coerce.date(),
    updatedDate: z.coerce.date().optional(),
    status: z.enum(['已完成', '持续迭代', '实验探索', '已归档']).default('已完成'),
    category: z.string().default('个人项目'),
    techStack: z.array(z.string()).default([]),
    highlights: z.array(z.string()).default([]),
    featured: z.boolean().default(false),
    repoUrl: z.string().optional(),
    demoUrl: z.string().optional(),
    cover: z.string().optional(),
    cardCover: z.string().optional(),
    cardTitle: z.string().optional(),
    cardSummary: z.string().optional(),
    draft: z.boolean().default(false),
  }),
});

const posts = defineCollection({
  loader: glob({ pattern: '**/[^_]*.{md,mdx}', base: './src/content/posts' }),
  schema: z.object({
    title: z.string(),
    summary: z.string(),
    date: z.coerce.date(),
    updatedDate: z.coerce.date().optional(),
    tags: z.array(z.string()).default([]),
    project: z.string().optional(),
    draft: z.boolean().default(false),
  }),
});

const misc = defineCollection({
  // CTF Misc 专项 Writeup 集合
  loader: glob({ pattern: '**/[^_]*.{md,mdx}', base: './src/content/misc' }),
  schema: z.object({
    title: z.string(),
    event: z.string(),
    category: z.string().default('综合杂项'),
    difficulty: z.enum(['入门', '中等', '进阶', '高难']).default('中等'),
    summary: z.string(),
    keyChain: z.string(),
    date: z.coerce.date(),
    tools: z.array(z.string()).default([]),
    flag: z.string().optional(),
    featured: z.boolean().default(false),
    draft: z.boolean().default(false),
  }),
});

export const collections = { projects, posts, misc };
