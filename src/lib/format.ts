import type { Category, Menu, Product, SucursalId } from './types';

const fmt = new Intl.NumberFormat('es-MX', { maximumFractionDigits: 2 });

export function money(n: number, currency = 'MXN'): string {
  return `$${fmt.format(n)}${currency === 'USD' ? ' USD' : ''}`;
}

/** Texto sin acentos y en minúsculas, para búsquedas. */
export function fold(s: string): string {
  return s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
}

export function splitOptions(opciones: string): string[] {
  return opciones
    .split(' / ')
    .map((s) => s.trim())
    .filter(Boolean);
}

export function byOrder<T extends { orden: number; id: string }>(a: T, b: T): number {
  return a.orden - b.orden || a.id.localeCompare(b.id);
}

export interface Section {
  category: Category;
  products: Product[];
}

/** ¿Se muestra en el menú de esta sucursal? Sin sucursal (vista general) se muestra todo. */
export function inBranch(x: { sucursal: string }, branch?: SucursalId | null): boolean {
  return !branch || x.sucursal === 'ambas' || x.sucursal === branch;
}

/**
 * Agrupa el menú en secciones publicadas, en el orden configurado. Las
 * secciones especiales (promo, temporada) se conservan aunque estén vacías,
 * salvo durante una búsqueda.
 */
export function buildSections(menu: Menu, query = '', branch?: SucursalId | null): Section[] {
  const q = fold(query.trim());
  const cats = menu.categories.filter((c) => c.publicado && inBranch(c, branch)).sort(byOrder);
  return cats
    .map((category) => ({
      category,
      products: menu.products
        .filter((p) => p.publicado && p.categoria === category.id && inBranch(p, branch))
        .filter((p) => !q || matches(p, q))
        .sort(byOrder),
    }))
    .filter((s) => s.products.length > 0 || (!q && s.category.tipo !== '' && !!s.category.descripcion));
}

function matches(p: Product, q: string): boolean {
  return [p.nombre, p.detalle, p.descripcion, p.opciones, p.subcategoria, ...p.variantes.map((v) => v.etiqueta)]
    .some((f) => fold(f).includes(q));
}

/** Rango «$170 – $190» o «Pregunta al mesero» (texto ya traducido), si el precio no es fijo. */
export function priceNoteText(p: Product, ask: string): string | null {
  if (!p.precioNota) return null;
  if (p.precioNota === 'mesero') return ask;
  return `${money(p.precioNota.min, p.moneda)} – ${money(p.precioNota.max, p.moneda)}`;
}

/** Precio mínimo, para mostrar "desde" en listas compactas. */
export function minPrice(p: Product): number | null {
  if (p.precio != null) return p.precio;
  if (p.precioNota && p.precioNota !== 'mesero') return p.precioNota.min;
  if (!p.variantes.length) return null;
  return Math.min(...p.variantes.map((v) => v.precio));
}

export interface MatrixColumn {
  label: string;
  /** Detalle opcional tomado de la leyenda de la categoría (p. ej. 8 rebanadas). */
  sub: string;
  /** Pulgadas, si la leyenda las indica (tamaños de pizza). */
  inches: number | null;
}

