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
import type { CSSProperties } from 'react';
import { O } from './assets';
import { BRAND } from '../config/brand';
import { BRANCHES } from '../config/branches';
import { HERO_PHOTO } from '../config/photos';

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
  { id: 'terraza', src: HERO_PHOTO.src, srcSet: O.terrazaSet, alt: HERO_PHOTO.alt, d: [19, 29, 0.34, -6], m: [27, 17, 0.46, -6], depth: 0.5, pos: '50% 60%' },
  { id: 'queso', src: O.pizzaQueso, alt: 'Rebanada de pizza con queso derretido', d: [84, 22, 0.23, 8], m: [78, 12, 0.34, 8], depth: 0.8 },
  { id: 'ensalada', src: O.ensalada, alt: 'Ensalada fresca con jitomate cherry', d: [59, 11, 0.16, -4], m: [86, 31, 0.22, -6], depth: 0.35, pos: '50% 62%' },
  { id: 'pasta', src: O.pastaCamarones, alt: 'Pasta con camarones', d: [12, 77, 0.25, 6], m: [21, 84, 0.36, 6], depth: 0.7 },
  { id: 'salami', src: O.pizzaSalami, alt: 'Pizza con salami al sol', d: [31, 90, 0.17, -9], m: [12, 33, 0.22, -8], depth: 0.12 },
  { id: 'mesa', src: O.mesa, srcSet: O.mesaSet, alt: 'Mesa de Ochentos con pizzas recién servidas', d: [79, 71, 0.31, 5], m: [72, 82, 0.44, 5], depth: 0.6, pos: '50% 55%' },
];

/** Ilustraciones de la carta impresa (entregadas por el restaurante). */
const iluGlob = import.meta.glob('../assets/menu/ilustraciones/*.webp', { eager: true, import: 'default' }) as Record<string, string>;
const ilu = (n: string) => iluGlob[`../assets/menu/ilustraciones/${n}.webp`];

/** name: nombre del platillo tal como está en el menú (solo en fotos originales del restaurante). */
interface CatPhoto { src: string; alt: string; pos?: string; name?: string }

/**
 * Lo que servimos: solo categorías del menú, con fotos reales (Instagram).
 * Con varias fotos, la categoría es un carrusel suelto (fotos a desnivel y giradas) que
 * cruza la pantalla con el scroll; con una sola, la foto queda al centro.
 * Para sumar fotos: guardarlas en src/assets/instagram/, importarlas en assets.ts y agregarlas aquí.
 */
export const CATS: { word: string; photos: CatPhoto[]; logo?: { src: string; alt: string }; ilus?: string[] }[] = [
  {
    word: 'Pizzas',
    ilus: [ilu('pizza')],
    photos: [
      { src: O.platillo('triple-ochentos'), name: 'Triple Ochentos', alt: 'Pizza Triple Ochentos recién horneada' },
      { src: O.igFoto('pizza-queso-hd'), alt: 'Rebanada de pizza con queso derretido, jitomate y pimiento', pos: '50% 40%' },
      { src: O.platillo('tres-quesos'), name: 'Tres Quesos', alt: 'Pizza Tres Quesos con una rebanada levantada' },
      { src: O.pizzaTerrazaRebanada, alt: 'Rebanada de pizza servida en la terraza entre flores de cempasúchil' },
      { src: O.igFoto('pizza-pepperoni'), alt: 'Pizza de pepperoni recién horneada' },
      { src: O.platillo('tres-quesos-2'), name: 'Tres Quesos', alt: 'Pizza Tres Quesos entera sobre la mesa' },
      { src: O.igFoto('pizza-jamon-pina'), alt: 'Pizza con jamón y piña cortada en rebanadas' },
    ],
  },
  {
    word: 'Pastas',
    ilus: [ilu('camaron'), ilu('almeja')],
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
    ilus: [ilu('ramita')],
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
    photos: [{ src: O.platillo('tiramisu'), name: 'Tiramisú', alt: 'Tiramisú con fresa y chocolate' }],
    // Como en la carta impresa: los postres llevan el logotipo de Galletas Angelinos
    logo: { src: O.angelinos, alt: 'Galletas Angelinos, desde 1999' },
  },
];

