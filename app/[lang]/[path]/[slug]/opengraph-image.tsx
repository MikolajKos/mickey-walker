// Obrazek do udostępniania (Open Graph), 1200×630: LinkedIn, Messenger, Slack itd. pokazują go
// automatycznie po wklejeniu linku do wpisu. Generowany przy buildzie dla każdego wpisu:
// w tle przyciemnione zdjęcie z meta.shareImage (albo okładka, gdy go nie ma), na pierwszym planie ścieżka, tytuł i data.

import { readFile } from "node:fs/promises";
import path from "node:path";
import { ImageResponse } from "next/og";
import { getDictionary } from "@/lib/dictionaries";
import { formatFullDate } from "@/lib/format";
import { hasLocale } from "@/lib/locales";
import { isPathId } from "@/lib/paths";
import { allPostParams, getDisplayPost, svgAspectRatio } from "@/lib/posts";

export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export const alt = "Mickey Walker";

const INK = "#f4efe8";
const TITLE_W = 760; // szerokość odręcznego tytułu na obrazku
const LOGO_H = 72; // wysokość logo w prawym dolnym rogu
const ACCENT = { experience: "#e9a05c", expand: "#5ec4b4", express: "#cf5a62" } as const;

export async function generateStaticParams() {
  return allPostParams();
}

// Odczyty z dysku (czcionka, okładka) w zapamiętywanej funkcji: przy Cache Components każdy odczyt
// plików musi być oznaczony "use cache", inaczej obrazka nie da się wygenerować statycznie.
// Zwracamy base64 (zwykły tekst), bo zapamiętać można tylko dane, które da się zserializować.
async function loadAssets(cover: string | undefined, titleImage: string | undefined): Promise<{ font: string; cover: string | null; title: string | null; logo: string }> {
  "use cache";
  const root = process.cwd();
  const font = (await readFile(path.join(root, "design/logo/fonts/ArchivoBlack-Regular.ttf"))).toString("base64");
  // Okładka z public/ (tylko JPG/PNG; generator nie obsługuje innych formatów).
  let coverUrl: string | null = null;
  if (cover && /\.(jpe?g|png)$/i.test(cover)) {
    const file = path.join(root, "public", cover);
    if (file.startsWith(path.join(root, "public") + path.sep)) {
      const type = cover.toLowerCase().endsWith(".png") ? "image/png" : "image/jpeg";
      coverUrl = `data:${type};base64,${(await readFile(file)).toString("base64")}`;
    }
  }
  // Odręczny tytuł (SVG z public/): biały i lekko pogrubiony konturem, żeby był czytelny na małym podglądzie.
  let titleUrl: string | null = null;
  if (titleImage && titleImage.endsWith(".svg")) {
    const file = path.join(root, "public", titleImage);
    if (file.startsWith(path.join(root, "public") + path.sep)) {
      const svg = (await readFile(file, "utf8"))
        .replaceAll("currentColor", INK)
        .replace("<path ", `<path stroke="${INK}" stroke-width="7" stroke-linejoin="round" `);
      titleUrl = `data:image/svg+xml;base64,${Buffer.from(svg).toString("base64")}`;
    }
  }
  // Logo (oko z napisem) w jasnym kolorze, bez ukrytej warstwy rzęs i atrybutów Inkscape.
  const logoSvg = (await readFile(path.join(root, "design/logo/logo.svg"), "utf8"))
    .replace(/<g id="lashes"[\s\S]*?<\/g>/, "")
    .replace(/\sinkscape:\w+="[^"]*"/g, "")
    .replace(/\sxmlns:inkscape="[^"]*"/, "")
    .replaceAll('"#000"', `"${INK}"`);
  const logo = `data:image/svg+xml;base64,${Buffer.from(logoSvg).toString("base64")}`;
  return { font, cover: coverUrl, title: titleUrl, logo };
}

// Cały obrazek generowany w zapamiętywanej funkcji ("use cache"), bo sam generator też wczytuje swoje zasoby.
// Wynik (PNG jako base64) liczony raz przy buildzie dla każdego wpisu.
async function renderPng(lang: string, pathId: string, slug: string): Promise<string> {
  "use cache";
  const post = hasLocale(lang) && isPathId(pathId) ? await getDisplayPost(lang, pathId, slug) : undefined;
  const assets = await loadAssets(post?.meta.shareImage ?? post?.meta.cover, post?.meta.titleImage);
  const font = Buffer.from(assets.font, "base64");

  // Nieistniejący wpis (np. pomocniczy "brak-wpisow"): sam napis Mickey Walker.
  if (!post || !hasLocale(lang) || !isPathId(pathId)) {
    return toBase64(new ImageResponse(
      (
        <div style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center", background: "#1e1c1a", color: "#f4efe8", fontSize: 72, fontFamily: "Archivo Black" }}>
          Mickey Walker
        </div>
      ),
      { ...size, fonts: [{ name: "Archivo Black", data: font, style: "normal", weight: 400 }] },
    ));
  }

  const dict = await getDictionary(lang);
  const cover = assets.cover;
  const title = post.meta.title;
  // Proporcje odręcznego tytułu z jego viewBox (długie tytuły dostają tę samą szerokość, niższą wysokość).
  const titleRatio = post.meta.titleImage ? await svgAspectRatio(post.meta.titleImage) : 4;
  const titleSize = title.length > 60 ? 56 : title.length > 36 ? 68 : 84;

  return toBase64(new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", position: "relative", background: "#1e1c1a" }}>
        {cover && (
          <img src={cover} alt="" width={1200} height={630} style={{ position: "absolute", inset: 0, objectFit: "cover", opacity: 0.35 }} />
        )}
        <div style={{ position: "absolute", inset: 0, background: "linear-gradient(180deg, rgba(20,18,16,0.25), rgba(20,18,16,0.85))" }} />
        <div style={{ position: "relative", display: "flex", flexDirection: "column", justifyContent: "flex-end", width: "100%", padding: "64px 72px" }}>
          <div style={{ fontSize: 30, color: ACCENT[pathId], fontFamily: "Archivo Black" }}>{dict.paths[pathId].label}</div>
          {assets.title ? (
            <img src={assets.title} alt="" width={TITLE_W} height={Math.round(TITLE_W / titleRatio)} style={{ marginTop: 22 }} />
          ) : (
            <div style={{ marginTop: 18, fontSize: titleSize, lineHeight: 1.05, color: "#f4efe8", fontFamily: "Archivo Black", letterSpacing: -1 }}>
              {title}
            </div>
          )}
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", marginTop: 36, fontSize: 26, color: "rgba(244,239,232,0.75)" }}>
            <span>{formatFullDate(post.meta.date, lang)}</span>
            <img src={assets.logo} alt="Mickey Walker" width={LOGO_H * (920 / 552)} height={LOGO_H} />
          </div>
        </div>
      </div>
    ),
    { ...size, fonts: [{ name: "Archivo Black", data: font, style: "normal", weight: 400 }] },
  ));
}

async function toBase64(response: Response): Promise<string> {
  return Buffer.from(await response.arrayBuffer()).toString("base64");
}

export default async function OpenGraphImage({ params }: { params: Promise<{ lang: string; path: string; slug: string }> }) {
  const { lang, path: pathId, slug } = await params;
  const png = Buffer.from(await renderPng(lang, pathId, slug), "base64");
  return new Response(png, { headers: { "Content-Type": contentType } });
}
