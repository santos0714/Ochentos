/**
 * Galería de fotos de una sucursal: ventana encima de la página (<dialog>), con botones
 * «Anterior / Siguiente» con palabras, contador y «Cerrar» (también con Esc o tocando fuera).
 * Pensada para adultos mayores: nada depende de deslizar; las flechas del teclado también sirven.
 */
import { useEffect, useRef, useState } from 'react';
import { lockScroll } from './scenes';

export interface GalleryPhoto { src: string; alt: string; pos?: string }

export function useGallery() {
  const [open, setOpen] = useState<{ title: string; photos: GalleryPhoto[]; start: number } | null>(null);
  return { open, show: (title: string, photos: GalleryPhoto[], start = 0) => setOpen({ title, photos, start }), close: () => setOpen(null) };
}

export function Gallery({ title, photos, start = 0, onClose }: { title: string; photos: GalleryPhoto[]; start?: number; onClose(): void }) {
  const ref = useRef<HTMLDialogElement>(null);
  const [i, setI] = useState(start);
  const n = photos.length;
  const go = (d: number) => setI((v) => (v + d + n) % n);

  useEffect(() => {
    const dlg = ref.current!;
    dlg.showModal();
    document.documentElement.classList.add('gallery-open');
    lockScroll(true);
    const key = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight') go(1);
      if (e.key === 'ArrowLeft') go(-1);
    };
    addEventListener('keydown', key);
    return () => {
      removeEventListener('keydown', key);
      document.documentElement.classList.remove('gallery-open');
      lockScroll(false);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const p = photos[i];
  return (
    <dialog
      ref={ref}
      className="gallery"
      data-lenis-prevent
      aria-label={`Fotos de ${title}`}
      onClose={onClose}
      onClick={(e) => { if (e.target === ref.current) ref.current.close(); }}
    >
      <div className="gallery-box">
        <header className="gallery-head">
          <h2 className="gallery-title">{title}</h2>
          <button type="button" className="btn btn-ink btn-sm gallery-close" onClick={() => ref.current?.close()}>Cerrar</button>
        </header>
        <figure className="gallery-figure">
          <img key={p.src} src={p.src} alt={p.alt} style={p.pos ? { objectPosition: p.pos } : undefined} />
          <figcaption>{p.alt}</figcaption>
        </figure>
        {n > 1 && (
          <div className="gallery-nav">
            <button type="button" className="btn btn-ink" onClick={() => go(-1)}>← Anterior</button>
            <span className="gallery-count" aria-live="polite">{i + 1} de {n}</span>
            <button type="button" className="btn btn-ink btn-accent" onClick={() => go(1)}>Siguiente →</button>
          </div>
        )}
        {n > 1 && (
          <ul className="gallery-thumbs" aria-label="Todas las fotos">
            {photos.map((t, j) => (
              <li key={t.src}>
                <button type="button" aria-label={`Ver foto ${j + 1}: ${t.alt}`} aria-current={j === i ? 'true' : undefined} onClick={() => setI(j)}>
                  <img src={t.src} alt="" style={t.pos ? { objectPosition: t.pos } : undefined} />
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </dialog>
  );
}
