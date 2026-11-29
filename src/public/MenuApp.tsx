import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { loadPublishedMenu, photoUrls } from '../data/source';
import { buildSections, indexSections, pizzaSizes, vegetarianOnly, type Section } from '../lib/format';
import type { CategoryGroup, Menu, Product } from '../lib/types';
import { Hero, Intro } from './Hero';
import { StickyBar } from './StickyBar';
import { CategorySection } from './CategorySection';
import { ProductDialog } from './ProductDialog';
import { Footer } from './Footer';
import { BRANCHES, currentBranch, type Branch } from '../config/branches';
import { LangProvider, useLang } from './lang';
import { LangGate } from './LangGate';
import { preloadMenu } from '../data/source';
import { localizeMenu } from '../lib/i18n';
import { OrderProvider } from './order';
import { OrderButton } from './OrderSheet';

type State = { status: 'loading' } | { status: 'error'; message: string } | { status: 'ready'; menu: Menu };

/**
 * Menú público. Sin `menu`, lee el menu.xlsx publicado; con `menu`, muestra ese
 * contenido (vista previa de un archivo antes de publicarlo).
 */
/** Versión de muestra para presentar la propuesta al restaurante. */
const PROPUESTA = import.meta.env.VITE_PROPUESTA === '1';
if (PROPUESTA && typeof document !== 'undefined' && !document.querySelector('meta[name="robots"]')) {
  const m = document.createElement('meta');
  m.name = 'robots';
  m.content = 'noindex, nofollow';
  document.head.appendChild(m);
}

export function MenuApp(props: { menu?: Menu; branch?: Branch } = {}) {
  return <LangProvider><Entry {...props} /></LangProvider>;
}

/**
 * Al abrir el menú se elige el idioma (dos botones) y después se muestra el
 * menú en ese idioma. La vista previa del panel entra directo.
 */
function Entry(props: { menu?: Menu; branch?: Branch }) {
  const { setLang } = useLang();
  const [picked, setPicked] = useState(!!props.menu);
  const branch = props.branch ?? currentBranch();
  useEffect(() => { if (!props.menu) preloadMenu(); }, [props.menu]);
  if (!picked) {
    return <LangGate branch={branch} onPick={(l) => { setLang(l); setPicked(true); window.scrollTo(0, 0); }} />;
  }
  return <OrderProvider branchId={branch.id}><MenuView {...props} /></OrderProvider>;
}

