/**
 * «Menú»: pregunta de qué sucursal, con dos botones grandes como la entrada del menú
 * (Español / English). Cada uno lleva directo al menú de esa sucursal.
 */
import { useEffect, useRef } from 'react';
import { lockScroll } from './scenes';
import { menuHref } from './Shared';
import { BRANCHES } from '../config/branches';

const LIST = [BRANCHES['san-antonio'], BRANCHES.centro];

export function MenuPicker({ onClose }: { onClose(): void }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    ref.current!.showModal();
    lockScroll(true);
    return () => lockScroll(false);
  }, []);
  return (
    <dialog ref={ref} className="picker" data-lenis-prevent aria-labelledby="picker-title"
      onClose={onClose} onClick={(e) => { if (e.target === ref.current) ref.current.close(); }}>
      <div className="picker-box">
        <h2 id="picker-title" className="picker-title">Menú</h2>
        <p className="picker-sub">Elige tu sucursal</p>
        <div className="picker-choices">
          {LIST.map((b) => (
            <a key={b.id} className="picker-btn" href={menuHref(b.path)}>
              <span className="picker-txt">
                <span className="picker-label">{b.nombre}</span>
                <span className="picker-hint">Ver el menú</span>
              </span>
              <span className="picker-arrow" aria-hidden="true">
                <svg width="20" height="20" viewBox="0 0 20 20"><path d="M4 10h11m-4.5-5 5 5-5 5" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" /></svg>
              </span>
            </a>
          ))}
        </div>
        <button type="button" className="picker-close" onClick={() => ref.current?.close()}>Cerrar</button>
      </div>
    </dialog>
  );
}
