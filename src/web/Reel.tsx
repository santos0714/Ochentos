/**
 * La escena fija del inicio (inspirada en la plantilla «Shutter Roll», MIT):
 *  1. Portada: la terraza a pantalla completa, pocas palabras.
 *  2. Nosotros: la terraza se encoge en un cuadro, llegan las demás fotos cuadradas y el texto.
 *  3. Las fotos flotan a distinto ritmo; luego el scroll «entra» a la foto de las pizzas.
 *  4. Best Pizza 2026 sobre la foto completa.
 *  5. Lo que servimos: la foto se encoge al centro y pasan Pizzas, Pastas y Ensaladas.
 * La coreografía vive en scenes.ts (initReel). Cada cuadro guarda su lugar en data-d
 * (escritorio) y data-m (celular): x %, y %, lado (fracción del lado corto de la pantalla), giro.
 */
import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from 'react';
import { O } from './assets';
import { BRAND } from '../config/brand';
import { BRANCHES } from '../config/branches';
import { HERO_PHOTO } from '../config/photos';
import { CatPicker, CatViewer } from './Platillos';

const SA = BRANCHES['san-antonio'];

interface Square {
  id: string;
  src: string;
  srcSet?: string;
  alt: string;
  d: [number, number, number, number];
  m: [number, number, number, number];
  depth: number;
  pos?: string;
}

/** Fotos cuadradas de «Nosotros». La primera es la portada; «mesa» es a la que se entra. */
const SQUARES: Square[] = [
  { id: 'terraza', src: HERO_PHOTO.src, srcSet: O.terrazaSet, alt: HERO_PHOTO.alt, d: [19, 29, 0.34, -6], m: [27, 15, 0.46, -6], depth: 0.5, pos: '50% 60%' },
  { id: 'queso', src: O.pizzaQueso, alt: 'Rebanada de pizza con queso derretido', d: [84, 22, 0.23, 8], m: [79, 11, 0.32, 8], depth: 0.8 },
  { id: 'ensalada', src: O.ensalada, alt: 'Ensalada fresca con jitomate cherry', d: [59, 11, 0.16, -4], m: [86, 28, 0.2, -6], depth: 0.35, pos: '50% 62%' },
  { id: 'pasta', src: O.pastaCamarones, alt: 'Pasta con camarones', d: [12, 77, 0.25, 6], m: [22, 89, 0.34, 6], depth: 0.7 },
  { id: 'salami', src: O.pizzaSalami, alt: 'Pizza con salami al sol', d: [31, 90, 0.17, -9], m: [13, 30, 0.2, -8], depth: 0.12 },
  { id: 'mesa', src: O.guru, srcSet: O.guruSet, alt: 'Pizza Tres Quesos recién horneada sobre una mesa de madera', d: [79, 71, 0.31, 5], m: [72, 88, 0.42, 5], depth: 0.6, pos: '50% 50%' },
];

/** name: nombre del platillo tal como está en el menú (solo en fotos originales del restaurante). */
interface CatPhoto { src: string; alt: string; pos?: string; name?: string }

/**
 * Lo que servimos: solo categorías del menú, con fotos reales (Instagram).
 * Con varias fotos, la categoría es un carrusel suelto (fotos a desnivel y giradas) que
 * cruza la pantalla con el scroll; con una sola, la foto queda al centro.
 * Para sumar fotos: guardarlas en src/assets/instagram/, importarlas en assets.ts y agregarlas aquí.
 */
