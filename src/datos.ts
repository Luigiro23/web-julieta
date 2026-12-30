import { getCollection, getEntries } from 'astro:content';

export async function obrasOrdenadas() {
  return (await getCollection('obras')).sort((a, b) => a.data.orden - b.data.orden);
}

/** Proyectos en su orden, cada uno con las fichas de sus obras. */
export async function proyectosOrdenados() {
  const proyectos = (await getCollection('proyectos')).sort((a, b) => a.data.orden - b.data.orden);
  return Promise.all(proyectos.map(async (p) => ({ ...p, piezas: await getEntries(p.data.obras) })));
}

export type ProyectoConPiezas = Awaited<ReturnType<typeof proyectosOrdenados>>[number];
