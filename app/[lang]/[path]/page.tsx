import { notFound } from "next/navigation";
import { SiteHeader } from "@/components/SiteHeader";
import { getDictionary } from "@/lib/dictionaries";
import { hasLocale } from "@/lib/locales";
import { isPathId, pathIds } from "@/lib/paths";

// Next wywoła to dla każdego języka z layoutu, więc powstanie 2 × 3 = 6 stron.
export function generateStaticParams() {
  return pathIds.map((path) => ({ path }));
}

// Podstrona ścieżki: /en/expand, /pl/experience itd.
export default async function PathPage({ params }: PageProps<"/[lang]/[path]">) {
  const { lang, path } = await params;
  if (!hasLocale(lang) || !isPathId(path)) notFound();
  const dict = await getDictionary(lang);

  return (
    <main style={{ color: "var(--on-dark)" }}>
      <SiteHeader lang={lang} nav={dict.nav} rest={`/${path}`} />
      <div style={{ padding: "4rem" }}>
        <h1>{dict.paths[path].label}</h1>
        <p>{dict.paths[path].tagline}</p>
      </div>
    </main>
  );
}
