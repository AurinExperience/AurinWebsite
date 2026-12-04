import { SECTOR_PHOTOS } from './hero-photos';
import type { Lang, LandingCopy, ProofProjectId } from '@/data/landings';
import { isPublished } from '@/data/landings';
import { medicos } from './medicos';
// Programados de 4 en 4 con `publishAt` (como las landings por estado): se
// revisan en `npm run dev` y se publican solos en su fecha.
import { dentistas } from './dentistas';
import { estetica } from './estetica';
import { inmobiliarias } from './inmobiliarias';
import { arquitectos } from './arquitectos';
import { constructoras } from './constructoras';
import { contadores } from './contadores';
import { hoteles } from './hoteles';
import { veterinarias } from './veterinarias';
import { uxFintech } from './ux-fintech';
import { uxSaas } from './ux-saas';
import { uxHealthtech } from './ux-healthtech';
import { uxBanca } from './ux-banca';
import { uxHealthcare } from './ux-healthcare';
import { uxGobierno } from './ux-gobierno';
import { uxSeguros } from './ux-seguros';
import { uxInversiones } from './ux-inversiones';
import { uxEcommerce } from './ux-ecommerce';
import { uxLogistica } from './ux-logistica';
import { uxEnergia } from './ux-energia';
import { uxProptech } from './ux-proptech';
import { uxTurismo } from './ux-turismo';
import { concesionarias } from './concesionarias';
import { hospitales } from './hospitales';
import { laboratorios } from './laboratorios';
import { agentesSeguros } from './agentes-seguros';
import { consultoras } from './consultoras';
import { salonesEventos } from './salones-eventos';
import { joyerias } from './joyerias';
import { energiaSolar } from './energia-solar';
import { agroindustria } from './agroindustria';
import { franquicias } from './franquicias';
import { agenciasViajes } from './agencias-viajes';
// Estados Unidos (country: 'US'): clientes estadounidenses de alto nivel, 4 por día.
import { usNearshore } from './us-nearshore';
import { usUxNearshore } from './us-ux-nearshore';
import { usLuxuryRealEstate } from './us-luxury-real-estate';
import { usPlasticSurgeons } from './us-plastic-surgeons';
import { usMedSpas } from './us-med-spas';
import { usWealthManagement } from './us-wealth-management';
import { usUxAiStartups } from './us-ux-ai-startups';
import { usLuxuryHomeBuilders } from './us-luxury-home-builders';
import { usInteriorDesigners } from './us-interior-designers';
import { usBoutiqueHotels } from './us-boutique-hotels';
import { usWineries } from './us-wineries';
import { usConciergeMedicine } from './us-concierge-medicine';
import { usPrivateEquity } from './us-private-equity';
import { usUxWealthtech } from './us-ux-wealthtech';
import { usLuxuryBrands } from './us-luxury-brands';
import { usPrivateClubs } from './us-private-clubs';
import { usYachtCharters } from './us-yacht-charters';
import { usLuxuryVacationRentals } from './us-luxury-vacation-rentals';
import { usLongevityClinics } from './us-longevity-clinics';
import { usPrivateAviation } from './us-private-aviation';
// Tanda 2026-10-26 en adelante: 4 por día, México y EE. UU. mezclados
import { desarrolladoras } from './desarrolladoras';
import { tequileras } from './tequileras';
import { congresos } from './congresos';
import { usFertilityClinics } from './us-fertility-clinics';
import { parquesIndustriales } from './parques-industriales';
import { manufactura } from './manufactura';
import { desarrollosPlaya } from './desarrollos-playa';
import { usCosmeticDentistry } from './us-cosmetic-dentistry';
import { alimentosBebidas } from './alimentos-bebidas';
import { gruposRestauranteros } from './grupos-restauranteros';
import { farmaceuticas } from './farmaceuticas';
import { usPoolBuilders } from './us-pool-builders';
import { cosmeticos } from './cosmeticos';
import { fertilidad } from './fertilidad';
import { turismoMedico } from './turismo-medico';
import { usArtGalleries } from './us-art-galleries';
import { bodasDestino } from './bodas-destino';
import { maquinaria } from './maquinaria';
import { equipoMedico } from './equipo-medico';
import { usHomeAutomation } from './us-home-automation';
import { mueblerias } from './mueblerias';
import { moda } from './moda';
import { blindadoras } from './blindadoras';
import { usLuxuryCarDealers } from './us-luxury-car-dealers';
import { tecnologiaTi } from './tecnologia-ti';
import { productoras } from './productoras';
import { marinas } from './marinas';
import { usEquestrian } from './us-equestrian';
import { spas } from './spas';
import { galerias } from './galerias';
import { fundaciones } from './fundaciones';
import { usWeddingPlanners } from './us-wedding-planners';
import { autopartes } from './autopartes';
import { suplementos } from './suplementos';
import { cerveceras } from './cerveceras';
import { usExecutiveCoaches } from './us-executive-coaches';
import { oftalmologia } from './oftalmologia';
import { usFoodBrands } from './us-food-brands';
import { usGolfCommunities } from './us-golf-communities';
// Tiendas en línea por plataforma (service: 'ecommerce')
import { ecommerceShopify } from './ecommerce-shopify';
import { ecommerceWoocommerce } from './ecommerce-woocommerce';
import { ecommercePrestashop } from './ecommerce-prestashop';

