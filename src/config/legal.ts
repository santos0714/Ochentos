/**
 * Datos legales de la página web (aviso de privacidad, términos de uso y pie).
 *
 * Lo que vale `null` todavía no lo ha proporcionado el restaurante: en la página se muestra
 * como «Pendiente», a la vista, para que nadie lo pase por alto. NO inventar estos datos.
 * Ver docs/PENDIENTES.md › «Páginas legales».
 *
 * Los textos son un borrador basado en la práctica usual en México (Ley Federal de Protección
 * de Datos Personales en Posesión de los Particulares, vigente desde marzo de 2025, y Ley
 * Federal de Protección al Consumidor). Deben revisarse con un abogado antes de publicarse.
 */
export const LEGAL = {
  /** Persona física o moral responsable de los datos (razón social o nombre completo). */
  responsable: null as string | null,
  /** Domicilio para oír y recibir notificaciones. */
  domicilio: null as string | null,
  /** Correo (o medio) para solicitudes de privacidad: derechos ARCO y revocación. */
  contactoPrivacidad: null as string | null,
  /** ¿Se emiten facturas? Si es así, el aviso menciona los datos fiscales. */
  emiteFacturas: null as boolean | null,
  /** Fecha de la última actualización de los textos legales. */
  actualizado: '28 de noviembre de 2026',
  /** Ciudad cuyos tribunales resuelven controversias (términos de uso). */
  jurisdiccion: 'Ensenada, Baja California',
};

/** Leyendas para bebidas alcohólicas (se muestran en el pie de todas las páginas). */
export const LEYENDAS_ALCOHOL = ['Evite el exceso', 'Prohibida la venta de bebidas alcohólicas a menores de edad'];
