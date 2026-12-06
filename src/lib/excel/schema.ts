/**
 * Definición de la plantilla de Excel. Es la única fuente de verdad sobre
 * columnas, hojas y reglas: la usan la exportación, la plantilla y el validador.
 */

export const SHEET_PRODUCTS = 'Productos';
export const SHEET_CATEGORIES = 'Categorias';
export const SHEET_HELP = 'Instrucciones';
export const SHEET_GLOSSARY = 'Traducciones';

/** Un guion en una celda equivale a dejarla vacía (útil en precio/variantes para indicar «no aplica»). */
export const CLEAR = '-';

export interface ColumnDef {
  key: string;
  header: string;
  width: number;
  required: boolean;
  help: string;
  /** Columnas que se exportan para consulta pero se ignoran al importar. */
  readOnly?: boolean;
}

export const PRODUCT_COLUMNS: ColumnDef[] = [
  { key: 'id', header: 'id', width: 30, required: true, help: 'Identificador único y permanente. Minúsculas, números y guiones (ej. pizza-hawaiana). No lo cambie: con él se reconoce el producto y su foto.' },
  { key: 'categoria', header: 'categoria', width: 20, required: true, help: 'id de la categoría (ver hoja Categorias).' },
  { key: 'subcategoria', header: 'subcategoria', width: 14, required: false, help: 'Opcional. Agrupa dentro de la categoría (ej. Tinto, Blanco).' },
  { key: 'nombre', header: 'nombre', width: 30, required: true, help: 'Nombre visible del producto.' },
  { key: 'detalle', header: 'detalle', width: 22, required: false, help: 'Opcional. Línea corta bajo el nombre (estilo de cerveza, bodega…).' },
  { key: 'descripcion', header: 'descripcion', width: 60, required: true, help: 'Ingredientes o descripción.' },
  { key: 'opciones', header: 'opciones', width: 40, required: false, help: 'Opcional. Sabores u opciones separados por " / ".' },
  { key: 'precio', header: 'precio', width: 10, required: true, help: 'Precio único (solo número). Déjelo con "-" si usa variantes. También acepta un rango («170-190») o «Pregunta al mesero».' },
  { key: 'variantes', header: 'variantes', width: 50, required: true, help: 'Tamaños o presentaciones: "Chica: 360 | Mediana: 440". Use "-" si tiene precio único.' },
  { key: 'moneda', header: 'moneda', width: 8, required: true, help: 'MXN o USD.' },
  { key: 'etiquetas', header: 'etiquetas', width: 18, required: false, help: 'Opcional, separadas por coma: nuevo (sello ¡Nuevo!), medalla (cerveza premiada), mexico (bandera), vegetariano, picante.' },
  { key: 'color', header: 'color', width: 10, required: false, help: 'Opcional. Color del nombre como en la carta impresa: verde o rojo. Vacío = color normal.' },
  { key: 'sucursal', header: 'sucursal', width: 14, required: false, help: 'En qué menú aparece: ambas, san-antonio o centro. Vacío = ambas.' },
  { key: 'publicado', header: 'publicado', width: 10, required: true, help: '"sí" para mostrarlo, "no" para ocultarlo sin borrarlo.' },
  { key: 'orden', header: 'orden', width: 8, required: true, help: 'Número entero. Menor aparece primero dentro de su categoría.' },
  { key: 'nombre_en', header: 'nombre_en', width: 30, required: false, help: 'Inglés. Nombre en inglés; vacío = se muestra el nombre en español.' },
  { key: 'detalle_en', header: 'detalle_en', width: 22, required: false, help: 'Inglés. Línea corta bajo el nombre.' },
  { key: 'descripcion_en', header: 'descripcion_en', width: 60, required: false, help: 'Inglés. Ingredientes o descripción.' },
  { key: 'opciones_en', header: 'opciones_en', width: 40, required: false, help: 'Inglés. Opciones separadas por " / ", en el mismo orden que en español.' },
  { key: 'foto', header: 'foto', width: 26, required: false, help: 'Opcional. Nombre del archivo de la foto dentro de la carpeta «fotos» (ej. pizza-hawaiana.webp). Vacío = sin foto.' },
];

export const CATEGORY_COLUMNS: ColumnDef[] = [
  { key: 'id', header: 'id', width: 22, required: true, help: 'Identificador único y permanente de la categoría.' },
  { key: 'nombre', header: 'nombre', width: 26, required: true, help: 'Título visible.' },
  { key: 'descripcion', header: 'descripcion', width: 60, required: false, help: 'Opcional. Texto bajo el título (ej. tamaños de pizza).' },
  { key: 'nota', header: 'nota', width: 60, required: false, help: 'Opcional. Aviso al final de la sección.' },
  { key: 'orden', header: 'orden', width: 8, required: true, help: 'Orden de la categoría en el menú.' },
  { key: 'publicado', header: 'publicado', width: 10, required: true, help: '"sí" o "no".' },
  { key: 'grupo', header: 'grupo', width: 10, required: false, help: 'Grupo de la barra fija: comer, beber o postres. Vacío = comer. (Promos y temporada van antes de los grupos.)' },
  { key: 'tipo', header: 'tipo', width: 12, required: false, help: 'Opcional. promo (sección de promociones) o temporada (botón destacado). Estas secciones se muestran aunque no tengan productos.' },
  { key: 'sucursal', header: 'sucursal', width: 14, required: false, help: 'En qué menú aparece la sección: ambas, san-antonio o centro. Vacío = ambas.' },
  { key: 'nombre_en', header: 'nombre_en', width: 26, required: false, help: 'Inglés. Título de la sección.' },
  { key: 'descripcion_en', header: 'descripcion_en', width: 60, required: false, help: 'Inglés. Texto bajo el título (para Pizzas: tamaños, con los mismos nombres que en la hoja Traducciones).' },
  { key: 'nota_en', header: 'nota_en', width: 60, required: false, help: 'Inglés. Aviso al final de la sección.' },
];

export const GLOSSARY_COLUMNS: ColumnDef[] = [
  { key: 'es', header: 'es', width: 30, required: true, help: 'Texto en español tal como aparece en variantes o subcategoria (ej. Chica, Pinta, Tinto).' },
  { key: 'en', header: 'en', width: 30, required: true, help: 'Cómo se muestra en inglés (ej. Small, Pint, Red).' },
];

export const LIMITS = {
  id: 64,
  nombre: 120,
  detalle: 120,
  subcategoria: 60,
  descripcion: 700,
  opciones: 700,
  nota: 400,
  variantes: 8,
  etiquetaVariante: 40,
  precioMax: 100000,
} as const;

export const ID_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

/** Nombre de archivo de foto: sin carpetas ni espacios, con extensión de imagen. */
export const FOTO_RE = /^[a-z0-9][a-z0-9._-]*\.(webp|jpe?g|png)$/i;
