import Image, { type StaticImageData } from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";
import { getDictionary } from "@/lib/dictionaries";
import { formatFullDate, postDetail } from "@/lib/format";
import { hasLocale } from "@/lib/locales";
import { isPathId, pathIds } from "@/lib/paths";
import { getPostsForDisplay, postHref } from "@/lib/posts";
import experiencePhoto from "@/public/images/sections/experience.jpg";
import expressPhoto from "@/public/images/hero/express.jpg";
import styles from "./path.module.css";

// Tło nagłówka działu. Dział bez zdjęcia dostaje ciemne tło z kratką (path.module.css).
// Zdjęcie jest dekoracją, stąd alt="".
const headerPhotos: Partial<Record<string, StaticImageData>> = {
  experience: experiencePhoto, // Kaukaz, Gruzja
  express: expressPhoto,
};

// Next wywoła to dla każdego języka z layoutu, więc powstanie 2 × 3 = 6 stron.
export function generateStaticParams() {
  return pathIds.map((path) => ({ path }));
}

// Wszystkie 6 podstron powstaje statycznie przy buildzie, więc blokowanie nic nie kosztuje.
// Bez tego tryb dev ostrzega, że `params` są czytane poza <Suspense> (tak samo jak w [slug]/page.tsx).
export const instant = false;

// Podstrona ścieżki: /pl/expand itd. TYMCZASOWO prosta lista wpisów, do czasu projektu podstron.
export default async function PathPage({ params }: PageProps<"/[lang]/[path]">) {
  const { lang, path } = await params;
  if (!hasLocale(lang) || !isPathId(path)) notFound();
  const dict = await getDictionary(lang);
  const posts = await getPostsForDisplay(lang, path);

  return (
    <main className={styles.main} data-path={path}>
      <div className={styles.top} data-photo={headerPhotos[path] ? "true" : undefined}>
        {headerPhotos[path] && (
          <Image
            src={headerPhotos[path]}
            alt=""
            fill
            priority
            sizes="100vw"
            placeholder="blur"
            className={styles.topPhoto}
          />
        )}
        <SiteHeader lang={lang} nav={dict.nav} rest={`/${path}`} />
        <header className={styles.head}>
          <h1 className={styles.title}>{dict.paths[path].label}</h1>
          <p className={styles.tagline}>{dict.paths[path].tagline}</p>
          {/* Przełącznik działów: bez wracania na stronę główną. */}
          <nav aria-label={dict.nav.sections} className={styles.tabs}>
            {pathIds.map((id) => (
              <Link
                key={id}
                href={`/${lang}/${id}`}
                aria-current={id === path ? "page" : undefined}
                className={styles.tab}
              >
                {dict.paths[id].label.replace(/\.$/, "")}
              </Link>
            ))}
          </nav>
        </header>
      </div>

      <div className={styles.body}>
        {posts.length === 0 ? (
          <p className={styles.empty}>{dict.post.noPosts}</p>
        ) : (
          <ul className={styles.list}>
            {posts.map((post) => (
              <li key={post.slug} className={styles.item}>
                {post.meta.cover && (
                  <div className={styles.cover}>
                    <Image src={post.meta.cover} alt="" fill sizes="(min-width: 640px) 180px, 120px" />
                  </div>
                )}
                <div className={styles.text}>
                  {/* Cały kafelek klikalny: link rozciąga się na kartę (::after w CSS), w kodzie jest tylko jeden link. */}
                  <Link href={postHref(lang, post)} className={styles.postTitle}>
                    {post.meta.title}
                  </Link>
                  <p className={styles.meta}>
                    {[formatFullDate(post.meta.date, lang), `${post.readingTime} ${dict.post.minRead}`, postDetail(post)]
                      .filter(Boolean)
                      .join(" · ")}
                    {post.isFallback && ` · ${dict.post.languageName[post.lang]}`}
                  </p>
                  {post.meta.excerpt && <p className={styles.excerpt}>{post.meta.excerpt}</p>}
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>

      <SiteFooter lang={lang} nav={dict.nav} footer={dict.footer} />
    </main>
  );
}
