import Link from "next/link";
import type { Dictionary } from "@/lib/dictionaries";
import type { Locale } from "@/lib/locales";
import { Logo } from "./Logo";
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
        <Logo className={styles.logoMark} />
      </Link>
      <nav aria-label="Footer" className={styles.nav}>
        <Link href={`/${lang}/contact`}>{nav.contact}</Link>
        <a href="https://github.com/MikolajKos" rel="me">
          {footer.github}
        </a>
      </nav>
      <span className={styles.copy}>
        © Mikołaj Kosiorek
        <br />
        {/* Autorzy większości zdjęć na stronie (zgoda na publikację jest). */}
        {footer.photos}: Patryk Malicki, Bartosz Błaszczyk
      </span>
    </footer>
  );
}
