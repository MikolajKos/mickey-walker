import createMDX from "@next/mdx";
import type { NextConfig } from "next";

const isDev = process.env.NODE_ENV === "development";

// Content-Security-Policy: lista źródeł, z których przeglądarka może ładować zasoby.
// Wszystko poza wymienionymi źródłami jest blokowane. Uzasadnienie każdej linii: SECURITY.md.
const csp = [
  "default-src 'self'",
  // 'unsafe-inline': Next wstawia do HTML skrypty inline potrzebne do hydratacji.
  // Bez nonce (który wymusza renderowanie dynamiczne) nie da się ich wpuścić inaczej.
  // 'unsafe-eval' tylko w trybie deweloperskim (React używa eval do debugowania).
  `script-src 'self' 'unsafe-inline'${isDev ? " 'unsafe-eval'" : ""}`,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' blob: data:",
  "font-src 'self'",
  "media-src 'self'",
  `connect-src 'self'${isDev ? " ws:" : ""}`,
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
  ...(isDev ? [] : ["upgrade-insecure-requests"]),
].join("; ");

const securityHeaders = [
  { key: "Content-Security-Policy", value: csp },
  // Wymusza HTTPS na 2 lata, także dla subdomen.
  { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains" },
  // Przeglądarka nie zgaduje typu pliku (ochrona przed podszywaniem się plików pod skrypty).
  { key: "X-Content-Type-Options", value: "nosniff" },
  // Strony nie da się osadzić w ramce (clickjacking). Starsza wersja frame-ancestors.
  { key: "X-Frame-Options", value: "DENY" },
  // Inne strony dostają tylko domenę, z której przyszedł użytkownik, bez pełnego adresu.
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  // Strona nie potrzebuje kamery, mikrofonu, lokalizacji itd., więc je wyłączamy.
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), payment=(), usb=(), browsing-topics=()" },
  // Izoluje okno strony od okien otwartych z innych domen.
  { key: "Cross-Origin-Opener-Policy", value: "same-origin" },
];

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  // Nie zdradzamy w nagłówkach, że strona stoi na Next.js.
  poweredByHeader: false,
  async headers() {
    return [{ source: "/:path*", headers: securityHeaders }];
  },
};

// MDX: pliki wpisów (content/**/*.mdx) kompilowane do komponentów Reacta przy buildzie.
const withMDX = createMDX({});

export default withMDX(nextConfig);
