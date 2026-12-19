export interface NavItem {
  label: string;
  href: string;
}

export const SITE = {
  title: '项目志 · Project Blog',
  shortTitle: '项目志',
  description: 'Rewind 的项目志，记录 AI Agent、计算机视觉和日常小工具的开发过程，分享技术笔记与 CTF Misc 题解。',
  author: 'Rewind',
  role: '摆烂狂魔',
  tagline: '我喜欢做自己用得上的工具，也折腾 AI Agent 和计算机视觉。',
  bio: '在这里分享我的项目、开发笔记和 CTF Misc 题解。',
  location: 'China',
  links: {
    github: 'https://github.com/Rewind114',
    email: 'f2795767756@outlook.com',
  },
  nav: [
    { label: '首页', href: '/' },
    { label: '项目库', href: '/projects' },
    { label: 'CTF Misc', href: '/misc' },
    { label: '技术文章', href: '/blog' },
    { label: '关于', href: '/about' },
  ] satisfies NavItem[],
};
