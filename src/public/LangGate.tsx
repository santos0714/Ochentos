import { useState, type MouseEvent } from 'react';
import { MuralBackdrop } from './Mural';
import { BRAND } from '../config/brand';
import type { Branch } from '../config/branches';
import type { Lang } from '../lib/types';

/**
 * Entrada al menú: solo dos botones, Español y English. Según la elección se
 * abre el menú en ese idioma.
 */
export function LangGate({ branch, onPick }: { branch: Branch; onPick(l: Lang): void }) {
  // Al tocar: el botón se hunde, sale una onda y el menú abre un instante después
  const [picked, setPicked] = useState<Lang | null>(null);
  const pick = (l: Lang) => {
    if (picked) return;
    setPicked(l);
    const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    window.setTimeout(() => onPick(l), reduce ? 0 : 320);
  };
  return (
    <main className="gate">
      <MuralBackdrop />
      <div className="gate__content">
        <h1 className="gate__logo">
          <img src={branch.logo} alt={`${BRAND.name} · ${branch.subtitle}`} />
        </h1>
        <div className={`gate__choices${picked ? ' is-picked' : ''}`} role="group" aria-label="Idioma · Language">
          <GateButton lang="es" htmlLang="es-MX" label="Español" sub="Ver el menú" picked={picked} onPick={pick} />
          <GateButton lang="en" htmlLang="en" label="English" sub="See the menu" picked={picked} onPick={pick} />
        </div>
      </div>
    </main>
  );
}

function GateButton({ lang, htmlLang, label, sub, picked, onPick }: {
  lang: Lang; htmlLang: string; label: string; sub: string; picked: Lang | null; onPick(l: Lang): void;
}) {
  const click = (e: MouseEvent<HTMLButtonElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    // Teclado (sin coordenadas): la onda sale del centro
    const x = e.clientX ? e.clientX - r.left : r.width / 2;
    const y = e.clientY ? e.clientY - r.top : r.height / 2;
    e.currentTarget.style.setProperty('--rx', `${x}px`);
    e.currentTarget.style.setProperty('--ry', `${y}px`);
    onPick(lang);
  };
  return (
    <button className={`gate__btn gate__btn--${lang}${picked === lang ? ' is-on' : ''}`} lang={htmlLang}
      onClick={click} aria-pressed={picked === lang}>
      <span className="gate__txt">
        <span className="gate__label">{label}</span>
        <span className="gate__sub">{sub}</span>
      </span>
      <span className="gate__arrow" aria-hidden="true">
        <svg width="20" height="20" viewBox="0 0 20 20"><path d="M4 10h11m-4.5-5 5 5-5 5" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" /></svg>
      </span>
      <span className="gate__ripple" aria-hidden="true" />
    </button>
  );
}
