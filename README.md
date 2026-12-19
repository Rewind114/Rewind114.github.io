# 个人项目博客（Project Blog）

基于 **Astro 7 + Markdown** 搭建的个人项目展示与技术博客。

## 日常使用（Windows PowerShell）

> 注意：如果 PowerShell 提示无法加载 `npm.ps1`，直接用 `npm.cmd` 即可正常运行。

### 1. 本地启动预览

```powershell
cd "c:\Users\f's\Desktop\antijunk\project-blog"
npm.cmd run dev
```

启动后在浏览器打开终端显示的地址（默认 `http://localhost:4321`），修改 Markdown 或配置后页面会自动热刷新。

### 2. 一键新建项目 / 文章

```powershell
# 新建一个项目展示页（同时自动创建对应图片目录）
npm.cmd run new:project -- my-project "我的项目名称"

# 新建一篇技术文章
npm.cmd run new:post -- my-note "文章标题"
```

### 3. 修改个人信息

打开 `src/site.config.ts`，修改 `title`、`author`、`role`、`tagline`、`bio` 和外链即可同步全站。

### 4. 首页和项目预览

- 首页按 `featured` 优先、发布日期倒序展示前三个项目。列表可单独设置 `cardTitle`、`cardSummary` 和 `cardCover`（建议比例 480 × 224），不填时使用详情页的标题、摘要和封面。
- 项目页会收集正文中 `.shot-card` 下带链接的截图作为预览，缺少截图时展示封面。公开的源码和演示链接可分别填入 `repoUrl` 和 `demoUrl`。
- 在技术文章的 `project` 字段写入项目文件名（不含 `.md`），对应项目页会自动显示配套文章。
- 全站搜索可按 `Ctrl + K` 或 `⌘ + K` 打开。索引由 `src/pages/search.json.ts` 在构建时生成，只包含已发布内容。

### 5. 构建静态网站（准备上线时使用）

```powershell
npm.cmd run build
```

构建产物位于 `dist/` 目录，未来可以直接拖入或自动部署到 **Cloudflare Pages**、**Vercel** 或 **GitHub Pages**。

## 目录说明

```text
project-blog/
├── public/
│   ├── favicon.svg
│   └── images/                  # 放项目截图与封面图（用 /images/... 引用）
├── scripts/
│   └── new-entry.mjs            # 一键生成新项目/新文章脚本
├── src/
│   ├── site.config.ts           # 站点名称、作者简介、导航配置
│   ├── content.config.ts        # 项目与文章数据结构定义
│   ├── content/
│   │   ├── projects/            # 放每个项目的 .md（_project-template.md 为模板）
│   │   └── posts/               # 放技术文章 .md（_post-template.md 为模板）
│   ├── components/              # 卡片与目录组件
│   ├── layouts/                 # 全站公共布局
│   ├── pages/                   # 首页、项目库、文章、关于页面
│   └── styles/global.css        # 全站配色与排版样式
└── astro.config.mjs
```
