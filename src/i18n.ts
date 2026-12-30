export type Idioma = 'es' | 'en';

// Carpeta en la que se publica el sitio (`base` en astro.config.mjs), sin la diagonal final.
const base = import.meta.env.BASE_URL.replace(/\/$/, '');

export const rutas = {
  inicio: { es: base + '/', en: base + '/en/' },
  obras: { es: base + '/obras/', en: base + '/en/works/' },
  proyectos: { es: base + '/proyectos/', en: base + '/en/projects/' },
  sobre: { es: base + '/sobre-mi/', en: base + '/en/about/' },
};

export const disciplinas = {
  oleo: { es: 'Óleo', en: 'Oil' },
  ilustracion: { es: 'Ilustración', en: 'Illustration' },
  escultura: { es: 'Escultura', en: 'Sculpture' },
  performance: { es: 'Performance', en: 'Performance' },
  colaboracion: { es: 'Colaboración', en: 'Collaboration' },
};

export const estados = {
  disponible: { es: 'Disponible', en: 'Available' },
  vendida: { es: 'Vendida', en: 'Sold' },
  'no-disponible': { es: 'No está a la venta', en: 'Not for sale' },
};

export const textos = {
  es: {
    descripcion: 'Obra y proyectos de la artista Julieta Gordillo.',
    saltar: 'Saltar al contenido',
    menu: 'Principal',
    obras: 'Obras',
    proyectos: 'Proyectos',
    sobre: 'Sobre mí',
    pausar: 'Pausar',
    reanudar: 'Reanudar',
    ver: 'Ver obra',
    anterior: 'Anterior',
    siguiente: 'Siguiente',
    todas: 'Todas',
    filtrar: 'Filtrar por disciplina',
    tecnica: 'Técnica',
    medidas: 'Medidas',
    anio: 'Año',
    disciplina: 'Disciplina',
    estado: 'Estado',
    meInteresa: 'Me interesa esta obra',
    avisoWhats: 'Se abre WhatsApp con el mensaje ya escrito.',
    ampliar: 'Ampliar imagen',
    cerrar: 'Cerrar',
    con: 'Con',
    leerMas: 'Leer más',
    compartir: 'Compartir',
    enlaceCopiado: 'Enlace copiado',
    inicio: 'Inicio',
    paginas: 'Páginas',
    contacto: 'Contacto',
    escribir: 'Escribir por WhatsApp',
    mensajeGeneral: 'Hola, Julieta. Vengo desde tu página web y me gustaría platicar contigo sobre tu obra.',
    formacion: 'Formación',
    exposiciones: 'Exposiciones',
    noEncontrada: 'Esta página no existe',
    volver: 'Volver al inicio',
  },
  en: {
    descripcion: 'Works and projects by the artist Julieta Gordillo.',
    saltar: 'Skip to content',
    menu: 'Main',
    obras: 'Works',
    proyectos: 'Projects',
    sobre: 'About',
    pausar: 'Pause',
    reanudar: 'Resume',
    ver: 'View work',
    anterior: 'Previous',
    siguiente: 'Next',
    todas: 'All',
    filtrar: 'Filter by discipline',
    tecnica: 'Medium',
    medidas: 'Dimensions',
    anio: 'Year',
    disciplina: 'Discipline',
    estado: 'Status',
    meInteresa: 'I am interested in this work',
    avisoWhats: 'Opens WhatsApp with the message already written.',
    ampliar: 'Enlarge image',
    cerrar: 'Close',
    con: 'With',
    leerMas: 'Read more',
    compartir: 'Share',
    enlaceCopiado: 'Link copied',
    inicio: 'Home',
    paginas: 'Pages',
    contacto: 'Contact',
    escribir: 'Message on WhatsApp',
    mensajeGeneral: 'Hi Julieta. I found you through your website and would love to talk with you about your work.',
    formacion: 'Education',
    exposiciones: 'Exhibitions',
    noEncontrada: 'This page does not exist',
    volver: 'Back to home',
  },
};

/** Devuelve la versión en inglés si existe; si no, la original en español. */
export function en(lang: Idioma, es: string, ingles?: string) {
  return lang === 'en' && ingles ? ingles : es;
}

export function mensajeObra(lang: Idioma, titulo: string, url: string) {
  return lang === 'en'
    ? 'Hi Julieta. I am interested in "' + titulo + '". Is it still available? ' + url
    : 'Hola, Julieta. Me interesa tu obra «' + titulo + '». ¿Sigue disponible? ' + url;
}