function MenuView({ menu: given, branch: givenBranch }: { menu?: Menu; branch?: Branch }) {
  const { lang, t } = useLang();
  const branch = givenBranch ?? currentBranch();
  const other = Object.values(BRANCHES).find((b) => b.id !== branch.id) ?? null;
  useEffect(() => {
    if (!given) document.title = `${t.menu} · Ochentos Pizza · ${branch.nombre}`;
  }, [given, branch, t]);
  const [state, setState] = useState<State>(given ? { status: 'ready', menu: given } : { status: 'loading' });
  const [query, setQuery] = useState('');
  const [veg, setVeg] = useState(false);
  const [selected, setSelected] = useState<Product | null>(null);
  /** Una sola sección abierta a la vez; Pizzas abierta al entrar. */
  const [openId, setOpenId] = useState<string | null>('pizzas');
  const [sizeIn, setSizeIn] = useState<number | null>(null);
  const scrollTo = useRef<string | null>(null);

  const load = useCallback(() => {
    if (given) { setState({ status: 'ready', menu: given }); return; }
    setState({ status: 'loading' });
    loadPublishedMenu()
      .then((menu) => setState({ status: 'ready', menu }))
      .catch((e: Error) => setState({ status: 'error', message: e.message }));
  }, [given]);
  useEffect(load, [load]);

  const menu = useMemo(() => (state.status === 'ready' ? localizeMenu(state.menu, lang) : null), [state, lang]);
  const all = useMemo(() => (menu ? buildSections(menu, '', branch.id) : []), [menu, branch]);
  const vegAvailable = useMemo(() => all.some((s) => s.products.some((p) => p.etiquetas.includes('vegetariano'))), [all]);
  const sections = useMemo(() => {
    if (!menu) return [];
    const base = buildSections(menu, query, branch.id);
    return veg && vegAvailable ? vegetarianOnly(base) : base;
  }, [menu, query, branch, veg, vegAvailable]);
  const index = useMemo(() => indexSections(sections), [sections]);
  const sizes = useMemo(() => (menu ? pizzaSizes(menu, all.flatMap((s) => s.products)) : []), [menu, all]);
  // Tamaño elegido (por pulgadas, igual en español e inglés). Por defecto, Chica (12").
  const size = sizes.find((c) => c.inches === sizeIn) ?? sizes.find((c) => c.inches === 12) ?? sizes[0] ?? null;
  const searching = !!query.trim();

  // Si la sección abierta desaparece (filtro), se abre la primera disponible.
  useEffect(() => {
    if (!sections.length || searching) return;
    if (openId && !sections.some((s) => s.category.id === openId)) setOpenId(null);
  }, [sections, openId, searching]);

  const toggle = (id: string) => {
    setOpenId((cur) => (cur === id ? null : id));
    scrollTo.current = id;
  };
  // Al cerrar (también con «Cerrar …» al final), la fila queda a la vista bajo la barra.
  useLayoutEffect(() => {
    const id = scrollTo.current;
    if (!id || openId === id) return;
    scrollTo.current = null;
    const el = document.getElementById(`cat-${id}`);
    if (!el) return;
    const bar = document.querySelector('.bar')?.getBoundingClientRect().height ?? 0;
    const r = el.getBoundingClientRect();
    if (r.top < bar || r.top > window.innerHeight * 0.7) window.scrollTo({ top: r.top + window.scrollY - bar - 12, behavior: 'auto' });
    (document.getElementById(`h-${id}`) as HTMLElement | null)?.focus({ preventScroll: true });
  }, [openId]);
  // Al abrir una sección, su encabezado queda arriba (bajo la barra).
  useLayoutEffect(() => {
    const id = scrollTo.current;
    if (!id || openId !== id) return;
    scrollTo.current = null;
    const el = document.getElementById(`cat-${id}`);
    if (!el) return;
    const bar = document.querySelector('.bar')?.getBoundingClientRect().height ?? 0;
    const top = el.getBoundingClientRect().top + window.scrollY - bar - 6;
    if (Math.abs(el.getBoundingClientRect().top - bar) > 4) window.scrollTo({ top, behavior: 'auto' });
  }, [openId]);

  const groupIds = index.groups.map((g) => g.id);
  const activeGroup = useActiveGroup(groupIds);
  const goGroup = (g: CategoryGroup) => {
    const el = document.getElementById(`grp-${g}`);
    if (!el) return;
    const bar = document.querySelector('.bar')?.getBoundingClientRect().height ?? 0;
    window.dispatchEvent(new CustomEvent('menu:group', { detail: g }));
    window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY - bar - 4, behavior: reducedMotion() ? 'auto' : 'smooth' });
  };
  const toIndex = () => {
    setOpenId(null);
    requestAnimationFrame(() => {
      const el = document.getElementById('menu');
      const bar = document.querySelector('.bar')?.getBoundingClientRect().height ?? 0;
      if (el) window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY - bar, behavior: 'auto' });
      (document.querySelector('.acc__head') as HTMLElement | null)?.focus({ preventScroll: true });
    });
  };

  const photo = useCallback((p: Product) => (p.imagen ? photoUrls(p.imagen) : null), []);
  const renderSection = (s: Section, nested = false) => (
    <CategorySection key={s.category.id} section={s} open={openId === s.category.id} forced={searching || (veg && vegAvailable)}
      nested={nested} sizes={sizes} size={size} onSize={setSizeIn} onToggle={toggle} photo={photo} onOpen={setSelected} />
  );

  return (
    <>
      {PROPUESTA && (
        <p className="demo-banner" role="note">
          {t.demo}
        </p>
      )}
      <Hero branch={branch} other={given ? null : other} />
      <StickyBar groups={state.status === 'ready' ? groupIds : ['comer', 'beber', 'postres']} active={activeGroup}
        onGroup={goGroup} vegAvailable={vegAvailable} veg={veg} onVeg={setVeg} query={query} onQuery={setQuery} />
      <main id="menu" className="menu" aria-busy={state.status === 'loading'}>
        {state.status === 'loading' && <Skeleton />}
        {state.status === 'error' && (
          <div className="menu-state" role="alert">
            <p className="menu-state__title">{t.loadError}</p>
            <p>{state.message}</p>
            <button className="btn" onClick={load}>{t.retry}</button>
          </div>
        )}
        {state.status === 'ready' && sections.length === 0 && (
          searching ? (
            <div className="menu-state" role="status">
              <p className="menu-state__title">{t.noResults(query)}</p>
              <p>{t.noResultsHint}</p>
              <button className="btn" onClick={() => setQuery('')}>{t.seeAll}</button>
            </div>
          ) : (
            <div className="menu-state" role="status">
              <p>{t.vegEmpty}</p>
              <button className="btn" onClick={() => setVeg(false)}>{t.seeAll}</button>
            </div>
          )
        )}
        {state.status === 'ready' && !searching && sections.length > 0 && <p className="menu-hint">{t.hint}</p>}
        {index.specials.length > 0 && <div className="specials">{index.specials.map((s) => renderSection(s))}</div>}
        {index.groups.map((g) => (
          <div key={g.id} id={`grp-${g.id}`} className={`grp grp--${g.id}`}>
            <h2 className="grp__title"><span className="section__script">{t.groups[g.id]}</span></h2>
            {g.sections.map((s) => renderSection(s, g.id === 'beber'))}
          </div>
        ))}
        {state.status === 'ready' && searching && sections.length > 0 && (
          <p className="menu-state" role="status">
            {t.results(sections.reduce((n, s) => n + s.products.length, 0))} ·{' '}
            <button className="linklike" onClick={() => setQuery('')}>{t.seeAll.toLowerCase()}</button>
          </p>
        )}
      </main>
      <Intro branch={branch} />
      <Footer branch={branch} others={Object.values(BRANCHES).filter((b) => b.id !== branch.id)} linkOthers={!given} />
      <ToIndex show={!!openId && !searching} onClick={toIndex} />
      <ProductDialog
        product={selected && menu ? menu.products.find((p) => p.id === selected.id) ?? selected : selected}
        photo={selected ? photo(selected) : null}
        categoryName={
          selected && menu
            ? menu.categories.find((c) => c.id === selected.categoria)?.nombre ?? ''
            : ''
        }
        original={selected && state.status === 'ready' ? state.menu.products.find((p) => p.id === selected.id) ?? null : null}
        onClose={() => setSelected(null)}
      />
      {/* «Mi orden»: lista para enseñarle al mesero (no se envía ni se paga) */}
      <OrderButton />
    </>
  );
}

