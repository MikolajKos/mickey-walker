import Link from "next/link";
import { notFound } from "next/navigation";
import { SiteHeader } from "@/components/SiteHeader";
import { getDictionary } from "@/lib/dictionaries";
import { hasLocale } from "@/lib/locales";
import { pathIds } from "@/lib/paths";

// Strona główna: /en albo /pl. Na razie tylko test routingu, hero przyjdzie w następnym kroku.
export default async function Home({ params }: PageProps<"/[lang]">) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const dict = await getDictionary(lang);

  return (
    <main style={{ color: "var(--on-dark)" }}>
      <SiteHeader lang={lang} nav={dict.nav} />
      <ul style={{ padding: "4rem" }}>
        {pathIds.map((id) => (
          <li key={id}>
            <Link href={`/${lang}/${id}`}>{dict.paths[id].label}</Link>
            <p>{dict.paths[id].tagline}</p>
          </li>
        ))}
      </ul>
    </main>
  );
}
