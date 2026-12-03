import type { MDXComponents } from "mdx/types";

// Wymagany przez @next/mdx w App Routerze. Tu można podmieniać elementy Markdowna na własne komponenty
// (np. obrazki na komponent z podpisem). Na razie wygląd wpisu ustala CSS strony wpisu.
const components: MDXComponents = {};

export function useMDXComponents(): MDXComponents {
  return components;
}
