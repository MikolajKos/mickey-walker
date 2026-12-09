import Link from "next/link";
import type { Dictionary } from "@/lib/dictionaries";
import { locales, type Locale } from "@/lib/locales";
import { contact } from "@/lib/contact";
import { LinkedInIcon } from "./LinkedInIcon";
import { Logo } from "./Logo";
import styles from "./SiteHeader.module.css";

type SiteHeaderProps = {
  lang: Locale;
  nav: Dictionary["nav"]; // tylko fragment słownika, którego nagłówek potrzebuje
  rest: string; // reszta adresu po języku: "" na stronie głównej, "/expand" na podstronie
};

export function SiteHeader({ lang, nav, rest }: SiteHeaderProps) {
  return (
    <header className={styles.header}>
      <Link href={`/${lang}`} className={styles.logo}>
        <Logo className={styles.logoMark} />
      </Link>
      <nav aria-label="Main" className={styles.nav}>
        <Link href={`/${lang}/contact`}>{nav.contact}</Link>
        {contact.linkedin && (
          <a
            href={contact.linkedin}
            rel="me noopener noreferrer"
            target="_blank"
            aria-label="LinkedIn"
            title="LinkedIn"
            className={styles.social}
          >
            <LinkedInIcon className={styles.socialIcon} />
          </a>
        )}
        <span className={styles.langs}>
          {locales.map((locale, i) => (
            <span key={locale}>
              {i > 0 && " / "}
              <Link
                href={`/${locale}${rest}`}
                hrefLang={locale}
                aria-current={locale === lang ? "true" : undefined}
                className={styles.lang}
              >
                {locale.toUpperCase()}
              </Link>
            </span>
          ))}
        </span>
      </nav>
    </header>
  );
}
