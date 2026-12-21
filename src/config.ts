export const sitio = {
  nombre: 'Julieta Gordillo',
  // Solo dígitos, con código de país (México: 52 + 10 dígitos). Será visible para el público.
  // Mientras esté vacío, WhatsApp abre y deja elegir el contacto.
  whatsapp: '523141169068',
  correo: '',
  instagram: 'julieta.gordillo',
  // Mientras sea true, los buscadores no indexan el sitio.
  borrador: true,
};

export function enlaceWhatsApp(mensaje: string) {
  return 'https://wa.me/' + sitio.whatsapp + '?text=' + encodeURIComponent(mensaje);
}
