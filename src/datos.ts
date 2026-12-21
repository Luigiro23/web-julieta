import { getCollection } from 'astro:content';

export async function obrasOrdenadas() {
  return (await getCollection('obras')).sort((a, b) => a.data.orden - b.data.orden);
}