export const CATS: { word: string; photos: CatPhoto[]; logo?: { src: string; alt: string } }[] = [
  {
    word: 'Pizzas',
    photos: [
      { src: O.platillo('triple-ochentos'), name: 'Triple Ochentos', alt: 'Pizza Triple Ochentos recién horneada' },
      { src: O.platillo('tre-formaggi'), name: 'Tre Formaggi', alt: 'Pizza Tre Formaggi con una rebanada levantada' },
      { src: O.igFoto('pizza-queso-hd'), alt: 'Rebanada de pizza con queso derretido, jitomate y pimiento', pos: '50% 40%' },
      { src: O.platillo('tres-quesos'), name: 'Tres Quesos', alt: 'Pizza Tres Quesos con una rebanada levantada' },
      { src: O.platillo('triple-italiano'), name: 'Triple Italiano', alt: 'Pizza Triple Italiano con pesto, con una rebanada levantada' },
      { src: O.pizzaTerrazaRebanada, alt: 'Rebanada de pizza servida en la terraza entre flores de cempasúchil' },
      { src: O.platillo('hawaiana'), name: 'Hawaiana', alt: 'Pizza Hawaiana con jamón y piña, de cerca' },
      { src: O.igFoto('pizza-pepperoni'), alt: 'Pizza de pepperoni recién horneada' },
      { src: O.platillo('tres-quesos-2'), name: 'Tres Quesos', alt: 'Pizza Tres Quesos entera sobre la mesa' },
      { src: O.platillo('tre-formaggi-2'), name: 'Tre Formaggi', alt: 'Pizza Tre Formaggi entera vista desde arriba' },
      { src: O.igFoto('pizza-jamon-pina'), alt: 'Pizza con jamón y piña cortada en rebanadas' },
    ],
  },
  {
    word: 'Pastas',
    photos: [
      { src: O.platillo('pesto-pasta-camaron'), name: 'Pesto Pasta', alt: 'Pesto Pasta con camarones y albahaca' },
      { src: O.platillo('lasagna'), name: 'Lasagna', alt: 'Lasagna sobre salsa de jitomate con albahaca' },
      { src: O.igFoto('pasta-espagueti'), alt: 'Espagueti con salsa roja y queso parmesano' },
      { src: O.igFoto('pasta-fetuchini'), alt: 'Pasta en salsa cremosa con trozos de carne dorada' },
      { src: O.igFoto('pasta-penne'), alt: 'Pasta corta en salsa blanca con queso' },
    ],
  },
  {
    word: 'Ensaladas',
    photos: [
      { src: O.platillo('fattoush'), name: 'Fattoush', alt: 'Ensalada Fattoush con aderezos al lado' },
      { src: O.igFoto('ensalada-hd'), alt: 'Ensalada fresca con jitomate cherry y queso', pos: '50% 60%' },
      { src: O.igFoto('ensalada-bowl'), alt: 'Ensalada en tazón con champiñones, jitomate y queso fresco' },
      { src: O.igFoto('ensalada-espinaca'), alt: 'Ensalada de espinaca con queso fresco y fruta seca' },
      { src: O.igFoto('ensalada-plato'), alt: 'Ensalada de hojas verdes servida con jitomate' },
    ],
  },
  {
    word: 'Postres',
    photos: [
      { src: O.platillo('tiramisu'), name: 'Tiramisú', alt: 'Tiramisú con fresa y chocolate' },
      { src: O.platillo('docena-surtida'), name: 'Docena surtida', alt: 'Caja con una docena surtida de galletas Angelinos' },
    ],
    // Como en la carta impresa: los postres llevan el logotipo de Galletas Angelinos
    logo: { src: O.angelinos, alt: 'Galletas Angelinos, desde 1999' },
  },
];

/** Desniveles y giros del carrusel (fijos, para que se vea igual en cada visita). */
const TILT = [-6, 4, -3, 7, -5, 3, -4, 6];
const DROP = [-7, 6, -2, 9, -6, 3, 5, -4];

/**
 * Portada (30-nov-2026, pedido del cliente): fotos del lugar de su publicación de Instagram
 * (instagram.com/p/C2VsBqDSsnm, 20-ene-2024). Al recargar empieza en una al azar y cada 3 s
 * cambia a la siguiente con un fundido, solo mientras se ve la portada (al bajar se queda quieta).
 */
