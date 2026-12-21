// Genera imágenes y fichas DE PRUEBA. Borrarlas cuando entren las obras reales.
import { mkdir, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const IMG = new URL('../src/assets/obras/', import.meta.url);
const DATOS = new URL('../src/content/obras/', import.meta.url);

function azar(semilla) {
  let s = semilla * 7919 + 13;
  return (a = 0, b = 1) => {
    s = (s * 1664525 + 1013904223) % 4294967296;
    return a + (s / 4294967296) * (b - a);
  };
}
const de = (r, lista) => lista[Math.floor(r(0, lista.length))];
const f = (n) => n.toFixed(1);

function mancha(r, cx, cy, radio) {
  const n = 9;
  const pts = Array.from({ length: n }, (_, i) => {
    const a = (i / n) * Math.PI * 2;
    const k = radio * r(0.6, 1.2);
    return [cx + Math.cos(a) * k, cy + Math.sin(a) * k];
  });
  let d = 'M' + f((pts[n - 1][0] + pts[0][0]) / 2) + ' ' + f((pts[n - 1][1] + pts[0][1]) / 2);
  pts.forEach((p, i) => {
    const q = pts[(i + 1) % n];
    d += 'Q' + f(p[0]) + ' ' + f(p[1]) + ' ' + f((p[0] + q[0]) / 2) + ' ' + f((p[1] + q[1]) / 2);
  });
  return d + 'Z';
}

const pintores = {
  oleo(r, w, h, c, s) {
    let o = '<filter id="p" x="-10%" y="-10%" width="120%" height="120%"><feTurbulence type="fractalNoise" baseFrequency="0.006 0.022" numOctaves="4" seed="' + s + '"/><feDisplacementMap in="SourceGraphic" scale="150" xChannelSelector="R" yChannelSelector="G"/></filter>';
    o += '<filter id="t" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency="0.012 0.16" numOctaves="3" seed="' + (s + 4) + '"/><feDiffuseLighting surfaceScale="5" lighting-color="#fff"><feDistantLight azimuth="70" elevation="58"/></feDiffuseLighting></filter>';
    o += '<rect width="' + w + '" height="' + h + '" fill="' + c[0] + '"/><g filter="url(#p)">';
    for (let i = 0; i < 6; i++) o += '<rect x="-200" y="' + f((h * i) / 6) + '" width="' + (w + 400) + '" height="' + f(h / 5) + '" fill="' + c[i % c.length] + '" opacity="' + f(r(0.6, 1)) + '"/>';
    for (let i = 0; i < 16; i++) o += '<path d="' + mancha(r, r(0, w), r(0, h), r(0.08, 0.27) * w) + '" fill="' + de(r, c) + '" opacity="' + r(0.65, 1).toFixed(2) + '"/>';
    return o + '</g><rect width="' + w + '" height="' + h + '" filter="url(#t)" style="mix-blend-mode:multiply" opacity="0.6"/>';
  },
  ilustracion(r, w, h, c) {
    let o = '<rect width="' + w + '" height="' + h + '" fill="' + c[0] + '"/>';
    o += '<path d="' + mancha(r, w * r(0.4, 0.6), h * r(0.35, 0.6), w * 0.3) + '" fill="' + c[1] + '"/>';
    const fase = r(0, 6);
    for (let i = 0; i < 46; i++) {
      const y = h * (0.12 + (i / 46) * 0.76);
      let d = '';
      for (let x = w * 0.12; x <= w * 0.88; x += 14) {
        const u = x / w - 0.5;
        const pico = Math.exp(-u * u * 22) * h * 0.09;
        d += (d ? 'L' : 'M') + f(x) + ' ' + f(y - pico * (Math.sin(u * 13 + i * 0.21 + fase) + Math.sin(u * 29 - i * 0.33) * 0.5));
      }
      o += '<path d="' + d + '" fill="none" stroke="' + c[2] + '" stroke-width="3.2"/>';
    }
    return o;
  },
  escultura(r, w, h, c) {
    let o = '<defs><linearGradient id="g" x2="0" y2="1"><stop stop-color="#e9e9e7"/><stop offset=".72" stop-color="#d3d3d0"/><stop offset=".73" stop-color="#bdbdb9"/><stop offset="1" stop-color="#dcdcd9"/></linearGradient>';
    o += '<radialGradient id="v" cx=".32" cy=".25" r=".85"><stop stop-color="' + c[0] + '"/><stop offset=".55" stop-color="' + c[1] + '"/><stop offset="1" stop-color="' + c[2] + '"/></radialGradient><filter id="b"><feGaussianBlur stdDeviation="26"/></filter></defs>';
    o += '<rect width="' + w + '" height="' + h + '" fill="url(#g)"/><ellipse cx="' + w * 0.56 + '" cy="' + h * 0.86 + '" rx="' + w * 0.32 + '" ry="' + h * 0.035 + '" fill="#555" opacity=".6" filter="url(#b)"/>';
    let y = h * 0.86;
    for (let i = 0; i < 4; i++) {
      const alto = h * r(0.14, 0.22);
      const rx = w * r(0.12, 0.25);
      o += '<path d="' + mancha(r, w * (0.5 + r(-0.05, 0.05)), y - alto / 2, Math.max(rx, alto * 0.6)) + '" fill="url(#v)"/>';
      y -= alto * 0.88;
    }
    return o;
  },
  performance(r, w, h, c, s) {
    let o = '<defs><radialGradient id="l" cx=".5" cy=".3" r=".8"><stop stop-color="' + c[1] + '"/><stop offset="1" stop-color="' + c[0] + '"/></radialGradient><filter id="b" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="22 5"/></filter><filter id="n" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".8" seed="' + s + '"/><feColorMatrix type="saturate" values="0"/></filter></defs>';
    o += '<rect width="' + w + '" height="' + h + '" fill="url(#l)"/>';
    for (let i = 0; i < 7; i++) {
      const x = w * (0.16 + i * 0.11);
      o += '<g filter="url(#b)" opacity="' + (0.3 + i * 0.1).toFixed(2) + '" fill="' + c[2] + '" transform="rotate(' + f(r(-28, 28)) + ' ' + f(x) + ' ' + f(h * 0.8) + ')"><circle cx="' + f(x) + '" cy="' + f(h * 0.33) + '" r="' + f(h * 0.05) + '"/><path d="M' + f(x) + ' ' + f(h * 0.38) + 'q' + f(h * 0.09) + ' ' + f(h * 0.2) + ' ' + f(h * 0.05) + ' ' + f(h * 0.48) + 'h' + f(-h * 0.11) + 'q' + f(-h * 0.03) + ' ' + f(-h * 0.28) + ' ' + f(h * 0.06) + ' ' + f(-h * 0.48) + '"/></g>';
    }
    return o + '<rect width="' + w + '" height="' + h + '" filter="url(#n)" opacity=".13"/>';
  },
  colaboracion(r, w, h, c) {
    let o = '<rect width="' + w + '" height="' + h + '" fill="' + c[0] + '"/>';
    for (let i = 0; i < 13; i++) {
      const x = r(0, w * 0.8), y = r(0, h * 0.8), a = r(0.12, 0.42) * w, b = r(0.1, 0.4) * h;
      const giro = 'transform="rotate(' + f(r(-14, 14)) + ' ' + f(x) + ' ' + f(y) + ')" fill="' + c[1 + (i % (c.length - 1))] + '"';
      o += i % 3 === 0 ? '<path d="' + mancha(r, x + a / 2, y + b / 2, a / 2) + '" ' + giro + '/>' : '<rect x="' + f(x) + '" y="' + f(y) + '" width="' + f(a) + '" height="' + f(b) + '" ' + giro + '/>';
    }
    return o;
  },
};

const T = {
  oleo: ['Óleo sobre lienzo', 'Oil on canvas', '120 × 90 cm', 'Pintura abstracta de prueba', 'Placeholder abstract painting'],
  ilustracion: ['Tinta sobre papel', 'Ink on paper', '50 × 35 cm', 'Ilustración de líneas de prueba', 'Placeholder line illustration'],
  escultura: ['Cerámica', 'Ceramic', '60 × 28 × 25 cm', 'Escultura vertical de prueba', 'Placeholder upright sculpture'],
  performance: ['Registro fotográfico', 'Photographic record', '', 'Registro de performance de prueba', 'Placeholder performance record'],
  colaboracion: ['Técnica mixta', 'Mixed media', '100 × 140 cm', 'Collage de prueba', 'Placeholder collage'],
};
const muestras = [
  ['marea', 'Marea', 'Tide', 'oleo', 1100, 1400, ['#12355b', '#2f7f93', '#e8d9b8', '#d4572e', '#0b1d33'], 'disponible'],
  ['ecos', 'Ecos', 'Echoes', 'ilustracion', 1000, 1400, ['#f6f3ea', '#f2b632', '#161616'], 'disponible'],
  ['vertebra', 'Vértebra', 'Vertebra', 'escultura', 1050, 1400, ['#f3e4d2', '#b9805c', '#4a2a1d'], 'vendida'],
  ['cuerpo-presente', 'Cuerpo presente', 'Present Body', 'performance', 1500, 1000, ['#14100f', '#7c2d25', '#f4d8c4'], 'no-disponible'],
  ['a-cuatro-manos', 'A cuatro manos', 'Four Hands', 'colaboracion', 1500, 1080, ['#f0ede6', '#e2452f', '#1d4fa3', '#f3bf3a', '#151515', '#8fb7a5'], 'disponible'],
  ['siesta', 'Siesta', 'Siesta', 'oleo', 1500, 1050, ['#e7a08b', '#c4413c', '#f4d9b0', '#6d7f45', '#7a2440'], 'disponible'],
  ['contorno', 'Contorno', 'Outline', 'ilustracion', 1200, 1200, ['#f3f1f7', '#ee6a5b', '#1b2a6b'], 'vendida'],
  ['raiz', 'Raíz', 'Root', 'escultura', 1000, 1400, ['#dfe9e4', '#6e9488', '#20372f'], 'disponible'],
  ['ensayo', 'Ensayo', 'Rehearsal', 'performance', 1500, 1000, ['#0c1522', '#33567a', '#e9eef2'], 'no-disponible'],
  ['monte', 'Monte', 'Hill', 'oleo', 1200, 1200, ['#33502f', '#8aa552', '#ecd15a', '#22322b', '#e9e4d0'], 'vendida'],
  ['pulso', 'Pulso', 'Pulse', 'ilustracion', 1000, 1350, ['#e5ecf0', '#9cc3d6', '#c42c2c'], 'disponible'],
  ['mural-comun', 'Mural común', 'Common Mural', 'colaboracion', 1600, 1000, ['#23324a', '#f08a4b', '#f5d7c1', '#4fa39a', '#c93a5b'], 'no-disponible'],
  ['nido', 'Nido', 'Nest', 'escultura', 1200, 1300, ['#fbfbfb', '#a5a5ab', '#3c3c45'], 'disponible'],
  ['noche-larga', 'Noche larga', 'Long Night', 'oleo', 1100, 1450, ['#1a1530', '#54307a', '#d9698c', '#f2b48a', '#0c0a17'], 'disponible'],
];

await mkdir(IMG, { recursive: true });
await mkdir(DATOS, { recursive: true });
for (const [i, [slug, es, ingles, tipo, w, h, colores, estado]] of muestras.entries()) {
  const svg = '<svg xmlns="http://www.w3.org/2000/svg" width="' + w + '" height="' + h + '">' + pintores[tipo](azar(i + 3), w, h, colores, i + 2) + '</svg>';
  await sharp(Buffer.from(svg)).resize(w, h).flatten().jpeg({ quality: 88 }).toFile(fileURLToPath(new URL(slug + '.jpg', IMG)));
  const [tec, tecEn, medidas, alt, altEn] = T[tipo];
  const ficha = {
    titulo: es, titulo_en: ingles, orden: i + 1, disciplina: tipo, anio: 2026 - (i % 4), tecnica: tec, tecnica_en: tecEn,
    ...(medidas && { medidas }), estado,
    descripcion: 'Texto de prueba. Aquí va la historia de la obra en dos o tres frases.',
    descripcion_en: 'Placeholder text. The story of the work goes here, in two or three sentences.',
    imagen: '../../assets/obras/' + slug + '.jpg', alt, alt_en: altEn,
  };
  await writeFile(new URL(slug + '.yaml', DATOS), Object.entries(ficha).map(([k, v]) => k + ': ' + JSON.stringify(v)).join('\n') + '\n');
}
console.log(muestras.length + ' obras de prueba generadas');
