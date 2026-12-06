import { useState, type CSSProperties } from 'react';
import angelinos from '../assets/menu/angelinos.png';
import angelinosOscuro from '../assets/menu/angelinos-oscuro.png';
import chivo from '../assets/menu/chivo-grunon.webp';
import type { Section } from '../lib/format';
import { cellPrice, isSized, money, priceNoteText, splitOptions, type MatrixColumn } from '../lib/format';
import type { PhotoUrls, Product } from '../lib/types';
import { Medal, Tags } from './Tags';
import { useLang } from './lang';

/** Precios en el detalle y en filas sin tamaños: único, o «Etiqueta $precio». */
export function Prices({ p }: { p: Product }) {
  const { t } = useLang();
  if (p.precio != null) return <span className="price">{money(p.precio, p.moneda)}</span>;
  const note = priceNoteText(p, t.askServer);
  if (note) return <span className={`price${p.precioNota === 'mesero' ? ' price--ask' : ''}`}>{note}</span>;
  return (
    <span className="vprices">
      {p.variantes.map((v) => (
        <span key={v.etiqueta} className="vprices__item">
          <span className="vprices__label">{v.etiqueta}</span>
          <span className="price">{money(v.precio, p.moneda)}</span>
        </span>
      ))}
    </span>
  );
}

/** Íconos de tamaño de la carta impresa (de chico a grande: 10", 12", 14", 16", 18"). */
const PZ = import.meta.glob('../assets/menu/tamanos/pizza-*.webp', { eager: true, import: 'default' }) as Record<string, string>;
const pzIcon = (inches: number) => {
  const i = Math.min(5, Math.max(1, Math.round((inches - 10) / 2) + 1));
  return PZ[`../assets/menu/tamanos/pizza-${i}.webp`];
};

/** Pizza vista desde arriba, a escala según sus pulgadas, con una rebanada fuera (gráfico original). */
export function PizzaSize({ inches, scale = 1 }: { inches: number; scale?: number }) {
  const d = Math.round((20 + (Math.min(Math.max(inches, 8), 20) - 8) * 2.3) * scale);
  return <img className="pz pz--img" src={pzIcon(inches)} width={d} height={d} alt="" aria-hidden="true" />;
}

/** Nombre con su distintivo de color (verde, rojo) como en la carta impresa. */
export function Name({ p }: { p: Product }) {
  return <span className={`row__name${p.color ? ` row__name--${p.color}` : ''}`}>{p.nombre}</span>;
}

