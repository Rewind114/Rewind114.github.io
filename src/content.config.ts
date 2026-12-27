import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const projects = defineCollection({
  // Files prefixed with "_" (e.g. _project-template.md) are ignored as templates
  loader: glob({ pattern: '**/[^_]*.{md,mdx}', base: './src/content/projects' }),
  schema: z.object({
    title: z.string(),
    summary: z.string(),
    date: z.coerce.date(),
    updatedDate: z.coerce.date().optional(),
    status: z
      .enum(['已完成', '持续迭代', '实验探索', '已归档', 'Completed', 'In Progress', 'Experimental', 'Archived'])
      .default('Completed'),
    category: z.string().default('Project'),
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
  // CTF Misc writeups collection
  loader: glob({ pattern: '**/[^_]*.{md,mdx}', base: './src/content/misc' }),
  schema: z.object({
    title: z.string(),
    event: z.string(),
    category: z.string().default('Misc'),
    difficulty: z.enum(['入门', '中等', '进阶', '高难', 'Easy', 'Medium', 'Hard', 'Insane']).default('Medium'),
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
