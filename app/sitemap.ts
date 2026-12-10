import type { MetadataRoute } from "next";
import { locales } from "@/lib/locales";
import { pathIds } from "@/lib/paths";
import { getAllPosts, postHref } from "@/lib/posts";

// Mapa strony dla wyszukiwarek: /sitemap.xml. Generowana przy budowaniu.
// Szkice pomija sama getAllPosts (na produkcji), więc trafiają tu tylko opublikowane wpisy.
const SITE = "https://mickeywalker.me";

// Ta sama strona w obu językach: wyszukiwarka wie, że /pl/... i /en/... to tłumaczenia.
function inAllLanguages(suffix: string): MetadataRoute.Sitemap {
  const languages = Object.fromEntries(locales.map((lang) => [lang, `${SITE}/${lang}${suffix}`]));
  return locales.map((lang) => ({ url: `${SITE}/${lang}${suffix}`, alternates: { languages } }));
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const pages = ["", "/contact", ...pathIds.map((id) => `/${id}`)].flatMap(inAllLanguages);

  // Wpisy tylko w językach, w których naprawdę istnieją (bez stron z wersją zastępczą).
  const posts = await getAllPosts();
  const postEntries: MetadataRoute.Sitemap = posts.map((post) => {
    const versions = posts.filter((p) => p.path === post.path && p.slug === post.slug);
    const languages = Object.fromEntries(versions.map((v) => [v.lang, `${SITE}${postHref(v.lang, v)}`]));
    return { url: `${SITE}${postHref(post.lang, post)}`, lastModified: post.meta.date, alternates: { languages } };
  });

  return [...pages, ...postEntries];
}