const pt = import.meta.glob('../assets/portada/*.jpg', { eager: true, import: 'default' }) as Record<string, string>;
const PORTADA = [
  { f: 'letrero-entrada', alt: 'Letrero de madera «Ochentos Pizza · San Antonio de las Minas · Bienvenidos» entre buganvilias' },
  { f: 'terraza-buganvilia', alt: 'Terraza de Ochentos con mesas de madera bajo una buganvilia en flor' },
  { f: 'sendero-jardin', alt: 'Sendero de piedra con barandales de madera entre el jardín de Ochentos' },
  { f: 'mesa-terraza', alt: 'Mesa de picnic de madera en la terraza, bajo los árboles' },
  { f: 'escalera-terraza', alt: 'Escalera y terraza de madera bajo un árbol grande' },
  { f: 'escalones-piedra', alt: 'Escalones de piedra con barandal de troncos en el jardín' },
].map((p) => ({ src: pt[`../assets/portada/${p.f}.jpg`], alt: p.alt }));
const SLIDE_MS = 3000;

function HeroSlides() {
  const [cur, setCur] = useState(() => Math.floor(Math.random() * PORTADA.length));
  useEffect(() => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const id = window.setInterval(() => {
      if (scrollY < innerHeight * 0.5 && !document.hidden) setCur((c) => (c + 1) % PORTADA.length);
    }, SLIDE_MS);
    return () => clearInterval(id);
  }, []);
  const next = (cur + 1) % PORTADA.length;
  return (
    <>
      {PORTADA.map((p, i) => (
        // solo se cargan la foto que se ve y la que sigue (menos datos en el celular)
        <img key={p.src} className={`hero-slide${i === cur ? ' is-on' : ''}`} src={i === cur || i === next ? p.src : undefined}
          alt={i === cur ? p.alt : ''} aria-hidden={i !== cur} draggable={false} decoding="async"
          {...(i === cur ? { fetchpriority: 'high' } : {})} />
      ))}
    </>
  );
}

/**
 * Palabra de cada categoría: blanca y **sin contorno** (5-dic-2026, pedido del cliente; antes
 * llevaba un contorno por dentro del color del fondo). Conserva la sombra suave.
 */
const WORD_FILL = '#fffdf8';
/** Bebas Neue, la de los títulos (se probó la del logotipo, Rye, y el cliente prefirió esta). */
const WORD_FONT = "100px 'Bebas Neue'";

function CatWord({ word, i }: { word: string; i: number }) {
  const ref = useRef<SVGTextElement>(null);
  const text = word;
  // ancho del texto y alto de las mayúsculas (en unidades de 100 = 1 em), cuando ya cargó la tipografía
  const [w, setW] = useState(text.length * 40);
  const [cap, setCap] = useState(72);
  useLayoutEffect(() => {
    const measure = () => {
      const t = ref.current; if (t) setW(Math.ceil(t.getComputedTextLength()));
      const ctx = document.createElement('canvas').getContext('2d');
      if (ctx) { ctx.font = WORD_FONT; const m = ctx.measureText(text); if (m.actualBoundingBoxAscent > 0) setCap(Math.ceil(m.actualBoundingBoxAscent) + 1); }
    };
    measure();
    document.fonts.load(WORD_FONT, text).then(measure);
  }, [text]);
  const CAP = cap;
  const id = `catw-${i}`;
  return (
    <svg className="r-cat-word" data-word={word} viewBox={`0 ${-CAP} ${w} ${CAP + 2}`} overflow="visible"
      style={{ '--ratio': `${w / (CAP + 2)}`, '--cap': `${(CAP + 2) / 100}` } as CSSProperties}>
      <defs>
        <filter id={`${id}-sh`} x="-10%" y="-20%" width="130%" height="160%">
          <feDropShadow dx="1.2" dy="1.2" stdDeviation="0" floodColor="#000" floodOpacity=".2" />
          <feDropShadow dx="1.2" dy="1.2" stdDeviation="0" floodColor="#000" floodOpacity=".14" />
          <feDropShadow dx="3" dy="5" stdDeviation="5" floodColor="#000" floodOpacity=".2" />
        </filter>
      </defs>
      <g filter={`url(#${id}-sh)`}>
        <text ref={ref} x="0" y="0" fill={WORD_FILL}>{text}</text>
      </g>
    </svg>
  );
}

