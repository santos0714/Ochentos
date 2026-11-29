/**
 * Textos y enlaces de marca. Todo lo que aparece aquí proviene de materiales
 * oficiales de Ochentos (portada del menú PDF, ochentos.com y la ficha de Google Maps
 * que proporcionó el cliente). Edítelo aquí si cambia; no vive en el Excel porque
 * no es contenido del menú.
 */
export const BRAND = {
  name: 'Ochentos Pizza',
  // Portada del menú PDF (octubre 2026)
  tagline: '¡Del campo sólo lo mejor!',
  hashtag: '#soloenochentos',
  // ochentos.com (teléfono, ubicación y presentación de cada sucursal: src/config/branches.ts)
  site: 'https://ochentos.com/',
  instagram: 'https://www.instagram.com/ochentospizza',
  // Cuenta de Centro Histórico (verificada en Instagram el 29-nov-2026)
  instagramCentro: 'https://www.instagram.com/ochentospizzacentrohistorico',
  facebook: 'https://www.facebook.com/1514739185483660',
  tiktok: 'https://www.tiktok.com/@ochentos.pizza',
  // WhatsApp (confirmado el 28-nov-2026: mismo número de San Antonio, 646 163 1798).
  // Formato internacional sin «+» ni espacios, como lo pide wa.me.
  whatsapp: '526461631798',
  whatsappMensaje: 'Hola, los contacto desde la página de Ochentos Pizza.',
  pricesNote: 'Precios en pesos mexicanos (MXN).',
} as const;
