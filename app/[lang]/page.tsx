import Image from "next/image";
import { notFound } from "next/navigation";
import { Chapter, type ChapterTheme } from "@/components/home/Chapter";
import { Hero } from "@/components/home/Hero";
import { CrazyPrinterTerminal } from "@/components/home/HeroTerminals";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";
import { getDictionary } from "@/lib/dictionaries";
import { formatDayMonth, postDetail } from "@/lib/format";
import { hasLocale } from "@/lib/locales";
import { getPostsForDisplay, postHref, type DisplayPost } from "@/lib/posts";
import { pathIds, type PathId } from "@/lib/paths";
import experiencePhoto from "@/public/images/hero/experience.jpg";
import expressPhoto from "@/public/images/hero/express.jpg";
import styles from "./page.module.css";

// Kolory kartek i pochylenia. Odcienie są mieszane ze skanem papieru.
const THEMES: Record<PathId, ChapterTheme> = {
  experience: { paper: "/images/paper-lined.jpg", tint: "#f3ebe1", accent: "#9a5418", tagline: "#6b4a2c", text: "#3a3027", muted: "#7a6450", tilt: -1, tiltSmall: -0.3 },
  expand: { paper: "/images/paper-grid.jpg", tint: "#e6eeeb", accent: "#1d6b62", tagline: "#2c5a54", text: "#26302e", muted: "#4f6662", tilt: 0.8, tiltSmall: 0.3 },
  express: { paper: "/images/paper-staff.jpg", tint: "#f2e6e6", accent: "#7b1e2e", tagline: "#6b2a33", text: "#362527", muted: "#7b5d61", shadow: "#e8d2d3", tilt: -0.6, tiltSmall: -0.25 },
};

// Strona główna: /en albo /pl. Server Component: składa dane i przekazuje je do komponentów.
export default async function Home({ params }: PageProps<"/[lang]">) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const dict = await getDictionary(lang);
  const posts = await getPostsForDisplay(lang);
  const latest = posts[0];

  // "26 listopada, Kraków" albo samo "26 listopada", gdy wpis nie ma szczegółów.
  const metaLine = (post: DisplayPost) =>
    [formatDayMonth(post.meta.date, lang), postDetail(post)].filter(Boolean).join(", ");

  const photo = (src: typeof experiencePhoto, alt: string) => (
    <Image src={src} alt={alt} fill sizes="(min-width: 900px) 460px, 100vw" style={{ objectFit: "cover" }} />
  );

  const media: Record<PathId, { node: React.ReactNode; shape: "portrait" | "square" | "wide" }> = {
    experience: { node: photo(experiencePhoto, dict.alt.experience), shape: "portrait" },
    expand: { node: <CrazyPrinterTerminal />, shape: "wide" },
    express: { node: photo(expressPhoto, dict.alt.express), shape: "square" },
  };

  const timeline = [styles.t1, styles.t2, styles.t3];
  const recede = [styles.recede2, styles.recede3, ""]; // kartka i gaśnie, gdy wjeżdża kartka i+1

  return (
    <main className={styles.main}>
      <Hero
        className={styles.recede1}
        header={<SiteHeader lang={lang} nav={dict.nav} rest="" />}
        paths={pathIds.map((id) => ({
          id,
          label: dict.paths[id].label,
          tagline: dict.paths[id].tagline,
          href: `/${lang}/${id}`,
        }))}
        latest={
          latest
            ? { title: latest.meta.title, href: postHref(lang, latest), pathLabel: dict.paths[latest.path].label }
            : null
        }
        labels={dict.home}
      />

      {pathIds.map((id, i) => (
        <Chapter
          key={id}
          id={i === 0 ? "paths" : undefined}
          className={`${timeline[i]} ${recede[i]}`}
          theme={THEMES[id]}
          media={media[id].node}
          mediaShape={media[id].shape}
          mediaRight={id === "expand"}
          label={dict.paths[id].label}
          tagline={dict.paths[id].tagline}
          description={dict.chapters[id]}
          lately={dict.home.lately}
          posts={posts
            .filter((post) => post.path === id)
            .slice(0, 2)
            .map((post) => ({ title: post.meta.title, href: postHref(lang, post), meta: metaLine(post) }))}
          stepIn={{ label: dict.home.stepIn, href: `/${lang}/${id}` }}
        />
      ))}

      <SiteFooter lang={lang} nav={dict.nav} footer={dict.footer} />
    </main>
  );
}