/** Desniveles y giros del carrusel (fijos, para que se vea igual en cada visita). */
const TILT = [-6, 4, -3, 7, -5, 3, -4, 6];
const DROP = [-7, 6, -2, 9, -6, 3, 5, -4];

export function Reel({ onMenu }: { onMenu(): void }) {
  return (
    <section className="reel" id="top" aria-label="Ochentos Pizza">
      <div className="reel-stage">
        {/* Fondo de «monitos» de la portada del menú impreso: aparece cuando la terraza se encoge */}
        <div className="r-monitos" aria-hidden="true" />
        {/* 5 · palabras de categorías, arriba de su carrusel */}
        <div className="r-cats" aria-hidden="true">
          {CATS.map((c) => <p key={c.word} className="r-cat-word">{c.word}</p>)}
        </div>

        {/* 5 · carrusel suelto de cada categoría (lo mueve el scroll; al pasar el cursor, la foto se endereza) */}
        <div className="r-decks">
          {CATS.map((c) => (
            <div key={c.word} className={`r-deck${c.photos.length > 1 ? ' is-many' : ''}`} role="group" aria-label={c.word}>
              {c.photos.map((p, j) => (
                <figure key={p.src} className="r-card"
                  style={{ '--tilt': `${TILT[j % TILT.length]}deg`, '--drop': `${DROP[j % DROP.length]}%` } as CSSProperties}>
                  <img src={p.src} alt={p.alt} loading="lazy" draggable={false} style={p.pos ? { objectPosition: p.pos } : undefined} />
                  {p.name && <figcaption className="r-card-name">{p.name}</figcaption>}
                </figure>
              ))}
            </div>
          ))}
        </div>

        {/* Ilustraciones de la carta junto a la palabra de cada categoría */}
        {CATS.map((c, i) => c.ilus?.map((src, j) => (
          <img key={`ilu-${i}-${j}`} className={`r-cat-ilu r-cat-ilu--${j}`} data-cat={i} src={src} alt="" aria-hidden="true" loading="lazy" />
        )))}

        {/* Logotipo de un aliado (Angelinos en Postres): discreto, en una esquina, solo durante su categoría */}
        {CATS.map((c, i) => c.logo && (
          <img key={`logo-${i}`} className="r-partner" data-cat={i} src={c.logo.src} alt={c.logo.alt} loading="lazy" />
        ))}

        {/* Fotos cuadradas */}
        {SQUARES.map((s) => (
          <figure key={s.id} className={`sq sq-${s.id}`} data-d={s.d.join(',')} data-m={s.m.join(',')} data-depth={s.depth}>
            <div className="sq-in">
              <img src={s.src} srcSet={s.srcSet} sizes={s.id === 'terraza' || s.id === 'mesa' ? '100vw' : '40vw'}
                alt={s.alt} style={s.pos ? { objectPosition: s.pos } : undefined} draggable={false} />
            </div>
          </figure>
        ))}

        <div className="r-shade" aria-hidden="true" />

        {/* 1 · Portada: solo la foto y el logotipo en blanco (sin botones: pedido del cliente) */}
        <div className="r-hero">
          <h1 className="r-hero-title">
            <img className="r-logo" src={O.logoAmbas} alt={`${BRAND.name}, pizzería rústica en Centro Histórico y San Antonio de las Minas`}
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

        {/* 4 · Reconocimiento, sobre la foto completa */}
        <div className="r-award">
          <img className="r-award-seal" src={O.selloGuru} alt="Sello de Restaurant Guru: La mejor pizza 2026, Ochentos Pizza" />
          <div>
            <p className="r-award-big">Restaurant Guru 2026</p>
            <p className="r-award-small">Best Pizza 2026</p>
          </div>
        </div>

        {/* 5 · Lo que servimos */}
        <div className="r-menu" id="platillos">
          <p className="ribbon ribbon-center"><span>Lo que servimos</span></p>
          <button type="button" className="btn btn-ink r-menu-btn" onClick={onMenu} aria-haspopup="dialog">Menú</button>
        </div>
      </div>
    </section>
  );
}