/** Selector «Ver precios en: Personal / Chica / Mediana…». Queda fijo mientras se recorre la sección. */
export function SizePicker({ sizes, value, onChange, icons = true }: { sizes: MatrixColumn[]; value: number | null; onChange(inches: number): void; icons?: boolean }) {
  const { t } = useLang();
  return (
    <div className="sizepick" role="radiogroup" aria-label={t.pricesIn}>
      <span className="sizepick__label" aria-hidden="true">{t.pricesIn}</span>
      <div className="sizepick__opts" style={{ '--n': sizes.length } as CSSProperties}>
        {sizes.map((c) => (
          <button key={c.label} type="button" role="radio" aria-checked={value === c.inches}
            className="sizepick__opt" onClick={() => c.inches != null && onChange(c.inches)}>
            {/* como la carta impresa (5-dic-2026, pedido del cliente): pulgadas arriba del ícono;
                nombre y rebanadas (de la leyenda de Pizzas) abajo */}
            {icons && c.inches != null && <span className="sizepick__in">{c.inches}"</span>}
            {icons && c.inches != null && <PizzaSize inches={c.inches} scale={0.62} />}
            <span className="sizepick__name">{c.label}</span>
            {icons && c.sub && <span className="sizepick__sub">{c.sub}</span>}
          </button>
        ))}
      </div>
    </div>
  );
}

/** Fila compacta: nombre y precio en la misma línea; ingredientes en una línea chica debajo. */
function Row({ p, photo, size, sized, pizza, hint, onOpen }: {
  p: Product; photo: PhotoUrls | null; size: MatrixColumn | null; sized: boolean; pizza: boolean; hint?: boolean; onOpen(p: Product): void;
}) {
  const { t } = useLang();
  const medal = p.etiquetas.includes('medalla');
  const opts = splitOptions(p.opciones).map((o) => o.split(':')[0]).join(' · ');
  const sub = [p.detalle, p.descripcion || opts].filter(Boolean).join(' · ');
  const orderable = p.precio != null || p.variantes.length > 0 || !!p.precioNota;
  const note = priceNoteText(p, t.askServer);
  let price: JSX.Element;
  if (sized && size) {
    const v = cellPrice(p, size);
    price = v != null
      ? <span className="price"><span className="sr-only">{size.label}{pizza && size.inches ? ` ${size.inches} ${t.inches}` : ''} </span>{money(v, p.moneda)}</span>
      : <span className="price price--na"><span className="sr-only">{size.label}: {t.unavailable}</span><span aria-hidden="true">—</span></span>;
  } else if (p.precio != null) {
    price = <span className="price">{money(p.precio, p.moneda)}</span>;
  } else if (note) {
    // rango «$170 – $190» o «Pregunta al mesero» (especiales de Centro, dic-2026)
    price = <span className={`price${p.precioNota === 'mesero' ? ' price--ask' : ''}`}>{note}</span>;
  } else {
    price = (
      <span className="row__vp">
        {p.variantes.map((v) => (
          <span key={v.etiqueta} className="row__vpi">
            <span className="row__vpl">{v.etiqueta}</span> <span className="price">{money(v.precio, p.moneda)}</span>
          </span>
        ))}
      </span>
    );
  }
  return (
    <li className={`row${medal ? ' row--medal' : ''}${photo ? ' row--photo' : ''}`}>
      <button className="row__btn" onClick={() => onOpen(p)} aria-haspopup="dialog">
        <span className="row__main">
          <span className="row__line">
            {medal && <Medal size={22} />}
            <Name p={p} />
            <Tags tags={p.etiquetas} />
            <span className="row__price">{price}</span>
          </span>
          {(sub || orderable) && (
            <span className="row__foot">
              <span className="row__sub">{sub}</span>
              {/* Señal visible de que se puede agregar a «Mi orden» (abre el detalle para elegir tamaño). */}
              {orderable && <span className="row__add" aria-hidden="true">+ {t.add}</span>}
            </span>
          )}
        </span>
        {photo && (
          <span className="row__photo">
            <img src={photo.sm} alt="" width={160} height={160} loading="lazy" decoding="async"
              onError={(e) => { const f = e.currentTarget.parentElement; if (f) f.hidden = true; }} />
            {hint && (
              <span className="row__photohint" aria-hidden="true">
                <svg width="12" height="12" viewBox="0 0 20 20"><circle cx="8.5" cy="8.5" r="6" fill="none" stroke="currentColor" strokeWidth="2.4" /><path d="m13 13 5 5" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" /></svg>
                {t.seePhoto}
              </span>
            )}
          </span>
        )}
      </button>
    </li>
  );
}

function Chevron() {
  return (
    <svg className="acc__chev" width="18" height="18" viewBox="0 0 20 20" aria-hidden="true">
      <path d="m5 7.5 5 5 5-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

interface Props {
  section: Section;
  open: boolean;
  /** En búsqueda todo se muestra abierto y sin botón de cerrar. */
  forced?: boolean;
  /** Subcategorías como acordeones propios (grupo Beber). */
  nested?: boolean;
  sizes: MatrixColumn[];
  size: MatrixColumn | null;
  onSize(inches: number): void;
  onToggle(id: string): void;
  photo(p: Product): PhotoUrls | null;
  onOpen(p: Product): void;
}

/** Una categoría como acordeón: fila compacta con nombre y número de productos. */
export function CategorySection({ section, open, forced, nested, sizes, size, onSize, onToggle, photo, onOpen }: Props) {
  const { t } = useLang();
  const { category, products } = section;
  const id = category.id;
  const isOpen = open || !!forced;
  const empty = products.length === 0;
  const legend = category.descripcion.includes(' | ');
  // El selector de tamaños es solo de Pizzas (5-dic-2026, pedido del cliente): Entradas también usa
  // «Chica / Familiar», pero tiene solo esos dos precios y se muestran directo en cada fila.
  if (id !== 'pizzas') sizes = [];
  const hasSized = products.some((p) => isSized(p, sizes));

  const groups: { name: string; items: Product[] }[] = [];
  for (const p of products) {
    const last = groups[groups.length - 1];
    if (last && last.name === p.subcategoria) last.items.push(p);
    else groups.push({ name: p.subcategoria, items: [p] });
  }
  const subAccordions = !!nested && groups.length > 1 && groups.every((g) => g.name);

  // «Ver foto» solo en el primer producto con foto de la sección.
  const firstPhoto = products.find((p) => photo(p))?.id;
  const list = (items: Product[]) => (
    <ul className="rows" role="list">
      {items.map((p) => (
        <Row key={p.id} p={p} photo={photo(p)} size={size} sized={isSized(p, sizes)} pizza={id === 'pizzas'} hint={p.id === firstPhoto} onOpen={onOpen} />
      ))}
    </ul>
  );

  return (
    <section id={`cat-${id}`} className={`acc${isOpen ? ' is-open' : ''}${category.tipo ? ` acc--${category.tipo}` : ''}`}>
      <h3 className="acc__h">
        <button id={`h-${id}`} className="acc__head" aria-expanded={isOpen} aria-controls={`b-${id}`}
          onClick={() => !forced && onToggle(id)} aria-disabled={forced || undefined}>
          <span className="acc__text">
            <span className="acc__name">{category.nombre}</span>
            {!empty && <span className="acc__count">{t.options(products.length)}</span>}
          </span>
          {!forced && (
            <span className="acc__action" aria-hidden="true">{isOpen ? t.hide : t.show}<Chevron /></span>
          )}
        </button>
      </h3>
      <div id={`b-${id}`} className="acc__body" role="region" aria-labelledby={`h-${id}`} hidden={!isOpen}>
        {isOpen && (
          <div className="acc__inner">
            {empty && category.descripcion && <p className="acc__empty">{category.descripcion}</p>}
            {/* Postres: logotipo de Galletas Angelinos, como en la carta impresa */}
            {/* Angelinos sin fondo: en tema oscuro, la versión con letras crema (las grises no se leen) */}
            {id === 'postres' && <>
              <img className="acc__partner acc__partner--claro" src={angelinos} alt="Galletas Angelinos · Desde 1999" loading="lazy" />
              <img className="acc__partner acc__partner--oscuro" src={angelinosOscuro} alt="Galletas Angelinos · Desde 1999" loading="lazy" />
            </>}
            {/* Cerveza artesanal: es de El Chivo Gruñón, cervecería hermana de Ochentos */}
            {id === 'cerveza-artesanal' && <img className="acc__partner acc__partner--chivo" src={chivo} alt="El Chivo Gruñón · Terco por calidad · Cerveza artesanal, San Antonio de las Minas" loading="lazy" />}
            {!empty && category.descripcion && !legend && <p className="acc__desc">{category.descripcion}</p>}
            {hasSized && sizes.length > 1 && <SizePicker sizes={sizes} value={size?.inches ?? null} onChange={onSize} icons={id === 'pizzas'} />}
            {subAccordions
              ? groups.map((g) => <SubAccordion key={g.name} id={`${id}-${g.name}`} name={g.name} count={g.items.length} forced={forced}>{list(g.items)}</SubAccordion>)
              : groups.map((g, i) => (
                <div key={`${g.name}-${i}`} className="sub">
                  {g.name && <h4 className="sub__title">{g.name}</h4>}
                  {list(g.items)}
                </div>
              ))}
            {category.nota && <p className="acc__note">{category.nota}</p>}
            {!forced && (
              <button className="acc__close" onClick={() => onToggle(id)}>
                {t.closeSection(category.nombre)}<Chevron />
              </button>
            )}
          </div>
        )}
      </div>
    </section>
  );
}

/** Subcategoría (Tinto, Blanco…) como acordeón propio, cerrado al inicio. */
function SubAccordion({ id, name, count, forced, children }: { id: string; name: string; count: number; forced?: boolean; children: React.ReactNode }) {
  const { t } = useLang();
  const [open, setOpen] = useState(false);
  const isOpen = open || !!forced;
  const key = id.replace(/[^a-z0-9-]/gi, '');
  return (
    <div className={`subacc${isOpen ? ' is-open' : ''}`}>
      <h4 className="subacc__h">
        <button id={`sh-${key}`} className="subacc__head" aria-expanded={isOpen} aria-controls={`sb-${key}`}
          onClick={() => !forced && setOpen((o) => !o)}>
          <span className="acc__text">
            <span className="subacc__name">{name}</span>
            <span className="acc__count">{t.options(count)}</span>
          </span>
          {!forced && <span className="acc__action" aria-hidden="true">{isOpen ? t.hide : t.show}<Chevron /></span>}
        </button>
      </h4>
      <div id={`sb-${key}`} role="region" aria-labelledby={`sh-${key}`} hidden={!isOpen} className="subacc__body"
        style={{ '--n': count } as CSSProperties}>
        {isOpen && children}
      </div>
    </div>
  );
}
