// Wpisy bloga z plików MDX: content/<język>/<ścieżka>/<slug>.mdx
// Metadane wpisu są w pliku jako: export const meta = { title: "...", date: "2026-11-26", ... }
// Ścieżka (experience / expand / express) i slug wynikają z położenia pliku, nie z metadanych.

import { readdir, readFile } from "node:fs/promises";
import path from "node:path";
import { locales, type Locale } from "./locales";
import { pathIds, type PathId } from "./paths";

export type PostMeta = {
  title: string;
  date: string; // "RRRR-MM-DD"
  excerpt: string;
  draft?: boolean; // szkic: widoczny lokalnie i w podglądach Vercela, ukryty na produkcji
  titleImage?: string; // odręczny tytuł jako SVG (design/titles/trace_title.py), np. "/posts/expand/oen-1/title.svg"
  cover?: string; // okładka (skan kartki), ścieżka w public/, np. "/posts/expand/oen-1/cover.jpg"
  coverAlt?: string;
  shareImage?: string; // tło podglądu linku (Open Graph), JPG/PNG w public/; bez niego używana jest okładka
  scans?: string[]; // skany wszystkich stron oryginału, w kolejności
  // dodatki zależne od ścieżki (wszystkie opcjonalne)
  place?: string;
  coords?: string;
  tags?: string[];
  bpm?: number;
  key?: string;
  duration?: string;
};

export type PostEntry = {
  lang: Locale;
  path: PathId;
  slug: string;
  meta: PostMeta;
  readingTime: number; // minuty
};

// Wpis do wyświetlenia w danym języku; isFallback = pokazujemy wersję w innym języku, bo tej nie ma.
export type DisplayPost = PostEntry & { isFallback: boolean };

const CONTENT_DIR = path.join(process.cwd(), "content");
const SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const DATE = /^\d{4}-\d{2}-\d{2}$/;

// Szkice ukrywamy tylko na produkcji (Vercel ustawia VERCEL_ENV=production dla głównej domeny).
const hideDrafts = process.env.VERCEL_ENV === "production";

function fail(file: string, problem: string): never {
  throw new Error(`[posts] ${file}: ${problem}`);
}

// Sprawdza metadane przy buildzie: błąd we wpisie zatrzymuje build z czytelnym komunikatem.
function validate(file: string, meta: unknown): PostMeta {
  if (!meta || typeof meta !== "object") fail(file, "brak `export const meta = { ... }`");
  const m = meta as Record<string, unknown>;
  if (typeof m.title !== "string" || !m.title.trim()) fail(file, "meta.title jest wymagany");
  if (typeof m.date !== "string" || !DATE.test(m.date)) fail(file, "meta.date musi mieć format RRRR-MM-DD");
  if (typeof m.excerpt !== "string") fail(file, "meta.excerpt jest wymagany");
  if (m.scans !== undefined && !Array.isArray(m.scans)) fail(file, "meta.scans musi być listą");
  if (m.titleImage !== undefined && (typeof m.titleImage !== "string" || !m.titleImage.endsWith(".svg"))) {
    fail(file, "meta.titleImage musi wskazywać plik .svg");
  }
  const images = [m.cover, m.titleImage, m.shareImage, ...((m.scans as unknown[] | undefined) ?? [])].filter((v) => v !== undefined);
  for (const image of images) {
    if (typeof image !== "string" || !image.startsWith("/") || image.includes("..")) {
      fail(file, `ścieżki obrazków muszą zaczynać się od "/" (pliki w public/): ${String(image)}`);
    }
  }
  return m as PostMeta;
}

