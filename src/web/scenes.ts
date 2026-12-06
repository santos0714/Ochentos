/**
 * Movimiento de la página de inicio: Lenis (scroll suave) + GSAP ScrollTrigger.
 *
 * Entrada: cortina naranja con el logotipo que se abre sobre la terraza.
 * Escena fija (Reel.tsx), en «pantallas» de scroll:
 *   0   → 1    la terraza (cuadro gigante que cubre todo) se encoge a su lugar
 *   0.55 → 1.6 llegan las demás fotos cuadradas y el texto de Nosotros
 *   1.6 → 2.7  las fotos flotan a distinto ritmo
 *   2.7 → 3.6  se entra a la foto de las pizzas hasta llenar la pantalla
 *   3.5 → 4.3  «Best Pizza 2026» sobre la foto
 *   4.2 → 4.9  la foto se encoge al centro y da paso a los carruseles
 *   4.8 → fin  Pizzas, Pastas y Ensaladas, cada una con su fondo; una categoría con varias
 *              fotos es un carrusel suelto que cruza la pantalla (su tramo crece con las fotos)
 * Con «reducir movimiento»: sin entrada, sin suavizado ni movimiento con el puntero;
 * el scroll sigue moviendo la escena (lo controla la persona).
 */
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { CustomEase } from 'gsap/CustomEase';
import Lenis from 'lenis';

gsap.registerPlugin(ScrollTrigger, CustomEase);
gsap.config({ nullTargetWarn: false });
ScrollTrigger.config({ ignoreMobileResize: true });
CustomEase.create('Out', '0.25,1,0.5,1');
CustomEase.create('InOut', '0.76,0,0.24,1');

const BP = 900;
const NAV_H = 72;
/** Largo de la escena en pantallas; se calcula según cuántas fotos tiene cada categoría. */
let TOTAL = 7.8;
const CAT_START = 4.8;
/** Celular: fin de la escena, cuando las fotos de Nosotros ya flotaron. */
const MOBILE_END = 2.8;
/** Fondo de Nosotros (30-nov-2026, elegido por el cliente): verde más oscuro (el del pie, --ink) con monitos crema. */
const NOS = { bg: '#1e2417', mon: '#f7f1e8', alpha: 0.07, tone: 'olive' };
/**
 * Fondos de las categorías (5-dic-2026, pedido del cliente): alternan cartón → verde olivo → verde más
 * oscuro → cartón… (Pizzas, Pastas, Ensaladas, Postres), siempre con los monitos.
 * Monitos: olivo sobre cartón; crema tenue sobre los verdes.
 */
const CAT_FONDOS: { bg: string; carton: boolean; mon: [string, number]; tone: string }[] = [
  { bg: '--carton', carton: true, mon: ['#2c3622', 0.42], tone: 'carton' },
  { bg: '--olive', carton: false, mon: ['#f7f1e8', 0.08], tone: 'olive' },
  { bg: '--ink', carton: false, mon: ['#f7f1e8', 0.07], tone: 'olive' },
];
const catFondo = (i: number) => CAT_FONDOS[i % CAT_FONDOS.length];
/** Fondo de la escena y de cada categoría (naranja del logotipo, papel, olivo). */
/** Lee un color de la paleta (CSS), para que la escena siga la paleta elegida. */
const token = (name: string) => getComputedStyle(document.documentElement).getPropertyValue(name).trim();
/** Momentos de la escena a los que llevan los enlaces de la barra. */
const MARKS: Record<string, number> = { '#nosotros': 1.55, '#platillos': 4.9 };

const q = <T extends Element = HTMLElement>(s: string, root: ParentNode = document) => root.querySelector(s) as T;
const qa = <T extends Element = HTMLElement>(s: string, root: ParentNode = document) => [...root.querySelectorAll(s)] as T[];

let started = false;
let lenis: Lenis | null = null;
let reelST: ScrollTrigger | null = null;

/** Pausa el scroll suave mientras hay una ventana encima (galería). */
export function lockScroll(lock: boolean) {
  if (lock) lenis?.stop(); else lenis?.start();
}

