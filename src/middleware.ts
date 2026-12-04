import { defineMiddleware } from 'astro:middleware';
import { addCacheTag } from '@vercel/functions';
import { CMS_CACHE_TAG } from '@/lib/cache';

/*
 * Cache del CDN para las páginas HTML. Sin esto cada visita (y cada bot) paga
 * el SSR, y la primera tras un rato paga además el arranque en frío de la
 * función: ~4.5 s en el home, justo lo que ve un crawler que llega de a una.
 *
 * Sin `Vary` por país: una sola copia por página para todos los visitantes.
 * Las páginas llevan la etiqueta CMS_CACHE_TAG: Payload avisa a /api/revalidate
 * al guardar y se borran del CDN al instante. s-maxage es solo el respaldo por
 * si un aviso falla. Era 60 s, pero con el tráfico real casi todas las visitas
 * llegaban con la copia vencida (10% de caché en el CDN): cada una pagaba el SSR
 * y una llamada a Payload, y entre los dos gastaban casi todo el CPU de Vercel.
 * Un deploy nuevo también vacía la caché.
 */
export const onRequest = defineMiddleware(async (context, next) => {
  const response = await next();
  const isHtml = response.headers.get('content-type')?.includes('text/html');

  if (
    context.request.method === 'GET' &&
    response.status === 200 &&
    isHtml &&
    !context.url.pathname.startsWith('/api/') &&
    !response.headers.has('cache-control')
  ) {
    // Con ISR este s-maxage es el que manda (no el `expiration` de astro.config): con 1 día cada
    // página vencía a diario y se reescribía (~30 Write Units c/u, ~5 mil al día, el límite de Hobby).
    // 30 días: el contenido solo cambia con deploy, Payload (borra por etiqueta) o el cron de publishAt.
    response.headers.set('Cache-Control', 'public, max-age=0, s-maxage=2592000, stale-while-revalidate=86400');
    await addCacheTag(CMS_CACHE_TAG); // fuera de Vercel no hace nada
  }

  return response;
});
