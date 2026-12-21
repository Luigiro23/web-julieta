import { defineCollection, reference } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const obras = defineCollection({
  loader: glob({ pattern: '*.yaml', base: './src/content/obras' }),
  schema: ({ image }) =>
    z.object({
      titulo: z.string(),
      titulo_en: z.string().optional(),
      orden: z.number(),
      disciplina: z.enum(['oleo', 'ilustracion', 'escultura', 'performance', 'colaboracion']),
      anio: z.number(),
      tecnica: z.string(),
      tecnica_en: z.string().optional(),
      medidas: z.string().optional(),
      estado: z.enum(['disponible', 'vendida', 'no-disponible']),
      descripcion: z.string().optional(),
      descripcion_en: z.string().optional(),
      imagen: image(),
      alt: z.string(),
      alt_en: z.string().optional(),
    }),
});

const proyectos = defineCollection({
  loader: glob({ pattern: '*.yaml', base: './src/content/proyectos' }),
  schema: z.object({
    titulo: z.string(),
    titulo_en: z.string().optional(),
    orden: z.number(),
    anio: z.number(),
    con: z.array(z.string()).default([]),
    texto: z.string(),
    texto_en: z.string().optional(),
    obras: z.array(reference('obras')).min(1),
  }),
});

export const collections = { obras, proyectos };
