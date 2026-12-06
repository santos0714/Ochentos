import { useEffect, useRef, useState } from 'react';
import wordmark from '../assets/logo-wordmark.png';
import type { CategoryGroup } from '../lib/types';
import { ThemeToggle } from './theme';
import { LangToggle, useLang } from './lang';

const ALL: CategoryGroup[] = ['comer', 'beber', 'postres'];

interface Props {
  /** Grupos con contenido (los demás se ven deshabilitados). */
  groups: CategoryGroup[];
  active: CategoryGroup | null;
  onGroup(g: CategoryGroup): void;
  /** El chip Vegetariano solo aparece si hay productos con esa etiqueta. */
  vegAvailable: boolean;
  veg: boolean;
  onVeg(v: boolean): void;
  query: string;
  onQuery(q: string): void;
}

/** Barra fija: Comer · Beber · Postres, filtro Vegetariano, búsqueda, idioma y tema. */
export function StickyBar({ groups, active, onGroup, vegAvailable, veg, onVeg, query, onQuery }: Props) {
  const { t } = useLang();
  const [stuck, setStuck] = useState(false);
  const [searching, setSearching] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const barRef = useRef<HTMLDivElement>(null);

  // La barra cambia de aspecto (sombra, logo compacto) al dejar atrás la portada.
  useEffect(() => {
    const hero = document.querySelector('.hero');
    if (!hero || typeof IntersectionObserver === 'undefined') return;
    const io = new IntersectionObserver(([e]) => setStuck(!e.isIntersecting), { threshold: 0, rootMargin: '-64px 0px 0px 0px' });
    io.observe(hero);
    return () => io.disconnect();
  }, []);

  // Altura de la barra, para que lo fijo (selector de tamaño) y los saltos queden justo debajo.
  useEffect(() => {
    const bar = barRef.current;
    if (!bar || typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver(() => document.documentElement.style.setProperty('--bar-h', `${bar.offsetHeight}px`));
    ro.observe(bar);
    return () => ro.disconnect();
  }, []);

  useEffect(() => { if (searching) inputRef.current?.focus(); }, [searching]);
  const closeSearch = () => { onQuery(''); setSearching(false); };

  return (
    <div ref={barRef} className={`bar${stuck ? ' bar--stuck' : ''}`}>
      <div className="bar__inner">
        {/* El logotipo lleva a la página web (5-dic-2026, pedido del cliente); antes subía al inicio del menú */}
        <a href={import.meta.env.BASE_URL} className="bar__logo" aria-label={t.homePage} tabIndex={stuck ? 0 : -1}>
          <img src={wordmark} width={1161} height={125} alt="" />
        </a>

        {searching ? (
          <form className="search" role="search" onSubmit={(e) => { e.preventDefault(); inputRef.current?.blur(); document.getElementById('menu')?.scrollIntoView({ behavior: 'smooth' }); }}>
            <label htmlFor="menu-search" className="sr-only">{t.search}</label>
            <svg className="search__icon" width="18" height="18" viewBox="0 0 20 20" aria-hidden="true"><circle cx="8.5" cy="8.5" r="6" fill="none" stroke="currentColor" strokeWidth="2" /><path d="m13 13 5 5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" /></svg>
            <input id="menu-search" ref={inputRef} type="search" inputMode="search" autoComplete="off"
              placeholder={t.searchPlaceholder} value={query} onChange={(e) => onQuery(e.target.value)}
              onKeyDown={(e) => e.key === 'Escape' && closeSearch()} />
            <button type="button" className="icon-btn" onClick={closeSearch} aria-label={t.closeSearch}>
              <svg width="18" height="18" viewBox="0 0 20 20" aria-hidden="true"><path d="m5 5 10 10M15 5 5 15" stroke="currentColor" strokeWidth="2" strokeLinecap="round" /></svg>
            </button>
          </form>
        ) : (
          <>
            <nav className="tabs" aria-label={t.groupsNav}>
              {ALL.map((g) => (
                <button key={g} className="tabs__tab" aria-current={active === g ? 'true' : undefined}
                  disabled={!groups.includes(g)} onClick={() => onGroup(g)}>
                  {t.groups[g]}
                </button>
              ))}
              {vegAvailable && (
                <button className="chip-veg" aria-pressed={veg} onClick={() => onVeg(!veg)}>
                  <svg width="14" height="14" viewBox="0 0 20 20" aria-hidden="true"><path d="M4 16c0-7 5-11 12-12-1 7-5 12-12 12zm0 0 6-6" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" /></svg>
                  {t.vegFilter}
                </button>
              )}
            </nav>
            <button className="icon-btn icon-btn--search" onClick={() => setSearching(true)} aria-label={t.search}>
              <svg width="20" height="20" viewBox="0 0 20 20" aria-hidden="true"><circle cx="8.5" cy="8.5" r="6" fill="none" stroke="currentColor" strokeWidth="2" /><path d="m13 13 5 5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" /></svg>
            </button>
            <LangToggle variant="compact" />
            <ThemeToggle variant="compact" />
          </>
        )}
      </div>
    </div>
  );
}
