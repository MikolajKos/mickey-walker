"use client";

// Client Component: potrzebuje stanu (która ścieżka jest pod kursorem), więc działa w przeglądarce.
// Nagłówek przychodzi jako gotowy element z serwera (prop `header`).

import Image from "next/image";
import Link from "next/link";
import { useState, type ReactNode } from "react";
import type { PathId } from "@/lib/paths";
import experiencePhoto from "@/public/images/hero/experience.jpg";
import expressPhoto from "@/public/images/hero/express.jpg";
import peakPhoto from "@/public/images/hero/peak.jpg";
import { HeroTerminals } from "./HeroTerminals";
import { PathIcon } from "./PathIcon";
import styles from "./Hero.module.css";

export type HeroPath = {
  id: PathId;
  label: string;
  tagline: string;
  href: string;
};

type HeroProps = {
  header: ReactNode;
  paths: HeroPath[];
  latest: { title: string; href: string; pathLabel: string } | null;
  labels: { latest: string; in: string; scrollToPaths: string };
  className?: string; // dodatkowa klasa z zewnątrz (np. przyciemnianie, gdy najeżdża kartka)
};

// Kolory ścieżek: akcent napisu i tło hero po najechaniu.
const THEME: Record<PathId, { accent: string; bg: string }> = {
  experience: { accent: "#e9a05c", bg: "#1a2226" },
  expand: { accent: "#5ec4b4", bg: "#151c2a" },
  express: { accent: "#cf5a62", bg: "#16120f" },
};
const NEUTRAL_BG = "#1e1c1a";

export function Hero({ header, paths, latest, labels, className }: HeroProps) {
  const [hover, setHover] = useState<PathId | null>(null);

  return (
    <section className={`${styles.hero} ${className ?? ""}`} style={{ backgroundColor: hover ? THEME[hover].bg : NEUTRAL_BG }}>
      {/* Warstwy tła. Widoczna jest ta, której data-visible === "true". */}
      <div className={styles.layer} data-visible={hover === null}>
        <Image src={peakPhoto} alt="" fill priority placeholder="blur" sizes="100vw" className={styles.photo} style={{ objectPosition: "50% 38%" }} />
      </div>
      <div className={`${styles.layer} ${styles.side}`} data-visible={hover === "experience"}>
        <Image src={experiencePhoto} alt="" fill loading="eager" fetchPriority="low" sizes="(min-width: 900px) 45vw, 100vw" className={styles.photo} style={{ objectPosition: "50% 30%" }} />
      </div>
      <div className={`${styles.layer} ${styles.side}`} data-visible={hover === "express"}>
        <Image src={expressPhoto} alt="" fill loading="eager" fetchPriority="low" sizes="(min-width: 900px) 45vw, 100vw" className={styles.photo} style={{ objectPosition: "50% 40%" }} />
      </div>
      {hover === "expand" && <HeroTerminals />}

      {header}

      <nav aria-label="Paths" className={styles.paths}>
        <ul className={styles.list}>
          {paths.map((path) => {
            const active = hover === path.id;
            return (
              <li key={path.id} className={styles.item} data-dimmed={hover !== null && !active}>
                <Link
                  href={path.href}
                  className={styles.word}
                  style={active ? { color: THEME[path.id].accent } : undefined}
                  onMouseEnter={() => setHover(path.id)}
                  onMouseLeave={() => setHover(null)}
                  onFocus={() => setHover(path.id)}
                  onBlur={() => setHover(null)}
                >
                  {path.label}
                  <PathIcon id={path.id} className={styles.icon} />
                </Link>
                <p className={styles.tagline}>{path.tagline}</p>
              </li>
            );
          })}
        </ul>
      </nav>

      <div className={styles.bottom}>
        {latest && (
          <Link href={latest.href} className={styles.latest}>
            <em>{labels.latest}</em> {latest.title} <em>{labels.in} {latest.pathLabel}</em>
          </Link>
        )}
        <a href="#paths" className={styles.down} aria-label={labels.scrollToPaths}>
          ↓
        </a>
      </div>
    </section>
  );
}
