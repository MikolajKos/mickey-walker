import Link from "next/link";
import type { Dictionary } from "@/lib/dictionaries";
import type { Locale } from "@/lib/locales";
import styles from "./SiteHeader.module.css";

type SiteHeaderProps = {
  lang: Locale;
  nav: Dictionary["nav"]; // tylko fragment słownika, którego nagłówek potrzebuje
  // ZADANIE: dodaj prop z resztą adresu, np. "" na stronie głównej i "/expand" na podstronie
};

export function SiteHeader({ lang, nav }: SiteHeaderProps) {
  return (
    <header className={styles.header}>
      <Link href={`/${lang}`} className={styles.logo}>
        Mickey Walker
      </Link>
      <nav aria-label="Main" className={styles.nav}>
        <Link href={`/${lang}/about`}>{nav.about}</Link>
        <Link href={`/${lang}/contact`}>{nav.contact}</Link>
        {/* ZADANIE: tu przełącznik PL / EN */}
      </nav>
    </header>
  );
}
