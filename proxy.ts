import { NextResponse, type NextRequest } from "next/server";
import { defaultLocale, hasLocale, locales, type Locale } from "@/lib/locales";

// Wybiera język z nagłówka przeglądarki, np. "pl-PL,pl;q=0.9,en;q=0.8".
// Przeglądarki wysyłają języki w kolejności preferencji, więc bierzemy pierwszy obsługiwany.
function preferredLocale(request: NextRequest): Locale {
  const header = request.headers.get("accept-language") ?? "";
  for (const part of header.split(",")) {
    const code = part.split(";")[0].trim().slice(0, 2).toLowerCase();
    if (hasLocale(code)) return code;
  }
  return defaultLocale;
}

// Uruchamia się przed renderowaniem strony. Adres bez języka przekierowujemy na adres z językiem.
export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const hasPrefix = locales.some(
    (locale) => pathname === `/${locale}` || pathname.startsWith(`/${locale}/`),
  );
  if (hasPrefix) return;

  request.nextUrl.pathname = `/${preferredLocale(request)}${pathname}`;
  return NextResponse.redirect(request.nextUrl);
}

export const config = {
  // Pomijamy wewnętrzne ścieżki Next (/_next) i pliki z rozszerzeniem (obrazy, favicon).
  matcher: ["/((?!_next|.*\\..*).*)"],
};
