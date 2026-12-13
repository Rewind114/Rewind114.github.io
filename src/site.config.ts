export interface NavItem {
  label: string;
  href: string;
}

export const SITE = {
  title: '项目志 · Project Blog',
  shortTitle: '项目志',
  description: '记录我做过的每一个项目：从问题出发、拆解架构、复盘踩坑到沉淀作品集。',
  author: 'Rewind',
  role: '摆烂狂魔',
  tagline: '把做过的每一个项目，写成能看、能复盘、能展示的作品。',
  bio: '这里收录我的工程实践、课程与研究项目、效率工具以及开发笔记。每个项目都会尽量写清楚背景动机、核心设计、关键代码与复盘总结。',
  location: 'China',
  links: {
    github: 'https://github.com/Rewind114',
    email: 'f2795767756@outlook.com',  // 填写你的邮箱，例如 'f2795767756@outlook.com'
  },
  nav: [
    { label: '首页', href: '/' },
    { label: '项目库', href: '/projects' },
    { label: 'Misc 专栏', href: '/misc' },
    { label: '技术文章', href: '/blog' },
    { label: '关于', href: '/about' },
  ] satisfies NavItem[],
};
