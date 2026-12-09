import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";
import { contact } from "@/lib/contact";
import { getDictionary } from "@/lib/dictionaries";
import { hasLocale } from "@/lib/locales";
import styles from "./contact.module.css";

// Statyczny segment `contact` ma pierwszeństwo przed dynamicznym `[path]`, więc nie kolidują.
// Strona powstaje statycznie przy buildzie (dla obu języków z layoutu), blokowanie nic nie kosztuje.
export const instant = false;

export async function generateMetadata({ params }: PageProps<"/[lang]/contact">): Promise<Metadata> {
  const { lang } = await params;
  if (!hasLocale(lang)) return {};
  const dict = await getDictionary(lang);
  return { title: dict.contact.title };
}

export default async function ContactPage({ params }: PageProps<"/[lang]/contact">) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const dict = await getDictionary(lang);

  return (
    <main className={styles.main}>
      <div className={styles.top}>
        <SiteHeader lang={lang} nav={dict.nav} rest="/contact" />
        <header className={styles.head}>
          <h1 className={styles.title}>{dict.contact.title}</h1>
        </header>
      </div>

      <div className={styles.body}>
        <p className={styles.lead}>{dict.contact.lead}</p>
        <ul className={styles.list}>
          {contact.email && (
            <li>
              <span className={styles.label}>{dict.contact.email}</span>
              <a href={`mailto:${contact.email}`}>{contact.email}</a>
            </li>
          )}
          {contact.linkedin && (
            <li>
              <span className={styles.label}>LinkedIn</span>
              <a href={contact.linkedin} rel="me noopener noreferrer" target="_blank">
                {decodeURI(contact.linkedin).replace(/^https:\/\/(www\.)?/, "").replace(/\/$/, "")}
              </a>
            </li>
          )}
        </ul>
      </div>

      <SiteFooter lang={lang} nav={dict.nav} footer={dict.footer} />
    </main>
  );
}
