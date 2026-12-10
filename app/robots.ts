import type { MetadataRoute } from "next";

// /robots.txt: wyszukiwarki mogą indeksować całą stronę i dostają adres mapy strony.
export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: "*", allow: "/" },
    sitemap: "https://mickeywalker.me/sitemap.xml",
  };
}
