// Tymczasowe dane na sztywno. W etapie 6 zastąpią je pliki MDX.

import type { PathId } from "./paths";
export type { PathId };

export type TrailPath = {
  id: PathId;
  label: string;
  description: string;
};

// Pola wspólne dla każdego wpisu.
type BasePost = {
  slug: string;
  title: string;
  date: string; // ISO, np. "2026-11-26"
  readingTime: number; // minuty
  excerpt: string;
  featured?: boolean; // "?" = pole opcjonalne
};

// Unia z polem-dyskryminatorem `path`, coś jak std::variant z tagiem.
// Po sprawdzeniu `post.path === "expand"` TypeScript wie, że `post.tags` istnieje.
export type ExperiencePost = BasePost & {
  path: "experience";
  place: string;
  coords: string;
};

export type ExpandPost = BasePost & {
  path: "expand";
  tags: string[];
};

export type ExpressPost = BasePost & {
  path: "express";
  bpm: number;
  key: string;
  duration: string;
};

export type Post = ExperiencePost | ExpandPost | ExpressPost;

export const paths: TrailPath[] = [
  {
    id: "experience",
    label: "To Experience.",
    description: "Travel, awareness and growth.",
  },
  {
    id: "expand",
    label: "To Expand.",
    description: "Programming, electronics and the things I build.",
  },
  {
    id: "express",
    label: "To Express.",
    description: "Music I make and the stories behind it.",
  },
];

export const posts: Post[] = [
  {
    path: "experience",
    slug: "first-walk",
    title: "Placeholder: a first walk",
    date: "2026-11-20",
    readingTime: 4,
    excerpt: "Placeholder excerpt for a travel post.",
    featured: true,
    place: "Kraków",
    coords: "50.06°N 19.94°E",
  },
  {
    path: "experience",
    slug: "second-walk",
    title: "Placeholder: another place",
    date: "2026-10-02",
    readingTime: 6,
    excerpt: "Another placeholder excerpt.",
    place: "Zakopane",
    coords: "49.30°N 19.95°E",
  },
  {
    path: "expand",
    slug: "oen-1",
    title: "OEN-1: from zero electronics to 2nd place",
    date: "2026-11-26",
    readingTime: 9,
    excerpt: "Placeholder excerpt about the CubeSat project.",
    featured: true,
    tags: ["CubeSat", "FPGA", "STM32"],
  },
  {
    path: "expand",
    slug: "loggrid",
    title: "LogGrid: a distributed log system in C++",
    date: "2026-09-14",
    readingTime: 7,
    excerpt: "Placeholder excerpt about LogGrid.",
    tags: ["C++", "Asio"],
  },
  {
    path: "express",
    slug: "first-track",
    title: "Placeholder: first track",
    date: "2026-11-10",
    readingTime: 3,
    excerpt: "Placeholder excerpt about a track.",
    featured: true,
    bpm: 124,
    key: "A minor",
    duration: "4:12",
  },
  {
    path: "express",
    slug: "second-track",
    title: "Placeholder: second track",
    date: "2026-08-30",
    readingTime: 2,
    excerpt: "Another placeholder excerpt.",
    bpm: 90,
    key: "D major",
    duration: "3:05",
  },
];

export function getPath(id: PathId): TrailPath {
  const path = paths.find((p) => p.id === id);
  if (!path) throw new Error(`Unknown path: ${id}`);
  return path;
}

export function getPostsByPath(id: PathId): Post[] {
  return posts.filter((p) => p.path === id);
}

// Najnowszy wpis ze wszystkich ścieżek (daty w formacie ISO sortują się jak zwykłe stringi).
export function getLatestPost(): Post | undefined {
  return [...posts].sort((a, b) => b.date.localeCompare(a.date))[0];
}