/** Leyenda de tamaños: «Chica 12" · 8 rebanadas | Mediana 14" · 12 rebanadas». */
export function parseLegend(legend: string): MatrixColumn[] {
  return legend.split('|').map((t) => t.trim()).filter(Boolean).map((t) => {
    const [head, ...rest] = t.split('·').map((x) => x.trim());
    const m = head.match(/^(.*?)\s*(\d+(?:\.\d+)?)\s*(?:"|”|''|pulg(?:adas)?\.?)\s*$/i);
    const name = m ? m[1].trim() : head;
    const inches = m ? Number(m[2]) : null;
    return { label: name || (inches != null ? `${inches}"` : head), sub: rest.join(' · '), inches };
  });
}

const keyOf = (p: Product) => p.variantes.map((v) => fold(v.etiqueta)).join('|');

/**
 * Columnas de precios alineadas como en una carta impresa.
 * - Con leyenda (tamaños de pizza): las columnas salen de la leyenda, en su
 *   orden, y se muestra cada tamaño que tenga precio en al menos un producto.
 * - Sin leyenda: si la mayoría comparte las mismas variantes (Pinta/Jarra,
 *   Botella/Copa…), esas son las columnas.
 */
export function priceMatrix(products: Product[], legend = ''): MatrixColumn[] | null {
  const withVariants = products.filter((p) => p.precio == null && p.variantes.length >= 2);
  if (withVariants.length < 2) return null;

  const tokens = parseLegend(legend);
  if (tokens.length >= 2) {
    const known = new Set(tokens.map((t) => fold(t.label)));
    const fits = withVariants.filter((p) => p.variantes.every((v) => known.has(fold(v.etiqueta))));
    if (fits.length >= 2 && fits.length >= products.length * 0.6) {
      const used = new Set(fits.flatMap((p) => p.variantes.map((v) => fold(v.etiqueta))));
      return tokens.filter((t) => used.has(fold(t.label)));
    }
  }

  const counts = new Map<string, number>();
  for (const p of withVariants) counts.set(keyOf(p), (counts.get(keyOf(p)) ?? 0) + 1);
  const [bestKey, n] = [...counts.entries()].sort((a, b) => b[1] - a[1])[0];
  if (n < 2 || n < products.length * 0.6) return null;
  const sample = withVariants.find((p) => keyOf(p) === bestKey)!;
  return sample.variantes.map((v) => ({ label: v.etiqueta, sub: '', inches: null }));
}

/** El producto cabe en la tabla si todas sus variantes son columnas de la tabla. */
export function fitsMatrix(p: Product, cols: MatrixColumn[] | null): boolean {
  if (!cols || p.precio != null || !p.variantes.length) return false;
  const labels = new Set(cols.map((c) => fold(c.label)));
  return p.variantes.every((v) => labels.has(fold(v.etiqueta)));
}

/** Precio de un producto en una columna de la tabla (null = no se ofrece en ese tamaño). */
export function cellPrice(p: Product, col: MatrixColumn): number | null {
  return p.variantes.find((v) => fold(v.etiqueta) === fold(col.label))?.precio ?? null;
}

// ---------------------------------------------------------------------------
// Índice en acordeón: especiales arriba y luego Comer · Beber · Postres

export interface MenuIndex {
  /** Promos y temporada: antes de los grupos. */
  specials: Section[];
  groups: { id: import('./types').CategoryGroup; sections: Section[] }[];
}

export function indexSections(sections: Section[]): MenuIndex {
  const order = ['comer', 'beber', 'postres'] as const;
  return {
    specials: sections.filter((s) => s.category.tipo),
    groups: order
      .map((id) => ({ id, sections: sections.filter((s) => !s.category.tipo && (s.category.grupo || 'comer') === id) }))
      .filter((g) => g.sections.length > 0),
  };
}

/** Solo lo marcado con la etiqueta «vegetariano» (sin suponer nada por el color del nombre). */
export function vegetarianOnly(sections: Section[]): Section[] {
  return sections
    .filter((s) => !s.category.tipo)
    .map((s) => ({ ...s, products: s.products.filter((p) => p.etiquetas.includes('vegetariano')) }))
    .filter((s) => s.products.length > 0);
}

/**
 * Tamaños de pizza para el selector «Ver precios en». Salen de la leyenda con
 * pulgadas (Categorias › pizzas › descripcion) y solo se ofrecen los que tienen
 * precio en al menos un producto; así «Personal» aparece cuando tenga precios.
 */
export function pizzaSizes(menu: Menu, products: Product[]): MatrixColumn[] {
  const legend = menu.categories.map((c) => parseLegend(c.descripcion)).find((cols) => cols.some((c) => c.inches != null));
  if (!legend) return [];
  const known = new Set(legend.map((c) => fold(c.label)));
  const used = new Set<string>();
  for (const p of products) {
    if (p.precio != null || p.variantes.length < 2 || !p.variantes.every((v) => known.has(fold(v.etiqueta)))) continue;
    for (const v of p.variantes) used.add(fold(v.etiqueta));
  }
  return legend.filter((c) => used.has(fold(c.label)));
}

/** ¿Se muestra con el selector de tamaño? (todas sus variantes son tamaños de pizza). */
export function isSized(p: Product, sizes: MatrixColumn[]): boolean {
  if (p.precio != null || p.variantes.length < 2 || !sizes.length) return false;
  const labels = new Set(sizes.map((c) => fold(c.label)));
  return p.variantes.every((v) => labels.has(fold(v.etiqueta)));
}
