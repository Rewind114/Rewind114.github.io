import { getCollection, type CollectionEntry } from 'astro:content';
import type { Locale } from '../i18n/ui';

export type ProjectEntry = CollectionEntry<'projects'>;
export type PostEntry = CollectionEntry<'posts'>;
export type MiscEntry = CollectionEntry<'misc'>;

export function getSlug(entry: { id: string }): string {
  return entry.id.replace(/^(en|zh)\//, '');
}

function matchesLocale(id: string, locale: Locale): boolean {
  return id.startsWith(`${locale}/`);
}

export async function getPublishedProjects(locale: Locale = 'en'): Promise<ProjectEntry[]> {
  const entries = await getCollection(
    'projects',
    ({ id, data }) => !data.draft && matchesLocale(id, locale),
  );
  return entries.sort((a, b) => {
    if (a.data.featured !== b.data.featured) {
      return a.data.featured ? -1 : 1;
    }
    return b.data.date.getTime() - a.data.date.getTime();
  });
}

export async function getPublishedPosts(locale: Locale = 'en'): Promise<PostEntry[]> {
  const entries = await getCollection(
    'posts',
    ({ id, data }) => !data.draft && matchesLocale(id, locale),
  );
  return entries.sort((a, b) => b.data.date.getTime() - a.data.date.getTime());
}

export async function getPublishedMisc(locale: Locale = 'en'): Promise<MiscEntry[]> {
  const entries = await getCollection(
    'misc',
    ({ id, data }) => !data.draft && matchesLocale(id, locale),
  );
  return entries.sort((a, b) => {
    if (a.data.featured !== b.data.featured) {
      return a.data.featured ? -1 : 1;
    }
    return b.data.date.getTime() - a.data.date.getTime();
  });
}

export function formatDate(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function estimateReadingMinutes(body?: string): number {
  if (!body) return 1;
  const plain = body
    .replace(/```[\s\S]*?```/g, ' code ')
    .replace(/[#>*_`[\]()-]/g, ' ');
  const cjkChars = (plain.match(/[\u4e00-\u9fff]/g) || []).length;
  const latinWords = (plain.replace(/[\u4e00-\u9fff]/g, ' ').match(/[A-Za-z0-9_]+/g) || []).length;
  const minutes = Math.ceil(cjkChars / 380 + latinWords / 220);
  return Math.max(1, minutes);
}
