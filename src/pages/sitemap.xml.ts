import type { APIRoute } from 'astro';
import { addCacheTag } from '@vercel/functions';
import { CMS_CACHE_TAG } from '@/lib/cache';
import { PayloadAPI } from '@/lib/payload';
import { publishedLandings, landingPath } from '@/data/landings';
import { publishedSectors, sectorPath } from '@/data/sectors';
import { GUIDES, guidePath, guidesIndexPath } from '@/data/guides';

export const prerender = false;

interface SitemapEntry {
  loc: string;
  alternates: { hreflang: string; href: string }[];
  lastmod: string;
  priority: string;
  changefreq: string;
}

// Indexable static pages (ES + EN). Utility/transactional pages
// (appointment confirmation, 404, etc.) are intentionally excluded so they
// don't waste crawl budget or get flagged as thin content.
const staticPages = [
  { es: '/', en: '/en', priority: '1.0', changefreq: 'weekly' },
  { es: '/about', en: '/en/about', priority: '0.8', changefreq: 'monthly' },
  { es: '/services', en: '/en/services', priority: '0.8', changefreq: 'monthly' },
  { es: '/projects', en: '/en/projects', priority: '0.9', changefreq: 'weekly' },
  { es: '/contact', en: '/en/contact', priority: '0.7', changefreq: 'monthly' },
  { es: '/privacy', en: '/en/privacy', priority: '0.3', changefreq: 'yearly' },
  { es: '/terms', en: '/en/terms', priority: '0.3', changefreq: 'yearly' }
];

/*
 * Landings por ciudad. Se generan desde src/data/landings para que agregar una
 * ciudad no dependa de acordarse de volver a este archivo: una landing fuera
 * del sitemap se rastrea tarde y con menos prioridad.
 */
// Función y no constante: se evalúa en cada request, para que las landings con
// `publishAt` entren al sitemap el día que se publican aunque la función de
// Vercel siga caliente desde antes.
const landingPages = () => publishedLandings().map((landing) => ({
  es: landingPath(landing, 'es'),
  en: landingPath(landing, 'en'),
  priority: '0.9',
  changefreq: 'weekly',
  // Las programadas declaran su fecha de publicación: Google ve un lastmod nuevo
  // el día que aparecen, en vez de la fecha del último deploy.
  lastmod: landing.publishAt ? toW3C(new Date(landing.publishAt)) : BUILD_DATE,
}));

// Landings por sector: mismo trato que las de ciudad.
const sectorPages = () => publishedSectors().map((sector) => ({
  es: sectorPath(sector, 'es'),
  en: sectorPath(sector, 'en'),
  priority: '0.9',
  changefreq: 'weekly',
  lastmod: sector.publishAt ? toW3C(new Date(sector.publishAt)) : BUILD_DATE,
  // Las de EE. UU. son para angloparlantes: x-default al inglés, igual que en la página
  xDefault: sector.country === 'US' ? ('en' as const) : undefined,
}));

/*
 * Guías + su índice. Mismo motivo que las landings: la lista se deriva de los
 * datos para que publicar una guía no dependa de acordarse de este archivo.
 */
const guidePages = [
  { es: guidesIndexPath.es, en: guidesIndexPath.en, priority: '0.7', changefreq: 'monthly' },
  /* `lastmod` real de la guía: es el mismo valor que `dateModified` del Article,
     y una fecha de deploy que cambia sin que cambie el texto se ignora. */
  ...GUIDES.map((guide) => ({
    es: guidePath(guide, 'es'),
    en: guidePath(guide, 'en'),
    priority: '0.8',
    changefreq: 'monthly',
    lastmod: `${guide.updated}T00:00:00+00:00`,
  })),
];

const baseUrl = 'https://aurin.mx';

// W3C Datetime (ISO 8601, seconds precision, UTC) — the format the sitemaps.org
// protocol specifies for <lastmod>. e.g. 2026-07-01T12:34:56+00:00
const toW3C = (date: Date) => date.toISOString().replace(/\.\d{3}Z$/, '+00:00');

// Stable deploy-time value for static pages. Evaluated once per cold start
// (≈ deploy time) rather than per request, so lastmod isn't "always now"
// (which search engines distrust as a spam signal).
// Fecha del build (vite define en astro.config). Con la hora del arranque en frío,
// cada función nueva le decía a Google que las ~300 páginas habían cambiado.
// ponytail: una fecha para todo el sitio; por página si hace falta más precisión.
declare const __BUILD_DATE__: string;
const BUILD_DATE = toW3C(new Date(__BUILD_DATE__));

