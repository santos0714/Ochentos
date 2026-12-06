/** Modelo de datos central del menú. Todo el sitio lee de aquí. */

export type Currency = 'MXN' | 'USD';

/** Etiquetas reconocidas. Cualquier otra se rechaza al importar. */
export const TAGS = {
  nuevo: '¡Nuevo!',
  medalla: 'Medalla',
  vegetariano: 'Vegetariano',
  picante: 'Picante',
  mexico: 'Bandera de México',
} as const;
export type Tag = keyof typeof TAGS;

export interface Variant {
  etiqueta: string;
  precio: number;
}

/** Sucursales. «ambas» = aparece en los dos menús. */
export const SUCURSALES = {
  'san-antonio': 'San Antonio de las Minas',
  centro: 'Centro Histórico',
} as const;
export type SucursalId = keyof typeof SUCURSALES;
export type Sucursal = SucursalId | 'ambas';

/** Color del nombre, como en la carta impresa. Vacío = café/tinta normal. */
export const NAME_COLORS = ['verde', 'rojo'] as const;
export type NameColor = (typeof NAME_COLORS)[number] | '';

/** Secciones especiales: se muestran aunque estén vacías y se destacan en la barra. */
export const CATEGORY_TYPES = ['promo', 'temporada'] as const;
export type CategoryType = (typeof CATEGORY_TYPES)[number] | '';

/** Grupos grandes de la barra fija. */
export const CATEGORY_GROUPS = ['comer', 'beber', 'postres'] as const;
export type CategoryGroup = (typeof CATEGORY_GROUPS)[number];

export interface Category {
  id: string;
  nombre: string;
  descripcion: string;
  nota: string;
  orden: number;
  publicado: boolean;
  tipo: CategoryType;
  /** Comer, Beber o Postres (barra fija). Promos y temporada van antes de los grupos. */
  grupo: CategoryGroup;
  sucursal: Sucursal;
  /** Inglés (vacío = se muestra el español). */
  nombre_en: string;
  descripcion_en: string;
  nota_en: string;
}

export interface Product {
  /** Identificador estable. Nunca cambia aunque cambie el nombre. */
  id: string;
  categoria: string;
  subcategoria: string;
  nombre: string;
  /** Línea corta bajo el nombre (estilo de cerveza, bodega…). */
  detalle: string;
  descripcion: string;
  /** Sabores u opciones a elegir, separadas por " / ". */
  opciones: string;
  /** Precio único. null cuando el producto usa variantes. */
  precio: number | null;
  /**
   * Precio que no es un número fijo (dic-2026, especiales de Centro): un rango
   * («170-190» en el Excel) o «Pregunta al mesero». Solo cuando no hay precio ni variantes.
   */
  precioNota?: { min: number; max: number } | 'mesero' | null;
  variantes: Variant[];
  moneda: Currency;
  etiquetas: Tag[];
  /** Color del nombre (verde, rojo) como en la carta impresa. */
  color: NameColor;
  sucursal: Sucursal;
  publicado: boolean;
  orden: number;
  /** Ruta base de la foto en el almacenamiento. Solo la cambia el gestor de fotos. */
  imagen: string | null;
  /** Inglés (vacío = se muestra el español). */
  nombre_en: string;
  detalle_en: string;
  descripcion_en: string;
  opciones_en: string;
  /** Fecha de la última actualización (ISO). */
  actualizado?: string;
}

export type Lang = 'es' | 'en';

/** Traducción de textos cortos que se repiten (tamaños, Pinta, Copa, Tinto…): español → inglés. */
export type Glossary = Record<string, string>;

export interface Menu {
  categories: Category[];
  products: Product[];
  /** Hoja «Traducciones» del Excel. */
  glossary?: Glossary;
}

/** URLs públicas de una foto en sus dos tamaños. */
export interface PhotoUrls {
  sm: string;
  lg: string;
}
