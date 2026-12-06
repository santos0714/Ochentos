import { useEffect, useRef, useState } from 'react';
import { money, priceNoteText, splitOptions } from '../lib/format';
import type { PhotoUrls, Product } from '../lib/types';
import { Medal, Tags } from './Tags';
import { useLang } from './lang';
import { useOrder } from './order';

interface Props {
  product: Product | null;
  photo: PhotoUrls | null;
  categoryName: string;
  /** El mismo producto en español: así se anota en «Mi orden» para el mesero. */
  original?: Product | null;
  onClose(): void;
}

/**
 * Detalle del platillo. Usa <dialog> nativo: atrapa el foco, cierra con Escape
 * y devuelve el foco al elemento que lo abrió. En móvil sube como hoja inferior.
 */
export function ProductDialog({ product, photo, categoryName, original, onClose }: Props) {
  const ref = useRef<HTMLDialogElement>(null);
  const [shown, setShown] = useState<{ p: Product; es: Product; photo: PhotoUrls | null; cat: string } | null>(null);
  const opener = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (product) {
      opener.current = document.activeElement as HTMLElement;
      setShown({ p: product, es: original ?? product, photo, cat: categoryName });
      if (!d.open) {
        d.classList.remove('is-closing');
        d.showModal();
        document.documentElement.classList.add('modal-open');
      }
    } else if (d.open) {
      d.classList.add('is-closing');
      const done = () => {
        d.classList.remove('is-closing');
        d.close();
        document.documentElement.classList.remove('modal-open');
        opener.current?.focus({ preventScroll: true });
      };
      const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
      if (reduced) done();
      else d.addEventListener('animationend', done, { once: true });
    }
  }, [product, photo, categoryName, original]);

  const { t } = useLang();
  const opts = shown ? splitOptions(shown.p.opciones) : [];
  return (
    <dialog
      ref={ref}
      className="sheet"
      aria-labelledby="sheet-title"
      onCancel={(e) => { e.preventDefault(); onClose(); }}
      onClick={(e) => { if (e.target === ref.current) onClose(); }}
    >
      {shown && (
        <article className="sheet__card">
          <button className="sheet__close" onClick={onClose} aria-label={t.close}>
            <svg width="20" height="20" viewBox="0 0 20 20" aria-hidden="true"><path d="m5 5 10 10M15 5 5 15" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" /></svg>
          </button>
          {shown.photo?.lg && (
            <figure className="sheet__photo">
              <img src={shown.photo.lg} alt={shown.p.nombre} width={1600} height={1200}
                onError={(e) => { const f = e.currentTarget.parentElement; if (f) f.hidden = true; }} />
            </figure>
          )}
          <div className="sheet__body">
            <p className="sheet__cat">{shown.cat}{shown.p.subcategoria ? ` · ${shown.p.subcategoria}` : ''}</p>
            <h2 id="sheet-title" className="sheet__name">
              {shown.p.etiquetas.includes('medalla') && <Medal size={40} />}
              <span className={shown.p.color ? `name--${shown.p.color}` : undefined}>{shown.p.nombre}</span>{' '}
              <Tags tags={shown.p.etiquetas} />
            </h2>
            {shown.p.detalle && <p className="sheet__detail">{shown.p.detalle}</p>}
            {shown.p.descripcion && <p className="sheet__desc">{shown.p.descripcion}</p>}
            {opts.length > 0 && (
              <ul className="sheet__opts">
                {opts.map((o) => {
                  const [head, ...rest] = o.split(':');
                  return (
                    <li key={o}>
                      {rest.length ? (<><strong>{head}</strong>{':'}{rest.join(':')}</>) : o}
                    </li>
                  );
                })}
              </ul>
            )}
            <dl className="sheet__prices">
              {shown.p.precio != null ? (
                <div><dt>{t.price}</dt><dd>{money(shown.p.precio, shown.p.moneda)}</dd></div>
              ) : shown.p.precioNota ? (
                <div><dt>{t.price}</dt><dd>{priceNoteText(shown.p, t.askServer)}</dd></div>
              ) : (
                shown.p.variantes.map((v) => (
                  <div key={v.etiqueta}><dt>{v.etiqueta}</dt><dd>{money(v.precio, shown.p.moneda)}</dd></div>
                ))
              )}
            </dl>
            <AddToOrder p={shown.p} es={shown.es} />
          </div>
        </article>
      )}
    </dialog>
  );
}

/**
 * «Agregar a mi orden»: un botón por tamaño o variante (o uno solo si hay un precio).
 * Si el platillo tiene sabores a elegir (opciones sin «:»), primero se elige uno.
 */
function AddToOrder({ p, es }: { p: Product; es: Product }) {
  const { t, lang } = useLang();
  const order = useOrder();
  const opts = splitOptions(p.opciones).filter((o) => !o.includes(':'));
  const optsEs = splitOptions(es.opciones).filter((o) => !o.includes(':'));
  const choose = opts.length > 1;
  const [opt, setOpt] = useState<number | null>(null);
  const [added, setAdded] = useState(false);
  useEffect(() => { setOpt(null); setAdded(false); }, [p.id]);

  const add = (variant?: number) => {
    if (choose && opt == null) return;
    order.add({
      id: p.id,
      nombre: es.nombre,
      nombreEn: lang === 'en' ? p.nombre : undefined,
      variante: variant != null ? (es.variantes[variant]?.etiqueta ?? p.variantes[variant].etiqueta) : undefined,
      opcion: choose && opt != null ? (optsEs[opt] ?? opts[opt]) : undefined,
      precio: variant != null ? p.variantes[variant].precio : p.precio,
      moneda: p.moneda,
    });
    setAdded(true);
  };
  const blocked = choose && opt == null;
  return (
    <section className="add" aria-label={t.addToOrder}>
      <p className="add__title">{t.addToOrder}</p>
      {choose && (
        <div className="add__choose" role="radiogroup" aria-label={t.chooseOption}>
          <p className="add__label">{t.chooseOption}</p>
          {opts.map((o, i) => (
            <button key={o} type="button" role="radio" aria-checked={opt === i} className="add__opt" onClick={() => setOpt(i)}>{o}</button>
          ))}
        </div>
      )}
      {p.variantes.length > 0 && p.precio == null ? (
        <div className={`add__btns${p.variantes.length >= 3 ? ' add__btns--grid' : ''}`}>
          {p.variantes.map((v, i) => (
            <button key={v.etiqueta} type="button" className="add__btn" disabled={blocked} onClick={() => add(i)}>
              <span>+ {p.variantes.length >= 3 ? v.etiqueta : `${t.add} ${v.etiqueta}`}</span><span>{money(v.precio, p.moneda)}</span>
            </button>
          ))}
        </div>
      ) : (
        <button type="button" className="add__btn" disabled={blocked} onClick={() => add()}>
          <span>+ {t.addToOrder}</span>{p.precio != null && <span>{money(p.precio, p.moneda)}</span>}
        </button>
      )}
      <p className="add__status" aria-live="polite">
        {blocked ? t.chooseFirst : added ? t.added(order.count) : ''}
      </p>
    </section>
  );
}
