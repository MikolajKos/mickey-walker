import type { Post } from "./data";
import type { Locale } from "./locales";

// "2026-11-26" → "26 November" / "26 listopada". Strefa UTC, żeby data nie przesunęła się o dzień.
export function formatDayMonth(isoDate: string, lang: Locale): string {
  return new Intl.DateTimeFormat(lang, { day: "numeric", month: "long", timeZone: "UTC" }).format(
    new Date(`${isoDate}T00:00:00Z`),
  );
}

// Krótki opis wpisu zależny od ścieżki: miejsce, technologie albo tempo i tonacja.
export function postDetail(post: Post): string {
  switch (post.path) {
    case "experience":
      return post.place;
    case "expand":
      return post.tags.slice(0, 2).join(" & ");
    case "express":
      return `${post.bpm} BPM, ${post.key}`;
  }
}