/**
 * Landings de diseño web por SECTOR ("diseño web para médicos"). Son la otra
 * mitad del cluster comercial: las landings por estado responden "dónde", estas
 * responden "para quién".
 *
 * Mismo contrato que src/data/landings: lista cerrada, un archivo por sector y
 * `status`/`publishAt` para soltarlas de a una. Comparten el copy (LandingCopy)
 * y los bloques de las landings por ciudad; lo que no tienen es geografía.
 *
 * Tres servicios, tres rutas, porque la URL contiene la búsqueda:
 * - web:  /diseno-web-para-medicos (comparte ruta con las ciudades; no chocan
 *   porque todos los slugs de sector empiezan con "para-" / "for-").
 * - uxui: /diseno-ux-ui-para-fintech (productos digitales: apps y plataformas).
 * - ecommerce: /desarrollo-ecommerce-shopify (tiendas en línea por plataforma).
 */
export type SectorService = 'web' | 'uxui' | 'ecommerce';

export interface Sector {
  id: string;
  /** Qué se vende en la página. Sin valor = diseño web. */
  service?: SectorService;
  /**
   * Para clientes de qué país. 'US' = empresas estadounidenses de alto nivel
   * (estudio nearshore): sin WhatsApp ni teléfono +52 en inglés, schema para
   * Estados Unidos y enlaces solo entre sectores del mismo país. Sin valor = MX.
   */
  country?: 'MX' | 'US';
  status: 'live' | 'draft';
  publishAt?: string;
  /** Segmento de URL tras el prefijo del servicio (ver PREFIX). */
  slug: Record<Lang, string>;
  /** Nombre corto para listas ("Médicos y consultorios"). */
  name: Record<Lang, string>;
  /** Proyectos reales del CMS del mismo sector o uno cercano. */
  proof: ProofProjectId[];
  /** Textos propios del formulario de cotización (el diseño es el de siempre). */
  lead?: Record<Lang, { heading: string; description: string; messagePlaceholder: string }>;
  copy: Record<Lang, LandingCopy>;
}

const ALL_SECTORS: Sector[] = [
  medicos,
  // 2026-10-14
  dentistas,
  estetica,
  inmobiliarias,
  arquitectos,
  // 2026-10-15
  constructoras,
  contadores,
  hoteles,
  veterinarias,
  // 2026-10-16
  uxFintech,
  uxSaas,
  uxHealthtech,
  uxBanca,
  // 2026-10-17
  uxHealthcare,
  uxGobierno,
  uxSeguros,
  uxInversiones,
  // 2026-10-18
  uxEcommerce,
  uxLogistica,
  uxEnergia,
  uxProptech,
  // 2026-10-19
  uxTurismo,
  concesionarias,
  hospitales,
  laboratorios,
  // 2026-10-20
  agentesSeguros,
  consultoras,
  salonesEventos,
  joyerias,
  // 2026-10-21
  energiaSolar,
  agroindustria,
  franquicias,
  agenciasViajes,
  // Estados Unidos (country: 'US'), solo se enlazan entre ellas
  // 2026-10-21
  usNearshore,
  usUxNearshore,
  usLuxuryRealEstate,
  usPlasticSurgeons,
  // 2026-10-22
  usMedSpas,
  usWealthManagement,
  usUxAiStartups,
  usLuxuryHomeBuilders,
  // 2026-10-23
  usInteriorDesigners,
  usBoutiqueHotels,
  usWineries,
  usConciergeMedicine,
  // 2026-10-24
  usPrivateEquity,
  usUxWealthtech,
  usLuxuryBrands,
  usPrivateClubs,
  // 2026-10-25
  usYachtCharters,
  usLuxuryVacationRentals,
  usLongevityClinics,
  usPrivateAviation,
  // 2026-10-26
  desarrolladoras,
  tequileras,
  congresos,
  usFertilityClinics,
  // 2026-10-27
  parquesIndustriales,
  manufactura,
  desarrollosPlaya,
  usCosmeticDentistry,
  // 2026-10-28
  alimentosBebidas,
  gruposRestauranteros,
  farmaceuticas,
  usPoolBuilders,
  // 2026-10-29
  cosmeticos,
  fertilidad,
  turismoMedico,
  usArtGalleries,
  // 2026-10-30
  bodasDestino,
  maquinaria,
  equipoMedico,
  usHomeAutomation,
  // 2026-10-31
  mueblerias,
  moda,
  blindadoras,
  usLuxuryCarDealers,
  // 2026-11-01
  tecnologiaTi,
  productoras,
  marinas,
  usEquestrian,
  // 2026-11-02
  spas,
  galerias,
  fundaciones,
  usWeddingPlanners,
  // 2026-11-03
  autopartes,
  suplementos,
  cerveceras,
  usExecutiveCoaches,
  // 2026-11-04
  oftalmologia,
  usFoodBrands,
  usGolfCommunities,
  // Tiendas en línea por plataforma
  ecommerceShopify,
  ecommerceWoocommerce,
  ecommercePrestashop,
];

