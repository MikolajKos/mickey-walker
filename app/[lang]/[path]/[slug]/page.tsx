import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { PageStack } from "@/components/post/PageStack";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";
import { getDictionary } from "@/lib/dictionaries";
import { formatFullDate, postDetail } from "@/lib/format";
import { hasLocale } from "@/lib/locales";
import { isPathId } from "@/lib/paths";
import { allPostParams, getDisplayPost, loadPostContent, svgAspectRatio } from "@/lib/posts";
import styles from "./post.module.css";

// Wszystkie wpisy danej ścieżki (w dowolnym języku), żeby każdy miał stronę w obu językach.
// Gdy ścieżka nie ma jeszcze wpisów, zwracamy jeden nieistniejący slug (strona 404),
// bo przy Cache Components lista nie może być pusta.
export async function generateStaticParams() {
  return allPostParams();
}

// Znane wpisy są generowane statycznie przy buildzie (generateStaticParams). Nieznany adres
// renderuje się na żądanie i kończy na notFound(). `dynamicParams = false` nie działa z Cache Components.
export const instant = false;

export async function generateMetadata({ params }: PageProps<"/[lang]/[path]/[slug]">): Promise<Metadata> {
  const { lang, path, slug } = await params;
  if (!hasLocale(lang) || !isPathId(path)) return {};
  const post = await getDisplayPost(lang, path, slug);
  if (!post) return {};
  return {
    title: `${post.meta.title} · Mickey Walker`,
    description: post.meta.excerpt,
  };
}

// Strona pojedynczego wpisu: /pl/expand/oen-1. Wygląd tymczasowy, do czasu projektu podstron.
export default async function PostPage({ params }: PageProps<"/[lang]/[path]/[slug]">) {
  const { lang, path, slug } = await params;
  if (!hasLocale(lang) || !isPathId(path)) notFound();
  const post = await getDisplayPost(lang, path, slug);
  if (!post) notFound();

  const dict = await getDictionary(lang);
  const Content = await loadPostContent(post);
  const { meta } = post;
  const metaLine = [
    formatFullDate(meta.date, lang),
    `${post.readingTime} ${dict.post.minRead}`,
    postDetail(post),
  ].filter(Boolean);

  // Kartki do stosu: skany oryginału, a jeśli ich nie ma, sama okładka.
  const pages = meta.scans && meta.scans.length > 0 ? meta.scans : meta.cover ? [meta.cover] : [];
  const titleRatio = meta.titleImage ? await svgAspectRatio(meta.titleImage) : null;

  return (
    <main className={styles.main} data-path={path}>
      <div className={styles.top}>
        <SiteHeader lang={lang} nav={dict.nav} rest={`/${path}/${slug}`} />
        <header className={styles.head} data-has-stack={pages.length > 0}>
          {pages.length > 0 && (
            <div className={styles.stack}>
              <PageStack
                pages={pages}
                labels={{ page: dict.post.page, previous: dict.post.previous, next: dict.post.next, open: dict.post.open }}
              />
            </div>
          )}
          <div className={styles.info}>
            <Link href={`/${lang}/${path}`} className={styles.pathLink}>
              {dict.paths[path].label}
            </Link>
            <h1 className={styles.title}>
              {meta.titleImage && titleRatio ? (
                <>
                  {/* Odręczny tytuł dla oka (maska w kolorze); prawdziwy tekst dla Google i czytników ekranu. */}
                  <span
                    className={styles.handwritten}
                    aria-hidden="true"
                    style={{ maskImage: `url("${meta.titleImage}")`, WebkitMaskImage: `url("${meta.titleImage}")`, aspectRatio: String(titleRatio) }}
                  />
                  <span className={styles.visuallyHidden}>{meta.title}</span>
                </>
              ) : (
                meta.title
              )}
            </h1>
            <p className={styles.meta}>{metaLine.join(" · ")}</p>
            {meta.excerpt && <p className={styles.excerpt}>{meta.excerpt}</p>}
          </div>
        </header>
      </div>

      <div className={styles.body}>

        {post.isFallback && (
          <p className={styles.notice}>
            {dict.post.onlyIn} {dict.post.languageName[post.lang]}.
          </p>
        )}

        <article className={styles.prose} lang={post.lang}>
          <Content />
        </article>


        <Link href={`/${lang}/${path}`} className={styles.back}>
          ← {dict.post.backTo} {dict.paths[path].label}
        </Link>
      </div>

      <SiteFooter lang={lang} nav={dict.nav} footer={dict.footer} />
    </main>
  );
}