// Escape the 5 XML entities so a stray "&" in a slug can't break the whole feed.
const escapeXml = (value: string) =>
  value.replace(/[&<>"']/g, (c) =>
    ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&apos;' }[c]!)
  );

export const GET: APIRoute = async () => {
  await addCacheTag(CMS_CACHE_TAG); // lista proyectos: se purga al guardar en Payload
  const entries: SitemapEntry[] = [];

  // 1. Static pages with reciprocal hreflang alternates
  for (const page of [...staticPages, ...landingPages(), ...sectorPages(), ...guidePages]) {
    const esUrl = `${baseUrl}${page.es}`;
    const enUrl = `${baseUrl}${page.en}`;

    const alternates = [
      { hreflang: 'es', href: esUrl },
      { hreflang: 'en', href: enUrl },
      { hreflang: 'x-default', href: (page as { xDefault?: 'en' }).xDefault ? enUrl : esUrl }
    ];

    const lastmod = (page as { lastmod?: string }).lastmod ?? BUILD_DATE;

    entries.push({ loc: esUrl, alternates, lastmod, priority: page.priority, changefreq: page.changefreq });
    entries.push({ loc: enUrl, alternates, lastmod, priority: page.priority, changefreq: page.changefreq });
  }

  // 2. Dynamic projects from Payload, with cross-locale hreflang mappings
  try {
    const [projectsEs, projectsEn] = await Promise.all([
      PayloadAPI.getProjects('es'),
      PayloadAPI.getProjects('en')
    ]);

    const projectsMap = new Map<string, { es?: typeof projectsEs[0]; en?: typeof projectsEn[0] }>();

    for (const p of projectsEs) {
      projectsMap.set(p.id, { ...projectsMap.get(p.id), es: p });
    }
    for (const p of projectsEn) {
      projectsMap.set(p.id, { ...projectsMap.get(p.id), en: p });
    }

    for (const { es, en } of projectsMap.values()) {
      const lastmodDate = es?.updatedAt || en?.updatedAt;
      const lastmod = lastmodDate ? toW3C(new Date(lastmodDate)) : BUILD_DATE;

      // encodeURIComponent keeps the URL valid even if a CMS slug has spaces
      // or accents (e.g. "Fruit Academy" → "Fruit%20Academy").
      const esUrl = es ? `${baseUrl}/project/${encodeURIComponent(es.slug)}` : '';
      const enUrl = en ? `${baseUrl}/en/project/${encodeURIComponent(en.slug)}` : '';

      const alternates: { hreflang: string; href: string }[] = [];
      if (esUrl) alternates.push({ hreflang: 'es', href: esUrl });
      if (enUrl) alternates.push({ hreflang: 'en', href: enUrl });
      // x-default falls back to Spanish, or English if there's no Spanish version
      alternates.push({ hreflang: 'x-default', href: esUrl || enUrl });

      if (esUrl) entries.push({ loc: esUrl, alternates, lastmod, priority: '0.7', changefreq: 'monthly' });
      if (enUrl) entries.push({ loc: enUrl, alternates, lastmod, priority: '0.7', changefreq: 'monthly' });
    }
  } catch (error) {
    // Never fail the sitemap on a CMS hiccup — static pages still get served.
    console.error('❌ Error rendering dynamic projects in sitemap.xml:', error);
  }

  // 3. Build the XML (no blank lines, all URLs escaped)
  const urls = entries
    .map((entry) => {
      const links = entry.alternates
        .map((alt) => `    <xhtml:link rel="alternate" hreflang="${alt.hreflang}" href="${escapeXml(alt.href)}" />`)
        .join('\n');
      return [
        '  <url>',
        `    <loc>${escapeXml(entry.loc)}</loc>`,
        links,
        `    <lastmod>${entry.lastmod}</lastmod>`,
        `    <changefreq>${entry.changefreq}</changefreq>`,
        `    <priority>${entry.priority}</priority>`,
        '  </url>'
      ].join('\n');
    })
    .join('\n');

  // Sin hoja XSL: Chrome está quitando XSLT y avisaba en la página; a los buscadores no les sirve
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"
        xmlns:xhtml="http://www.w3.org/1999/xhtml"
        xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance"
        xsi:schemaLocation="http://www.sitemaps.org/schemas/sitemap/0.9 http://www.sitemaps.org/schemas/sitemap/0.9/sitemap.xsd">
${urls}
</urlset>`;

  return new Response(xml, {
    headers: {
      'Content-Type': 'application/xml; charset=utf-8',
      'Cache-Control': 'public, max-age=3600, s-maxage=3600, stale-while-revalidate=86400'
    }
  });
};