const reducedMotion = () => typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;

/** Grupo (Comer, Beber, Postres) que está bajo la barra fija. */
function useActiveGroup(ids: CategoryGroup[]): CategoryGroup | null {
  const [active, setActive] = useState<CategoryGroup | null>(null);
  const key = ids.join('|');
  useEffect(() => {
    if (!ids.length) return;
    let lockUntil = 0;
    let raf = 0;
    const compute = () => {
      const line = (document.querySelector('.bar')?.getBoundingClientRect().bottom ?? 0) + 24;
      let current: CategoryGroup | null = null;
      for (const id of ids) {
        const el = document.getElementById(`grp-${id}`);
        if (el && el.getBoundingClientRect().top <= line) current = id;
      }
      if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4) current = ids[ids.length - 1];
      setActive(current);
    };
    const onScroll = () => { if (Date.now() < lockUntil) return; cancelAnimationFrame(raf); raf = requestAnimationFrame(compute); };
    const onGo = (e: Event) => { lockUntil = Date.now() + 900; setActive((e as CustomEvent<CategoryGroup>).detail); setTimeout(compute, 950); };
    compute();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    window.addEventListener('menu:group', onGo);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      window.removeEventListener('menu:group', onGo);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);
  return active;
}

/** Botón flotante «↑ Categorías»: vuelve al índice sin hacer scroll de regreso. */
function ToIndex({ show, onClick }: { show: boolean; onClick(): void }) {
  const { t } = useLang();
  const [past, setPast] = useState(false);
  useEffect(() => {
    const on = () => {
      const m = document.getElementById('menu');
      setPast(!!m && m.getBoundingClientRect().top < -window.innerHeight * 0.6);
    };
    on();
    window.addEventListener('scroll', on, { passive: true });
    return () => window.removeEventListener('scroll', on);
  }, []);
  const visible = show && past;
  return (
    <button className={`to-index${visible ? ' is-shown' : ''}`} aria-label={t.toIndexLabel} tabIndex={visible ? 0 : -1} onClick={onClick}>
      <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true"><path d="M8 13V3m0 0L4 7m4-4 4 4" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" /></svg>
      <span>{t.toIndex}</span>
    </button>
  );
}

function Skeleton() {
  const { t } = useLang();
  return (
    <div className="skeleton" aria-label={t.loading}>
      {[0, 1].map((i) => (
        <div key={i} className="skeleton__section">
          <div className="skeleton__ribbon" />
          {[0, 1, 2, 3].map((j) => (
            <div key={j} className="skeleton__row" />
          ))}
        </div>
      ))}
    </div>
  );
}
