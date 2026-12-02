/**
 * «Lo que servimos» en celular (1-dic-2026, pedido del cliente): en lugar de carruseles que se mueven
 * con el scroll (no se entendía si había que bajar o deslizar de lado), una lista con los nombres
 * de las categorías. Tocar uno abre sus fotos en una ventana translúcida (vidrio con degradado de malla):
 * se pasan con «Anterior / Siguiente» o deslizando, se cierra con «Cerrar» (o Esc / tocando fuera),
 * y desde ahí mismo se puede abrir otra categoría. En computadora sigue la escena de siempre.
 */
import { useEffect, useRef, useState } from 'react';
import { lockScroll } from './scenes';

interface Cat { word: string; photos: { src: string; alt: string; pos?: string; name?: string }[]; logo?: { src: string; alt: string } }

const fotos = (n: number) => (n === 1 ? '1 foto' : `${n} fotos`);

export function CatPicker({ cats, onPick }: { cats: Cat[]; onPick(i: number): void }) {
  return (
    <ul className="r-pick" aria-label="Categorías">
      {cats.map((c, i) => (
        <li key={c.word}>
          {/* 1-dic-2026 (cliente): sin recuadro de botón; la palabra en blanco con contorno brillante y una flechita */}
          <button type="button" className="r-pick-btn" onClick={() => onPick(i)} aria-haspopup="dialog"
            aria-label={`${c.word}: ver ${fotos(c.photos.length)}`}>
            <span className="r-pick-word">{c.word}</span>
            <svg className="r-pick-arrow" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M9 5l7 7-7 7" /></svg>
          </button>
        </li>
      ))}
    </ul>
  );
}

export function CatViewer({ cats, index, onPick, onClose }: { cats: Cat[]; index: number; onPick(i: number): void; onClose(): void }) {
  const ref = useRef<HTMLDialogElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const [i, setI] = useState(0);
  const cat = cats[index];
  const n = cat.photos.length;

  useEffect(() => {
    ref.current!.showModal();
    document.documentElement.classList.add('gallery-open');
    lockScroll(true);
    return () => {
      document.documentElement.classList.remove('gallery-open');
      lockScroll(false);
    };
  }, []);

  /** Lleva la foto k al centro de la tira. */
  const go = (k: number) => {
    const t = track.current; if (!t) return;
    const slide = t.children[Math.max(0, Math.min(n - 1, k))] as HTMLElement;
    t.scrollTo({ left: slide.offsetLeft - (t.clientWidth - slide.clientWidth) / 2, behavior: 'smooth' });
  };
  // al deslizar con el dedo, el contador sigue a la foto que queda al centro
  const onScroll = () => {
    const t = track.current; if (!t || !t.children.length) return;
    const w = (t.children[0] as HTMLElement).offsetWidth + 14;
    setI(Math.max(0, Math.min(n - 1, Math.round(t.scrollLeft / w))));
  };

  return (
    <dialog ref={ref} className="cat-view" data-lenis-prevent aria-label={`Fotos de ${cat.word}`}
      onClose={onClose} onClick={(e) => { if (e.target === ref.current) ref.current.close(); }}>
      <div className="cat-view-box">
        <header className="cat-view-head">
          <h2 className="cat-view-title">{cat.word}</h2>
          <button type="button" className="btn btn-sm cat-view-close" onClick={() => ref.current?.close()}>Cerrar</button>
        </header>

        <div className="cat-view-track" ref={track} onScroll={onScroll}>
          {cat.photos.map((p) => (
            <figure key={p.src} className="cat-view-slide">
              <img src={p.src} alt={p.alt} decoding="async" style={p.pos ? { objectPosition: p.pos } : undefined} />
              {p.name && <figcaption className="r-card-name">{p.name}</figcaption>}
            </figure>
          ))}
        </div>

        {n > 1 ? (
          <div className="cat-view-nav">
            {/* 1-dic-2026 (cliente): solo flechas, en botones chicos y redondos */}
            <button type="button" className="cat-view-arrow" onClick={() => go(i - 1)} disabled={i === 0} aria-label="Foto anterior">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M15 5l-7 7 7 7" /></svg>
            </button>
            <span className="cat-view-count" aria-live="polite">{i + 1} de {n}</span>
            <button type="button" className="cat-view-arrow" onClick={() => go(i + 1)} disabled={i === n - 1} aria-label="Foto siguiente">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M9 5l7 7-7 7" /></svg>
            </button>
          </div>
        ) : cat.logo && <img className="cat-view-logo" src={cat.logo.src} alt={cat.logo.alt} />}

        <nav className="cat-view-more" aria-label="Otras categorías">
          <p>Ver también</p>
          <div>
            {cats.map((c, j) => j !== index && (
              <button key={c.word} type="button" className="btn btn-sm" onClick={() => onPick(j)}>{c.word}</button>
            ))}
          </div>
        </nav>
      </div>
    </dialog>
  );
}
