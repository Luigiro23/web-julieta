// Portada: las mismas obras se acomodan en tres formas: una órbita alrededor del
// nombre, una caja de vinilos que se hojea y un disco que gira con las obras encima. Solo transformaciones CSS, sin librerías.

type Pose = { x: number; y: number; z: number; rx: number; ry: number; rz: number; e: number; velo: number; o: number };
const MODOS = ['orbita', 'vinilos', 'disco'] as const;
type Modo = (typeof MODOS)[number];

const mezclar = (a: number, b: number, k: number) => a + (b - a) * k;
const limitar = (n: number, a = 0, b = 1) => Math.min(b, Math.max(a, n));
const suave = (k: number) => 1 - Math.pow(1 - k, 4);
const suaveIO = (k: number) => (k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2);

function leer(clave: string) {
  try { return sessionStorage.getItem(clave); } catch { return null; }
}
function guardar(clave: string, valor: string) {
  try { sessionStorage.setItem(clave, valor); } catch { /* sin almacenamiento no pasa nada */ }
}

export function montarEscena(raiz: HTMLElement) {
  const uno = <T extends HTMLElement>(s: string) => raiz.querySelector<T>(s)!;
  const nombre = uno('h1');
  const disco = uno('[data-disco]');
  const marca = document.querySelector<HTMLElement>('.marca')!;
  const items = [...raiz.querySelectorAll<HTMLElement>('li')].map((el) => ({
    el, a: el.querySelector('a')!, r: Number(el.dataset.r), w: 0, h: 0,
  }));
  const N = items.length;
  const quieto = matchMedia('(prefers-reduced-motion: reduce)');
  const botonPausa = uno<HTMLButtonElement>('[data-pausa]');

  let modo: Modo = MODOS.find((m) => m === leer('modo')) ?? 'orbita';
  // Cuánto pesa cada forma en la pose final; al cambiar de vista se va de "desde" al modo elegido.
  const pesosDe = (m: Modo) => MODOS.map((x) => (x === m ? 1 : 0) as number);
  let desde = pesosDe(modo);
  let avance = 1;
  const pesos = () => pesosDe(modo).map((p, i) => mezclar(desde[i], p, suaveIO(avance)));
  let pos = Number(leer('pos')) || 0;
  let meta = pos;
  let entrada = quieto.matches || leer('visto') ? 1 : 0;
  let girando = !quieto.matches;
  let ultimoGesto = -1e9;
  let encima = false;
  let activa = -1;
  let ancho = 0, alto = 0;

  function medir() {
    ancho = raiz.clientWidth;
    alto = raiz.clientHeight;
    const lado = Math.min(ancho * 0.56, alto * 0.46);
    for (const it of items) {
      it.w = lado * Math.sqrt(it.r);
      it.h = lado / Math.sqrt(it.r);
      it.el.style.width = it.w + 'px';
      it.el.style.height = it.h + 'px';
      it.el.style.margin = -it.h / 2 + 'px 0 0 ' + -it.w / 2 + 'px';
    }
    const { radio } = plato();
    disco.style.width = disco.style.height = radio * 2 + 'px';
    disco.style.fontSize = radio * 0.052 + 'px';
  }

  const movil = () => ancho < 700;
  const radioZ = () => limitar(ancho * 0.5, 420, 760);

  const plato = () => ({
    radio: movil() ? ancho * 0.74 : Math.min(ancho * 0.42, alto * 0.68),
    giro: movil() ? 44 : 55, // inclinación en grados
    y: alto * (movil() ? -0.07 : 0.01),
  });

  function orbita(d: number, i: number, t: number): Pose {
    const a = (d / N) * Math.PI * 2;
    const c = Math.cos(a), s = Math.sin(a);
    const flota = quieto.matches ? 0 : Math.sin(t * 0.7 + i * 1.9) * 7;
    return {
      x: s * Math.min(ancho * (movil() ? 0.62 : 0.52), 1000),
      y: c * alto * (movil() ? 0.27 : 0.3) - alto * (movil() ? 0.14 : 0.11) + flota,
      z: (c - 1) * radioZ(),
      rx: 0, ry: s * -24, rz: 0, e: movil() ? 0.66 : 0.62,
      velo: (1 - c) * 0.24, o: 1,
    };
  }

  function vinilos(d: number, h: number): Pose {
    const base = alto * (movil() ? 0.17 : 0.26) - h / 2;
    if (d < 0) {
      const k = Math.min(-d, 1); // la que ya pasó cae hacia quien mira
      return { x: -k * 30, y: base + k * alto * 0.08, z: k * 160, rx: k * -84, ry: 0, rz: 0, e: 1, velo: 0, o: 1 - k * k };
    }
    const cerca = Math.min(d, 1);
    return {
      x: d * ancho * (movil() ? 0.045 : 0.075) - ancho * 0.08,
      y: base - d * alto * 0.035, z: -d * 130,
      rx: 0, ry: cerca * -26, rz: 0, e: 1,
      velo: limitar(d * 0.07), o: limitar(9 - d),
    };
  }

  function sobreDisco(d: number, i: number, h: number): Pose {
    const { radio, giro, y } = plato();
    const r = radio * 0.74;
    const a = (d / N) * Math.PI * 2;
    const t = (giro * Math.PI) / 180;
    const sube = suaveIO(limitar(1 - Math.abs(d))); // la del frente se levanta
    const e = mezclar(movil() ? 0.42 : 0.36, movil() ? 0.8 : 0.62, sube);
    const sobre = 4 + (i % 3) * 2; // separación del plato, evita que dos obras se encimen en el mismo plano
    return {
      x: Math.sin(a) * r,
      y: y + Math.cos(a) * r * Math.cos(t) - sobre * Math.sin(t) - sube * (h * e * 0.5 - alto * 0.05),
      z: (Math.cos(a) - 1) * r * Math.sin(t) + sobre * Math.cos(t) + sube * 90,
      rx: giro * (1 - sube), ry: 0, rz: ((-a * 180) / Math.PI) * (1 - sube), e,
      velo: 0, o: 1,
    };
  }

  function cartela(i: number) {
    if (i === activa) return;
    activa = i;
    const d = items[i].a.dataset;
    uno('[data-c-titulo]').textContent = d.titulo!;
    uno('[data-c-pie]').textContent = d.pie!;
    const estado = uno('[data-c-estado]');
    estado.textContent = d.estadoTexto!;
    estado.dataset.estado = d.estado!;
  }

  // Distancia con signo de la obra i a la que está al frente.
  function distancia(i: number, atras: number) {
    let d = (((i - pos) % N) + N) % N;
    if (d > N - atras) d -= N;
    return d;
  }

  function pintar(t: number) {
    const [wo, m, wd] = pesos();
    items.forEach((it, i) => {
      const o = orbita(distancia(i, N / 2), i, t);
      const v = vinilos(distancia(i, 1), it.h);
      const p = {} as Pose;
      const s = sobreDisco(distancia(i, N / 2), i, it.h);
      for (const c in o) {
        const k = c as keyof Pose;
        p[k] = o[k] * wo + v[k] * m + s[k] * wd;
      }
      // Entrada: salen de una pila en el centro, una tras otra.
      const g = suave(limitar(entrada * 1.9 - (i / N) * 0.9));
      const eje = (it.h / 2) * m; // en la caja, giran sobre su borde inferior
      it.el.style.transform =
        'translate3d(' + (p.x * g).toFixed(2) + 'px,' + (p.y * g + eje).toFixed(2) + 'px,' + mezclar(-900 - i * 12, p.z, g).toFixed(2) + 'px)' +
        ' rotateX(' + p.rx.toFixed(2) + 'deg) rotateY(' + (p.ry * g).toFixed(2) + 'deg) rotateZ(' + (p.rz * g + (1 - g) * ((i * 47) % 30 - 15)).toFixed(2) + 'deg)' +
        ' scale(' + p.e.toFixed(3) + ') translateY(' + (-eje).toFixed(2) + 'px)';
      const op = p.o * limitar(g * 5);
      it.el.style.opacity = op.toFixed(3);
      it.el.style.visibility = op < 0.02 ? 'hidden' : 'visible';
      it.el.style.setProperty('--velo', p.velo.toFixed(3));
    });
    const pl = plato();
    const fondo = pl.radio * 0.74 * Math.sin((pl.giro * Math.PI) / 180);
    disco.style.visibility = wd < 0.01 ? 'hidden' : 'visible';
    disco.style.opacity = limitar(wd * 1.5 - 0.5).toFixed(3);
    disco.style.transform =
      'translate(-50%,-50%) translate3d(0,' + pl.y.toFixed(1) + 'px,' + (-fondo).toFixed(1) + 'px) rotateX(' + pl.giro + 'deg) rotateZ(' +
      (((pos % N) / N) * 360).toFixed(2) + 'deg) scale(' + mezclar(0.7, 1, wd).toFixed(3) + ')';
    const n = 1 - limitar((1 - wo) * 1.6);
    nombre.style.transform = 'translate(-50%,-50%) translate3d(0,' + (-alto * (movil() ? 0.1 : 0.115)).toFixed(1) + 'px,' + -radioZ() + 'px) scale(' + (1 + radioZ() / 1400).toFixed(3) + ')';
    nombre.style.opacity = n.toFixed(3);
    marca.style.opacity = (1 - n).toFixed(3);
    cartela(((Math.round(pos) % N) + N) % N);
  }

  let antes = performance.now();
  function cuadro(ahora: number) {
    const dt = Math.min((ahora - antes) / 1000, 0.05);
    antes = ahora;
    const libre = ahora - ultimoGesto;
    if (entrada < 1) {
      entrada = Math.min(1, entrada + dt / 2.4);
      if (entrada === 1) guardar('visto', '1');
    }
    if (!arrastre && libre > 180) {
      const pasea = modo !== 'vinilos' && girando && !encima && libre > 2500 && !raiz.querySelector('li a:focus-visible');
      if (pasea) meta += dt * 0.32;
      else meta = Math.round(meta);
    }
    pos = quieto.matches ? meta : mezclar(pos, meta, 1 - Math.exp(-dt * 7));
    avance = quieto.matches ? 1 : Math.min(1, avance + dt / 1.1);
    pintar(ahora / 1000);
    requestAnimationFrame(cuadro);
  }

  const gesto = () => { ultimoGesto = performance.now(); };
  function irA(i: number) {
    gesto();
    let d = (((i - meta) % N) + N) % N;
    if (d > N / 2) d -= N;
    meta = Math.round(meta + d);
  }
  const paso = (n: number) => { gesto(); meta = Math.round(meta) + n; };

  raiz.addEventListener('wheel', (e) => {
    if (e.ctrlKey) return;
    e.preventDefault();
    gesto();
    const px = (Math.abs(e.deltaY) > Math.abs(e.deltaX) ? e.deltaY : e.deltaX) * (e.deltaMode === 1 ? 30 : 1);
    meta += limitar(px, -160, 160) * 0.006;
  }, { passive: false });

  let arrastre: { x: number; meta: number; id: number } | null = null;
  let movio = false;
  raiz.addEventListener('pointerdown', (e) => {
    movio = false;
    if (e.button !== 0 || (e.target as Element).closest('button, .cartela')) return;
    arrastre = { x: e.clientX, meta, id: e.pointerId };
  });
  addEventListener('pointermove', (e) => {
    if (!arrastre || e.pointerId !== arrastre.id) return;
    const dx = e.clientX - arrastre.x;
    if (!movio && Math.abs(dx) < 7) return;
    movio = true;
    gesto();
    raiz.classList.add('arrastrando');
    meta = arrastre.meta - dx / (ancho * (movil() ? 0.22 : 0.12));
  });
  const soltar = () => { arrastre = null; raiz.classList.remove('arrastrando'); };
  addEventListener('pointerup', soltar);
  addEventListener('pointercancel', soltar);

  items.forEach((it, i) => {
    it.a.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') encima = true; });
    it.a.addEventListener('pointerleave', () => { encima = false; });
    it.a.addEventListener('focus', () => { if (it.a.matches(':focus-visible')) irA(i); });
    // La primera pulsación trae la obra al frente; si ya está al frente, la abre.
    it.a.addEventListener('click', (e) => {
      if (movio) return e.preventDefault();
      if (e.detail !== 0 && i !== activa) { e.preventDefault(); irA(i); }
    });
  });

  uno('[data-ver]').addEventListener('click', () => items[activa].a.click());
  raiz.querySelectorAll<HTMLElement>('[data-paso]').forEach((b) => b.addEventListener('click', () => paso(Number(b.dataset.paso))));
  addEventListener('keydown', (e) => {
    if (e.altKey || e.ctrlKey || e.metaKey) return;
    if (e.key === 'ArrowRight' || e.key === 'ArrowDown') paso(1);
    else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') paso(-1);
    else return;
    e.preventDefault();
  });

  const modos = raiz.querySelectorAll<HTMLElement>('[data-modo]');
  function reflejar() {
    modos.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.modo === modo)));
    botonPausa.hidden = modo === 'vinilos' || quieto.matches;
    botonPausa.textContent = girando ? botonPausa.dataset.pausar! : botonPausa.dataset.reanudar!;
  }
  modos.forEach((b) => b.addEventListener('click', () => {
    if (b.dataset.modo === modo) return;
    desde = pesos();
    avance = 0;
    modo = b.dataset.modo as Modo;
    gesto();
    guardar('modo', modo);
    reflejar();
  }));
  botonPausa.addEventListener('click', () => {
    girando = !girando;
    ultimoGesto = girando ? -1e9 : performance.now();
    reflejar();
  });
  quieto.addEventListener('change', reflejar);

  // Al volver de una ficha, la misma obra sigue al frente.
  addEventListener('pagehide', () => guardar('pos', String(Math.round(pos))));

  new ResizeObserver(medir).observe(raiz);
  medir();
  reflejar();
  pintar(0);
  requestAnimationFrame(cuadro);
}
