import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";
import { getDictionary } from "@/lib/dictionaries";
import { formatFullDate, postDetail } from "@/lib/format";
import { hasLocale } from "@/lib/locales";
import { isPathId } from "@/lib/paths";
import { allPostParams, getDisplayPost, loadPostContent } from "@/lib/posts";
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

  return (
    <main className={styles.main} data-path={path}>
      <div className={styles.top}>
        <SiteHeader lang={lang} nav={dict.nav} rest={`/${path}/${slug}`} />
        <header className={styles.head}>
          <Link href={`/${lang}/${path}`} className={styles.pathLink}>
            {dict.paths[path].label}
          </Link>
          <h1 className={styles.title}>{meta.title}</h1>
          <p className={styles.meta}>{metaLine.join(" · ")}</p>
        </header>
      </div>

      <div className={styles.body}>
        {meta.cover && (
          <figure className={styles.cover}>
            <Image
              src={meta.cover}
              alt={meta.coverAlt ?? ""}
              width={1600}
              height={1100}
              priority
              sizes="(min-width: 900px) 820px, 100vw"
              className={styles.coverImage}
            />
          </figure>
        )}

        {post.isFallback && (
          <p className={styles.notice}>
            {dict.post.onlyIn} {dict.post.languageName[post.lang]}.
          </p>
        )}

        <article className={styles.prose} lang={post.lang}>
          <Content />
        </article>

        {meta.scans && meta.scans.length > 0 && (
          <details className={styles.original}>
            <summary>{dict.post.original}</summary>
            <div className={styles.scans}>
              {meta.scans.map((src, i) => (
                <a key={src} href={src} className={styles.scan}>
                  <Image
                    src={src}
                    alt={`${dict.post.page} ${i + 1}`}
                    width={1200}
                    height={1650}
                    sizes="(min-width: 900px) 380px, 90vw"
                  />
                </a>
              ))}
            </div>
          </details>
        )}

        <Link href={`/${lang}/${path}`} className={styles.back}>
          ← {dict.post.backTo} {dict.paths[path].label}
        </Link>
      </div>

      <SiteFooter lang={lang} nav={dict.nav} footer={dict.footer} />
    </main>
  );
}