// Czas czytania: ok. 200 słów na minutę, liczone z treści bez bloku meta i znaczników.
function estimateReadingTime(source: string): number {
  const text = source
    .replace(/export const meta\s*=\s*\{[\s\S]*?\n\};?/, "")
    .replace(/<[^>]+>/g, " ")
    .replace(/[#>*_`[\]()!-]/g, " ");
  const words = text.split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.round(words / 200));
}

async function listFiles(dir: string): Promise<string[]> {
  try {
    return (await readdir(dir)).filter((name) => name.endsWith(".mdx"));
  } catch {
    return []; // folder jeszcze nie istnieje
  }
}

// Wszystkie wpisy, od najnowszego. "use cache": wynik liczony raz przy buildzie i zapamiętany.
export async function getAllPosts(): Promise<PostEntry[]> {
  "use cache";
  const entries: PostEntry[] = [];
  for (const lang of locales) {
    for (const pathId of pathIds) {
      for (const file of await listFiles(path.join(CONTENT_DIR, lang, pathId))) {
        const slug = file.replace(/\.mdx$/, "");
        const label = `content/${lang}/${pathId}/${file}`;
        if (!SLUG.test(slug)) fail(label, "nazwa pliku: tylko małe litery, cyfry i myślniki (np. moj-wpis.mdx)");
        const mod = await import(`@/content/${lang}/${pathId}/${slug}.mdx`);
        const meta = validate(label, mod.meta);
        if (meta.draft && hideDrafts) continue;
        const source = await readFile(path.join(CONTENT_DIR, lang, pathId, file), "utf8");
        entries.push({ lang, path: pathId, slug, meta, readingTime: estimateReadingTime(source) });
      }
    }
  }
  return entries.sort((a, b) => b.meta.date.localeCompare(a.meta.date));
}

// Wpisy do pokazania w danym języku (opcjonalnie tylko z jednej ścieżki). Jeśli wpis nie ma wersji
// w tym języku, pokazujemy wersję w innym języku z flagą isFallback.
export async function getPostsForDisplay(lang: Locale, pathId?: PathId): Promise<DisplayPost[]> {
  const all = await getAllPosts();
  const byKey = new Map<string, DisplayPost>();
  for (const entry of all) {
    if (pathId && entry.path !== pathId) continue;
    const key = `${entry.path}/${entry.slug}`;
    const current = byKey.get(key);
    if (!current || (current.isFallback && entry.lang === lang)) {
      byKey.set(key, { ...entry, isFallback: entry.lang !== lang });
    }
  }
  return [...byKey.values()].sort((a, b) => b.meta.date.localeCompare(a.meta.date));
}

export async function getDisplayPost(lang: Locale, pathId: PathId, slug: string): Promise<DisplayPost | undefined> {
  return (await getPostsForDisplay(lang, pathId)).find((post) => post.slug === slug);
}

// Treść wpisu jako komponent Reacta (poza cache, bo komponentu nie da się zapamiętać jako danych).
export async function loadPostContent(entry: PostEntry) {
  const mod = await import(`@/content/${entry.lang}/${entry.path}/${entry.slug}.mdx`);
  return mod.default as React.ComponentType;
}

// Pełna lista parametrów stron wpisów: każdy wpis w każdym języku (brakujący język pokaże wersję z dopiskiem).
// Zwracamy lang + path + slug, żeby nie polegać na parametrach z wyższych poziomów adresu.
// Przy Cache Components lista nie może być pusta, więc bez wpisów zwracamy jeden adres, który da 404.
export async function allPostParams(): Promise<{ lang: Locale; path: PathId; slug: string }[]> {
  const keys = new Map<string, { path: PathId; slug: string }>();
  for (const post of await getAllPosts()) keys.set(`${post.path}/${post.slug}`, { path: post.path, slug: post.slug });
  const params = locales.flatMap((lang) => [...keys.values()].map((key) => ({ lang, ...key })));
  return params.length > 0 ? params : [{ lang: locales[0], path: pathIds[0], slug: "brak-wpisow" }];
}

// Proporcje (szerokość / wysokość) grafiki SVG z public/, odczytane z jej viewBox.
export async function svgAspectRatio(src: string): Promise<number> {
  "use cache";
  const svg = await readFile(path.join(process.cwd(), "public", src), "utf8");
  const box = svg.match(/viewBox="[\d.\-]+ [\d.\-]+ ([\d.]+) ([\d.]+)"/);
  return box ? Number(box[1]) / Number(box[2]) : 4;
}

export function postHref(lang: Locale, post: Pick<PostEntry, "path" | "slug">): string {
  return `/${lang}/${post.path}/${post.slug}`;
}
