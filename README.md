# Julieta Gordillo — sitio web

Portafolio de la artista Julieta Gordillo: obras y proyectos, en español e inglés. Hecho con [Astro](https://astro.build).

> **En borrador.** Las imágenes, fichas y textos actuales son de prueba.

## Requisitos

Node.js >=22.23.4

## Comandos

| Comando | Qué hace |
| --- | --- |
| `npm install` | Instala las dependencias |
| `npm run dev` | Servidor local de desarrollo |
| `npm run build` | Genera el sitio en `dist/` |
| `npm run preview` | Muestra localmente lo generado |
| `npm run muestras` | Regenera las obras de prueba (sobrescribe las fichas e imágenes con el mismo nombre) |

## Estructura

```
src/
  config.ts          Nombre, contacto y modo borrador
  i18n.ts            Textos de la interfaz y rutas (es / en)
  content/obras/     Una ficha .yaml por obra
  content/proyectos/ Una ficha .yaml por proyecto
  assets/obras/      Imágenes de las obras
  components/        Secciones del sitio
  pages/             Rutas (español en la raíz, inglés en /en/)
  carrusel.ts        Carrusel de la portada
```

## Agregar una obra

1. Guarda la imagen en `src/assets/obras/`.
2. Crea `src/content/obras/mi-obra.yaml` (el nombre del archivo será parte de la URL):

```yaml
titulo: "Mi obra"
titulo_en: "My work"          # opcional
orden: 15
disciplina: "oleo"            # oleo, ilustracion, escultura, performance o colaboracion
anio: 2026
tecnica: "Óleo sobre lienzo"
tecnica_en: "Oil on canvas"   # opcional
medidas: "120 × 90 cm"        # opcional
estado: "disponible"          # disponible, vendida o no-disponible
descripcion: "..."            # opcional
descripcion_en: "..."         # opcional
imagen: "../../assets/obras/mi-obra.jpg"
alt: "Descripción de la imagen"
alt_en: "Image description"   # opcional
```

Si falta un texto en inglés, se muestra el de español.

## Agregar un proyecto

Crea un archivo en `src/content/proyectos/`:

```yaml
titulo: "Mi proyecto"
titulo_en: "My project"       # opcional
orden: 4
anio: 2026
con: []                       # nombres de colaboradores
texto: |-                     # una línea en blanco separa párrafos
  Primer párrafo.

  Segundo párrafo.
texto_en: "..."               # opcional
obras: ["marea", "nido"]      # nombres de fichas de obras, al menos una
```

La imagen de la primera obra de la lista es la portada del proyecto. Los filtros de la página de proyectos salen de las disciplinas de sus obras.

## Antes de publicar

- [ ] Reemplazar las obras y proyectos de prueba
- [ ] Escribir biografía, formación y exposiciones en `src/components/Sobre.astro`
- [ ] Llenar `whatsapp`, `correo` e `instagram` en `src/config.ts` (serán públicos)
- [ ] Poner el dominio definitivo en `astro.config.mjs`
- [ ] Cambiar `borrador` a `false` en `src/config.ts` para que los buscadores indexen el sitio
