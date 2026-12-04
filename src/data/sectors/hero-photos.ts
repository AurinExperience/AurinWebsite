// Foto del hero de cada sector (Unsplash, licencia gratuita; el id de la foto va en el comentario), en gris con su luz
// en lima: la procesa scripts/hero-photos.mjs. img = medidas del archivo; fx = cómo se mueve la luz (MOTION en
// HeroLanding/fx.ts); el encuadre (object-position, centrado en la luz) está en HeroLanding.module.css.
export const SECTOR_PHOTOS = {
  'us-fertility-clinics': { img: [1600, 1066], fx: 'nursery' }, // photo-1481728236344-b5c828da9edf (eJwSOguD1rE, cuarto del bebé de noche, modo normal)
  'us-longevity-clinics': { img: [1600, 1066], fx: 'candle' }, // photo-1622076955753-088ed9e7127a
  'us-plastic-surgeons': { img: [1600, 1066], fx: 'breath' }, // photo-1593895648907-820e948a94d7
  'us-med-spas': { img: [1600, 1067], fx: 'candle' }, // photo-1528351655744-27cc30462816
  'ux-banca': { img: [1600, 1066], fx: 'neon' }, // photo-1630993094890-f7d47e9dcf56
  'ux-inversiones': { img: [1600, 1066], fx: 'breath' }, // photo-1630993094890-f7d47e9dcf56
  'ux-seguros': { img: [1600, 1066], fx: 'breath' }, // photo-1608410611393-923d09083765
  'agentes-seguros': { img: [1600, 1066], fx: 'breath' }, // photo-1637612242938-dfdd3ad8b665
  'contadores': { img: [1600, 900], fx: 'breath' }, // photo-1758520144864-fb42371d9e60
  'us-wealth-management': { img: [1600, 1069], fx: 'candle' }, // photo-1510851896000-498520af2236
  'us-private-equity': { img: [1600, 1066], fx: 'twinkle' }, // photo-1500632907344-a073709b2448
  'us-ux-wealthtech': { img: [1600, 1066], fx: 'breath' }, // photo-1779444480588-77001f36871b
  'desarrolladoras': { img: [1600, 1066], fx: 'twinkle' }, // photo-1594962661692-6fe20595a2f9
  'constructoras': { img: [1600, 1066], fx: 'twinkle' }, // photo-1685953055318-0080d30a4f67
  'arquitectos': { img: [1600, 1066], fx: 'candle' }, // photo-1523380262778-076eb862d38f
  'desarrollos-playa': { img: [1600, 900], fx: 'breath' }, // photo-1728722104881-773da8f4b7ea
  'parques-industriales': { img: [1600, 1066], fx: 'pulse' }, // photo-1685459143170-daa607810019
  'ux-proptech': { img: [1600, 1089], fx: 'candle' }, // photo-1746076782647-c29780073cc9
  'us-luxury-real-estate': { img: [1600, 1245], fx: 'breath' }, // photo-1748063578185-3d68121b11ff
  'us-luxury-home-builders': { img: [1600, 1066], fx: 'breath' }, // photo-1786859864972-fbae6f040d48
  'us-golf-communities': { img: [1600, 1066], fx: 'breath' }, // photo-1688487502503-ae289dcb0178
  'us-pool-builders': { img: [1600, 739], fx: 'flow' }, // photo-1577953898123-741bed2513c4
  'us-interior-designers': { img: [1600, 1200], fx: 'candle' }, // photo-1656345129661-53a0177189ce
  'energia-solar': { img: [1600, 1066], fx: 'breath' }, // photo-1659026603328-df031ea0077a
  'ux-energia': { img: [1600, 1066], fx: 'flow' }, // photo-1558725148-e95a6523628c
  'maquinaria': { img: [1600, 1086], fx: 'pulse' }, // photo-1635439318751-bb50558e5b19
  'autopartes': { img: [1600, 1068], fx: 'sheen' }, // photo-1588017530244-c57df911f73b (TLN3xVy3WVM, sin la marca del caliper)
  'blindadoras': { img: [1600, 1334], fx: 'headlights' }, // photo-1771261799195-466eb30d9669 (ODTM3tD-g5s, modo strict: lima solo en los LED; con margen negro arriba y abajo para que quepa entera)
  'ux-logistica': { img: [1600, 1066], fx: 'twinkle' }, // photo-1758976461860-1e9a132f4600
  'tecnologia-ti': { img: [1600, 1060], fx: 'neon' }, // photo-1484253292651-6e940b0a0e26
  'us-ux-ai-startups': { img: [1600, 1066], fx: 'neon' }, // photo-1534972195531-d756b9bfa9f2
  'ux-gobierno': { img: [1600, 1066], fx: 'breath' }, // photo-1676222523059-35d2776194eb (modo normal)
  'ux-ecommerce': { img: [1600, 905], fx: 'breath' }, // photo-1571524437639-2f76745813d7
  'ecommerce-shopify': { img: [1600, 1431], fx: 'flow' }, // photo-1702812650865-2c84572ffee2
  'ecommerce-woocommerce': { img: [1600, 1066], fx: 'breath' }, // photo-1543269664-7eef42226a21
  'ecommerce-prestashop': { img: [1600, 1066], fx: 'candle' }, // photo-1517547088966-a9e482a97f20 (modo normal)
  'franquicias': { img: [1600, 1066], fx: 'candle' }, // photo-1774277655100-133efa5495a5
  'us-nearshore': { img: [1600, 1066], fx: 'neon' }, // photo-1623479322729-28b25c16b011
  'us-ux-nearshore': { img: [1600, 1280], fx: 'breath' }, // photo-1610716632424-4d45990bcd48
  'us-executive-coaches': { img: [1600, 1066], fx: 'breath' }, // photo-1626125345510-4603468eedfb
  'galerias': { img: [1600, 1025], fx: 'breath' }, // photo-1761641062457-bc8603350eb0
  'congresos': { img: [1600, 1200], fx: 'pulse' }, // photo-1583482183620-f692113aafc3
  'salones-eventos': { img: [1600, 1066], fx: 'candle' }, // photo-1748551204300-f227d5af350f
  'bodas-destino': { img: [1600, 1068], fx: 'twinkle' }, // photo-1769230375941-55a7f556d7f1
  'us-art-galleries': { img: [1600, 1066], fx: 'breath' }, // photo-1586038314760-81ed2ee90326
  'us-wedding-planners': { img: [1600, 1066], fx: 'candle' }, // photo-1606772204068-dcd088ee171b
  'us-boutique-hotels': { img: [1600, 899], fx: 'candle' }, // photo-1770668891698-faed64274d4e
  'us-luxury-vacation-rentals': { img: [1600, 1066], fx: 'breath' }, // photo-1678889284769-b7dcbec1f082
  'us-yacht-charters': { img: [1600, 1066], fx: 'twinkle' }, // photo-1701608015198-74760bb9f4c5
  'agencias-viajes': { img: [1600, 1067], fx: 'flight' }, // photo-1521092375781-38696f9841fe (JOgQUlO6JXU, modo sky), sin la mano, el avión más chico, arriba a la derecha y con palmeras de photo-1576416819263-6cf913bead11 (iMRKdRT3ZZ0)
  'agroindustria': { img: [1600, 1067], fx: 'breath' }, // photo-1791395668487-f254f1d10273
  'alimentos-bebidas': { img: [1600, 1069], fx: 'candle' }, // photo-1618326492710-8860bcb2ae67 (ZqFdpC86D3Q)
  'cerveceras': { img: [1600, 1066], fx: 'sheen' }, // photo-1793015846124-c7bc7b039a85
  'concesionarias': { img: [1600, 1066], fx: 'pulse' }, // photo-1601026968712-b86b9329019f
  'cosmeticos': { img: [1600, 1067], fx: 'sheen' }, // photo-1633793566102-ee7793834059 (modo normal)
  'grupos-restauranteros': { img: [1600, 1066], fx: 'candle' }, // photo-1770816307862-fd9e4940e6b6
  'us-private-aviation': { img: [1600, 1200], fx: 'breath' }, // photo-1505155245898-1bafb3ebcdad
  'hoteles': { img: [1600, 1065], fx: 'candle' }, // photo-1790611180279-fe5a0c942797
  'joyerias': { img: [1600, 1066], fx: 'candle' }, // photo-1794567175644-13dc32d8aaba
  'marinas': { img: [1600, 1205], fx: 'twinkle' }, // photo-1653122687615-994e1444a29a
  'moda': { img: [1600, 1152], fx: 'breath' }, // photo-1762381692707-dc07a1d00203
  'mueblerias': { img: [1600, 1066], fx: 'candle' }, // photo-1783067081055-dd4c779fd3a9
  'spas': { img: [1600, 1066], fx: 'candle' }, // photo-1576287251622-0eb2f24ae759
  'suplementos': { img: [1600, 1066], fx: 'pulse' }, // photo-1605296867304-46d5465a13f1
  'us-equestrian': { img: [1600, 1066], fx: 'breath' }, // photo-1793670664661-e8b8d8b522db
  'us-food-brands': { img: [1600, 1067], fx: 'candle' }, // photo-1577106263724-2c8e03bfe9cf
  'us-home-automation': { img: [1600, 900], fx: 'pulse' }, // photo-1728721529009-bfaab6fcc8e6
  'us-luxury-brands': { img: [1600, 1066], fx: 'candle' }, // photo-1764779169348-353c6d99dbd0
  'us-luxury-car-dealers': { img: [1600, 1066], fx: 'pulse' }, // photo-1624392986824-50c4c2e44c27
  'us-private-clubs': { img: [1600, 1066], fx: 'candle' }, // photo-1793236823154-7827e36cca95
  'us-wineries': { img: [1600, 1066], fx: 'candle' }, // photo-1660815312836-4d774f5408b5
  'veterinarias': { img: [1600, 1067], fx: 'breath' }, // photo-1791395275751-4f1ca7daef4a
  'medicos': { img: [1600, 1081], fx: 'breath' }, // photo-1585586582321-508a6b8f37ab
  'hospitales': { img: [1600, 1049], fx: 'breath' }, // photo-1789009839397-2f2d3b02173a
  'fertilidad': { img: [1600, 1066], fx: 'breath' }, // photo-1566038674159-a1909e6da67b
  'oftalmologia': { img: [1600, 966], fx: 'breath' }, // photo-1788128498261-3ce317e68816
  'laboratorios': { img: [1600, 1066], fx: 'breath' }, // photo-1626788028820-6dbf557a5b90
  'farmaceuticas': { img: [1600, 1065], fx: 'sheen' }, // photo-1666902752583-c2e9b6174927
  'equipo-medico': { img: [1600, 1066], fx: 'breath' }, // photo-1579154491915-611e891d3a5b
  'turismo-medico': { img: [1600, 1066], fx: 'breath' }, // photo-1725693485717-dbf8eac577c6
  'estetica': { img: [1600, 1066], fx: 'breath' }, // photo-1586425254904-66e1576a340a
  'ux-healthcare': { img: [1600, 1196], fx: 'breath' }, // photo-1606738132449-e3590ddb6793
  'ux-healthtech': { img: [1600, 1066], fx: 'breath' }, // photo-1510717029971-27681a0e9da9
  'us-cosmetic-dentistry': { img: [1600, 1073], fx: 'breath' }, // photo-1744705468018-04929c448231
  'tequileras': { img: [1600, 1066], fx: 'breath' }, // photo-1648528538533-269fde2f9d07
  'us-concierge-medicine': { img: [1600, 1200], fx: 'breath' }, // photo-1785835945223-3567eb0a1679
} as const;
