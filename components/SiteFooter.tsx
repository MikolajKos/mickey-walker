import Link from "next/link";
import type { Dictionary } from "@/lib/dictionaries";
import type { Locale } from "@/lib/locales";
import styles from "./SiteFooter.module.css";

type SiteFooterProps = {
  lang: Locale;
  nav: Dictionary["nav"];
  footer: Dictionary["footer"];
};

export function SiteFooter({ lang, nav, footer }: SiteFooterProps) {
  return (
    <footer className={styles.footer}>
      <Link href={`/${lang}`} className={styles.logo}>
        Mickey Walker
      </Link>
      <nav aria-label="Footer" className={styles.nav}>
        <Link href={`/${lang}/about`}>{nav.about}</Link>
        <Link href={`/${lang}/contact`}>{nav.contact}</Link>
        <a href="https://github.com/MikolajKos" rel="me">
          {footer.github}
        </a>
      </nav>
      <span className={styles.copy}>© Mikołaj Kosiorek</span>
    </footer>
  );
}