/**
 * Carrusel de celular (3-dic-2026, pedido del cliente; referencia: deltacafes.com): solo fotos de
 * Pizzas y Ensaladas que avanzan solas, sin parar. Con el dedo se pueden pasar más rápido (o regresar);
 * al soltar, siguen avanzando solas. Es una tira sin fin: las fotos van dos veces y al llegar a la
 * mitad regresa al principio sin que se note. Con «reducir movimiento» no avanza sola.
 */
const STRIP_PX_S = 38; // velocidad: píxeles por segundo
const catPhotos = (word: string) => CATS.find((c) => c.word === word)?.photos ?? [];
const PIZZAS = catPhotos('Pizzas'), ENSALADAS = catPhotos('Ensaladas');
// intercaladas (pizza, ensalada, pizza…) para que no pasen siete pizzas seguidas
const STRIP_PHOTOS: CatPhoto[] = Array.from({ length: Math.max(PIZZAS.length, ENSALADAS.length) })
  .flatMap((_, i) => [PIZZAS[i], ENSALADAS[i]]).filter((p): p is CatPhoto => !!p);

function PhotoStrip() {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const t = ref.current; if (!t) return;
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    let pos = t.scrollLeft, last = performance.now(), raf = 0;
    let touching = false, quietUntil = 0; // mientras el dedo (o el impulso del deslizado) mueve la tira, no la empujamos
    const half = () => t.scrollWidth / 2;
    const wrap = () => {
      const h = half(); if (!h) return;
      if (t.scrollLeft >= h) { t.scrollLeft -= h; pos = t.scrollLeft; }
      else if (t.scrollLeft <= 0 && !touching) { t.scrollLeft += h; pos = t.scrollLeft; }
    };
    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000); last = now;
      if (!touching && now > quietUntil && !document.hidden) {
        pos += STRIP_PX_S * dt;
        t.scrollLeft = pos;
        wrap();
      }
      raf = requestAnimationFrame(tick);
    };
    const onScroll = () => {
      // si la movió la persona, se sigue desde donde la dejó
      if (touching || performance.now() < quietUntil) { pos = t.scrollLeft; wrap(); }
    };
    const down = () => { touching = true; };
    const up = () => { touching = false; quietUntil = performance.now() + 700; pos = t.scrollLeft; };
    const wheel = () => { quietUntil = performance.now() + 700; };
    t.addEventListener('scroll', onScroll, { passive: true });
    t.addEventListener('touchstart', down, { passive: true });
    t.addEventListener('touchend', up, { passive: true });
    t.addEventListener('touchcancel', up, { passive: true });
    t.addEventListener('wheel', wheel, { passive: true });
    raf = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf);
      t.removeEventListener('scroll', onScroll);
      t.removeEventListener('touchstart', down);
      t.removeEventListener('touchend', up);
      t.removeEventListener('touchcancel', up);
      t.removeEventListener('wheel', wheel);
    };
  }, []);
  return (
    <div className="r-strip" ref={ref} data-lenis-prevent-horizontal role="region" aria-label="Fotos de pizzas y ensaladas">
      {[0, 1].map((copy) => STRIP_PHOTOS.map((p) => (
        <figure key={`${copy}-${p.src}`} className="r-strip-card" aria-hidden={copy === 1 || undefined}>
          <img src={p.src} alt={copy === 0 ? p.alt : ''} loading="lazy" decoding="async" draggable={false}
            style={p.pos ? { objectPosition: p.pos } : undefined} />
          {p.name && <figcaption className="r-card-name">{p.name}</figcaption>}
        </figure>
      )))}
    </div>
  );
}

