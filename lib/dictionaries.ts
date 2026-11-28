import type { Locale } from "./locales";

// Słowniki tekstów interfejsu. `import()` ładuje plik JSON dopiero, gdy jest potrzebny.
// Kod działa tylko na serwerze (w Server Components), więc słowniki nie trafiają do przeglądarki.
const dictionaries = {
  en: () => import("@/dictionaries/en.json").then((m) => m.default),
  pl: () => import("@/dictionaries/pl.json").then((m) => m.default),
};

export type Dictionary = Awaited<ReturnType<(typeof dictionaries)["en"]>>;

export function getDictionary(locale: Locale): Promise<Dictionary> {
  return dictionaries[locale]();
}
