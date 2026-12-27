import { UI } from '../../i18n/ui';
import { getPublishedMisc, getPublishedPosts, getPublishedProjects, getSlug } from '../../utils/content';

export async function GET() {
  const t = UI.zh;
  const [projects, posts, misc] = await Promise.all([
    getPublishedProjects('zh'),
    getPublishedPosts('zh'),
    getPublishedMisc('zh'),
  ]);
  return Response.json([
    ...projects.map((entry) => ({
      title: entry.data.title,
      type: t.searchTypes.project,
      url: `/zh/projects/${getSlug(entry)}/`,
      keywords: [
        entry.data.cardTitle,
        entry.data.cardSummary,
        entry.data.category,
        ...entry.data.techStack,
        entry.data.summary,
      ]
        .filter(Boolean)
        .join(' '),
    })),
    ...posts.map((entry) => ({
      title: entry.data.title,
      type: t.searchTypes.post,
      url: `/zh/blog/${getSlug(entry)}/`,
      keywords: [...entry.data.tags, entry.data.summary].join(' '),
    })),
    ...misc.map((entry) => ({
      title: entry.data.title,
      type: t.searchTypes.misc,
      url: `/zh/misc/${getSlug(entry)}/`,
      keywords: [entry.data.event, entry.data.category, ...entry.data.tools, entry.data.summary].join(' '),
    })),
  ]);
}
