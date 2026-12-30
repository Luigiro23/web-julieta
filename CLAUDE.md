# CLAUDE.md

Portafolio de la artista Julieta Gordillo (obras y proyectos), bilingüe español/inglés. Sitio estático hecho con Astro 7, sin framework de UI ni librerías de animación. Está en borrador: imágenes, fichas y textos son de prueba.

## Comandos

- `npm run dev`: servidor de desarrollo
- `npm run build`: genera `dist/`
- `npm run preview`: sirve lo generado
- `npm run muestras`: regenera las obras de prueba. **Sobrescribe** las fichas e imágenes con el mismo nombre; no usarlo sobre obras reales.

No hay pruebas ni linter configurados: verifica los cambios con `npm run build` y en el navegador.

El formato de las fichas de obras y proyectos y la lista de pendientes antes de publicar están en `README.md`.

## Cómo funciona

### Contenido
- Cada obra es un `.yaml` en `src/content/obras/` y cada proyecto uno en `src/content/proyectos/`. El esquema está en `src/content.config.ts`; si agregas un campo, actualiza también el README y `scripts/generar-muestras.mjs`.
- El nombre del archivo de una obra es su `id` y parte de su URL.
- Los proyectos referencian obras por `id`: al borrar o renombrar una obra, revisa `src/content/proyectos/`.
- El orden de las obras sale del campo `orden` (`obrasOrdenadas()` en `src/datos.ts`). La portada asume que hay al menos una obra.

### Páginas e idiomas
- Los archivos de `src/pages/` solo pasan `lang` a un componente de `src/components/`. El diseño y la lógica van en el componente, no en la página.
- Español en la raíz, inglés en `/en/`. Toda ruta nueva necesita ambas páginas y su entrada en `rutas` de `src/i18n.ts`.
- Los textos de la interfaz van en `textos` de `src/i18n.ts`, en los dos idiomas. La excepción es la biografía y el CV, que están en `src/components/Sobre.astro`.
- En el contenido, los campos `*_en` son opcionales; `en()` usa el español si faltan.
- Las URL llevan diagonal final (`trailingSlash: 'always'`).
- `src/layouts/Base.astro` pone cabecera, meta, `canonical`/`hreflang` y recibe `camino` con la ruta de la página en cada idioma.

### Portada (`Inicio.astro` + `carrusel.ts`)
- Un carrusel en bucle: tira de obras, filtro por disciplina y el título grande de la obra del centro.
- El HTML es una lista normal de obras. Los estilos del carrusel van bajo `:global(.js)`, así que sin JavaScript la lista sigue funcionando.
- `carrusel.ts` depende de los atributos `data-*` que pone `Inicio.astro`: cambia ambos juntos.
- Cuando hay pocas obras, el script las clona para llenar la tira.
- El filtro y la obra del centro se guardan en `sessionStorage`.
- Se respeta `prefers-reduced-motion`; los cambios de animación deben conservarlo.

### Otras interacciones
- La imagen que se toca "viaja" a su ficha con View Transitions (`a[data-obra]` y el script de `Base.astro`).
- El filtro por disciplina de `Obras.astro` es del lado del cliente. La cuadrícula recorta las obras a cuadrado; la ficha las muestra enteras.
- "Me interesa esta obra" solo aparece si `estado` es `disponible` y abre WhatsApp (`enlaceWhatsApp` en `src/config.ts`).

### Configuración
- `src/config.ts`: nombre, contacto y `borrador` (mientras sea `true`, las páginas llevan `noindex`). Lo que se ponga aquí será público.
- `astro.config.mjs`: se publica en GitHub Pages bajo `/web-julieta/` (`site` y `base`), con `.github/workflows/publicar.yml` en cada push a `main`. Los enlaces internos salen de `rutas` o llevan `import.meta.env.BASE_URL`.

## Convenciones

- Código, nombres y comentarios en español.
- TypeScript estricto.
- Estilos globales y variables en `src/estilos.css`; los de cada sección, en el `<style>` de su componente.
- Diseño en blanco y negro; el rojo (`--punto`) se reserva para marcar obras vendidas.
