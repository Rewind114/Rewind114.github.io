export interface NavItem {
  label: string;
  href: string;
}

export const SITE = {
  title: 'Project Blog · Rewind',
  shortTitle: 'Project Blog',
  description:
    "Rewind's project log — documenting AI Agents, computer vision, desktop tools, engineering notes, and CTF Misc writeups.",
  author: 'Rewind',
  role: 'Chill Builder',
  tagline: 'I build tools I actually use, and tinker with AI Agents and computer vision.',
  bio: 'Sharing my projects, engineering notes, and CTF Misc writeups here.',
  location: 'China',
  links: {
    github: 'https://github.com/Rewind114',
    email: 'f2795767756@outlook.com',
  },
  nav: [
    { label: 'Home', href: '/' },
    { label: 'Projects', href: '/projects/' },
    { label: 'CTF Misc', href: '/misc/' },
    { label: 'Articles', href: '/blog/' },
    { label: 'About', href: '/about/' },
  ] satisfies NavItem[],
};