/** Lleva la página (con el mismo suavizado) a un elemento, dejando libre la barra de arriba. */
export function scrollToEl(el: Element) {
  const top = el.getBoundingClientRect().top + scrollY - NAV_H + 1;
  if (lenis) lenis.scrollTo(top, { duration: 1.1 });
  else scrollTo({ top });
}

export function start() {
  if (started) return;
  started = true;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const desktop = innerWidth >= BP;

  if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
  scrollTo(0, 0);

  // Cruzar el punto de corte recarga (cambian los lugares de las fotos)
  let rt = 0;
  addEventListener('resize', () => {
    clearTimeout(rt);
    rt = window.setTimeout(() => { if ((innerWidth >= BP) !== desktop) location.reload(); }, 400);
  });

  if (!reduced) {
    lenis = new Lenis({ duration: 1.15, smoothWheel: true, gestureOrientation: 'both', easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)), autoRaf: false });
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add((t) => lenis!.raf(t * 1000));
    gsap.ticker.lagSmoothing(0);
  }

  initNav();
  initAnchors();
  initReel(desktop, reduced);
  initIntro(reduced);
  initSections(reduced);
  if (!reduced && desktop && matchMedia('(hover: hover)').matches) initPointer();

  document.fonts.ready.then(() => ScrollTrigger.refresh());
}

/* ── Barra: transparente sobre la portada, sólida al bajar ── */
function initNav() {
  const nav = q('.nav');
  const set = () => nav.classList.toggle('solid', scrollY > 40);
  set();
  addEventListener('scroll', set, { passive: true });
}

function initAnchors() {
  document.addEventListener('click', (e) => {
    const a = (e.target as Element).closest('a[href^="#"]');
    if (!a) return;
    const id = a.getAttribute('href')!;
    let top: number | null = null;
    if (id === '#top') top = 0;
    else if (id in MARKS && reelST) top = reelST.start + MARKS[id] * innerHeight;
    else {
      const el = document.querySelector<HTMLElement>(id);
      if (el) top = el.getBoundingClientRect().top + scrollY - NAV_H + 1;
    }
    if (top === null) return;
    e.preventDefault();
    if (lenis) lenis.scrollTo(top, { duration: 1.6 });
    else scrollTo({ top });
  });
}

/* ── Entrada: el logotipo y la cortina que se abre ── */
function initIntro(reduced: boolean) {
  const intro = q('.intro');
  if (!intro) return;
  if (reduced) { intro.remove(); return; }
  lenis?.stop();
  const heroImg = qa('.sq-terraza img');
  gsap.timeline({ defaults: { ease: 'Out' }, onComplete: () => { intro?.remove(); lenis?.start(); } })
    .from('.intro-logo', { opacity: 0, scale: 0.88, duration: 0.6 }, 0.05)
    .to('.intro-logo', { opacity: 0, scale: 1.06, duration: 0.35, ease: 'power2.in' }, 0.85)
    .to('.intro-top', { yPercent: -100, duration: 0.9, ease: 'InOut' }, 0.95)
    .to('.intro-bottom', { yPercent: 100, duration: 0.9, ease: 'InOut' }, 0.95)
    .from(heroImg, { scale: 1.16, duration: 1.8 }, 0.95)
    .from('.r-logo', { y: 40, opacity: 0, duration: 1.2 }, 1.25)
    .from(['.r-cue', '.r-progress'], { opacity: 0, duration: 1, stagger: 0.1 }, 1.6)
    .from('.nav > *', { y: -20, opacity: 0, duration: 0.9, stagger: 0.07 }, 1.4);
}

/* ── La escena fija ── */
type Slot = [number, number, number, number];

