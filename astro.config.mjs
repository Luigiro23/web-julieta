import { defineConfig } from 'astro/config';

export default defineConfig({
  // Publicado en GitHub Pages. Al tener dominio propio, cambiar `site` y quitar `base`.
  site: 'https://luigiro23.github.io',
  base: '/web-julieta/',
  trailingSlash: 'always',
});
