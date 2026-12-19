import { getPublishedMisc, getPublishedPosts, getPublishedProjects } from '../utils/content';

export async function GET() {
  const [projects, posts, misc] = await Promise.all([
    getPublishedProjects(), getPublishedPosts(), getPublishedMisc(),
  ]);
  return Response.json([
    ...projects.map(({ id, data }) => ({
      title: data.title, type: '项目', url: `/projects/${id}/`,
      keywords: [data.cardTitle, data.cardSummary, data.category, ...data.techStack, data.summary].join(' '),
    })),
    ...posts.map(({ id, data }) => ({
      title: data.title, type: '文章', url: `/blog/${id}/`,
      keywords: [...data.tags, data.summary].join(' '),
    })),
    ...misc.map(({ id, data }) => ({
      title: data.title, type: '题解', url: `/misc/${id}/`,
      keywords: [data.event, data.category, ...data.tools, data.summary].join(' '),
    })),
  ]);
}