function initReel(desktop: boolean, reduced: boolean) {
  /** Fondo de cada categoría: cartón, olivo y verde oscuro, alternados (CAT_FONDOS). */
  const catBg = (i: number) => token(catFondo(i).bg);
  const stage = q('.reel-stage');
  const squares = qa('.sq', stage);
  const hero = q('.sq-terraza', stage);
  const mesa = q('.sq-mesa', stage);
  const others = squares.filter((s) => s !== hero && s !== mesa);
  const words = qa('.r-cat-word', stage);
  const decks = qa('.r-deck', stage);
  // tramo de scroll de cada categoría: una foto 0.9 pantallas; un carrusel, según sus fotos
  const wins = decks.map((d) => { const n = d.querySelectorAll('.r-card').length; return n > 1 ? 0.4 + 0.4 * n : 0.9; });
  const starts = wins.map((_, i) => CAT_START + wins.slice(0, i).reduce((s, w) => s + w, 0));
  // celular (3-dic-2026): la escena termina en Nosotros; el carrusel automático, «Menú» y Restaurant Guru
  // van debajo, en la sección de cartón (MobilePlatillos en Reel.tsx)
  TOTAL = desktop ? starts[starts.length - 1] + wins[wins.length - 1] + 0.2 : MOBILE_END;
  if (!desktop) delete MARKS['#platillos'];

  const W = () => stage.clientWidth;
  const H = () => stage.clientHeight;
  const slot = (el: HTMLElement) => (el.dataset[desktop ? 'd' : 'm'] ?? '50,50,.3,0').split(',').map(Number) as Slot;
  // en celular la base es el ancho, pero sin pasar de media altura (tabletas casi cuadradas: fotos más chicas, no tapan el texto)
  // (3-dic-2026: en celulares de pantalla corta, media altura, para que las fotos de abajo quepan sin cortarse)
  const side = (el: HTMLElement) => () => slot(el)[2] * (desktop ? Math.min(W(), H()) : Math.min(W(), H() * 0.5));
  /** Altura del centro de cada foto. En celular, las de abajo nunca salen de la pantalla (se cortaban con la orilla). */
  const topOf = (el: HTMLElement) => {
    const y = slot(el)[1];
    if (desktop || y <= 60) return `${y}%`;
    return () => `${Math.min((y / 100) * H(), H() - 12 - side(el)() * 0.58)}px`;
  };
  const cover = () => Math.max(W(), H()) * 1.04;
  // ancho de cada foto del carrusel (4:5); --cat es su alto (la palabra va justo encima)
  const cardW = () => (desktop ? Math.min(0.32 * Math.min(W(), H()), 300) : Math.min(0.56 * W(), 0.27 * H()));
  const gap = () => cardW() * 0.14;
  const setCat = () => {
    stage.style.setProperty('--cw', `${cardW()}px`);
    stage.style.setProperty('--cat', `${cardW() * 1.25}px`);
  };
  setCat();
  ScrollTrigger.addEventListener('refreshInit', setCat);
  const outX = (el: HTMLElement) => (slot(el)[0] < 50 ? '-30%' : '130%');

  // Estado inicial: la terraza cubre la pantalla; las demás esperan fuera
  // x/y en 0: GSAP no debe heredar el translate(-50%) del CSS como píxeles
  gsap.set(squares, { x: 0, y: 0, xPercent: -50, yPercent: -50 });
  gsap.set(hero, { left: '50%', top: '50%', width: cover, rotation: 0 });
  // fotos «pegadas»: marco blanco y cinta; la portada y la foto de las pizzas empiezan sin ellos
  const frame = () => `${Math.round(Math.max(5, Math.min(10, 0.012 * Math.min(W(), H()))))}px`;
  gsap.set(squares, { '--frame': frame });
  // --show: qué tanto se ve el marco y la cinta (0 a pantalla completa, 1 como foto pegada);
  // se calcula con el avance de la escena en showFrames()
  const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
  const showFrames = () => {
    const t = tl.time();
    hero.style.setProperty('--show', String(clamp01((t - 0.4) / 0.5)));
    mesa.style.setProperty('--show', String(t < 4.45 ? clamp01(1 - (t - 2.75) / 0.4) : clamp01((t - 4.45) / 0.4)));
  };
  hero.style.setProperty('--show', '0');
  gsap.set(q('.sq-in', hero), { borderRadius: 0 });
  for (const el of [...others, mesa]) {
    const [, y, , r] = slot(el);
    gsap.set(el, { left: outX(el), top: `${y}%`, width: side(el), rotation: r * 3 });
  }
  gsap.set(decks, { autoAlpha: 0 });
  gsap.set(qa('.r-partner', stage), { autoAlpha: 0 });
  gsap.set(words, { opacity: 0, xPercent: -50, yPercent: -100 });
  gsap.set(['.r-about', '.r-award', '.r-menu'], { autoAlpha: 0 });
  // Fondo de Nosotros: verde oscuro liso, sin cartón, para que el texto se lea limpio; los monitos siguen.
  // El cartón regresa con Pizzas (los tweens de cada categoría parten de este estado).
  const nos = NOS;
  gsap.set('.r-carton', { autoAlpha: 0 });
  gsap.set(stage, { backgroundColor: nos.bg });
  gsap.set('.r-monitos', { backgroundColor: nos.mon, opacity: nos.alpha });

  const tl = gsap.timeline({
    defaults: { ease: 'none' },
    scrollTrigger: {
      trigger: stage,
      start: 'top top',
      end: () => `+=${TOTAL * H()}`,
      pin: true,
      scrub: reduced ? true : 0.6,
      anticipatePin: 1,
      invalidateOnRefresh: true,
    },
  });
  reelST = tl.scrollTrigger!;

  // Línea de la derecha: se llena con el avance de la escena
  const fill = q('.r-progress-track i', stage);
  // Los monitos del fondo suben despacio durante toda la escena (paralaje suave)
  tl.fromTo('.r-monitos', { yPercent: 4 }, { yPercent: -6, duration: TOTAL, ease: 'none' }, 0);
  // …y la barra pasa de petróleo a olivo cuando el fondo de la escena ya es olivo (Ensaladas) y de ahí en adelante
  const nav = q('.nav');
  /** Color de la barra según lo que hay detrás: escena (petróleo), cada categoría, y olivo después de la escena. */

  const setTone = () => {
    let tone: string = nos.tone;
    if (reelST && scrollY > reelST.end - 2) {
      // después de la escena: el tono de la sección que queda detrás de la barra
      for (const sec of qa('section[data-tone], footer[data-tone]')) if (sec.getBoundingClientRect().top <= NAV_H) tone = sec.dataset.tone!;
    }
    else starts.forEach((s, i) => { if (tl.time() >= s - 0.05) tone = catFondo(i).tone; });
    if (nav.dataset.tone !== tone) nav.dataset.tone = tone;
  };
  addEventListener('scroll', setTone, { passive: true });
  let updateSwipe = () => {};
  tl.eventCallback('onUpdate', () => {
    gsap.set(fill, { scaleY: tl.progress() });
    setTone();
    updateSwipe();
    showFrames();
  });

  // 1 · La terraza se encoge a su lugar; se van las palabras de la portada
  const [hx, hy, , hr] = slot(hero);
  tl.to(hero, { left: `${hx}%`, top: `${hy}%`, width: side(hero), rotation: hr, duration: 1, ease: 'power2.inOut' }, 0)
    .to(q('.sq-in', hero), { borderRadius: 3, duration: 0.5 }, 0.35)
        .to('.r-hero', { autoAlpha: 0, y: -50, filter: 'blur(10px)', duration: 0.45 }, 0)
    .to('.r-progress-label', { autoAlpha: 0, duration: 0.3 }, 0.3)
    .to('.r-shade', { opacity: 0, duration: 0.5 }, 0.1);

  // 2 · Llegan las demás fotos y el texto de Nosotros
  [...others, mesa].forEach((el, i) => {
    const [x, , , r] = slot(el);
    tl.to(el, { left: `${x}%`, top: topOf(el), rotation: r, duration: 0.9, ease: 'power3.out' }, 0.55 + i * 0.07);
  });
  tl.to('.r-about', { autoAlpha: 1, duration: 0.01 }, 0.95)
    .from('.r-about > *', { opacity: 0, y: 50, filter: 'blur(10px)', duration: 0.5, stagger: 0.08, ease: 'power2.out' }, 0.95);

  // 3 · Flotan a distinto ritmo
  for (const el of squares) {
    // en celular flotan menos; las de abajo se quedan quietas: si suben tapan el texto de Nosotros y si
    // bajan se cortan con la orilla de la pantalla (3-dic-2026: es lo último que se ve de la escena)
    if (!desktop && slot(el)[1] > 60) continue;
    tl.to(el, { y: () => -Number(el.dataset.depth) * (desktop ? 0.22 : 0.1) * H(), duration: 1.1 }, 1.6);
  }
  if (desktop) tl.to('.r-about', { y: () => -0.05 * H(), duration: 1.1 }, 1.6);

  if (!desktop) { tl.to({}, { duration: 0.01 }, TOTAL); return; }

  // 4 · Se entra a la foto de las pizzas; las demás se van
  tl.to(mesa, { left: '50%', top: '50%', y: 0, width: cover, rotation: 0, duration: 0.9, ease: 'power2.inOut' }, 2.7)
    .to(q('.sq-in', mesa), { borderRadius: 0, duration: 0.45 }, 3.05)
    .to('.r-about', { autoAlpha: 0, scale: 1.08, filter: 'blur(12px)', duration: 0.45 }, 2.7);
  for (const el of [...others, hero]) {
    tl.to(el, { left: outX(el), opacity: 0, filter: 'blur(6px)', duration: 0.8, ease: 'power2.in' }, 2.7);
  }

  // 5 · Best Pizza 2026 sobre la foto completa
  tl.to('.r-shade', { opacity: 1, duration: 0.3 }, 3.4)
    .to('.r-award', { autoAlpha: 1, duration: 0.01 }, 3.5)
    // el sello «cae» y se estampa sobre la foto (grande y girado → su lugar, con un pequeño rebote)
    .fromTo('.r-award-seal', { opacity: 0, scale: 2.4, rotation: -28, y: -60 },
      { opacity: 1, scale: 1, rotation: -6, y: 0, duration: 0.3, ease: 'back.out(2.2)' }, 3.5)
    // el texto llega sin desenfoque, para que se lea en cuanto aparece
    .from('.r-award-text > *', { opacity: 0, y: 40, duration: 0.25, stagger: 0.05, ease: 'power2.out' }, 3.62)
    .to('.r-award', { autoAlpha: 0, y: -40, filter: 'blur(8px)', duration: 0.3 }, 4.1)
    .to('.r-shade', { opacity: 0, duration: 0.3 }, 4.2);

  // 6 · La foto se encoge al tamaño de una foto del carrusel y se desvanece; pasan las categorías
  tl.to(mesa, { width: cardW, top: desktop ? '57%' : '53%', rotation: -4, duration: 0.7, ease: 'power2.inOut' }, 4.2)
    .to(q('.sq-in', mesa), { borderRadius: 3, duration: 0.4 }, 4.45)
    .to(mesa, { autoAlpha: 0, scale: 0.9, duration: 0.25 }, 4.75)
    .to('.r-menu', { autoAlpha: 1, duration: 0.3 }, 4.75);
  words.forEach((w, i) => {
    const t = starts[i], win = wins[i], deck = decks[i], last = i === words.length - 1;
    const n = deck.querySelectorAll('.r-card').length;
    const rowW = () => n * cardW() + (n - 1) * gap();
    // al llegar a la primera categoría se va el cartón y los monitos pasan a blanco tenue
    // el cartón solo en Ensaladas; los monitos cambian de tinta según el fondo
    // (blancos sobre naranja; café sobre papel y cartón, para que el papel no se vea vacío)
    const [monColor, monAlpha] = catFondo(i).mon;
    tl.to('.r-carton', { autoAlpha: catFondo(i).carton ? 1 : 0, duration: 0.3 }, t)
      .to('.r-monitos', { backgroundColor: monColor, opacity: monAlpha, duration: 0.3 }, t)
      .to(stage, { backgroundColor: () => catBg(i), duration: 0.3 }, t)
      .fromTo(w, { opacity: 0, x: i % 2 ? 90 : -90, filter: 'blur(14px)' },
        { opacity: 1, x: 0, filter: 'blur(0px)', duration: 0.35, ease: 'power2.out' }, t);
    if (n > 1) {
      // carrusel: entra por la derecha y cruza hasta salir por la izquierda, al ritmo del scroll
      tl.set(deck, { autoAlpha: 1 }, t)
        .fromTo(deck, { x: () => W() * 0.62 }, { x: () => -rowW() + W() * 0.06, duration: win, ease: 'none' }, t);
    } else {
      // una sola foto: queda al centro (x también en el estado final, si no GSAP la regresa a 0)
      const center = () => (W() - cardW()) / 2;
      tl.fromTo(deck, { autoAlpha: 0, y: 50, x: center },
        { autoAlpha: 1, y: 0, x: center, duration: 0.35, ease: 'power2.out' }, t);
    }
    const partner = q(`.r-partner[data-cat="${i}"]`, stage);
    if (partner) tl.fromTo(partner, { autoAlpha: 0, y: 30, rotation: 16 }, { autoAlpha: 1, y: 0, rotation: 6, duration: 0.35, ease: 'back.out(1.6)' }, t + 0.12);
    if (!last) {
      if (partner) tl.to(partner, { autoAlpha: 0, duration: 0.2 }, t + win - 0.3);
      tl.to(w, { opacity: 0, x: i % 2 ? -70 : 70, filter: 'blur(14px)', duration: 0.3, ease: 'power2.in' }, t + win - 0.3);
      if (n === 1) tl.to(deck, { autoAlpha: 0, y: -40, duration: 0.3, ease: 'power2.in' }, t + win - 0.3);
      else tl.set(deck, { autoAlpha: 0 }, t + win);
    }
  });
  tl.to({}, { duration: 0.01 }, TOTAL);

  // ── Carrusel: contador «3 de 7», barra horizontal y botones Anterior / Siguiente ──
  const swipe = q('.r-swipe', stage);
  if (!swipe) return; // celular: sin carrusel en la escena
  const count = q('.r-swipe-count', swipe);
  const sFill = q('.r-swipe-track i', swipe);
  const [prev, next] = qa<HTMLButtonElement>('.r-swipe-btn', swipe);
  const deckN = decks.map((d) => d.querySelectorAll('.r-card').length);
  // el carrusel i va de x0 a x1(i); «pos» = qué foto está al centro (con decimales)
  const x0 = () => W() * 0.62;
  const x1 = (i: number) => -(deckN[i] * cardW() + (deckN[i] - 1) * gap()) + W() * 0.06;
  const stepW = () => cardW() + gap();
  const pos = (i: number, p: number) => (W() / 2 - cardW() / 2 - (x0() + p * (x1(i) - x0()))) / stepW();
  const pFor = (i: number, k: number) => (x0() - (W() / 2 - cardW() / 2 - k * stepW())) / (x0() - x1(i));
  /** Categoría que está en pantalla (también las de una sola foto) y su avance p de 0 a 1. */
  const current = () => {
    const time = tl.time();
    const last = decks.length - 1;
    const i = decks.findIndex((_, j) => time >= starts[j] && (j === last ? time <= TOTAL : time < starts[j] + wins[j]));
    return i < 0 ? null : { i, p: Math.min(1, (time - starts[i]) / wins[i]) };
  };
  /** Foto al centro (0 … n-1). */
  const photoAt = (i: number, p: number) => (deckN[i] > 1 ? Math.min(deckN[i] - 1, Math.max(0, Math.round(pos(i, p)))) : 0);
  /** Momento en que la foto k de la categoría i queda al centro (para una sola foto: cuando ya entró). */
  const timeFor = (i: number, k: number) =>
    deckN[i] > 1 ? starts[i] + Math.min(1, Math.max(0, pFor(i, k))) * wins[i] : starts[i] + 0.4;
  const words4 = qa('.r-cat-word', stage).map((w) => w.dataset.word ?? '');
  // 30-nov-2026 (pedido del cliente, para personas mayores): las flechas nunca se quedan «muertas».
  // En la última foto, la flecha de avanzar apunta hacia abajo y lleva a la siguiente categoría
  // (y después de Postres, a la carpeta de abajo); en la primera, la de regresar apunta hacia arriba.
  updateSwipe = () => {
    const c = current();
    swipe.classList.toggle('is-on', !!c);
    if (!c) return;
    const n = deckN[c.i];
    const k = photoAt(c.i, c.p);
    const label = `${k + 1} de ${n}`;
    if (count.textContent !== label) count.textContent = label;
    swipe.classList.toggle('is-single', n === 1);
    gsap.set(sFill, { scaleX: n > 1 ? c.p : 1 });
    const atEnd = k >= n - 1, atStart = k <= 0;
    next.classList.toggle('is-down', atEnd);
    prev.classList.toggle('is-up', atStart);
    const nextWord = words4[c.i + 1];
    next.setAttribute('aria-label', !atEnd ? 'Foto siguiente' : nextWord ? `Bajar a ${nextWord}` : 'Seguir bajando');
    prev.setAttribute('aria-label', !atStart ? 'Foto anterior' : c.i > 0 ? `Subir a ${words4[c.i - 1]}` : 'Subir');
  };
  updateSwipe();
  const goTo = (time: number) => {
    const st = reelST!;
    const y = st.start + (time / tl.duration()) * (st.end - st.start);
    if (lenis) lenis.scrollTo(y, { duration: 1 }); else scrollTo({ top: y });
  };
  swipe.addEventListener('click', (e) => {
    const b = (e.target as Element).closest<HTMLButtonElement>('.r-swipe-btn');
    const c = current();
    if (!b || !c) return;
    const n = deckN[c.i];
    const k = photoAt(c.i, c.p);
    if (Number(b.dataset.step) > 0) {
      if (k < n - 1) goTo(timeFor(c.i, k + 1));
      else if (c.i < decks.length - 1) goTo(timeFor(c.i + 1, 0));
      else { const f = document.querySelector('#carpeta'); if (f) scrollToEl(f); else goTo(TOTAL); }
    } else {
      if (k > 0) goTo(timeFor(c.i, k - 1));
      else if (c.i > 0) goTo(timeFor(c.i - 1, deckN[c.i - 1] - 1));
      else goTo(3.75); // antes de Pizzas: Restaurant Guru
    }
  });

  // En celular: deslizar de lado sobre las fotos también las mueve (equivale a bajar)
  const decksBox = q('.r-decks', stage);
  let tx = 0, ty = 0, horiz: boolean | null = null;
  decksBox.addEventListener('touchstart', (e) => { tx = e.touches[0].clientX; ty = e.touches[0].clientY; horiz = null; }, { passive: true });
  decksBox.addEventListener('touchmove', (e) => {
    if (!current()) return;
    const x = e.touches[0].clientX, y = e.touches[0].clientY;
    if (horiz === null && Math.abs(tx - x) + Math.abs(ty - y) > 8) horiz = Math.abs(tx - x) > Math.abs(ty - y);
    if (!horiz) return;
    scrollBy(0, (tx - x) * 1.6);
    tx = x; ty = y;
  }, { passive: true });
}

