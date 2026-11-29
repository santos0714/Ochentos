import raw from './seed.json';
import en from './seed-en.json';
import { fold } from '../lib/format';
import type { Category, CategoryGroup, CategoryType, Menu, NameColor, Product, Sucursal, Tag } from '../lib/types';

interface RawProduct {
  id: string;
  categoria: string;
  subcategoria?: string;
  nombre: string;
  detalle?: string;
  descripcion?: string;
  opciones?: string;
  precio?: number;
  variantes?: [string, number][];
  etiquetas?: string[];
  color?: string;
  sucursal?: string;
  orden: number;
}

type EnFields = Partial<Record<'nombre_en' | 'detalle_en' | 'descripcion_en' | 'opciones_en' | 'nota_en', string>>;
const EN_CATS = en.categories as Record<string, EnFields>;
const EN_PRODS = en.products as Record<string, EnFields>;

/** Contenido inicial transcrito del PDF, con el borrador en inglés (seed-en.json). */
export function seedMenu(): Menu {
  return {
    glossary: Object.fromEntries(Object.entries(en.glossary as Record<string, string>).map(([k, v]) => [fold(k), v])),
    categories: raw.categories.map((c): Category => ({
      ...c,
      tipo: ((c as { tipo?: string }).tipo ?? '') as CategoryType,
      grupo: ((c as { grupo?: string }).grupo ?? 'comer') as CategoryGroup,
      sucursal: ((c as { sucursal?: string }).sucursal ?? 'ambas') as Sucursal,
      nombre_en: EN_CATS[c.id]?.nombre_en ?? '',
      descripcion_en: EN_CATS[c.id]?.descripcion_en ?? '',
      nota_en: EN_CATS[c.id]?.nota_en ?? '',
    })),
    products: (raw.products as RawProduct[]).map(
      (p): Product => ({
        id: p.id,
        categoria: p.categoria,
        subcategoria: p.subcategoria ?? '',
        nombre: p.nombre,
        detalle: p.detalle ?? '',
        descripcion: p.descripcion ?? '',
        opciones: p.opciones ?? '',
        precio: p.precio ?? null,
        variantes: (p.variantes ?? []).map(([etiqueta, precio]) => ({ etiqueta, precio })),
        moneda: 'MXN',
        etiquetas: (p.etiquetas ?? []) as Tag[],
        color: (p.color ?? '') as NameColor,
        sucursal: (p.sucursal ?? 'ambas') as Sucursal,
        nombre_en: EN_PRODS[p.id]?.nombre_en ?? '',
        detalle_en: EN_PRODS[p.id]?.detalle_en ?? '',
        descripcion_en: EN_PRODS[p.id]?.descripcion_en ?? '',
        opciones_en: EN_PRODS[p.id]?.opciones_en ?? '',
        publicado: true,
        orden: p.orden,
        imagen: null,
      }),
    ),
  };
}
