import { defineConfig } from 'astro/config';
import react from '@astrojs/react';
import vercel from '@astrojs/vercel';

// https://astro.build/config
export default defineConfig({
  site: 'https://aurin.mx',
  output: 'server',
  /*
   * ISR: una sola copia global de cada página. El caché del CDN (s-maxage del
   * middleware) es por región y con tantas landings de poco tráfico acertaba ~6%:
   * casi cada visita o bot pagaba el SSR. Con ISR la página se genera una vez y
   * todas las regiones la leen de ahí. La etiqueta CMS_CACHE_TAG del middleware la
   * borra al guardar en Payload, y cada deploy empieza con caché nueva.
   * Expira a los 30 días (era 7, pero el s-maxage de 1 día del middleware lo anulaba): cada página pesa ~25 Write Units (8 KB c/u, por el
   * CSS inline) y con ~650 URLs rastreadas a diario el ISR gastaba ~5 mil Write
   * Units al día, casi el límite de Hobby. El contenido solo cambia con deploy o
   * Payload; lo único que espera la expiración es lo programado con `publishAt`
   * (enlaces entre landings y sitemap), y para eso el cron de /api/indexnow borra la caché el día que se publica.
   * Fuera: endpoints (/api, POST, formularios) y el preview del admin (borradores, no-store).
   */
  adapter: vercel({
    isr: {
      expiration: 2592000, // igual al s-maxage del middleware, que es el que Vercel aplica
      exclude: [/^\/(en\/)?(api|preview)(\/|$)/],
    },
  }),
  integrations: [react()],
  // Precompila la página al pasar el mouse sobre el link: el click ya la encuentra lista.
  prefetch: { prefetchAll: true, defaultStrategy: 'hover' },
  // /about/ y /about respondían 200 los dos: URLs duplicadas para Google. Con
  // 'never' la variante con barra redirige con 301 a la del canonical y el sitemap.
  trailingSlash: 'never',
  build: {
    /*
     * El CSS de una página salía en 4 archivos separados (tokens, Header+Footer,
     * MegaMenu, bloques de la página) y los cuatro bloquean el render: en móvil
     * eran ~1500 ms de round trips antes del primer pintado, con FCP = LCP = 2.9 s.
     * Inline los mete en el HTML, así que el render arranca con el primer byte.
     * Son ~13 KB gzip por página — dentro del presupuesto clásico de la primera
     * ventana de congestión, y estas landings viven de tráfico de anuncios (casi
     * todo primera visita), donde cachear el CSS aparte no compensa.
     */
    inlineStylesheets: 'always',
  },
  vite: {
    // Fecha del build para el lastmod del sitemap (antes era la del arranque en frío).
    define: { __BUILD_DATE__: JSON.stringify(new Date().toISOString()) },
    build: {
      assetsInlineLimit: 4096,
    },
  },
  /*
   * La landing de Monterrey vivió meses en /diseno-web-nuevo-leon. Sin este 301
   * esa URL cae en la ruta [ciudad], no encuentra la ciudad y termina en el home:
   * se pierde el historial de la URL vieja y Google lee el redirect masivo al
   * home como soft 404.
   */
  redirects: {
    '/diseno-web-nuevo-leon': { status: 301, destination: '/diseno-web-monterrey' },
    '/en/web-design-nuevo-leon': { status: 301, destination: '/en/web-design-monterrey' },
    // Rutas en español de la versión anterior del sitio: Search Console las sigue
    // rastreando como 404.
    '/servicios': { status: 301, destination: '/services' },
    '/contacto': { status: 301, destination: '/contact' },
    '/privacidad': { status: 301, destination: '/privacy' },
  },
  i18n: {
    defaultLocale: 'es',
    locales: ['es', 'en'],
    routing: {
      prefixDefaultLocale: false
    }
  },
});