/* ── Las fotos de la escena se mueven un poco con el puntero (las más cercanas, más) ── */
function initPointer() {
  const items = qa('.sq:not(.sq-terraza):not(.sq-mesa) .sq-in').map((el) => ({
    el, d: Number((el.parentElement as HTMLElement).dataset.depth),
    x: gsap.quickTo(el, 'x', { duration: 0.9, ease: 'power3.out' }),
    y: gsap.quickTo(el, 'y', { duration: 0.9, ease: 'power3.out' }),
  }));
  addEventListener('mousemove', (e) => {
    const mx = (e.clientX / innerWidth) * 2 - 1;
    const my = (e.clientY / innerHeight) * 2 - 1;
    for (const it of items) { it.x(mx * it.d * 22); it.y(my * it.d * 14); }
  });
}

/* ── Secciones de abajo: títulos que suben, tarjetas que llegan inclinadas, cartel que gira ── */
function initSections(reduced: boolean) {
  if (reduced) return;
  for (const el of qa('.js-rise')) {
    gsap.from(el, { y: 40, opacity: 0, duration: 1.1, ease: 'Out', scrollTrigger: { trigger: el, start: 'top 90%', once: true } });
  }
  qa('.js-card').forEach((card, i) => {
    gsap.from(card, {
      yPercent: 16, rotation: i % 2 ? 4 : -4, opacity: 0, duration: 1.3, ease: 'Out',
      scrollTrigger: { trigger: card, start: 'top 92%', once: true },
    });
  });
  // Mosaico de Comunidad: las fotos llegan una tras otra
  gsap.from('.mosaic-tile', {
    y: 60, opacity: 0, rotation: (i: number) => [-3, 2, -2][i % 3], duration: 1.1, stagger: 0.12, ease: 'Out',
    scrollTrigger: { trigger: '.mosaic', start: 'top 85%', once: true },
  });
  // Novedades: los carteles llegan uno tras otro
  gsap.from('.posters li', {
    y: 50, opacity: 0, duration: 0.9, stagger: 0.08, ease: 'Out',
    scrollTrigger: { trigger: '.posters', start: 'top 88%', once: true },
  });
}
