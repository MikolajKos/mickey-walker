import { notFound } from "next/navigation";
import { Hero } from "@/components/home/Hero";
import { SiteHeader } from "@/components/SiteHeader";
import { getLatestPost } from "@/lib/data";
import { getDictionary } from "@/lib/dictionaries";
import { hasLocale } from "@/lib/locales";
import { pathIds } from "@/lib/paths";

// Strona główna: /en albo /pl. Server Component: składa dane i przekazuje je do hero.
export default async function Home({ params }: PageProps<"/[lang]">) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const dict = await getDictionary(lang);
  const latest = getLatestPost();

  return (
    <main>
      <Hero
        header={<SiteHeader lang={lang} nav={dict.nav} rest="" />}
        paths={pathIds.map((id) => ({
          id,
          label: dict.paths[id].label,
          tagline: dict.paths[id].tagline,
          href: `/${lang}/${id}`,
        }))}
        latest={
          latest
            ? { title: latest.title, href: `/${lang}/${latest.path}`, pathLabel: dict.paths[latest.path].label }
            : null
        }
        labels={dict.home}
      />

      {/* Tymczasowo: miejsce na rozdziały-kartki (następny etap). Najeżdża na przypięte hero. */}
      <section id="paths" style={{ position: "relative", zIndex: 1, minHeight: "100vh", background: "var(--paper)" }} />
    </main>
  );
}
