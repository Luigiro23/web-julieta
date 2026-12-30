// Portada: una tira de obras en bucle; la del centro se ve más grande y da nombre
// al título de abajo. Solo transformaciones CSS, sin librerías.

const limitar = (n: number, a = 0, b = 1) => Math.min(b, Math.max(a, n));
/** Resto siempre positivo. */
const vuelta = (n: number, total: number) => ((n % total) + total) % total;

function leer(clave: string) {
  try { return sessionStorage.getItem(clave); } catch { return null; }
}
function guardar(clave: string, valor: string) {
  try { sessionStorage.setItem(clave, valor); } catch { /* sin almacenamiento no pasa nada */ }
}

export function montarCarrusel(raiz: HTMLElement) {
  const uno = <T extends HTMLElement>(s: string) => raiz.querySelector<T>(s)!;
  const tira = uno<HTMLUListElement>('ul');
  const originales = [...tira.querySelectorAll<HTMLLIElement>('li')];
  const filtros = [...raiz.querySelectorAll<HTMLElement>('[data-filtro]')];
  const botonPausa = uno<HTMLButtonElement>('[data-pausa]');
  const quieto = matchMedia('(prefers-reduced-motion: reduce)');

  let filtro = filtros.find((b) => b.dataset.filtro === leer('filtro'))?.dataset.filtro ?? '';
  let items: HTMLLIElement[] = [];
  let pos = 0, meta = 0;
  let girando = true;
  let encima = false;
  let ultimoGesto = -1e9;
  let activa = -1;
  let ancho = 0, lado = 0, separacion = 0;

  const enlace = (i: number) => items[i].querySelector('a')!;

  function medir() {
    ancho = raiz.clientWidth;
    lado = ancho < 700 ? ancho * 0.36 : Math.min(ancho / 8, raiz.clientHeight * 0.3);
    separacion = lado * 1.08;
    raiz.style.setProperty('--lado', lado + 'px');
  }

  // Pone en la tira las obras del filtro, repetidas las veces necesarias para que
  // el bucle no deje huecos. Las copias no se anuncian ni reciben foco.
  function armar(id: string | null) {
    const elegidas = originales.filter((li) => !filtro || li.dataset.disciplina === filtro);
    const minimo = Math.ceil(ancho / separacion) + 3;
    const veces = Math.max(1, Math.ceil(minimo / elegidas.length));
    items = [];
    for (let v = 0; v < veces; v++) {
      for (const li of elegidas) {
        const el = v === 0 ? li : (li.cloneNode(true) as HTMLLIElement);
        if (v > 0) {
          el.setAttribute('aria-hidden', 'true');
          el.querySelector('a')!.tabIndex = -1;
          el.querySelector('img')!.style.viewTransitionName = '';
        }
        items.push(el);
      }
    }
    tira.replaceChildren(...items);
    pos = meta = Math.max(0, elegidas.findIndex((li) => li.querySelector('a')!.dataset.id === id));
    activa = -1;
  }

  function cartela(i: number) {
    if (i === activa) return;
    activa = i;
    const d = enlace(i).dataset;
    uno('[data-c-disciplina]').textContent = d.disciplinaTexto!;
    uno('[data-c-titulo]').textContent = d.titulo!;
    uno('[data-c-pie]').textContent = d.pie!;
    const estado = uno('[data-c-estado]');
    estado.textContent = d.estadoTexto!;
    estado.dataset.estado = d.estado!;
    if (!quieto.matches) uno('[data-c-titulo]').animate([{ opacity: 0.2 }, { opacity: 1 }], 350);
  }

  function pintar() {
    const N = items.length;
    items.forEach((li, i) => {
      const d = vuelta(i - pos + N / 2, N) - N / 2; // distancia con signo al centro
      const cerca = limitar(1 - Math.abs(d));
      const x = d * separacion + limitar(d, -1, 1) * lado * 0.1;
      li.style.transform = 'translate3d(' + x.toFixed(2) + 'px,0,0) scale(' + (1 + cerca * 0.2).toFixed(3) + ')';
      li.style.zIndex = cerca > 0.5 ? '1' : '0';
    });
    cartela(vuelta(Math.round(pos), N));
  }

  let antes = performance.now();
  function cuadro(ahora: number) {
    const dt = Math.min((ahora - antes) / 1000, 0.05);
    antes = ahora;
    const libre = ahora - ultimoGesto;
    if (!arrastre && libre > 180) {
      const pasea = girando && !quieto.matches && !encima && libre > 2500 && !tira.querySelector('a:focus-visible');
      if (pasea) meta += dt * 0.4;
      else meta = Math.round(meta);
    }
    pos = quieto.matches ? meta : pos + (meta - pos) * (1 - Math.exp(-dt * 7));
    pintar();
    requestAnimationFrame(cuadro);
  }

  const gesto = () => { ultimoGesto = performance.now(); };
  // Va a la obra i por el camino más corto.
  function irA(i: number) {
    gesto();
    const N = items.length;
    meta = Math.round(meta + vuelta(i - meta + N / 2, N) - N / 2);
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
    if (e.button !== 0 || (e.target as Element).closest('button')) return;
    arrastre = { x: e.clientX, meta, id: e.pointerId };
  });
  addEventListener('pointermove', (e) => {
    if (!arrastre || e.pointerId !== arrastre.id) return;
    const dx = e.clientX - arrastre.x;
    if (!movio && Math.abs(dx) < 7) return;
    movio = true;
    gesto();
    raiz.classList.add('arrastrando');
    meta = arrastre.meta - dx / separacion;
  });
  const soltar = () => { arrastre = null; raiz.classList.remove('arrastrando'); };
  addEventListener('pointerup', soltar);
  addEventListener('pointercancel', soltar);

  tira.addEventListener('pointerover', (e) => { if (e.pointerType === 'mouse') encima = !!(e.target as Element).closest('a'); });
  tira.addEventListener('pointerleave', () => { encima = false; });
  tira.addEventListener('focusin', (e) => {
    const a = e.target as HTMLElement;
    if (a.matches(':focus-visible')) irA(items.indexOf(a.closest('li')!));
  });
  // La primera pulsación trae la obra al centro; si ya está ahí, la abre.
  tira.addEventListener('click', (e) => {
    const li = (e.target as Element).closest('li');
    if (!li) return;
    const i = items.indexOf(li);
    if (movio) return e.preventDefault();
    if (e.detail !== 0 && i !== activa) { e.preventDefault(); irA(i); }
  });

  uno('[data-ver]').addEventListener('click', () => enlace(activa).click());
  raiz.querySelectorAll<HTMLElement>('[data-paso]').forEach((b) => b.addEventListener('click', () => paso(Number(b.dataset.paso))));
  addEventListener('keydown', (e) => {
    if (e.altKey || e.ctrlKey || e.metaKey) return;
    if (e.key === 'ArrowRight') paso(1);
    else if (e.key === 'ArrowLeft') paso(-1);
    else return;
    e.preventDefault();
  });

  function reflejar() {
    filtros.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.filtro === filtro)));
    botonPausa.hidden = quieto.matches;
    botonPausa.textContent = girando ? botonPausa.dataset.pausar! : botonPausa.dataset.reanudar!;
  }

  // Al filtrar, las obras salen una tras otra y entran las nuevas del mismo modo.
  const escalonar = (entran: boolean) =>
    Promise.all(items.map((li, i) => {
      const N = items.length;
      const orden = limitar(vuelta(i - Math.round(pos) + N / 2, N) - N / 2 + 4, 0, 8); // de izquierda a derecha
      const cuadros = [{ opacity: 0 }, { opacity: 1 }];
      if (!entran) cuadros.reverse();
      return li.querySelector('a')!.animate(cuadros, { duration: 250, delay: orden * 45, fill: 'both' }).finished;
    }));

  let cambio = 0;
  filtros.forEach((b) => b.addEventListener('click', async () => {
    if (b.dataset.filtro === filtro) return;
    filtro = b.dataset.filtro!;
    guardar('filtro', filtro);
    reflejar();
    gesto();
    const turno = ++cambio;
    if (!quieto.matches) await escalonar(false);
    if (turno !== cambio) return; // se eligió otro filtro mientras tanto
    originales.forEach((li) => li.querySelector('a')!.getAnimations().forEach((a) => a.cancel()));
    armar(null);
    pintar();
    if (!quieto.matches) escalonar(true);
  }));
  botonPausa.addEventListener('click', () => {
    girando = !girando;
    ultimoGesto = girando ? -1e9 : performance.now();
    reflejar();
  });
  quieto.addEventListener('change', reflejar);

  // Al volver de una ficha, la misma obra sigue al centro.
  addEventListener('pagehide', () => guardar('obra', enlace(activa).dataset.id!));

  medir();
  armar(leer('obra'));
  reflejar();
  pintar();
  new ResizeObserver(() => {
    const antesAncho = ancho;
    medir();
    if (ancho !== antesAncho) armar(enlace(activa).dataset.id!);
  }).observe(raiz);
  requestAnimationFrame(cuadro);
}
