// Gera public/sitemap.xml e public/robots.txt com o domínio de VITE_SITE_URL (roda antes do build).
import { writeFileSync, mkdirSync } from "node:fs";
const site = (process.env.VITE_SITE_URL || "https://SEU-DOMINIO.vercel.app").replace(/\/+$/, "");
mkdirSync("public", { recursive: true });
writeFileSync("public/sitemap.xml",
`<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url><loc>${site}/</loc><changefreq>weekly</changefreq><priority>1.0</priority></url>
</urlset>
`);
writeFileSync("public/robots.txt", `User-agent: *\nAllow: /\nDisallow: /admin\n\nSitemap: ${site}/sitemap.xml\n`);
console.log("SEO: sitemap.xml e robots.txt gerados para", site);
