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
    lenis = new Lenis({ duration: 1.15, smoothWheel: true, easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)), autoRaf: false });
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
  const heroImg = q('.sq-terraza img');
  gsap.timeline({ defaults: { ease: 'Out' }, onComplete: () => { intro?.remove(); lenis?.start(); } })
    .from('.intro-logo', { opacity: 0, scale: 0.88, duration: 0.6 }, 0.05)
    .to('.intro-logo', { opacity: 0, scale: 1.06, duration: 0.35, ease: 'power2.in' }, 0.85)
    .to('.intro-top', { yPercent: -100, duration: 0.9, ease: 'InOut' }, 0.95)
    .to('.intro-bottom', { yPercent: 100, duration: 0.9, ease: 'InOut' }, 0.95)
    .from(heroImg, { scale: 1.16, duration: 1.8 }, 0.95)
    .from('.r-logo', { y: 40, opacity: 0, duration: 1.2 }, 1.25)
    .from(['.r-cue', '.r-progress'], { opacity: 0, duration: 1, stagger: 0.1 }, 1.6)
    .from('.nav > *', { y: -20, opacity: 0, duration: 0.9, stagger: 0.07 }, 1.4)
    .fromTo('.wa', { scale: 0, rotation: -30 }, { scale: 1, rotation: 0, duration: 0.8, ease: 'back.out(1.8)', clearProps: 'transform,scale,rotate' }, 1.9);
}

/* ── La escena fija ── */
type Slot = [number, number, number, number];

