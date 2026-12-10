import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Archivo_Black, JetBrains_Mono, Newsreader, Space_Grotesk } from "next/font/google";
import { hasLocale, locales } from "@/lib/locales";
import "../globals.css";

// next/font pobiera czcionki podczas budowania i serwuje je z twojej domeny.
// Przeglądarka nie łączy się z Google Fonts. Każda czcionka trafia do zmiennej CSS.
const display = Archivo_Black({ weight: "400", subsets: ["latin", "latin-ext"], variable: "--font-display" });
const serif = Newsreader({ subsets: ["latin", "latin-ext"], style: ["normal", "italic"], variable: "--font-serif" });
const ui = Space_Grotesk({ subsets: ["latin", "latin-ext"], variable: "--font-ui" });
const mono = JetBrains_Mono({ subsets: ["latin", "latin-ext"], variable: "--font-mono" });

export const metadata: Metadata = {
  // Bazowy adres dla linków w metadanych (np. obrazki Open Graph przy udostępnianiu linku).
  metadataBase: new URL("https://mickeywalker.me"),
  title: "Mickey Walker",
  description: "To Experience. To Expand. To Express.",
};

// Lista wartości [lang] znanych przy budowaniu. Next wygeneruje /en i /pl jako statyczne strony.
export function generateStaticParams() {
  return locales.map((lang) => ({ lang }));
}

// Główny layout: obejmuje każdą stronę. `params` to Promise, więc trzeba go odczekać (await).
export default async function RootLayout({ children, params }: LayoutProps<"/[lang]">) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();

  return (
    <html lang={lang} className={`${display.variable} ${serif.variable} ${ui.variable} ${mono.variable}`}>
      <body>{children}</body>
    </html>
  );
}
