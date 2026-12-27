import { UI } from '../i18n/ui';
import { getPublishedMisc, getPublishedPosts, getPublishedProjects, getSlug } from '../utils/content';

export async function GET() {
  const t = UI.en;
  const [projects, posts, misc] = await Promise.all([
    getPublishedProjects('en'),
    getPublishedPosts('en'),
    getPublishedMisc('en'),
  ]);
  return Response.json([
    ...projects.map((entry) => ({
      title: entry.data.title,
      type: t.searchTypes.project,
      url: `/projects/${getSlug(entry)}/`,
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
      url: `/blog/${getSlug(entry)}/`,
      keywords: [...entry.data.tags, entry.data.summary].join(' '),
    })),
    ...misc.map((entry) => ({
      title: entry.data.title,
      type: t.searchTypes.misc,
      url: `/misc/${getSlug(entry)}/`,
      keywords: [entry.data.event, entry.data.category, ...entry.data.tools, entry.data.summary].join(' '),
    })),
  ]);
}