/**
 * Celular (3-dic-2026, pedido del cliente): justo después de «Acunados entre los cerros», sobre cartón,
 * la lista de categorías, el botón «Menú» y Restaurant Guru. Va dentro de la sección de abajo (App.tsx).
 * 5-dic-2026 (cliente): en lugar de la tira automática (PhotoStrip, ya sin usar) regresa la lista
 * Pizzas · Pastas · Ensaladas · Postres; cada una abre sus fotos en la ventana translúcida (Platillos.tsx).
 */
export function MobilePlatillos({ onMenu }: { onMenu(): void }) {
  const [open, setOpen] = useState<number | null>(null);
  return (
    <div className="m-platillos" id="platillos">
      <div className="m-pick"><CatPicker cats={CATS} onPick={setOpen} /></div>
      {open !== null && <CatViewer key={open} cats={CATS} index={open} onPick={setOpen} onClose={() => setOpen(null)} />}
      <div className="wrap m-platillos-foot">
        <button type="button" className="btn btn-ink r-menu-btn" onClick={onMenu} aria-haspopup="dialog">Menú</button>
      </div>
      <div className="wrap m-award">
        <img className="m-award-seal" src={O.selloGuru} alt="Sello de Restaurant Guru: La mejor pizza 2026, Ochentos Pizza" loading="lazy" />
        <div>
          <p className="m-award-big">Restaurant Guru 2026</p>
          <p className="m-award-small">Best Pizza 2026</p>
        </div>
      </div>
    </div>
  );
}

/**
 * Las fotos de la escena (carruseles y cuadros de Nosotros) no se piden hasta que cargó la portada
 * (logotipo y primera foto) o hasta el primer scroll: en celular, pedir ~25 fotos a la vez retrasaba
 * el logotipo varios segundos y hacía que la página se trabara (30-nov-2026).
 */
function useSceneReady() {
  const [ready, setReady] = useState(false);
  useEffect(() => {
    const go = () => setReady(true);
    const later = () => window.setTimeout(go, 250);
    if (document.readyState === 'complete') later(); else addEventListener('load', later, { once: true });
    addEventListener('scroll', go, { once: true, passive: true });
    return () => { removeEventListener('load', later); removeEventListener('scroll', go); };
  }, []);
  return ready;
}

