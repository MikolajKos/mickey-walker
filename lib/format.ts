import type { Locale } from "./locales";
import type { PostEntry } from "./posts";

// "2026-11-26" → "26 November" / "26 listopada". Strefa UTC, żeby data nie przesunęła się o dzień.
export function formatDayMonth(isoDate: string, lang: Locale): string {
  return new Intl.DateTimeFormat(lang, { day: "numeric", month: "long", timeZone: "UTC" }).format(
    new Date(`${isoDate}T00:00:00Z`),
  );
}

// "2026-11-26" → "26 November 2026" / "26 listopada 2026".
export function formatFullDate(isoDate: string, lang: Locale): string {
  return new Intl.DateTimeFormat(lang, { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" }).format(
    new Date(`${isoDate}T00:00:00Z`),
  );
}

// Krótki opis wpisu zależny od ścieżki: miejsce, technologie albo tempo i tonacja. Pusty, jeśli brak danych.
export function postDetail(post: Pick<PostEntry, "path" | "meta">): string {
  const m = post.meta;
  switch (post.path) {
    case "experience":
      return m.place ?? "";
    case "expand":
      return (m.tags ?? []).slice(0, 2).join(" & ");
    case "express":
      return [m.bpm ? `${m.bpm} BPM` : "", m.key ?? ""].filter(Boolean).join(", ");
  }
}
