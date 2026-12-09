import Link from "next/link";
import { notFound } from "next/navigation";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";
import { getDictionary } from "@/lib/dictionaries";
import { formatFullDate, postDetail } from "@/lib/format";
import { hasLocale } from "@/lib/locales";
import { isPathId, pathIds } from "@/lib/paths";
import { getPostsForDisplay, postHref } from "@/lib/posts";
import styles from "./path.module.css";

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
      <div className={styles.top}>
        <SiteHeader lang={lang} nav={dict.nav} rest={`/${path}`} />
        <header className={styles.head}>
          <h1 className={styles.title}>{dict.paths[path].label}</h1>
          <p className={styles.tagline}>{dict.paths[path].tagline}</p>
        </header>
      </div>

      <div className={styles.body}>
        {posts.length === 0 ? (
          <p className={styles.empty}>{dict.post.noPosts}</p>
        ) : (
          <ul className={styles.list}>
            {posts.map((post) => (
              <li key={post.slug} className={styles.item}>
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
              </li>
            ))}
          </ul>
        )}
      </div>

      <SiteFooter lang={lang} nav={dict.nav} footer={dict.footer} />
    </main>
  );
}
