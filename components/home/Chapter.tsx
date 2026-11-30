import Link from "next/link";
import type { CSSProperties, ReactNode } from "react";
import styles from "./Chapter.module.css";

export type ChapterTheme = {
  paper: string; // ścieżka do skanu kartki w public/, np. "/images/paper-lined.jpg"
  tint: string; // odcień kartki (mieszany ze skanem)
  accent: string; // tytuł i linki
  tagline: string;
  text: string;
  muted: string;
  shadow?: string; // kolor przesuniętego "cienia" przy kwadratowej okładce
  tilt: number; // pochylenie kartki w stopniach (desktop)
  tiltSmall: number; // pochylenie na telefonie
};

export type ChapterPost = {
  title: string;
  href: string;
  meta: string;
};

type ChapterProps = {
  id?: string;
  className?: string;
  theme: ChapterTheme;
  media: ReactNode;
  mediaShape: "portrait" | "square" | "wide";
  mediaRight?: boolean;
  label: string;
  tagline: string;
  description: string;
  lately: string;
  posts: ChapterPost[];
  stepIn: { label: string; href: string };
};

// Jeden rozdział strony głównej: kartka ze skanu jako tło, grafika i tekst ścieżki.
export function Chapter(props: ChapterProps) {
  const { theme } = props;

  // Kolory i pochylenie trafiają do zmiennych CSS, z których korzysta Chapter.module.css.
  const vars = {
    "--paper-image": `url("${theme.paper}")`,
    "--tint": theme.tint,
    "--accent": theme.accent,
    "--tagline": theme.tagline,
    "--text": theme.text,
    "--muted": theme.muted,
    "--shadow": theme.shadow ?? "transparent",
    "--tilt": `${theme.tilt}deg`,
    "--tilt-small": `${theme.tiltSmall}deg`,
  } as CSSProperties;

  return (
    <section id={props.id} className={`${styles.chapter} ${props.className ?? ""}`} style={vars}>
      <div className={styles.sheet} aria-hidden="true" />

      <div className={styles.inner} data-media-right={props.mediaRight ?? false}>
        <div className={`${styles.media} ${styles[props.mediaShape]}`}>{props.media}</div>

        <div className={styles.text}>
          <h2 className={styles.title}>{props.label}</h2>
          <p className={styles.tagline}>{props.tagline}</p>
          <p className={styles.description}>{props.description}</p>

          {props.posts.length > 0 && (
            <>
              <p className={styles.lately}>{props.lately}</p>
              <ul className={styles.posts}>
                {props.posts.map((post) => (
                  <li key={post.href + post.title}>
                    <Link href={post.href} className={styles.postTitle}>
                      {post.title}
                    </Link>
                    <div className={styles.meta}>{post.meta}</div>
                  </li>
                ))}
              </ul>
            </>
          )}

          <Link href={props.stepIn.href} className={styles.step}>
            {props.stepIn.label} <span aria-hidden="true">→</span>
          </Link>
        </div>
      </div>
    </section>
  );
}
