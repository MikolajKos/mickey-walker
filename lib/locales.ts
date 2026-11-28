// Obsługiwane języki. Osobny, mały plik, bo importuje go też proxy.ts.

export const locales = ["en", "pl"] as const;

// Typ wyliczony z tablicy: "en" | "pl". Dodasz język do tablicy, a typ zaktualizuje się sam.
export type Locale = (typeof locales)[number];

export const defaultLocale: Locale = "en";

// Strażnik typu: po `if (hasLocale(x))` TypeScript wie, że x to Locale, a nie dowolny string.
export function hasLocale(value: string): value is Locale {
  return (locales as readonly string[]).includes(value);
}
