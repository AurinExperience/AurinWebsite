/**
 * La luz en movimiento del hero (shader de HeroState de aurin.consulting, copiado tal cual). Se importa
 * diferido desde HeroLanding: compilar el shader mientras la página carga costaba ~200 ms de TBT.
 */
  import { gpuContext, setup } from '@/lib/webgl';


  // Las medidas de la foto (PHOTOS en el frontmatter); el hero está en toda página que carga este script.
  const { img: IMG, lamp: LAMP, beam: BEAM, fx: FX } = JSON.parse(
    document.querySelector<HTMLElement>('[data-photo]')!.dataset.photo!,
  );

  const COMMON = `
    precision highp float;
    uniform sampler2D img;
    uniform vec2 r, s, off, texel, tgt;
    uniform vec3 cur;
    uniform float t;

    const vec2 IMG = vec2(${IMG[0]}., ${IMG[1]}.);
    const vec3 LIME = vec3(.816, .875, 0.);

    float h21(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
    float noise(vec2 p) {
      vec2 i = floor(p), f = fract(p);
      f = f * f * (3. - 2. * f);
      return mix(mix(h21(i), h21(i + vec2(1, 0)), f.x), mix(h21(i + vec2(0, 1)), h21(i + vec2(1, 1)), f.x), f.y);
    }
    // Estrella: cuánto brilla un punto sobre su alrededor (bg = el cielo de alrededor). Junto a una silueta oscura
    // (avión, palmeras) no cuenta: el borde de la silueta no es una estrella
    float starAt(vec2 u, vec2 o, out vec3 bg) {
      vec3 a = texture2D(img, u + vec2(o.x, 0.)).rgb, b = texture2D(img, u - vec2(o.x, 0.)).rgb;
      vec3 c = texture2D(img, u + vec2(0., o.y)).rgb, d = texture2D(img, u - vec2(0., o.y)).rgb;
      bg = (a + b + c + d) * .25;
      return smoothstep(.03, .15, dot(texture2D(img, u).rgb - bg, vec3(.2126, .7152, .0722)))
           * smoothstep(.09, .16, min(min(a.b, b.b), min(c.b, d.b)));
    }
    float fbm(vec2 p) {
      float v = 0., a = .5;
      for (int i = 0; i < 4; i++) { v += a * noise(p); p *= 2.03; a *= .5; }
      return v;
    }`;

  // Industrias: la luz lima de la foto se mueve según la foto (FX), siempre poco: es luz real, no un efecto encima
  const MOTION = {
    // Pulsos que corren hacia la derecha (pistas de un circuito, estelas, líneas de luz)
    flow: 'float m = .75 + .5 * noise(vec2(ip.x / 110. - t * 1.4, ip.y / 26.));',
    // Una llama: dos ritmos de ruido, suaves (una vela sin viento casi no parpadea)
    flame: 'float m = .9 + .12 * noise(vec2(t * 3., 1.)) + .04 * noise(vec2(t * 11., 5.));',
    // Luces que titilan a saltos, cada una a su ritmo
    twinkle: 'float m = .7 + .6 * noise(vec2(h21(floor(ip / 7.)) * 97., t * 1.6));',
    // Velas y fuego: titila suave, a dos ritmos
    candle: 'float m = .88 + .14 * noise(vec2(t * 3., 1.)) + .05 * noise(vec2(t * 9., 5.));',
    // Neón: casi fijo, con un parpadeo corto de vez en cuando
    neon: 'float m = .95 - .45 * step(.93, noise(vec2(t * 2.2, 8.))) + .04 * noise(vec2(t * 14., 2.));',
    // Monitor de signos vitales: late como un pulso
    pulse: 'float m = .82 + .28 * pow(.5 + .5 * sin(t * 2.4), 6.);',
    // Avión de noche: el resplandor del atardecer respira despacio (las estrellas titilan y giran, y las luces del
    // avión, en AFTER; con twinkle el resplandor salía en cuadros)
    flight: 'float m = .9 + .15 * noise(vec2(t * .5, 1.));',
    // Pieza en estudio: la luz respira despacio (el brillo que cruza el metal va en AFTER)
    sheen: 'float m = .9 + .15 * noise(vec2(t * .5, 1.));',
    // Cuarto del bebé: las estrellas proyectadas se encienden y apagan despacio, como un proyector que gira (la lamparita va en AFTER)
    nursery: 'float m = .7 + .55 * noise(vec2(ip.x / 90. - t * .3, ip.y / 90. + t * .1));',
    // Faros: casi fijos, respiran apenas (el halo y el reflejo de la carrocería van en AFTER)
    headlights: 'float m = .94 + .08 * noise(vec2(t * .4, 2.));',
    // Respira despacio
    breath: 'float m = .9 + .15 * noise(vec2(t * .5, 1.));',
    // La lámpara frontal: casi fija, con un temblor mínimo
    headlamp: 'float m = .95 + .08 * noise(vec2(t * .8, 3.));',
    // El atardecer respira despacio
    dusk: 'float m = .88 + .18 * noise(vec2(t * .3, 7.));',
    // El chip late despacio (dos tiempos, como un pulso)
    card: 'float m = .8 + .3 * pow(.5 + .5 * sin(t * 1.6), 3.);',
    // La estatua respira más vivo que breath
    liberty: 'float m = .9 + .18 * noise(vec2(t * 1.3, 2.));',
    // La luz de detrás del monitor respira como breath (el código y el teclado van en AFTER)
    code: 'float m = .9 + .15 * noise(vec2(t * .5, 1.));',
    // El faro: la luz respira apenas
    beacon: 'float m = .94 + .08 * noise(vec2(t * .6, 3.));',
    // La corona de la torre respira despacio
    skyline: 'float m = .9 + .12 * noise(vec2(t * .4, 4.));',
    // El reflector: casi fijo
    stage: 'float m = .92 + .12 * noise(vec2(t * .6, 6.));',
    // El arco de soldar chisporrotea: su luz en el humo sube y baja a saltos, irregular
    weld: 'float m = .86 + .2 * noise(vec2(t * 13., 4.)) + .08 * noise(vec2(t * 37., 9.));',
  };
  // Faro: contorno del cerro y del terreno (px de la foto, cada 1/48 del ancho), medido en la foto. Si cambias la foto, recalcúlalo
  const HILL = [1200, 1200, 1195, 1195, 1195, 1187, 1186, 1173, 1172, 1141, 1131, 1120, 1113, 1112, 1108, 1103, 1104, 1109, 1108, 1112,
    1115, 1119, 1140, 1148, 1169, 1173, 1177, 1183, 1186, 1182, 1175, 1170, 1158, 1153, 1125, 1153, 1149, 1152, 1151, 1148, 1142, 1141,
    1139, 1138, 1144, 1160, 1180, 1195, 1200];
  // Lo que se suma encima de la foto, por fx
  const AFTER = {
    nursery: `
      // La lamparita de la cuna (medida en la foto) respira despacio, como una luz de noche
      vec2 L = (ip - vec2(.50, .38) * IMG) / IMG.x;
      c += mix(LIME, vec3(1., 1., .9), .3) * exp(-dot(L, L) * 40.) * (.05 + .04 * noise(vec2(t * .35, 7.)));`,
    headlights: `
      // Cada faro (medido en la foto) con su halo suave, como el de la foto antes de pasarla a gris, y cada 10 s un
      // reflejo que recorre las líneas claras de la carrocería. Poco: la camioneta se queda en la sombra
      vec2 fa = (ip - vec2(.2754, .4555) * IMG) * vec2(1., 1.5), fb = (ip - vec2(.7175, .4555) * IMG) * vec2(1., 1.5);
      float halo = exp(-length(fa) / 60.) + exp(-length(fb) / 60.);
      c += mix(LIME, vec3(1., 1., .9), .35) * halo * .13 * (.92 + .08 * noise(vec2(t * .4, 2.)));
      float sweep = (ip.x - ip.y * .2) / IMG.x - (fract(t / 10.) * 1.6 - .3);
      c += mix(LIME, vec3(1., 1., .92), .6) * exp(-sweep * sweep / .003) * smoothstep(.1, .3, p.b) * .16;`,
    sheen: `
      // Como la luz de un estudio que se refleja al girar la pieza: cada 9 s un brillo suave cruza en diagonal, solo
      // sobre lo metálico y claro (caliper, birlos, disco); el fondo oscuro no se entera. Poco: que parezca la foto
      float sweep = (ip.x + ip.y * .35) / IMG.x - (fract(t / 9.) * 1.7 - .35);
      float glint = exp(-sweep * sweep / .004) * smoothstep(.22, .55, p.b);
      c += mix(LIME, vec3(1., 1., .92), .5) * glint * .2;`,
    flight: `
      // Las palmeras (abajo, desde el 53% del alto) se mecen con el viento: la foto se lee corrida de lado, más arriba
      // (las coronas) que abajo (la base del tronco, fija). Un vaivén lento con ráfagas, cada palmera a su ritmo (por x),
      // y las hojas se agitan un poco en la corona. El cielo de atrás es liso: correrlo no se nota
      float py = ip.y / IMG.y;
      float bend = smoothstep(1.02, .6, py) * smoothstep(.49, .53, py);
      float ph = ip.x / 260.;
      float sway = (sin(t * .9 + ph) * .55 + (noise(vec2(t * .35 + ph, 3.)) - .5) * 1.4) * 7. * pow(bend, 1.5)
                 + sin(t * 5.5 + ip.y * .12 + ph * 3.) * 1.4 * pow(bend, 4.);
      p = texture2D(img, uv - vec2(sway, sway * .15 * bend) / IMG).rgb;
      c = vec3(p.b) + (p - vec3(p.b)) * m;

      // El cielo gira despacio, como de noche: las estrellas quietas de la foto se borran (ahí va el cielo de alrededor)
      // y se vuelven a poner rotadas alrededor de un polo muy arriba de la foto. El ángulo da la vuelta dentro del ancho
      // de la foto, así el cielo nunca se vacía. Cada estrella titila a su ritmo
      vec3 Y = vec3(.2126, .7152, .0722);
      vec2 o = texel * 5.;
      vec3 bg;
      float st = starAt(uv, o, bg);
      c = mix(c, bg, st * (1. - smoothstep(.38, .45, ip.y / IMG.y)));
      vec2 pole = vec2(.5, -2.) * IMG;
      vec2 v = ip - pole;
      float span = atan(IMG.x * .5, -pole.y);
      float a = mod(atan(v.x, v.y) - t * .0018 + span, 2. * span) - span;
      vec2 q = pole + length(v) * vec2(sin(a), cos(a));
      vec2 uq = q / IMG;
      vec3 p2 = texture2D(img, uq).rgb, bg2;
      float star = starAt(uq, o, bg2) * (1. - smoothstep(.38, .45, q.y / IMG.y));
      // Menos estrellas y más naturales: queda cerca de la mitad (por estrella, h), casi todas tenues y blancas; pocas
      // brillan fuerte y solo algunas son lima. Titilan despacio y poco, como de verdad
      float h = h21(floor(q / 10.));
      // Centelleo de fondo (cada una a su velocidad) y, al azar, un parpadeo: cada estrella tiene su ritmo (1–2.5 s) y en
      // cada vuelta hay ~30% de que destelle o se apague un momento
      float tw = noise(vec2(h * 97., t * (.9 + 2.4 * h)));
      float rt = t * (.4 + .6 * h) + h * 13.;
      float ev = step(.7, h21(vec2(floor(rt), h * 57.))) * pow(sin(fract(rt) * 3.1416), 3.);
      float blink = ev * (step(.35, h21(vec2(floor(rt), h * 31.))) * 2.2 - .9);
      vec3 d2 = max(p2 - bg2, 0.);
      star *= step(.25, h) * (.6 + 1.2 * pow(h21(floor(q / 10.) + 7.), 2.));
      vec3 sc = mix(vec3(dot(d2, Y)) * 1.7, d2 * 1.3, step(.8, h)) * star * max(.35 + tw * 1.1 + blink, 0.) + LIME * star * max(blink, 0.) * .35;
      // El cielo de estrellas baja hasta pasar el avión (la foto solo las trae arriba): las mismas, tomadas de más arriba
      // y corridas de lado (que no se vea el patrón repetido), cada vez menos hacia el resplandor del horizonte
      vec2 q3 = vec2(mod(q.x + .37 * IMG.x, IMG.x), q.y - .3 * IMG.y);
      vec2 u3 = q3 / IMG;
      vec3 p3 = texture2D(img, u3).rgb, bg3;
      float low = smoothstep(.36, .46, ip.y / IMG.y) * (1. - smoothstep(.52, .68, ip.y / IMG.y)) * .9;
      float star3 = starAt(u3, o, bg3) * low;
      float h3 = h21(floor(q3 / 10.));
      float tw3 = noise(vec2(h3 * 97., t * (.9 + 2.4 * h3)));
      float rt3 = t * (.4 + .6 * h3) + h3 * 13.;
      float ev3 = step(.7, h21(vec2(floor(rt3), h3 * 57.))) * pow(sin(fract(rt3) * 3.1416), 3.);
      float blink3 = ev3 * (step(.35, h21(vec2(floor(rt3), h3 * 31.))) * 2.2 - .9);
      vec3 d3 = max(p3 - bg3, 0.);
      star3 *= step(.45, h3) * (.6 + 1.2 * pow(h21(floor(q3 / 10.) + 7.), 2.));
      sc += mix(vec3(dot(d3, Y)) * 1.7, d3 * 1.3, step(.85, h3)) * star3 * max(.35 + tw3 * 1.1 + blink3, 0.) + LIME * star3 * max(blink3, 0.) * .35;

      // El avión (medido en la foto, fracciones): la silueta (lo oscuro dentro de su caja) se aclara apenas y el cielo le
      // pone un borde de luz arriba. Sin subir el detalle de la foto (se leería el logo de la aerolínea)
      vec2 f = ip / IMG;
      float plane = (1. - smoothstep(.09, .16, p.b)) * step(.49, f.x) * step(f.x, .615) * step(.36, f.y) * step(f.y, .425);
      float above = 1. - smoothstep(.09, .16, texture2D(img, uv - vec2(0., texel.y * 1.5)).b);
      c += (vec3(.045) + mix(vec3(.9), LIME, .35) * (1. - above) * .1) * plane;
      // Las estrellas pasan detrás del avión y de las palmeras: lo oscuro las tapa
      c += sc * smoothstep(.09, .16, p.b);
      // Sus luces, como las de un avión de verdad: estrobos blancos con doble destello en las puntas de las alas y en la
      // cola, el beacon que late en la panza y la luz de aterrizaje fija en la raíz del ala. Un destello alumbra el ala
      float sf = fract(t / 1.3);
      float strobe = smoothstep(0., .01, sf) * (1. - smoothstep(.03, .06, sf)) + smoothstep(.13, .14, sf) * (1. - smoothstep(.16, .19, sf));
      float beacon = pow(.5 + .5 * sin(t * 5.7), 8.);
      vec2 L1 = vec2(.5284, .3741) * IMG, L2 = vec2(.5462, .4064) * IMG, L3 = vec2(.506, .4064) * IMG;
      vec2 LB = vec2(.5552, .4029) * IMG, LL = vec2(.5459, .3977) * IMG;
      float s1 = length(ip - L1), s2 = length(ip - L2), s3 = length(ip - L3), sb = length(ip - LB), sl = length(ip - LL);
      vec3 W = vec3(1., 1., .96);
      c += W * (exp(-s1 * s1 / 2.5) + exp(-s2 * s2 / 2.) + exp(-s3 * s3 / 2.)) * (.25 + 1.6 * strobe);
      c += W * (exp(-s1 / 6.5) + exp(-s2 / 5.) + exp(-s3 / 5.)) * .18 * strobe;
      c += LIME * (exp(-sb * sb / 2.) * 1.2 + exp(-sb / 8.5) * .25) * (.15 + .85 * beacon);
      c += vec3(1., .95, .82) * (exp(-sl * sl / 3.) * .9 + exp(-sl / 10.) * .12) * (.95 + .05 * noise(vec2(t * 9., 2.)));`,
    dusk: `
      // Graduados al atardecer: rayos de sol entre las nubes que giran muy despacio, y neblina que cruza.
      // Solo sobre el cielo (lo claro): las siluetas y la colina se quedan negras. Poco: tiene que verse natural
      vec2 v = (ip - vec2(.378, .49) * IMG) / IMG.x;
      float d = length(v);
      float sky = smoothstep(.03, .14, lum);
      float ang = atan(v.y, v.x);
      float rays = fbm(vec2(ang * 5. + t * .03, t * .08)) * fbm(vec2(ang * 11. - t * .02, 3.));
      c += LIME * pow(rays, 1.6) * exp(-d * 3.5) * sky * .32 * m;
      c += LIME * (fbm(ip / 380. + vec2(t * .025, 0.)) - .45) * exp(-d * 2.5) * sky * .08;`,
    headlamp: `
      // El haz de la lámpara frontal hasta el botón de la llamada (tgt, en coordenadas de la foto; lo mide el script)
      vec2 lamp = LAMP * IMG, aim = tgt * IMG;
      vec2 dir = normalize(aim - lamp);
      vec2 v = ip - lamp;
      float along = dot(v, dir), perp = dot(v, vec2(-dir.y, dir.x));
      float len = length(aim - lamp);
      float w = 8. + max(along, 0.) * .07;
      // Cono que nace en la lámpara y se apaga un poco después del botón
      float cone = smoothstep(-6., 40., along) * exp(-perp * perp / (2. * w * w)) * (1. - smoothstep(len * .95, len * 1.25, along));
      float fall = 1. / (1. + max(along, 0.) * .0012);
      float haze = fbm(vec2(along / 170. - t * .3, perp / (w * 2.2)));
      c += LIME * cone * fall * (.17 + (haze - .45) * .16);
      // La luz que se abre en el aire alrededor del haz
      c += LIME * smoothstep(-6., 80., along) * exp(-perp * perp / (16. * w * w)) * fall * .06 * (1. - smoothstep(len, len * 1.4, along));
      // Polvo flotando en el haz
      vec2 bp = vec2(along - t * 16., perp) / 10.;
      vec2 id = floor(bp);
      if (h21(id + 1.3) > .84) {
        vec2 o = vec2(h21(id + 2.1), h21(id + 4.7)) - .5;
        float md = length(fract(bp) - .5 - o * .6);
        c += mix(LIME, vec3(1., 1., .85), .5) * exp(-md * md * 90.) * (.5 + .5 * sin(t * (1. + 2. * h21(id)) + h21(id + 9.) * 6.28)) * cone * fall * .7;
      }
      // Donde el haz llega: el botón queda en una mancha de luz suave
      vec2 q = ip - aim;
      c += LIME * exp(-dot(q, q) / (2. * pow(w * 1.6, 2.))) * .14;
      // El brillo de la lámpara
      float d = length(v);
      c += mix(LIME, vec3(1., 1., .9), .6) * (exp(-d * d / 60.) * .5 + exp(-d / 45.) * .07) * m;`,
    card: `
      // Reflejo que cruza las tarjetas en diagonal cada 7 s; solo sobre su superficie (gris), no en el fondo negro
      float d = (ip.x - ip.y * .55) / IMG.x;
      float band = exp(-pow((d - (fract(t / 7.) * 2.4 - .9)) / .05, 2.));
      c += mix(vec3(1.), LIME, .35) * band * smoothstep(.04, .2, lum) * .22;
      // Halo lima alrededor del chip, solo cuando la foto está en lima
      vec2 q = (ip - vec2(.516, .475) * IMG) / IMG.x;
      c += LIME * exp(-dot(q, q) * 90.) * max(m - .8, 0.) * .35;`,
    liberty: `
      // La antorcha: llama que titila (LAMP, medida en la foto); poco, que parezca su propia luz y no un efecto encima
      float d = length(ip - LAMP * IMG);
      c += mix(LIME, vec3(1., 1., .85), .4) * (exp(-d * d / 25.) * .22 + exp(-d / 18.) * .025) * (.6 + .4 * noise(vec2(t * 6., 1.)) + .15 * noise(vec2(t * 17., 3.)));
      // El reflejo en el agua (debajo de la orilla, 72.5% del alto) se mueve con las ondas: solo cambia lo que tiene luz
      float water = smoothstep(.722, .735, ip.y / IMG.y);
      c *= 1. + (noise(vec2(ip.x / 12., ip.y / 2.6 - t * 2.2)) - .5) * .8 * water;`,
    stage: `
      // El haz del reflector: solo donde la foto ya tiene la luz (verde − azul), así sigue su forma. La neblina se mueve
      // despacio dentro del haz y el polvo brilla al cruzarlo
      float beam = clamp((p.g - p.b) * 8., 0., 1.);
      c += LIME * beam * (fbm(vec2(ip.x / 150. + t * .07, ip.y / 210. - t * .1)) - .45) * .25 * m;
      // Neblina de escenario en dos capas que cruzan despacio: espesa dentro del haz (la luz la alumbra), tenue fuera de
      // él y más baja junto al piso
      float fog = fbm(vec2(ip.x / 520. - t * .035, ip.y / 300. + t * .008));
      fog = smoothstep(.35, .8, fog * .65 + fbm(vec2(ip.x / 240. + t * .05, ip.y / 160. - t * .02)) * .35);
      float low = smoothstep(.55, .95, ip.y / IMG.y);
      c += mix(vec3(.75, .76, .72), LIME, .55) * fog * (beam * .24 + .03 + low * .05) * m;
      // Polvo: pocas motas sueltas (una de cada ~8 celdas de 30 px), cada una con su tamaño y su brillo, que se encienden
      // y se apagan despacio al cruzar la luz
      vec2 bp = vec2(ip.x + t * 3., ip.y + t * 8.) / 30.;
      vec2 id = floor(bp);
      if (h21(id + 1.3) > .88) {
        vec2 o = vec2(h21(id + 2.1), h21(id + 4.7)) - .5;
        float md = length(fract(bp) - .5 - o * .7) * 30.;
        float size = 1. + 1.6 * h21(id + 5.9);
        float tw = pow(.5 + .5 * sin(t * (.6 + 1.2 * h21(id)) + h21(id + 9.) * 6.28), 2.);
        c += mix(LIME, vec3(1., 1., .85), .5) * exp(-md * md / (size * size)) * tw * (.25 + .35 * h21(id + 7.7)) * beam;
      }
      // El reflector
      float d = length(ip - LAMP * IMG);
      c += mix(LIME, vec3(1., 1., .9), .6) * exp(-d * d / 90.) * .25 * m;`,
    code: `
      // El código del editor (columna HTML de la pantalla grande, CODE_ROWS en el script): lo que el cursor no ha
      // escrito se tapa con el fondo del editor. cur = renglón, x del cursor (px de la foto) y si el cursor se ve
      float row = floor((ip.y - CODE_Y) / CODE_LINE);
      if (row >= 0. && row < CODE_N && ip.x > 982. && ip.x < 1114.) {
        c = mix(c, vec3(.075), row > cur.x || (row == cur.x && ip.x > cur.y) ? 1. : 0.);
        float cy = CODE_Y + cur.x * CODE_LINE;
        float caret = step(abs(ip.x - cur.y - 1.2), 1.2) * step(cy + 1.5, ip.y) * step(ip.y, cy + 11.) * cur.z;
        c = mix(c, LIME * 1.15, caret);
      }
      // Teclado RGB de la laptop (lo lima de la foto en esa franja): una ola de luz lo cruza
      float keys = clamp((p.g - p.b) * 6., 0., 1.) * step(.8, uv.y) * step(uv.y, .88) * step(.49, uv.x) * step(uv.x, .6);
      c *= 1. + (sin((uv.x * 1.6 - uv.y) * 60. - t * 2.4) * .5) * .5 * keys;`,
    flame: `
      // La llama de la vela (fundaciones): se mece despacio de un lado a otro, una onda le sube por el cuerpo (como lame
      // el aire una llama de verdad) y se estira y se encoge; encima, un temblor pequeño. La foto se deforma de forma
      // continua: nada en la mecha, más hacia la punta, y el desplazamiento se apaga suave alrededor de la llama (w), así
      // la llama se mueve con su halo y no queda orilla (recortarla y pegarla movida dejaba el contorno de donde estaba).
      // Lejos de la llama casi no se mueve: se ve como el aire caliente de la vela. Medida en la foto, en px
      const vec2 BASE = vec2(955., 465.);
      const float TALL = 170.;
      float up = clamp((BASE.y - ip.y) / TALL, 0., 1.1);
      float sway = sin(t * .9) * 14. + (noise(vec2(t * .5, 3.)) - .5) * 30. + (noise(vec2(t * 2.2, 8.)) - .5) * 8.;
      float stretch = 1. + sin(t * 1.3 + 1.) * .05 + (noise(vec2(t * 1.7, 11.)) - .5) * .12;
      float lick = sin(up * 7. - t * 3.2) * 5. * up;
      float dxf = (ip.x - BASE.x) / 120.;
      float w = exp(-dxf * dxf) * smoothstep(BASE.y + 12., BASE.y - 12., ip.y) * smoothstep(BASE.y - TALL * 1.55, BASE.y - TALL * 1.05, ip.y);
      vec2 src = ip - vec2(sway * up * up + lick, (BASE.y - ip.y) * (1. - 1. / stretch)) * w;
      vec3 q = texture2D(img, src / IMG).rgb;
      c = vec3(q.b) + (q - vec3(q.b)) * m;
      float zone = w * smoothstep(.86, .98, q.g);
      // Un hilo de humo muy tenue que sale de la punta y se riza al subir (casi no se nota: solo sobre lo oscuro)
      vec2 tip = vec2(BASE.x + sway, BASE.y - TALL * stretch);
      float h = max(tip.y - ip.y, 0.);
      float wx = ip.x - tip.x - (fbm(vec2(h / 90. - t * .35, t * .1)) - .5) * h * .5;
      float wisp = exp(-wx * wx / (4. + h * .12)) * smoothstep(0., 40., h) * exp(-h / 160.);
      c += vec3(.5) * wisp * .05 * (1. - smoothstep(.2, .45, lum));
      // La luz en las manos sigue a la llama: cuando se inclina, ese lado se aclara y el otro se oscurece (las sombras se
      // mueven con ella); cuando se estira, alumbra un poco más. Solo en lo que ya tiene luz
      vec2 L0 = BASE - vec2(0., TALL * .45);
      vec2 L1 = L0 + vec2(sway * 1.8, (1. - stretch) * TALL * .8);
      float R2 = 300. * 300.;
      float shift = pow((1. + dot(ip - L0, ip - L0) / R2) / (1. + dot(ip - L1, ip - L1) / R2), 3.);
      float lit = smoothstep(.06, .4, lum) * (1. - zone);
      c *= mix(1., shift * (1. + (m - .92) * .6) * (1. + (stretch - 1.) * 1.5), lit);`,
    beacon: `
      // Las estrellas titilan: puntos más claros que lo que tienen alrededor
      // (solo en los píxeles claros: el resto del cielo no lee la foto otra vez)
      if (lum > .12) {
        float around = (texture2D(img, (ip + vec2(4., 0.)) / IMG).b + texture2D(img, (ip - vec2(4., 0.)) / IMG).b
                      + texture2D(img, (ip + vec2(0., 4.)) / IMG).b + texture2D(img, (ip - vec2(0., 4.)) / IMG).b) * .25;
        c *= 1. + smoothstep(.06, .2, lum - around) * (noise(ip / 7. + t * 1.6) - .5) * 1.3;
      }
      // Un solo haz en 3D, como el de la home (mismos F, G, DIP y la misma mezcla de luz), en cono: nace casi en un punto en
      // la lámpara (W0) y se abre al alejarse; con un W0 grande salía tan grueso como la linterna y se veía cortado. Cámara en el origen a la altura del horizonte (HZ), teleobjetivo, lámpara a distancia 1 y el
      // haz inclinado hacia abajo (DIP, mayor que la altura de la lámpara: de frente baja, nunca sube al cielo). Una vuelta cada
      // 30 s a velocidad constante: izquierda → de frente (destello) → derecha → por detrás de la torre, sin saltos.
      // Siempre blanco (sin el ciclo gris ↔ lima: el color lo ponen las luciérnagas)
      cyc = 1.;
      const float F = 3.5, HZ = .93, W0 = .0015, SPREAD = .05, DIP = .18, G = .15, CAMH = .012;
      const vec3 LIGHT = vec3(1., .97, .9);
      float th = 3.875 - t * .20944; // t = 6 (reduced-motion): hacia la izquierda, un poco hacia la cámara
      vec3 bd = normalize(vec3(cos(th), -DIP, sin(th)));
      vec2 lp = LAMP * IMG, lv = ip - lp;
      vec3 L = vec3((lp.x - IMG.x * .5) / IMG.y, (HZ * IMG.y - lp.y) / IMG.y, 0.) / F - vec3(0., 0., 1.);
      vec3 v = normalize(vec3((ip.x - IMG.x * .5) / IMG.y, (HZ * IMG.y - ip.y) / IMG.y, -F));
      float toward = -dot(bd, L) / length(L); // 1 = la lente mira a la cámara
      // Punto del haz más cercano al rayo de vista de este píxel
      float bv = dot(v, bd), den = max(1. - bv * bv, 1e-4);
      float sb = max((bv * dot(v, L) - dot(bd, L)) / den, 0.);
      vec3 bp = L + bd * sb;
      // Al alejarse la perspectiva lo angosta de más: se abre un poco en ese tramo, de forma gradual
      float rr = length(v * max(dot(bp, v), 0.) - bp), wd = W0 + sb * SPREAD * (1. + .9 * smoothstep(.1, .9, -toward));
      // La neblina dispersa un poco más hacia adelante (Henyey-Greenstein). Se apaga con la distancia y antes de llegar a
      // la cámara (si no, de frente crece hasta llenar la pantalla), pero sigue hasta tocar el cerro: apagarla antes dejaba un
      // hueco entre el haz y el piso
      float beamL = exp(-rr * rr / (wd * wd)) / max(sqrt(den), .7)
        * pow(1. + G * G - 2. * G * dot(bd, -v), -1.5) * pow(1. + G * G, 1.5)
        * (.65 + .35 * noise(vec2(sb * 7. - t * .4, rr / wd * 2.)))
        * exp(-sb / .5) * 1.3 * (W0 + .03) / (wd + .03) * smoothstep(.3, .6, -bp.z) * smoothstep(-CAMH - .02, -CAMH, bp.y);
      // Lo sólido: de espaldas, la torre tapa el haz; el cerro, siempre (HILL = su contorno medido en la foto)
      vec2 tp = vec2(abs(ip.x - 957.), ip.y);
      float hw = tp.y < 755. ? 37. : tp.y < 796. ? 55. : 46. + (tp.y - 816.) * .0322;
      float solid = (1. - smoothstep(hw - 1.5, hw + 1.5, tp.x)) * smoothstep(664., 668., tp.y);
      // (la linterna va abierta: de espaldas el haz se ve a través de ella)
      float glass = (1. - smoothstep(35., 38., tp.x)) * smoothstep(686., 689., tp.y) * (1. - smoothstep(750., 754., tp.y));
      beamL *= 1. - solid * (1. - glass) * smoothstep(1., 1.02, -bp.z);
      float hillY = 1200., hillF = clamp(uv.x, 0., 1.) * ${HILL.length - 1}.;
      if (ip.y > 1080.) { ${HILL.slice(1).map((v, i) => `hillY = mix(hillY, ${v}., clamp(hillF - ${i}., 0., 1.));`).join(' ')} }
      float land = smoothstep(hillY - 3., hillY + 3., ip.y);
      beamL *= 1. - land;
      // Nubes bajas que cruzan despacio, detrás de la torre y del cerro. Se ven aunque el haz no las toque: las alumbra la luz
      // de la noche (cloudLit, con claros y oscuros para que tengan volumen), tapan estrellas y el haz las aviva al pasar.
      // Arriba el cielo queda libre (la Vía Láctea es de foto). fbm solo en su franja: es lo que más cuesta
      float cloud = smoothstep(520., 780., ip.y) * (1. - smoothstep(1060., 1150., ip.y)), cloudLit = 0.;
      if (cloud > 0.) {
        vec2 cp = vec2(ip.x / 620. - t * .025, ip.y / 170.);
        float warp = fbm(cp * .8 + vec2(t * .006, 3.));
        float cn = fbm(cp + vec2(warp * .9, warp * .25));
        cloud *= smoothstep(.38, .66, cn) * (1. - land) * (1. - solid * (1. - glass));
        cloudLit = .05 + .17 * smoothstep(.4, .75, cn) * (.55 + .9 * warp);
      }
      beamL *= 1. + cloud; // Hay más que dispersar: dentro de la nube el haz se ve más
      float rdn = length(lv) / IMG.y, face = pow(max(toward, 0.), 3.), fa = pow(.5 + .5 * toward, 2.), flare = pow(max(toward, 0.), 30.);
      float air = 1. - exp(-beamL * .9);
      float light = exp(-rdn * 70.) * (.02 + .28 * fa);
      // El destello de frente: breve y chico
      light += flare * (exp(-rdn * 7.) * .2 + exp(-abs(lv.y) / IMG.y * 110.) * exp(-abs(lv.x) / IMG.y * 3.) * .12);
      // La linterna, abierta como si no tuviera cristal: se ve el cielo a través y la lámpara adentro. La luz sale entre los
      // barrotes; techo y balcón la tapan, salvo cuando la lente mira a la cámara. La parte caliente de la lente se corre hacia
      // donde apunta el haz
      float housing = solid * (1. - glass) * (1. - smoothstep(796., 800., tp.y));
      float lr = length(lv - vec2(bd.x * 14., 0.));
      // (el haz no se tapa aquí: de frente ya salió de la linterna y pasa delante del balcón; de espaldas lo tapa \`solid\`)
      light = air * (1. - glass * (.45 - .3 * face)) + light * (1. - housing * (.95 - .5 * face))
        + (exp(-lr / 3.5) + exp(-lr / 12.) * .45) * (.02 + .8 * fa + 1.2 * face) * (1. - housing)
        + glass * (.015 + .05 * fa + .1 * face); // Un poco de luz en el aire de adentro
      // Donde el haz toca el cerro la luz se posa: multiplica la foto (saca su textura) y no pinta nada encima
      float wide = wd * 2.6;
      float lit = land * exp(-rr * rr / (wide * wide)) * exp(-sb / .6) * smoothstep(.3, .6, -bp.z) * 7.;
      // La nube tapa las estrellas; la alumbran el haz (más ancho que en el aire) y un poco la linterna
      c = mix(c, vec3(cloudLit) * vec3(.97, .98, 1.), cloud * .88);
      c += LIGHT * cloud * (exp(-rr * rr / (wide * wide)) * exp(-sb / .5) * smoothstep(.3, .6, -bp.z) * .35 + exp(-rdn * 6.) * (.03 + .1 * fa));
      // Barrotes de un cilindro visto desde abajo: más delgados y más juntos hacia las orillas, aros curvos (el frente del
      // círculo se ve más alto) y los de atrás tenues, para que se sienta el volumen. Se oscurecen ANTES de sumar la luz: cerca
      // de la lámpara la luz se los come, como en una foto; negros encima se veían como una jaula pegada
      float cyl = sqrt(max(1. - tp.x * tp.x / 1444., 0.));
      float front = min(min(abs(tp.x - 14.) / 1.2, abs(tp.x - 29.) / .9), abs(tp.x - 35.5) / .6);
      float bar = 1. - smoothstep(.5, 1.7, front);
      float ring = min(abs(ip.y - 692. + 5. * cyl), abs(ip.y - 754. + 5. * cyl));
      bar = max(bar, 1. - smoothstep(.8, 2., ring));
      float back = (1. - smoothstep(.4, 1.5, min(abs(tp.x - 4.), abs(tp.x - 22.)))) * .3;
      float stand = (1. - smoothstep(1.5, 3.5 + (ip.y - 736.) * .12, tp.x)) * smoothstep(732., 738., ip.y) * .7;
      float frame = max(max(bar, back), stand) * glass;
      c = mix(c, vec3(.035), frame * .9);
      light *= 1. - frame * .5;
      // Lo que toca la luz se aclara; luego se suma en pantalla (no satura ni tapa las estrellas)
      c *= 1. + light * .8 + LIGHT * lit * 1.2;
      c = 1. - (1. - c) * (1. - clamp(LIGHT * light * 1.2, 0., 1.));
      // Luciérnagas, como las de la home: cada una da un destello corto cada 5–11 s (se enciende rápido, se apaga despacio
      // y sube un poco) en otro lugar y el resto del tiempo está a oscuras: dos o tres a la vez. Vuelan bajo, sobre el cerro.
      // Luz fría verde-amarilla (~560 nm), el único color de la escena; como vuela mientras brilla, deja un trazo corto
      vec2 fq = vec2(ip.x, IMG.y - ip.y) / IMG.y;
      float ff = 0.;
      for (int i = 0; i < 14; i++) {
        float k = float(i), period = 5. + h21(vec2(k, 3.7)) * 6.;
        float ct = t / period + h21(vec2(k, 9.2)), lt = fract(ct) * period, fc = floor(ct);
        if (lt > 2.2) continue;
        vec2 seed = vec2(h21(vec2(k, fc + .5)), h21(vec2(fc, k + 4.1)));
        // Solo del lado de la foto que se ve (a la izquierda queda el texto) y a la altura del cerro y la base de la torre
        vec2 home = vec2((.2 + seed.x * .8) * IMG.x / IMG.y, .04 + seed.y * .3);
        vec2 fa1 = home + vec2(sin(lt * 1.3 + k) * .005 + lt * .006 * (seed.x - .5), lt * .007);
        float lt0 = max(lt - .12, 0.);
        vec2 fa0 = home + vec2(sin(lt0 * 1.3 + k) * .005 + lt0 * .006 * (seed.x - .5), lt0 * .007), ab = fa1 - fa0;
        float near = mix(.8, .35, seed.y); // Más abajo = más cerca = más grande
        float fd = length(fq - fa0 - ab * clamp(dot(fq - fa0, ab) / max(dot(ab, ab), 1e-8), 0., 1.)) / near;
        ff += smoothstep(0., .25, lt) * exp(-max(lt - .25, 0.) * 2.6) * (exp(-fd * fd / 1.6e-5) + exp(-fd / .01) * .35 + exp(-fd / .03) * .05);
      }
      c += vec3(.78, 1., .28) * ff;
`,
    skyline: `
      // La corona (la franja de luz de arriba de la torre, de A a B en px de la foto): una luz la recorre despacio de un
      // extremo al otro, como un muro de LED
      const vec2 A = vec2(1090., 445.), B = vec2(1415., 120.);
      vec2 ab = B - A;
      float k = clamp(dot(ip - A, ab) / dot(ab, ab), 0., 1.);
      float crown = 1. - smoothstep(16., 34., length(ip - A - ab * k));
      float lime = clamp((p.g - p.b) * 4., 0., 1.);
      c += mix(LIME, vec3(1.), .3) * exp(-pow((k - fract(t / 9.) * 1.6 + .3) / .12, 2.)) * lime * crown * .3;
      // Las ventanas encendidas (lo lima fuera de la corona): de vez en cuando alguien apaga o prende la luz, cada una a
      // su ritmo y de golpe, como un apagador (~1 de cada 10 apagada a la vez)
      float h = h21(floor(ip / 22.));
      float on = smoothstep(.2, .23, noise(vec2(h * 91., t * .07 + h * 13.)));
      c *= mix(1., .3 + .7 * on, lime * (1. - crown));
      // Baliza de la azotea (en la punta de la torre): parpadea como las de aviación
      float db = length(ip - vec2(1410., 74.));
      float blink = smoothstep(0., .06, fract(t / 2.4)) * (1. - smoothstep(.18, .4, fract(t / 2.4)));
      c += mix(LIME, vec3(1., .96, .88), .45) * (exp(-db * db / 10.) * .9 + exp(-db / 20.) * .1) * blink;`,
    weld: `
      // Humo de soldar en movimiento encima del humo de la foto: sale del arco (LAMP, medido en la foto) y sube a la
      // izquierda como el de la foto, con volutas que se mueven. Se suma suave: la foto pone la forma, esto el movimiento
      vec2 q = (ip - LAMP * IMG) / 320.;
      float up = max(-q.y, 0.);
      float cx = q.x + up * .5 + .06 * sin(up * 3. - t * .7);
      float w = .22 + up * .3;
      float body = exp(-cx * cx / (w * w)) * smoothstep(-.06, .08, -q.y) * exp(-up * 1.8); // pegado al arco: lejos se apaga
      vec2 sp = vec2(cx * 3.6, q.y * 1.7 + t * .7);
      float warp = fbm(sp * 1.3 + vec2(t * .12, 0.));
      float smoke = fbm(sp + vec2(warp * 1.1, warp * .5) - vec2(0., t * .15));
      float dens = smoothstep(.35, .75, smoke) * body;
      float lit = .5 + exp(-length(q) * 1.8);
      c += mix(vec3(.85), LIME, .5) * lit * dens * .16 * m;
      // Como el fuego de verdad: la luz del arco alumbra el humo desde adentro y titila con el arco (sin punto de luz encima:
      // solo lo que ya brilla en la foto, junto al arco, se aviva y se apaga)
      float near = exp(-length(q * vec2(1., 1.3)) * 1.6);
      c *= 1. + (m - .95) * .7 * near * smoothstep(.15, .6, lum);
      // Cuando la luz está en lima, el arco alumbra al soldador (casco, guantes, brazo) y el tubo: más cerca, más luz;
      // solo donde hay algo (lum), el fondo negro no se aclara
      float da = length(ip - LAMP * IMG);
      c += LIME * lum * 1.8 * smoothstep(.04, .25, lum) * exp(-da / 380.) * .85 * cyc * m;`,
  };
  // Agencias: renglones del código en la pantalla, medidos en la foto (px de 1800: dónde empieza y acaba el texto de cada
  // uno). El cursor los recorre a ~12 letras por segundo, se detiene al final de cada renglón y, al terminar, parpadea 6 s
  // y empieza otra vez. Devuelve [renglón, x, cursor visible]
  const CODE_Y = 382, CODE_LINE = 12.09;
  const CODE_ROWS = [[988, 1103], [988, 1074], [989, 1082], [990, 1091], [990, 1095], [990, 1091], [990, 1052], [1008, 1096],
    [1007, 1044], [1007, 1100], [1007, 1044], [1017, 1062], [1016, 1100], [1016, 1092], [1015, 1074], [1025, 1066],
    [1025, 1066], [1034, 1079], [1033, 1104], [1033, 1075], [1024, 1040], [1034, 1079], [1033, 1104], [1033, 1066]];
  function cursorAt(time: number) {
    const PX = 62, PAUSE = .35, HOLD = 6;
    const total = CODE_ROWS.reduce((sum, [a, b]) => sum + (b - a) / PX + PAUSE, 0) + HOLD;
    let x = time % total;
    for (let i = 0; i < CODE_ROWS.length; i++) {
      const [a, b] = CODE_ROWS[i], d = (b - a) / PX;
      if (x < d) return [i, a + x * PX, 1];
      x -= d;
      if (x < PAUSE) return [i, b + 3, 1];
      x -= PAUSE;
    }
    return [CODE_ROWS.length - 1, CODE_ROWS.at(-1)![1] + 3, (time * 1.1) % 1 < .6 ? 1 : 0];
  }

  // Cada cuánto pasa de gris a lima y vuelve (s): la estatua y el soldador más rápido, las demás más calmadas
  const PERIOD = FX === 'liberty' || FX === 'weld' ? 9 : 14;
  const GLOW_FRAG = FX && `${COMMON}
    const vec2 LAMP = vec2(${LAMP ? LAMP.join(', ') : '0., 0.'});
    const float CODE_Y = ${CODE_Y.toFixed(1)}, CODE_LINE = ${CODE_LINE}, CODE_N = ${CODE_ROWS.length}.;
    void main() {
      vec2 uv = off + vec2(gl_FragCoord.x / r.x, 1. - gl_FragCoord.y / r.y) * s;
      vec2 ip = uv * IMG;
      vec3 p = texture2D(img, uv).rgb;
      float lum = p.b;
      ${MOTION[FX as keyof typeof MOTION]}
      vec3 c = vec3(lum) + (p - vec3(lum)) * m;
      // Como el faro de la home: la luz pasa de gris a lima y vuelve, cada PERIOD s (con reduced-motion, t = 6: en lima).
      // En gris la luz sigue ahí (su brillo en gris), solo pierde el color. cyc: 0 = gris, 1 = lima (los fx lo usan)
      float cyc = pow(.5 - .5 * cos((t - 6. + ${(PERIOD / 2).toFixed(1)}) * ${(2 * Math.PI / PERIOD).toFixed(4)}), 1.5);
      ${AFTER[FX as keyof typeof AFTER] ?? ''}
      c = mix(vec3(dot(c, vec3(.2126, .7152, .0722))), c, cyc);

      // Grano de película, casi imperceptible
      c += (h21(gl_FragCoord.xy + fract(t * 7.) * 91.) - .5) * .018;
      gl_FragColor = vec4(c, 1.);
    }`;

  const FRAG = GLOW_FRAG || `${COMMON}

    void main() {
      vec2 lamp = vec2(${LAMP[0]}, ${LAMP[1]}) * IMG;
      vec2 dir = normalize(vec2(${BEAM[0]}, ${BEAM[1]}) * IMG);
      // Mismo recorte que object-fit: cover; en px de la foto (y hacia abajo)
      vec2 uv = off + vec2(gl_FragCoord.x / r.x, 1. - gl_FragCoord.y / r.y) * s;
      vec2 ip = uv * IMG;
      float lum = texture2D(img, uv).r;

      // Estrellas: lo que brilla más que sus vecinos titila (cada una a su ritmo)
      float around = (texture2D(img, uv + vec2(texel.x * 3., 0.)).r + texture2D(img, uv - vec2(texel.x * 3., 0.)).r
                    + texture2D(img, uv + vec2(0., texel.y * 3.)).r + texture2D(img, uv - vec2(0., texel.y * 3.)).r) * .25;
      float star = max(lum - around, 0.);
      // Titileo irregular, como el de verdad (la atmósfera): se apaga y se aviva a saltos, cada una a su ritmo
      float h = h21(floor(ip / 6.));
      lum += star * (noise(vec2(h * 97., t * (1.2 + 2.8 * h))) * 1.4 - .75);

      // El haz de la foto, como un cono desde la lámpara: ahí la luz se vuelve lima
      vec2 v = ip - lamp;
      float along = dot(v, dir);
      float perp = dot(v, vec2(-dir.y, dir.x));
      float w = 6. + max(along, 0.) * .13;
      float cone = smoothstep(-10., 20., along) * exp(-perp * perp / (2. * w * w));
      // Neblina que sube por el haz
      float haze = fbm(vec2(along / 140. - t * .35, perp / (w * 2.5)));
      float fall = 1. / (1. + max(along, 0.) * .0007); // decae despacio: la luz llega lejos

      vec3 c = vec3(lum) * vec3(.93, .96, 1.);
      // Luz, no pintura: el gris de la foto toma un poco de lima
      c = mix(c, mix(vec3(lum), LIME * lum * 1.45, .65) + LIME * .02, clamp(cone, 0., 1.));
      c += LIME * cone * fall * (.03 + (haze - .45) * .12);
      // La luz que se dispersa en el aire alrededor del haz
      c += LIME * smoothstep(-10., 60., along) * exp(-perp * perp / (18. * w * w)) * fall * .045;

      // Polvo flotando en el haz: motas que suben despacio y brillan solo dentro de la luz
      vec2 bp = vec2(along - t * 14., perp) / 9.;
      vec2 id = floor(bp);
      float mote = 0.;
      if (h21(id + 1.3) > .82) {
        vec2 o = vec2(h21(id + 2.1), h21(id + 4.7)) - .5;
        float md = length(fract(bp) - .5 - o * .6);
        mote = exp(-md * md * 90.) * (.4 + .6 * sin(t * (1. + 2. * h21(id)) + h21(id + 9.) * 6.28) * .5 + .3);
      }
      c += mix(LIME, vec3(1., 1., .85), .5) * mote * cone * fall * .9;

      // La lámpara: un brillo que respira apenas, y la luz que roza la cabeza y los hombros (la silueta)
      float d = length(v);
      c += mix(LIME, vec3(1., 1., .9), .6) * (exp(-d * d / 30.) * .55 + exp(-d / 40.) * .06) * (.96 + .04 * sin(t * 2.1));
      c += LIME * (1. - smoothstep(.02, .08, lum)) * exp(-d / 16.) * .07;

      // Neblina baja que avanza despacio delante de las rocas
      float fog = smoothstep(.3, .85, fbm(vec2(ip.x / 420. - t * .025, ip.y / 130. + t * .006)));
      c += vec3(.15, .155, .16) * fog * smoothstep(.5, .9, uv.y);

      // Grano de película, casi imperceptible
      c += (h21(gl_FragCoord.xy + fract(t * 7.) * 91.) - .5) * .018;

      gl_FragColor = vec4(c, 1.);
    }`;

  async function init() {
    const section = document.querySelector<HTMLElement>('[data-photo]');
    const photo = section?.querySelector<HTMLImageElement>('[data-photo]');
    const scene = photo?.closest('div');
    const canvas = section?.querySelector('canvas');
    const gl = gpuContext(canvas);
    if (!section || !photo || !scene || !canvas || !gl) return;
    const u = await setup(gl, FRAG, ['img', 'r', 's', 'off', 'texel', 't', 'tgt', 'cur']);
    if (!u) return;

    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    // 1x en táctiles; en escritorio la resolución real (hasta 2x): a 1.5x, como HeroHome, la foto se veía borrosa
    const maxScale = matchMedia('(pointer: coarse)').matches ? 1 : 2;
    let raf = 0;
    let t0 = 0;

    function draw(time: number) {
      gl!.uniform1f(u!.t, reduce ? 6 : time);
      // Con reduced-motion, el código completo y sin cursor
      if (FX === 'code') gl!.uniform3f(u!.cur, ...((reduce ? [CODE_ROWS.length, 0, 0] : cursorAt(time)) as [number, number, number]));
      gl!.drawArrays(gl!.TRIANGLES, 0, 3);
    }

    // Posición en la página sin transforms (offset*)
    function at(el: HTMLElement) {
      let x = 0, y = 0;
      for (let e: HTMLElement | null = el; e; e = e.offsetParent as HTMLElement | null) { x += e.offsetLeft; y += e.offsetTop; }
      return [x, y];
    }

    // Mismo recorte que object-fit: cover + object-position del CSS, sobre la escena (más ancha que la sección)
    function resize() {
      const k = Math.min(devicePixelRatio, maxScale);
      const w = Math.round(scene!.clientWidth * k);
      const h = Math.round(scene!.clientHeight * k);
      // Cambiar el tamaño borra el lienzo: solo si de verdad cambió (si no, parpadea)
      if (canvas!.width !== w || canvas!.height !== h) [canvas!.width, canvas!.height] = [w, h];
      gl!.viewport(0, 0, w, h);
      const ratio = w / h;
      const img = IMG[0] / IMG[1];
      const s = ratio > img ? [1, img / ratio] : [ratio / img, 1];
      gl!.uniform2f(u!.r, w, h);
      gl!.uniform2f(u!.s, s[0], s[1]);
      const pos = getComputedStyle(photo!).objectPosition.split(' ').map((v) => parseFloat(v) / 100);
      gl!.uniform2f(u!.off, (1 - s[0]) * pos[0], (1 - s[1]) * pos[1]);
      // El haz de la lámpara apunta al botón de la llamada: su centro, pasado a coordenadas de la foto. En celular el
      // cirujano queda debajo de los botones: ahí el haz sale hacia la izquierda, como apunta la lámpara
      const button = section!.querySelector<HTMLElement>('[data-hero-cta] a');
      if (LAMP && matchMedia('(max-width: 900px)').matches) gl!.uniform2f(u!.tgt, LAMP[0] - .2, LAMP[1] + .05);
      else if (button) {
        // Con offset* y no getBoundingClientRect: la animación de entrada de los botones (translate) no mueve el haz
        const [bx, by] = at(button), [sx, sy] = at(scene!);
        gl!.uniform2f(u!.tgt,
          (1 - s[0]) * pos[0] + (bx + button.offsetWidth * .5 - sx) / scene!.offsetWidth * s[0],
          (1 - s[1]) * pos[1] + (by + button.offsetHeight * .5 - sy) / scene!.offsetHeight * s[1]);
      }
      draw(t0 ? (performance.now() - t0) / 1000 : 0);
    }

    function frame(now: number) {
      t0 ||= now;
      draw((now - t0) / 1000);
      raf = requestAnimationFrame(frame);
    }

    photo.decode().then(() => {
      gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, photo);
      gl.uniform2f(u.texel, 1 / photo.naturalWidth, 1 / photo.naturalHeight);

      resize();
      // También el texto: cuando carga la tipografía crece y baja el botón al que apunta el haz
      const ro = new ResizeObserver(resize);
      ro.observe(scene);
      const copy = section.querySelector('[data-hero-cta]')?.parentElement;
      if (copy) ro.observe(copy);
      if (!reduce) {
        new IntersectionObserver(([entry]) => {
          cancelAnimationFrame(raf);
          raf = entry.isIntersecting ? requestAnimationFrame(frame) : 0;
        }).observe(section);
      }
      canvas.dataset.on = '';
    }, () => {});
  }

  init();