export function Reel({ onMenu }: { onMenu(): void }) {
  const ready = useSceneReady();
  // Celular: sin carruseles que se mueven con el scroll; en su lugar, la tira de fotos que avanza sola (PhotoStrip).
  const [desktop] = useState(() => innerWidth >= 900);
  return (
    <section className="reel" id="top" aria-label="Ochentos Pizza">
      <div className="reel-stage">
        {/* Fondo de cartón (textura entregada por el restaurante) con los «monitos» de la carta impresa;
            el cartón se va cuando empiezan las categorías */}
        <div className="r-carton" aria-hidden="true" />
        <div className="r-monitos" aria-hidden="true" />
        {/* 5 · palabras de categorías, arriba de su carrusel */}
        {desktop && <div className="r-cats" aria-hidden="true">
          {CATS.map((c, i) => <CatWord key={c.word} word={c.word} i={i} />)}
        </div>}

        {/* 5 · carrusel suelto de cada categoría (lo mueve el scroll; al pasar el cursor, la foto se endereza) */}
        {desktop && <div className="r-decks">
          {CATS.map((c) => (
            <div key={c.word} className={`r-deck${c.photos.length > 1 ? ' is-many' : ''}`} role="group" aria-label={c.word}>
              {c.photos.map((p, j) => (
                <figure key={p.src} className="r-card"
                  style={{ '--tilt': `${TILT[j % TILT.length]}deg`, '--drop': `${DROP[j % DROP.length]}%` } as CSSProperties}>
                  <img src={ready ? p.src : undefined} alt={p.alt} decoding="async" draggable={false} style={p.pos ? { objectPosition: p.pos } : undefined} />
                  {p.name && <figcaption className="r-card-name">{p.name}</figcaption>}
                </figure>
              ))}
            </div>
          ))}
        </div>}

        {/* Logotipo de un aliado (Angelinos en Postres): discreto, en una esquina, solo durante su categoría */}
        {desktop && CATS.map((c, i) => c.logo && (
          <img key={`logo-${i}`} className="r-partner" data-cat={i} src={c.logo.src} alt={c.logo.alt} loading="lazy" />
        ))}

        {/* Fotos cuadradas */}
        {SQUARES.map((s) => (
          <figure key={s.id} className={`sq sq-${s.id}`} data-d={s.d.join(',')} data-m={s.m.join(',')} data-depth={s.depth}>
            <div className="sq-in">
              {s.id === 'terraza' ? <HeroSlides /> : (
                <img src={ready ? s.src : undefined} srcSet={ready ? s.srcSet : undefined} sizes={s.id === 'mesa' ? '100vw' : '40vw'} decoding="async"
                  alt={s.alt} style={s.pos ? { objectPosition: s.pos } : undefined} draggable={false} />
              )}
            </div>
          </figure>
        ))}

        <div className="r-shade" aria-hidden="true" />

        {/* 1 · Portada: solo la foto y el logotipo en blanco (sin botones: pedido del cliente) */}
        <div className="r-hero">
          <h1 className="r-hero-title">
            <img className="r-logo" {...{ fetchpriority: 'high' }} src={O.logoAmbas} alt={`${BRAND.name}, pizzería rústica en Centro Histórico y San Antonio de las Minas`}
              width={1600} height={378} draggable={false} />
          </h1>
          <p className="r-cue" aria-hidden="true"><span>Desliza</span><i /></p>
        </div>

        {/* Señal de scroll: línea a la derecha que se llena mientras avanza la escena */}
        <div className="r-progress" aria-hidden="true">
          <span className="r-progress-label">Desliza</span>
          <span className="r-progress-track"><i /></span>
        </div>

        {/* 2 · Nosotros */}
        <div className="r-about" id="nosotros">
          <p className="ribbon ribbon-center"><span>Nosotros</span></p>
          <h2 className="r-about-title">Acunados entre los cerros</h2>
          <p className="r-about-text">
            Pizzas, pastas, ensaladas y bebidas en un ambiente rústico y familiar, con buena música.
            Enfocados en la sustentabilidad y la responsabilidad social.
          </p>
        </div>

        {/* Celular (3-dic-2026): la escena termina en Nosotros; Restaurant Guru, el carrusel automático
            y «Menú» van debajo, sobre cartón (MobilePlatillos) */}
        {/* 4 · Reconocimiento, sobre la foto completa */}
        {desktop && <div className="r-award">
          <img className="r-award-seal" src={O.selloGuru} alt="Sello de Restaurant Guru: La mejor pizza 2026, Ochentos Pizza" />
          <div className="r-award-text">
            <p className="r-award-big">Restaurant Guru 2026</p>
            <p className="r-award-small">Best Pizza 2026</p>
          </div>
        </div>}

        {/* 5 · Lo que servimos */}
        {desktop && <div className="r-menu" id="platillos">
          <p className="ribbon ribbon-center"><span>Lo que servimos</span></p>
          <div className="r-menu-foot">
          <div className="r-swipe">
            <button type="button" className="r-swipe-btn" data-step="-1" aria-label="Foto anterior">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M15 5l-7 7 7 7" /></svg>
            </button>
            <div className="r-swipe-mid">
              <span className="r-swipe-count">1 de 1</span>
              <span className="r-swipe-track"><i /></span>
            </div>
            <button type="button" className="r-swipe-btn" data-step="1" aria-label="Foto siguiente">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M9 5l7 7-7 7" /></svg>
            </button>
          </div>
          <button type="button" className="btn btn-ink r-menu-btn" onClick={onMenu} aria-haspopup="dialog">Menú</button>
          </div>
        </div>}
      </div>
    </section>
  );
}
