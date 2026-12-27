export type Locale = 'en' | 'zh';

export interface NavItem {
  label: string;
  href: string;
}

export interface SiteStrings {
  htmlLang: string;
  siteTitle: string;
  shortTitle: string;
  description: string;
  role: string;
  tagline: string;
  bio: string;
  nav: NavItem[];
  skipToContent: string;
  brandAria: string;
  navAria: string;
  menuAria: string;
  themeAria: string;
  themeNight: string;
  themeDay: string;
  langSwitchLabel: string;
  langSwitchAria: string;
  footerAbout: string;
  backToTop: string;
  copyCode: string;
  copied: string;
  copyFailed: string;
  // Hero
  heroGreeting: string;
  heroBrowseProjects: string;
  // Home sections
  featuredProjects: string;
  allProjectsLink: (n: number) => string;
  ctfMiscHeading: string;
  allMiscLink: (n: number) => string;
  postsHeading: string;
  allPostsLink: (n: number) => string;
  // Search
  searchTriggerLabel: string;
  searchTriggerAria: string;
  searchPlaceholder: string;
  searchCloseAria: string;
  searchLoading: string;
  searchError: string;
  searchEmpty: string;
  searchCount: (n: number) => string;
  searchUrl: string;
  searchTypes: { project: string; post: string; misc: string };
  // TOC
  tocLabel: string;
  tocShort: string;
  // Gallery
  galleryBtnDefault: string;
  galleryBtnShots: (n: number) => string;
  galleryBtnDiagram: string;
  galleryAria: string;
  galleryOpenOriginal: string;
  galleryCloseAria: string;
  galleryPrevAria: string;
  galleryNextAria: string;
  // Projects index & detail
  projectsTitle: string;
  projectsDesc: string;
  projectsLead: (n: number) => string;
  projectsFilterAll: string;
  projectsFilterAria: string;
  projectsSearchPlaceholder: string;
  projectsSearchAria: string;
  projectsEmpty: string;
  backToProjects: string;
  readingMinutes: (n: number) => string;
  relatedPostsBtn: (n: number) => string;
  relatedPostsHeading: string;
  demoBtn: string;
  repoBtn: string;
  highlightsHeading: string;
  coverAlt: (title: string) => string;
  prevProject: string;
  nextProject: string;
  projectPagerAria: string;
  // Misc index & detail
  miscTitle: string;
  miscDesc: string;
  miscLead: (total: number, events: number, cats: number) => { before: string; mid1: string; mid2: string; after: string };
  miscAllEvents: string;
  miscAllCats: string;
  miscEventLabel: string;
  miscEventAria: string;
  miscCatLabel: string;
  miscCatAria: string;
  miscSearchPlaceholder: string;
  miscSearchAria: string;
  miscCountPrefix: string;
  miscCountSuffix: string;
  miscEmpty: string;
  backToMisc: string;
  miscPipelineHeading: string;
  flagShow: string;
  flagHide: string;
  flagCopy: string;
  flagCopied: string;
  flagCopyFailed: string;
  prevMisc: string;
  nextMisc: string;
  miscPagerAria: string;
  // Blog index & detail
  blogTitle: string;
  blogDesc: string;
  blogHeading: string;
  blogLead: (n: number) => string;
  blogFilterAll: string;
  blogFilterAria: string;
  backToBlog: string;
  linkedProject: string;
  prevPost: string;
  nextPost: string;
  postPagerAria: string;
  // About
  aboutTitle: string;
  aboutDesc: (author: string) => string;
  aboutProjectsCount: (n: number) => string;
  aboutMiscCount: (n: number) => string;
  aboutPostsCount: (n: number) => string;
  aboutWhyHeading: string;
  aboutWhyP1: string;
  aboutListeningBefore: string;
  aboutListeningLink: string;
  aboutListeningAfter: string;
  aboutNowHeading: string;
  aboutWorkbenchBefore: string;
  aboutWorkbenchLink: string;
  aboutWorkbenchAfter: string;
  aboutMiscBefore: string;
  aboutMiscLink: string;
  aboutMiscAfter: string;
  aboutTechSummary: string;
  aboutContactHeading: string;
  // 404
  notFoundTitle: string;
  notFoundLead: string;
  notFoundHome: string;
}