/** Misma regla que las landings (incluye ver borradores en `npm run dev`). */
export function publishedSectors(): Sector[] {
  return ALL_SECTORS.filter((s) => isPublished(s));
}

const PREFIX: Record<SectorService, Record<Lang, string>> = {
  web: { es: '/diseno-web-', en: '/en/web-design-' },
  uxui: { es: '/diseno-ux-ui-', en: '/en/ux-ui-design-' },
  ecommerce: { es: '/desarrollo-ecommerce-', en: '/en/ecommerce-development-' },
};

export const sectorService = (sector: Sector): SectorService => sector.service ?? 'web';

/** Los demás sectores publicados del mismo país, para el bloque de enlaces del final. */
export function siblingSectors(current: Sector): Sector[] {
  const country = current.country ?? 'MX';
  return publishedSectors().filter((s) => s.id !== current.id && (s.country ?? 'MX') === country);
}

export function sectorPath(sector: Sector, lang: Lang): string {
  return `${PREFIX[sectorService(sector)][lang]}${sector.slug[lang]}`;
}

/** Solo busca entre los sectores del servicio de la ruta: cada URL existe una sola vez. */
export function findSector(
  slug: string | undefined,
  lang: Lang,
  service: SectorService = 'web'
): Sector | undefined {
  if (!slug) return undefined;
  return publishedSectors().find((sector) => sectorService(sector) === service && sector.slug[lang] === slug);
}

/** Pares ES/EN para `slugExceptions` de i18n/utils, igual que las landings. */
export const sectorSlugPairs: Record<string, { es: string; en: string }> = Object.fromEntries(
  ALL_SECTORS.flatMap((sector) => {
    const pair = { es: sectorPath(sector, 'es'), en: sectorPath(sector, 'en') };
    return [
      [pair.es, pair],
      [pair.en, pair],
    ];
  })
);


// Foto del hero (public/img/hero, en gris con su luz en lima). Las fotos hechas a mano para aurin.consulting (con su efecto de luz propio) van en el sector que mejor retratan;
// los demás sectores tienen la suya (SECTOR_PHOTOS). Ciudades: el faro.
const HANDMADE: Record<string, HeroPhoto> = {
  dentistas: 'ind-healthcare',
  'ux-fintech': 'ind-fintech',
  inmobiliarias: 'ind-real-estate',
  manufactura: 'ind-energy',
  'ux-saas': 'ind-software',
  consultoras: 'ind-agencies',
  productoras: 'ind-culture',
  fundaciones: 'ind-nonprofits',
  'ux-turismo': 'ind-tourism',
};

export type HeroPhoto =
  | 'arch' | 'st-beacon' | 'ind-healthcare' | 'ind-fintech' | 'ind-real-estate' | 'ind-energy'
  | 'ind-software' | 'ind-agencies' | 'ind-culture' | 'ind-nonprofits' | 'ind-tourism'
  | keyof typeof SECTOR_PHOTOS;

export function sectorPhoto(id: string): HeroPhoto {
  return HANDMADE[id] ?? (id in SECTOR_PHOTOS ? (id as keyof typeof SECTOR_PHOTOS) : 'arch');
}
