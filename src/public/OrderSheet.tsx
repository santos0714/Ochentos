import { useEffect, useRef, useState } from 'react';
import { money } from '../lib/format';
import { useLang } from './lang';
import { useOrder } from './order';

/**
 * Botón fijo «Mi orden (N)» (abajo a la izquierda, aparece en cuanto hay algo) y la lista
 * para enseñarle al mesero: letra grande, en español, con «−» y «+» para cambiar cantidades.
 */
export function OrderButton() {
  const { t } = useLang();
  const { count } = useOrder();
  const [open, setOpen] = useState(false);
  useEffect(() => { if (count === 0) setOpen(false); }, [count]);
  return (
    <>
      <button type="button" className={`order-fab${count > 0 ? ' is-shown' : ''}`} tabIndex={count > 0 ? 0 : -1}
        aria-hidden={count === 0 || undefined} onClick={() => setOpen(true)}>
        <svg width="20" height="20" viewBox="0 0 20 20" aria-hidden="true">
          <path d="M5 3h10v14l-2.5-1.6L10 17l-2.5-1.6L5 17V3Zm3 4h4M8 10h4" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" strokeLinecap="round" />
        </svg>
        <span>{t.orderOpen(count)}</span>
      </button>
      {open && <OrderSheet onClose={() => setOpen(false)} />}
    </>
  );
}

function OrderSheet({ onClose }: { onClose(): void }) {
  const { t, lang } = useLang();
  const { items, total, change, clear } = useOrder();
  const ref = useRef<HTMLDialogElement>(null);
  const [confirm, setConfirm] = useState(false);

  useEffect(() => {
    const d = ref.current!;
    d.showModal();
    document.documentElement.classList.add('modal-open');
    return () => document.documentElement.classList.remove('modal-open');
  }, []);

  const anyPrice = items.some((i) => i.precio != null);
  return (
    <dialog ref={ref} className="sheet order" aria-labelledby="order-title"
      onCancel={(e) => { e.preventDefault(); onClose(); }}
      onClick={(e) => { if (e.target === ref.current) onClose(); }}>
      <article className="sheet__card">
        <button className="sheet__close" onClick={onClose} aria-label={t.close}>
          <svg width="20" height="20" viewBox="0 0 20 20" aria-hidden="true"><path d="m5 5 10 10M15 5 5 15" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" /></svg>
        </button>
        <div className="sheet__body">
          <h2 id="order-title" className="order__title">{t.myOrder}</h2>
          <p className="order__show">{t.orderShow}</p>
          {items.length === 0 ? (
            <p className="order__empty">{t.orderEmpty}</p>
          ) : (
            <ul className="order__list">
              {items.map((i) => (
                <li key={i.key} className="order__item">
                  <div className="order__what">
                    <span className="order__name">{i.nombre}</span>
                    {(i.variante || i.opcion) && (
                      <span className="order__var">{[i.variante, i.opcion].filter(Boolean).join(' · ')}</span>
                    )}
                    {lang === 'en' && i.nombreEn && i.nombreEn !== i.nombre && <span className="order__en">{i.nombreEn}</span>}
                    {i.precio != null && <span className="order__price">{money(i.precio * i.qty, i.moneda)}</span>}
                  </div>
                  <div className="order__qty" role="group" aria-label={i.nombre}>
                    <button type="button" onClick={() => change(i.key, -1)} aria-label={t.orderLess(i.nombre)}>−</button>
                    <span aria-live="polite">{i.qty}</span>
                    <button type="button" onClick={() => change(i.key, 1)} aria-label={t.orderMore(i.nombre)}>+</button>
                  </div>
                </li>
              ))}
            </ul>
          )}
          {anyPrice && (
            <p className="order__total"><span>{t.orderTotal}</span><strong>{money(total)}</strong></p>
          )}
          <p className="order__note">{t.orderNote}</p>
          <div className="order__actions">
            <button type="button" className="btn order__keep" onClick={onClose}>{t.keepBrowsing}</button>
            {items.length > 0 && (confirm ? (
              <span className="order__confirm">
                {t.orderClearConfirm}{' '}
                <button type="button" className="linklike" onClick={() => { clear(); setConfirm(false); }}>{t.yes}</button>
                {' · '}
                <button type="button" className="linklike" onClick={() => setConfirm(false)}>{t.no}</button>
              </span>
            ) : (
              <button type="button" className="linklike order__clear" onClick={() => setConfirm(true)}>{t.orderClear}</button>
            ))}
          </div>
        </div>
      </article>
    </dialog>
  );
}