export const UI: Record<Locale, SiteStrings> = {
  en: {
    htmlLang: 'en',
    siteTitle: 'Project Blog · Rewind',
    shortTitle: 'Project Blog',
    description:
      "Rewind's project log — documenting AI Agents, computer vision, desktop tools, engineering notes, and CTF Misc writeups.",
    role: 'Chill Builder',
    tagline: 'I build tools I actually use, and tinker with AI Agents and computer vision.',
    bio: 'Sharing my projects, engineering notes, and CTF Misc writeups here.',
    nav: [
      { label: 'Home', href: '/' },
      { label: 'Projects', href: '/projects/' },
      { label: 'CTF Misc', href: '/misc/' },
      { label: 'Articles', href: '/blog/' },
      { label: 'About', href: '/about/' },
    ],
    skipToContent: 'Skip to content',
    brandAria: 'Rewind · Project Blog Home',
    navAria: 'Main navigation',
    menuAria: 'Toggle navigation menu',
    themeAria: 'Toggle Day Beach / Neon Night theme',
    themeNight: 'Night',
    themeDay: 'Day',
    langSwitchLabel: '中文',
    langSwitchAria: 'Switch to Chinese (切换为中文)',
    footerAbout: 'About',
    backToTop: 'Top',
    copyCode: 'Copy',
    copied: 'Copied',
    copyFailed: 'Failed',
    heroGreeting: "Hi, I'm ",
    heroBrowseProjects: 'Browse Projects',
    featuredProjects: 'Featured Projects',
    allProjectsLink: (n) => `All ${n} projects`,
    ctfMiscHeading: 'CTF Misc',
    allMiscLink: (n) => `All ${n} writeups`,
    postsHeading: 'Articles & Notes',
    allPostsLink: (n) => `All ${n} articles`,
    searchTriggerLabel: 'Search',
    searchTriggerAria: 'Search site',
    searchPlaceholder: 'Search projects, articles, and writeups',
    searchCloseAria: 'Close search',
    searchLoading: 'Loading…',
    searchError: 'Could not load search index. Please close and try again.',
    searchEmpty: 'No matching results. Try another keyword.',
    searchCount: (n) => `${n} result${n === 1 ? '' : 's'}`,
    searchUrl: '/search.json',
    searchTypes: { project: 'Project', post: 'Article', misc: 'Writeup' },
    tocLabel: 'Table of Contents',
    tocShort: 'Contents',
    galleryBtnDefault: 'Preview',
    galleryBtnShots: (n) => `Screenshots (${n})`,
    galleryBtnDiagram: 'View Diagram',
    galleryAria: 'Project image gallery',
    galleryOpenOriginal: 'Open original',
    galleryCloseAria: 'Close preview',
    galleryPrevAria: 'Previous image',
    galleryNextAria: 'Next image',
    projectsTitle: 'Projects',
    projectsDesc: 'Browse all my projects by category and tech stack.',
    projectsLead: (n) => `${n} projects — from motivation and live demos to engineering retrospectives.`,
    projectsFilterAll: 'All',
    projectsFilterAria: 'Filter projects by category',
    projectsSearchPlaceholder: 'Search project name, stack, or keyword...',
    projectsSearchAria: 'Search projects',
    projectsEmpty: 'No matching projects found. Try switching categories or clearing your search.',
    backToProjects: 'Back to Projects',
    readingMinutes: (n) => `~${n} min read`,
    relatedPostsBtn: (n) => `Companion Notes (${n})`,
    relatedPostsHeading: 'Companion Articles',
    demoBtn: 'Live Demo ↗',
    repoBtn: 'Source Code ↗',
    highlightsHeading: 'Key Highlights',
    coverAlt: (title) => `${title} cover`,
    prevProject: '← Previous Project',
    nextProject: 'Next Project →',
    projectPagerAria: 'Project navigation',
    miscTitle: 'CTF Misc Writeups',
    miscDesc: 'Distilled CTF Misc writeups from 2026 YWB and ISCC 2026 covering traffic analysis, stego, DSP audio, forensics, and VM puzzles.',
    miscLead: (total, events, cats) => ({
      before: 'Collection of ',
      mid1: ' writeups across ',
      mid2: ' events and ',
      after: ' tracks.',
    }),
    miscAllEvents: 'All Events',
    miscAllCats: 'All Tracks',
    miscEventLabel: 'Event',
    miscEventAria: 'Filter by event',
    miscCatLabel: 'Track',
    miscCatAria: 'Filter by track',
    miscSearchPlaceholder: 'Search title, technique, tool, or keyword...',
    miscSearchAria: 'Search Misc writeups',
    miscCountPrefix: 'Showing ',
    miscCountSuffix: ' writeups',
    miscEmpty: 'No matching writeups found. Try changing filters or clearing your query.',
    backToMisc: 'Back to CTF Misc',
    miscPipelineHeading: 'Solve Chain // PIPELINE',
    flagShow: 'Reveal Flag',
    flagHide: 'Hide',
    flagCopy: 'Copy',
    flagCopied: 'Copied',
    flagCopyFailed: 'Failed',
    prevMisc: '← Previous Writeup',
    nextMisc: 'Next Writeup →',
    miscPagerAria: 'Writeup navigation',
    blogTitle: 'Articles',
    blogDesc: 'Engineering deep dives, debugging notes, and technical retrospectives.',
    blogHeading: 'Articles & Retrospectives',
    blogLead: (n) => `${n} articles documenting tricky problems, root-cause investigations, and solutions.`,
    blogFilterAll: 'All',
    blogFilterAria: 'Filter articles by tag',
    backToBlog: 'Back to Articles',
    linkedProject: 'Related Project →',
    prevPost: '← Previous Article',
    nextPost: 'Next Article →',
    postPagerAria: 'Article navigation',
    aboutTitle: 'About',
    aboutDesc: (author) => `About ${author} and this Project Blog`,
    aboutProjectsCount: (n) => `${n} Projects`,
    aboutMiscCount: (n) => `${n} Writeups`,
    aboutPostsCount: (n) => `${n} Articles`,
    aboutWhyHeading: 'Why Keep a Project Blog',
    aboutWhyP1:
      'A few months after finishing a project, the easiest thing to forget is why I made a particular design choice. Writing everything down — the friction I hit, the dead ends, and what actually shipped — keeps those lessons alive.',
    aboutListeningBefore: 'For example, while preparing for CET-6 listening, scrubbing a progress bar just to replay one sentence got old fast. So I built a ',
    aboutListeningLink: 'sentence-level listening trainer',
    aboutListeningAfter:
      ', then added hidden-stem exam audio and an offline tap-to-lookup dictionary. Testing it on iPhone revealed that tapping sentence #8 restarted from second zero — a tiny HTTP 206 pitfall worth an article of its own.',
    aboutNowHeading: "What I'm Tinkering With Lately",
    aboutWorkbenchBefore: "I'm using a ",
    aboutWorkbenchLink: 'local learning workbench',
    aboutWorkbenchAfter:
      ' to learn AI Agent engineering from first principles — starting from a raw tool-calling loop, then layering in human-in-the-loop approvals, traceable retrieval, and automated evaluation.',
    aboutMiscBefore: 'Interesting competition puzzles live in the ',
    aboutMiscLink: 'CTF Misc column',
    aboutMiscAfter: '. If you enjoy dissecting tricky files, packets, and signals, browse by event or track.',
    aboutTechSummary: 'Technologies used across these projects',
    aboutContactHeading: 'Contact',
    notFoundTitle: '404 · Page Not Found',
    notFoundLead: 'This link may have expired or moved. Try searching the site or head back home.',
    notFoundHome: 'Back to Home',
  },
  zh: {
    htmlLang: 'zh-CN',
    siteTitle: '项目志 · Project Blog',
    shortTitle: '项目志',
    description: 'Rewind 的项目志，记录 AI Agent、计算机视觉和日常小工具的开发过程，分享技术笔记与 CTF Misc 题解。',
    role: '摆烂狂魔',
    tagline: '我喜欢做自己用得上的工具，也折腾 AI Agent 和计算机视觉。',
    bio: '在这里分享我的项目、开发笔记和 CTF Misc 题解。',
    nav: [
      { label: '首页', href: '/zh/' },
      { label: '项目库', href: '/zh/projects/' },
      { label: 'CTF Misc', href: '/zh/misc/' },
      { label: '技术文章', href: '/zh/blog/' },
      { label: '关于', href: '/zh/about/' },
    ],
    skipToContent: '跳到正文',
    brandAria: 'Rewind · 项目志 首页',
    navAria: '主导航',
    menuAria: '主菜单',
    themeAria: '切换白昼海滩 / 霓虹夜宴主题',
    themeNight: '夜宴',
    themeDay: '白昼',
    langSwitchLabel: 'EN',
    langSwitchAria: 'Switch to English (切换为英文)',
    footerAbout: '关于我',
    backToTop: '返回顶部',
    copyCode: '复制代码',
    copied: '已复制',
    copyFailed: '复制失败',
    heroGreeting: '你好，我是 ',
    heroBrowseProjects: '浏览项目',
    featuredProjects: '精选项目',
    allProjectsLink: (n) => `全部 ${n} 个项目`,
    ctfMiscHeading: 'CTF Misc',
    allMiscLink: (n) => `全部 ${n} 道题解`,
    postsHeading: '技术文章',
    allPostsLink: (n) => `全部 ${n} 篇文章`,
    searchTriggerLabel: '搜索',
    searchTriggerAria: '搜索全站',
    searchPlaceholder: '搜索项目、文章和题解',
    searchCloseAria: '关闭搜索',
    searchLoading: '正在加载…',
    searchError: '暂时无法加载，请关闭搜索后重试。',
    searchEmpty: '没有匹配的内容，试试其他关键词。',
    searchCount: (n) => `共 ${n} 条结果`,
    searchUrl: '/zh/search.json',
    searchTypes: { project: '项目', post: '文章', misc: '题解' },
    tocLabel: '文章目录',
    tocShort: '目录',
    galleryBtnDefault: '项目预览',
    galleryBtnShots: (n) => `实机截图（${n}）`,
    galleryBtnDiagram: '查看项目图解',
    galleryAria: '项目图片预览',
    galleryOpenOriginal: '打开原图',
    galleryCloseAria: '关闭预览',
    galleryPrevAria: '上一张',
    galleryNextAria: '下一张',
    projectsTitle: '项目库',
    projectsDesc: '按分类与技术栈浏览我的所有项目作品。',
    projectsLead: (n) => `共 ${n} 个项目，从设计思路、实机效果到开发复盘。`,
    projectsFilterAll: '全部',
    projectsFilterAria: '按分类筛选项目',
    projectsSearchPlaceholder: '搜索项目名、技术栈或关键词...',
    projectsSearchAria: '搜索项目',
    projectsEmpty: '没有找到匹配的项目，试试切换分类或清空搜索词。',
    backToProjects: '返回项目库',
    readingMinutes: (n) => `约 ${n} 分钟阅读`,
    relatedPostsBtn: (n) => `配套文章（${n}）`,
    relatedPostsHeading: '配套文章',
    demoBtn: '在线演示 ↗',
    repoBtn: '项目源码 ↗',
    highlightsHeading: '核心亮点',
    coverAlt: (title) => `${title} 展示图`,
    prevProject: '← 上一个项目',
    nextProject: '下一个项目 →',
    projectPagerAria: '上下项目导航',
    miscTitle: 'CTF Misc 专栏',
    miscDesc: '2026 御网杯与 ISCC 2026 精炼 CTF Misc 题解合集，涵盖流量分析、隐写取证、音频信号与 VM 杂项。',
    miscLead: () => ({
      before: '收录 ',
      mid1: ' 道题解，涵盖 ',
      mid2: ' 个赛段和 ',
      after: ' 个方向。',
    }),
    miscAllEvents: '全部赛事',
    miscAllCats: '全部方向',
    miscEventLabel: '赛事',
    miscEventAria: '按赛事筛选',
    miscCatLabel: '方向',
    miscCatAria: '按题型方向筛选',
    miscSearchPlaceholder: '搜索题名、考点、工具或关键字...',
    miscSearchAria: '搜索 Misc 题解',
    miscCountPrefix: '当前展示 ',
    miscCountSuffix: ' 道题解',
    miscEmpty: '没有找到匹配的 Misc 题解，试试切换赛事、方向或清空搜索词。',
    backToMisc: '返回 CTF Misc 专栏',
    miscPipelineHeading: '核心解题链路 // PIPELINE',
    flagShow: '显示 Flag',
    flagHide: '隐藏',
    flagCopy: '复制',
    flagCopied: '已复制',
    flagCopyFailed: '失败',
    prevMisc: '← 上一道题',
    nextMisc: '下一道题 →',
    miscPagerAria: '上下题解导航',
    blogTitle: '技术文章',
    blogDesc: '开发复盘、踩坑记录与技术随笔。',
    blogHeading: '技术文章与复盘',
    blogLead: (n) => `共 ${n} 篇文章，记录项目里遇到的问题、排查过程和解决办法。`,
    blogFilterAll: '全部',
    blogFilterAria: '按标签筛选文章',
    backToBlog: '返回文章列表',
    linkedProject: '关联项目 →',
    prevPost: '← 上一篇',
    nextPost: '下一篇 →',
    postPagerAria: '上下篇导航',
    aboutTitle: '关于我',
    aboutDesc: (author) => `关于 ${author} 和项目志`,
    aboutProjectsCount: (n) => `${n} 个项目`,
    aboutMiscCount: (n) => `${n} 道题解`,
    aboutPostsCount: (n) => `${n} 篇文章`,
    aboutWhyHeading: '为什么写项目志',
    aboutWhyP1:
      '一个项目做完，过几个月再打开，我最容易忘的就是当初为什么这么设计。所以我想把做项目时遇到的麻烦、试过的办法，还有最后做出来的样子，一起记下来。',
    aboutListeningBefore: '比如备考六级时，想反复听清一句话，却总要来回拖进度条。我就做了一个',
    aboutListeningLink: '逐句精听工具',
    aboutListeningAfter:
      '，后来又加上了隐藏题干和离线查词。换到手机上试，才发现点第八句也会从头播放。光是这个小问题，就值得单独写一篇笔记。',
    aboutNowHeading: '最近在折腾什么',
    aboutWorkbenchBefore: '我在用',
    aboutWorkbenchLink: '本地工作台',
    aboutWorkbenchAfter:
      '学习怎么搭建 AI Agent。从写一个能调用工具的循环开始，再把人工审批、资料检索和测试一点点加进去。',
    aboutMiscBefore: '比赛里遇到的有趣题目，我放在了 ',
    aboutMiscLink: 'CTF Misc 专栏',
    aboutMiscAfter: '。如果你也喜欢拆解问题，可以按赛事或方向找一篇感兴趣的看看。',
    aboutTechSummary: '项目里用过的技术',
    aboutContactHeading: '联系我',
    notFoundTitle: '404 · 页面未找到',
    notFoundLead: '这条链接可能已经失效。试试搜索标题，或者回首页逛逛。',
    notFoundHome: '返回首页',
  },
};

export function localePath(locale: Locale, path: string): string {
  const clean = path.startsWith('/') ? path : `/${path}`;
  if (locale === 'en') return clean;
  if (clean === '/') return '/zh/';
  return `/zh${clean}`;
}

export function switchLocalePath(pathname: string, currentLocale: Locale): string {
  const normalized = pathname.endsWith('/') || pathname.includes('.') ? pathname : `${pathname}/`;
  if (currentLocale === 'zh') {
    const stripped = normalized.replace(/^\/zh(\/|$)/, '/');
    return stripped || '/';
  }
  if (normalized === '/404.html' || normalized === '/404/') {
    return '/zh/';
  }
  if (normalized === '/') return '/zh/';
  return `/zh${normalized}`;
}
