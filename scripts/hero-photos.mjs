// Pasa cada foto a gris con su luz en lima (mismo formato que las de aurin.consulting: b = gris, r/g suben hacia lima
// donde hay luz). Uso: node scripts/hero-photos.mjs <picks.txt: sector id-unsplash fx [normal|soft|strict|night|sky|mono]> <dir de jpg> <dir de salida> [ids,separados]  → escribe <id>.avif, <id>-m.avif y meta.json
import sharp from 'sharp';
import { readFileSync, writeFileSync } from 'node:fs';
const [picks, raw, out] = process.argv.slice(2);
const only = process.argv[5]?.split(',');
const LIME = [0.816, 0.875];
const ss = (a, b, x) => { const t = Math.min(Math.max((x - a) / (b - a), 0), 1); return t * t * (3 - 2 * t); };
const meta = {};
try { Object.assign(meta, JSON.parse(readFileSync(`${out}/meta.json`, 'utf8'))); } catch {}
for (const line of readFileSync(picks, 'utf8').trim().split('\n')) {
  const [id, , fx, mode = 'normal'] = line.split(/\s+/);
  const gamma = mode === 'sky' ? 1.6 : mode === 'mono' ? 2.2 : mode === 'night' ? 2.1 : mode === 'strict' ? 1.5 : mode === 'soft' ? 1.0 : 1.3;
  if (only && !only.includes(id)) continue;
  const { data, info } = await sharp(`${raw}/${id}.jpg`).resize({ width: 2000, withoutEnlargement: true }).removeAlpha().raw().toBuffer({ resolveWithObject: true });
  // El color (de dónde sale el lima) se lee de una copia suavizada: el JPEG guarda el color en bloques de 8–16 px y,
  // leído tal cual, el lima salía en cuadros (se veía pixelado). La luminancia sí va nítida
  const soft = await sharp(`${raw}/${id}.jpg`).resize({ width: 2000, withoutEnlargement: true }).removeAlpha().blur(3).raw().toBuffer();
  // sky: lo más oscuro alrededor de cada pixel; junto a una silueta (avión, mano) es oscuro y ese borde no es estrella
  // (mínimo en 9×9, en dos pasadas: el erode de sharp no da el mínimo en fotos con grises)
  let ero;
  if (mode === 'sky') {
    const g = await sharp(`${raw}/${id}.jpg`).resize({ width: 2000, withoutEnlargement: true }).removeAlpha().greyscale().toColourspace('b-w').raw().toBuffer();
    const w = info.width, h = info.height, R = 4, tmp = new Uint8Array(g.length);
    ero = new Uint8Array(g.length);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      let v = 255; for (let k = Math.max(0, x - R); k <= Math.min(w - 1, x + R); k++) v = Math.min(v, g[y * w + k]);
      tmp[y * w + x] = v;
    }
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      let v = 255; for (let k = Math.max(0, y - R); k <= Math.min(h - 1, y + R); k++) v = Math.min(v, tmp[k * w + x]);
      ero[y * w + x] = v;
    }
  }
  const px = Buffer.alloc(data.length);
  let cx = 0, cy = 0, cw = 0, lit = 0;
  for (let i = 0, p = 0; i < data.length; i += 3, p++) {
    const r = data[i] / 255, g = data[i + 1] / 255, b = data[i + 2] / 255;
    const Y = 0.2126 * r + 0.7152 * g + 0.0722 * b;
    const sr = soft[i] / 255, sg = soft[i + 1] / 255, sb = soft[i + 2] / 255;
    const V = Math.max(sr, sg, sb), S = V ? (V - Math.min(sr, sg, sb)) / V : 0;
    const Ys = 0.2126 * sr + 0.7152 * sg + 0.0722 * sb;
    // Luz = lo de color intenso y claro (lámparas, pantallas, neón, sol) o lo casi blanco
    // strict: cielos y campos enteros de color, solo lo más intenso; soft: fotos sin color, la luz que roza en lima
    // mono: atardeceres y escenas con color en todo el cielo: todo gris y oscuro, sin lima (el lima lo pone el efecto)
    // sky: cielo de noche, las estrellas (lo que brilla más que su alrededor) y el resplandor de color del atardecer
    const m = mode === 'mono' ? 0
      : mode === 'sky' ? Math.min(1, ss(0.3, 0.65, S) * ss(0.25, 0.55, Ys) + ss(0.06, 0.2, Y - Ys) * ss(0.1, 0.16, ero[p] / 255))
      : mode === 'strict' || mode === 'night' ? Math.min(1, ss(0.45, 0.85, S * V) * ss(0.35, 0.7, Ys) + ss(0.9, 0.99, Ys))
      : Math.min(1, ss(0.22, 0.6, S * V) * ss(0.12, 0.4, Ys) + ss(0.72, 0.97, Ys) + (mode === 'soft' ? ss(0.35, 0.8, Ys) * 0.85 : 0));
    const Yd = Math.pow(Y, +gamma) * 0.92;
    const Vl = Math.min(1, Math.pow(Y, 0.8) * 1.05);
    px[i] = Math.round(255 * (Yd + (LIME[0] * Vl - Yd) * m));
    px[i + 1] = Math.round(255 * (Yd + (LIME[1] * Vl - Yd) * m));
    px[i + 2] = Math.round(255 * Yd * (1 - 0.65 * m));
    const w = m * Y;
    if (w > 0.05) { const x = p % info.width, y = Math.floor(p / info.width); cx += x * w; cy += y * w; cw += w; lit++; }
  }
  const img = sharp(px, { raw: { width: info.width, height: info.height, channels: 3 } });
  // Tope de peso (es la imagen del LCP): baja la calidad hasta caber
  const fit = async (width, max, file) => {
    for (let q = 62; ; q -= 6) {
      const buf = await img.clone().resize({ width }).avif({ quality: q, effort: 5, chromaSubsampling: '4:4:4' }).toBuffer();
      if (buf.length <= max || q <= 32) return writeFileSync(file, buf);
    }
  };
  await fit(1600, 90_000, `${out}/${id}.avif`);
  await fit(900, 40_000, `${out}/${id}-m.avif`);
  await img.clone().resize({ width: 400 }).jpeg({ quality: 70 }).toFile(`${out}/${id}.thumb.jpg`);
  const pos = cw ? [Math.round(100 * cx / cw / info.width), Math.round(100 * cy / cw / info.height)] : [70, 50];
  meta[id] = { img: [1600, Math.round(info.height * 1600 / info.width)], fx, pos, lit: +(100 * lit / (info.width * info.height)).toFixed(1) };
  console.log(id, info.width + 'x' + info.height, fx, 'luz', meta[id].lit + '%', 'pos', pos.join(','));
}
writeFileSync(`${out}/meta.json`, JSON.stringify(meta, null, 1));