function initReel(desktop: boolean, reduced: boolean) {
  /** Fondo de cada categoría: naranja del logotipo, papel y olivo (de ahí en adelante la página es olivo). */
  const catBg = [token('--orange'), token('--paper'), token('--olive'), token('--paper')];
  const stage = q('.reel-stage');
  const squares = qa('.sq', stage);
  const hero = q('.sq-terraza', stage);
  const mesa = q('.sq-mesa', stage);
  const others = squares.filter((s) => s !== hero && s !== mesa);
  const words = qa('.r-cat-word', stage);
  const decks = qa('.r-deck', stage);
  // tramo de scroll de cada categoría: una foto 0.9 pantallas; un carrusel, según sus fotos
  const wins = decks.map((d) => { const n = d.querySelectorAll('.r-card').length; return n > 1 ? 0.5 + 0.24 * n : 0.9; });
  const starts = wins.map((_, i) => CAT_START + wins.slice(0, i).reduce((s, w) => s + w, 0));
  TOTAL = starts[starts.length - 1] + wins[wins.length - 1] + 0.2;

  const W = () => stage.clientWidth;
  const H = () => stage.clientHeight;
  const slot = (el: HTMLElement) => (el.dataset[desktop ? 'd' : 'm'] ?? '50,50,.3,0').split(',').map(Number) as Slot;
  const side = (el: HTMLElement) => () => slot(el)[2] * Math.min(W(), H());
  const cover = () => Math.max(W(), H()) * 1.04;
  // ancho de cada foto del carrusel (4:5); --cat es su alto (la palabra va justo encima)
  const cardW = () => (desktop ? Math.min(0.32 * Math.min(W(), H()), 300) : Math.min(0.56 * W(), 0.3 * H()));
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
  gsap.set(q('.sq-in', hero), { borderRadius: 0 });
  for (const el of [...others, mesa]) {
    const [, y, , r] = slot(el);
    gsap.set(el, { left: outX(el), top: `${y}%`, width: side(el), rotation: r * 3 });
  }
  gsap.set(decks, { autoAlpha: 0 });
  gsap.set(qa('.r-partner, .r-cat-ilu', stage), { autoAlpha: 0 });
  gsap.set(words, { opacity: 0, xPercent: -50, yPercent: -100 });
  gsap.set(['.r-about', '.r-award', '.r-menu'], { autoAlpha: 0 });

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
  const TONES = ['orange', 'paper', 'olive', 'paper'];
  const setTone = () => {
    let tone = 'petrol';
    if (reelST && scrollY > reelST.end - 2) tone = 'olive';
    else starts.forEach((s, i) => { if (tl.time() >= s - 0.05) tone = TONES[i] ?? 'olive'; });
    if (nav.dataset.tone !== tone) nav.dataset.tone = tone;
  };
  addEventListener('scroll', setTone, { passive: true });
  tl.eventCallback('onUpdate', () => {
    gsap.set(fill, { scaleY: tl.progress() });
    setTone();
  });

  // 1 · La terraza se encoge a su lugar; se van las palabras de la portada
  const [hx, hy, , hr] = slot(hero);
  tl.to(hero, { left: `${hx}%`, top: `${hy}%`, width: side(hero), rotation: hr, duration: 1, ease: 'power2.inOut' }, 0)
    .to(q('.sq-in', hero), { borderRadius: 14, duration: 0.5 }, 0.35)
    .to('.r-hero', { autoAlpha: 0, y: -50, filter: 'blur(10px)', duration: 0.45 }, 0)
    .to('.r-progress-label', { autoAlpha: 0, duration: 0.3 }, 0.3)
    .to('.r-shade', { opacity: 0, duration: 0.5 }, 0.1);

  // 2 · Llegan las demás fotos y el texto de Nosotros
  [...others, mesa].forEach((el, i) => {
    const [x, y, , r] = slot(el);
    tl.to(el, { left: `${x}%`, top: `${y}%`, rotation: r, duration: 0.9, ease: 'power3.out' }, 0.55 + i * 0.07);
  });
  tl.to('.r-about', { autoAlpha: 1, duration: 0.01 }, 0.95)
    .from('.r-about > *', { opacity: 0, y: 50, filter: 'blur(10px)', duration: 0.5, stagger: 0.08, ease: 'power2.out' }, 0.95);

  // 3 · Flotan a distinto ritmo
  for (const el of squares) {
    tl.to(el, { y: () => -Number(el.dataset.depth) * 0.22 * H(), duration: 1.1 }, 1.6);
  }
  tl.to('.r-about', { y: () => -0.05 * H(), duration: 1.1 }, 1.6);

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
    .from('.r-award > *', { opacity: 0, y: 50, filter: 'blur(10px)', duration: 0.35, stagger: 0.06 }, 3.5)
    .to('.r-award', { autoAlpha: 0, y: -40, filter: 'blur(8px)', duration: 0.3 }, 4.1)
    .to('.r-shade', { opacity: 0, duration: 0.3 }, 4.2);

  // 6 · La foto se encoge al tamaño de una foto del carrusel y se desvanece; pasan las categorías
  tl.to(mesa, { width: cardW, top: '57%', rotation: -4, duration: 0.7, ease: 'power2.inOut' }, 4.2)
    .to(q('.sq-in', mesa), { borderRadius: 18, duration: 0.4 }, 4.45)
    .to(mesa, { autoAlpha: 0, scale: 0.9, duration: 0.25 }, 4.75)
    .to('.r-menu', { autoAlpha: 1, duration: 0.3 }, 4.75);
  words.forEach((w, i) => {
    const t = starts[i], win = wins[i], deck = decks[i], last = i === words.length - 1;
    const n = deck.querySelectorAll('.r-card').length;
    const rowW = () => n * cardW() + (n - 1) * gap();
    tl.to(stage, { backgroundColor: () => catBg[i], duration: 0.3 }, t)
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
    const ilus = qa(`.r-cat-ilu[data-cat="${i}"]`, stage);
    if (ilus.length) {
      tl.fromTo(ilus, { autoAlpha: 0, scale: 0.6, rotation: -25 }, { autoAlpha: 1, scale: 1, rotation: 0, duration: 0.4, stagger: 0.08, ease: 'back.out(1.6)' }, t + 0.05);
      if (!last) tl.to(ilus, { autoAlpha: 0, scale: 0.8, rotation: 20, duration: 0.25 }, t + win - 0.3);
    }
    if (partner) tl.fromTo(partner, { autoAlpha: 0, y: 20 }, { autoAlpha: 1, y: 0, duration: 0.3 }, t + 0.1);
    if (!last) {
      if (partner) tl.to(partner, { autoAlpha: 0, duration: 0.2 }, t + win - 0.3);
      tl.to(w, { opacity: 0, x: i % 2 ? -70 : 70, filter: 'blur(14px)', duration: 0.3, ease: 'power2.in' }, t + win - 0.3);
      if (n === 1) tl.to(deck, { autoAlpha: 0, y: -40, duration: 0.3, ease: 'power2.in' }, t + win - 0.3);
      else tl.set(deck, { autoAlpha: 0 }, t + win);
    }
  });
  tl.to({}, { duration: 0.01 }, TOTAL);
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
  // Ilustraciones que flotan y giran un poco con el scroll
  for (const d of qa('.deco')) {
    gsap.fromTo(d, { y: 60, rotation: -8 }, {
      y: -60, rotation: 8, ease: 'none',
      scrollTrigger: { trigger: d.parentElement!, start: 'top bottom', end: 'bottom top', scrub: true },
    });
  }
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
