"use client";

// Stos zeskanowanych kartek wpisu. Każda kartka lekko przechylona w inną stronę.
// Przeglądanie: przyciski ‹ ›, klawisze ←/→ (gdy fokus jest na stosie) albo kliknięcie w wierzchnią kartkę.
// Wierzchnia kartka jest linkiem do skanu w pełnym rozmiarze.

import Image from "next/image";
import { useState, type CSSProperties, type KeyboardEvent } from "react";
import styles from "./PageStack.module.css";

// Przechylenia kolejnych kartek w stopniach (powtarzają się przy większej liczbie stron).
const TILTS = [-2.5, 3, -1.2, 2.2, -3.2, 1.4];

type PageStackProps = {
  pages: string[]; // ścieżki do skanów w public/
  labels: { page: string; previous: string; next: string; open: string };
};

export function PageStack({ pages, labels }: PageStackProps) {
  const [current, setCurrent] = useState(0);
  const count = pages.length;
  const go = (step: number) => setCurrent((i) => (i + step + count) % count);

  const onKeyDown = (event: KeyboardEvent) => {
    if (event.key === "ArrowRight") go(1);
    if (event.key === "ArrowLeft") go(-1);
  };

  return (
    <div className={styles.wrap}>
      <div
        className={styles.stack}
        role="group"
        aria-roledescription="carousel"
        aria-label={`${labels.page} ${current + 1} / ${count}`}
        tabIndex={count > 1 ? 0 : undefined}
        onKeyDown={count > 1 ? onKeyDown : undefined}
      >
        {pages.map((src, i) => {
          // głębokość: 0 = wierzch stosu
          const depth = (i - current + count) % count;
          const style = {
            "--tilt": `${TILTS[i % TILTS.length]}deg`,
            "--depth": depth,
            zIndex: count - depth,
          } as CSSProperties;
          const isTop = depth === 0;
          return (
            <a
              key={src + i}
              href={src}
              className={styles.page}
              style={style}
              aria-hidden={!isTop}
              tabIndex={isTop ? 0 : -1}
              aria-label={`${labels.open}: ${labels.page} ${i + 1}`}
            >
              <Image
                src={src}
                alt=""
                fill
                sizes="(min-width: 900px) 420px, 80vw"
                priority={i === 0}
                className={styles.image}
              />
            </a>
          );
        })}
      </div>

      {count > 1 && (
        <div className={styles.controls}>
          <button type="button" onClick={() => go(-1)} aria-label={labels.previous}>
            ‹
          </button>
          <span aria-live="polite">
            {current + 1} / {count}
          </span>
          <button type="button" onClick={() => go(1)} aria-label={labels.next}>
            ›
          </button>
        </div>
      )}
    </div>
  );
}
