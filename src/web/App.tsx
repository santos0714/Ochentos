import { useEffect, useRef, useState } from 'react';
import { O } from './assets';
import { start } from './scenes';
import { Reel } from './Reel';
import { Gallery, useGallery, type GalleryPhoto } from './Gallery';
import { SiteFooter, FloatingButtons, menuHref } from './Shared';
import { MenuPicker } from './MenuPicker';
import { BRAND } from '../config/brand';
import { BRANCHES } from '../config/branches';
import { HERO_PHOTO, HERO_PHOTO_CENTRO } from '../config/photos';
import chivo from '../assets/menu/chivo-grunon.webp';

const SA = BRANCHES['san-antonio'];

/** Ilustraciones de la carta impresa (entregadas por el restaurante). */
const ilu = import.meta.glob('../assets/menu/ilustraciones/*.webp', { eager: true, import: 'default' }) as Record<string, string>;
const ILU = {
  rebanada: ilu['../assets/menu/ilustraciones/rebanada.webp'],
  ramita: ilu['../assets/menu/ilustraciones/ramita.webp'],
  quesos: ilu['../assets/menu/ilustraciones/quesos-salami.webp'],
  quesoHojas: ilu['../assets/menu/ilustraciones/queso-hojas.webp'],
};

/** Apoyo a la comunidad: imágenes y textos de sus publicaciones de Instagram (nov 2026). Se ven aquí mismo, en la galería. */
const com = import.meta.glob('../assets/comunidad/*.jpg', { eager: true, import: 'default' }) as Record<string, string>;
const COMUNIDAD = [
  {
    src: com['../assets/comunidad/paneles-solares.jpg'], shape: 'tall',
    title: 'Paneles solares', text: '¡El ingrediente secreto de hoy es el sol!',
    alt: 'Instalación de paneles solares en el techo de Ochentos Pizza',
  },
  {
    src: com['../assets/comunidad/ahorro-agua.jpg'], shape: 'wide',
    title: 'Ahorramos 10,000 litros de agua', text: 'Cuidar del planeta es parte de nuestra casa.',
    alt: 'Publicación de Ochentos Pizza: ¿Sabías que? Ahorramos 10,000 litros de agua',
  },
  {
    src: com['../assets/comunidad/actividades-sustentables.jpg'], shape: 'square',
    title: 'Actividades sustentables', text: 'Datos de nuestras actividades sustentables.',
    alt: 'Flores de cempasúchil',
  },
];
const CH = BRANCHES.centro;

/**
 * Novedades: carteles de sus publicaciones de Instagram (nov 2026). Cada uno se abre en grande aquí mismo.
 * Cambiarlos cada mes (o cuando publiquen otros eventos): archivos en src/assets/novedades/.
 */
const nov = import.meta.glob('../assets/novedades/*.jpg', { eager: true, import: 'default' }) as Record<string, string>;
const NOVEDADES: GalleryPhoto[] = [
  { src: O.cartelera, alt: 'Cartelera musical de Ochentos Pizza San Antonio de las Minas, noviembre 2026' },
  { src: nov['../assets/novedades/flores-y-canciones.jpg'], alt: 'Entre flores y canciones: música en Casa Antero, Centro Histórico, lunes 2 de noviembre, de 6:00 a 9:00 PM' },
  { src: nov['../assets/novedades/semana-centro.jpg'], alt: 'Centro Histórico, noviembre y diciembre: Lunes industrial, Martes de gruñonas y Miércoles de copas' },
  { src: nov['../assets/novedades/tarjetas-regalo.jpg'], alt: '¡Tarjetas de regalo! en Ochentos Pizza' },
  { src: nov['../assets/novedades/celebraciones.jpg'], alt: '¡Deja de buscar! Tu próxima gran celebración puede ser en Ochentos Pizza' },
];

/**
 * Reseñas de Google Maps (copiadas tal cual el 29-nov-2026; solo se recortó con «…»).
 * Calificación y número de reseñas de esa fecha: actualizarlos de vez en cuando.
 * Solo nombre e inicial del apellido; no se incluyen reseñas que nombran a empleados.
 */
const GOOGLE = {
  sa: {
    nombre: 'San Antonio de las Minas', rating: '4.7', total: '7,598',
    href: 'https://www.google.com/maps/place/Ochentos+Pizza/data=!4m7!3m6!1s0x80d8eda2dad6ec81:0x370df5920018be08!8m2!3d31.9630092!4d-116.6336972!9m1!1b1',
  },
  centro: {
    nombre: 'Centro Histórico', rating: '4.9', total: '538',
    href: 'https://www.google.com/maps/place/Ochentos+pizza/data=!4m7!3m6!1s0x80d893001c402837:0xb7d2e624b07f834b!8m2!3d31.8605914!4d-116.6200233!9m1!1b1',
  },
} as const;
const RESENAS: { autor: string; suc: keyof typeof GOOGLE; texto: string }[] = [
  { autor: 'Lizbeth A.', suc: 'sa', texto: 'Ochentos Pizza es de esos lugares a los que siempre quiero regresar. He ido como 5 veces y cada vez me gusta más. … La pizza está deliciosa, de verdad de mis favoritas, y el servicio siempre ha sido muy amable.' },
  { autor: 'Karen A.', suc: 'centro', texto: 'Pizza deliciosa, la cerveza de la casa también es muy buena. La atención increíble … y el viernes tenían música en vivo tipo jazz. De lujo este lugar 👌🏽.' },
  { autor: 'C. Colón', suc: 'sa', texto: 'Después de disfrutar de los viñedos, visitamos un excelente lugar con una vista increíble que hizo aún más especial la experiencia. Las pizzas estaban deliciosas, con muy buen sabor y porciones abundantes que realmente satisfacen.' },
  { autor: 'Tania R.', suc: 'centro', texto: 'Muy lindo el lugar, opción para comer dentro o fuera del establecimiento. Lugar tranquilo para reunión de amigos donde puedes conversar. La comida muy deliciosa y las bebidas también.' },
  { autor: 'Gaby O.', suc: 'sa', texto: 'Me encantó! Siempre lo había escuchado y no tenía la oportunidad de ir. Pedimos pizza mexicana y pasta Alfredo con camarones. Super deli, el lugar es grande y muy bonito.' },
  { autor: 'Janet M.', suc: 'centro', texto: 'Todo muy muy rico, presentación y sabor 10/10 pizza, ensalada, sangría y alitas!' },
];

/** Cervezas de El Chivo Gruñón, tal como vienen en la carta (Excel › cerveza-artesanal). */
const CERVEZAS = ['Chivito Lai', 'Peanut Butter', 'Sin Traducción', 'San Antonio', 'Elma', 'Kölsch 45', 'Ochentos'];

/**
 * Fotos de cada lugar para la galería de Sucursales. Solo fotos reales de ese lugar;
 * pendiente: pedir más fotos al restaurante (docs/PENDIENTES.md).
 */
const FOTOS_SA: GalleryPhoto[] = [
  { src: O.terraza, alt: HERO_PHOTO.alt, pos: '50% 60%' },
  { src: O.mesa, alt: 'Mesa de Ochentos con pizzas recién servidas en la terraza', pos: '50% 45%' },
];
const FOTOS_CH: GalleryPhoto[] = [
  { src: O.centro, alt: HERO_PHOTO_CENTRO.alt, pos: HERO_PHOTO_CENTRO.position },
];

/** Índice de la página: barra en computadora y botón «Secciones» en celular. */
const SECCIONES = [
  ['#top', 'Inicio'], ['#nosotros', 'Nosotros'], ['#platillos', 'Platillos'], ['#cerveza', 'Cerveza'],
  ['#novedades', 'Novedades'], ['#comunidad', 'Comunidad'], ['#resenas', 'Reseñas'], ['#sucursales', 'Sucursales'],
] as const;

export function App() {
  useEffect(() => start(), []);
  const gallery = useGallery();
  const [indice, setIndice] = useState(false);
  const [picker, setPicker] = useState(false);
  const navRef = useRef<HTMLElement>(null);
  // El índice se cierra al tocar fuera o con Esc
  useEffect(() => {
    if (!indice) return;
    const out = (e: PointerEvent) => { if (!navRef.current?.contains(e.target as Node)) setIndice(false); };
    const esc = (e: KeyboardEvent) => { if (e.key === 'Escape') setIndice(false); };
    addEventListener('pointerdown', out);
    addEventListener('keydown', esc);
    return () => { removeEventListener('pointerdown', out); removeEventListener('keydown', esc); };
  }, [indice]);
  // Carrusel de reseñas: botones con palabras (no depende de deslizar)
  const track = useRef<HTMLUListElement>(null);
  const slide = (d: number) => {
    const t = track.current; if (!t) return;
    const card = t.querySelector('li'); const step = card ? card.getBoundingClientRect().width + 14 : t.clientWidth;
    const end = t.scrollLeft + t.clientWidth >= t.scrollWidth - 4;
    if (d > 0 && end) t.scrollTo({ left: 0, behavior: 'smooth' });
    else if (d < 0 && t.scrollLeft <= 4) t.scrollTo({ left: t.scrollWidth, behavior: 'smooth' });
    else t.scrollBy({ left: d * step, behavior: 'smooth' });
  };

  return (
    <>
      {/* Entrada: el logotipo y una cortina naranja que se abre (solo con movimiento) */}
      <div className="intro" aria-hidden="true">
        <div className="intro-half intro-top" />
        <div className="intro-half intro-bottom" />
        <img className="intro-logo" src={O.logoAmbas} alt="" width={1600} height={378} />
      </div>

      <a href="#sucursales" className="skip">Saltar a los menús</a>

      {/* Botón fijo de WhatsApp (abajo a la derecha): abre el chat con un mensaje ya escrito */}
      {/* Instagram y WhatsApp: pequeños, en columna; aparecen después de la portada */}
      <FloatingButtons afterHero />

      {/* Sin logotipo arriba (pedido del cliente): el nombre va grande en la portada y el logotipo en el pie */}
      <header className="nav" ref={navRef}>
        <nav className="nav-links" aria-label="Secciones">
          {SECCIONES.map(([h, t]) => <a key={h} href={h}>{t}</a>)}
        </nav>
        {/* Celular: solo las tres líneas (discreto); abre el índice en forma de lista */}
        <button type="button" className={`nav-burger${indice ? ' is-open' : ''}`} aria-expanded={indice} aria-controls="indice"
          aria-label={indice ? 'Cerrar el índice' : 'Abrir el índice de secciones'} onClick={() => setIndice((v) => !v)}>
          <span /><span /><span />
        </button>
        {indice && (
          <nav id="indice" className="nav-index" aria-label="Secciones de la página">
            {SECCIONES.map(([h, t]) => <a key={h} href={h} onClick={() => setIndice(false)}>{t}</a>)}
          </nav>
        )}
      </header>

      <main>
        <Reel onMenu={() => setPicker(true)} />

        {/* ── Cerveza artesanal: El Chivo Gruñón, cervecería hermana de Ochentos (franja corta) ── */}
        <section id="cerveza" className="beer monitos" aria-labelledby="beer-title">
          <div className="wrap beer-row">
            <img className="beer-logo" src={chivo} width={730} height={897} loading="lazy"
              alt="El Chivo Gruñón · Terco por calidad · Cerveza artesanal, San Antonio de las Minas" />
            <div>
              <p className="kicker">Cerveza artesanal</p>
              <h2 id="beer-title" className="beer-title">El Chivo Gruñón</h2>
              <p className="beer-text">Nuestra cervecería hermana: es la cerveza artesanal que servimos.</p>
              <p className="beer-names">{CERVEZAS.join(' · ')}</p>
            </div>
          </div>
        </section>

        {/* ── Novedades (con la cartelera musical) ── */}
        <section id="novedades" className="events monitos" aria-labelledby="events-title">
          {/* Ilustraciones de la carta impresa que flotan al hacer scroll */}
          <img className="deco deco-tr" src={ILU.rebanada} alt="" aria-hidden="true" loading="lazy" />
          <img className="deco deco-bl" src={ILU.ramita} alt="" aria-hidden="true" loading="lazy" />
          <div className="wrap">
            <h2 id="events-title" className="ribbon ribbon-lg"><span>Novedades</span></h2>
            <div id="musica" className="events-head">
              <p className="kicker">Buena música</p>
              <h3 className="subdisplay js-rise">Cartelera musical</h3>
              <p className="body">Toca un cartel para verlo completo.</p>
            </div>
            {/* Mosaico de carteles: cada uno se abre en grande aquí mismo */}
            <ul className="posters">
              {NOVEDADES.map((p, i) => (
                <li key={p.src}>
                  <button type="button" onClick={() => gallery.show('Novedades', NOVEDADES, i)} aria-label={`Ver en grande: ${p.alt}`}>
                    <img src={p.src} alt="" loading="lazy" />
                  </button>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* ── Apoyo a la comunidad ── (solo lo que dice la carta; detalles pendientes con el restaurante) */}
        <section id="comunidad" className="community monitos" aria-labelledby="community-title">
          <img className="deco deco-tr deco-sm" src={ILU.ramita} alt="" aria-hidden="true" loading="lazy" />
          <div className="wrap community-grid">
            <div>
              <p className="ribbon"><span>Apoyo a la comunidad</span></p>
              <h2 id="community-title" className="display js-rise">Sustentabilidad y responsabilidad social</h2>
            </div>
            <div className="community-text">
              <p className="lead js-rise">
                En Ochentos nos enfocamos en la sustentabilidad y la responsabilidad social, en un ambiente rústico y familiar.
              </p>
            </div>
          </div>

          {/* Mosaico: cada foto se abre en grande aquí mismo (fotos y textos de sus publicaciones) */}
          <div className="wrap">
            <ul className="mosaic">
              {COMUNIDAD.map((m, i) => (
                <li key={m.title} className={`mosaic-tile ${m.shape}`}>
                  <button type="button" className="mosaic-link" aria-label={`Ver en grande: ${m.title}`}
                    onClick={() => gallery.show('Apoyo a la comunidad', COMUNIDAD.map((c) => ({ src: c.src, alt: `${c.title}. ${c.text}` })), i)}>
                    <img src={m.src} alt={m.alt} loading="lazy" />
                    <span className="mosaic-cap">
                      <strong>{m.title}</strong>
                      <span>{m.text}</span>
                      <em>Ver foto</em>
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* ── Reseñas de Google: carrusel compacto e invitación a dejar una reseña ── */}
        <section id="resenas" className="reviews monitos" aria-labelledby="reviews-title">
          <div className="wrap">
            <div className="reviews-head">
              <div>
                <h2 id="reviews-title" className="reviews-title">Reseñas en Google</h2>
                <p className="reviews-scores">
                  {(Object.keys(GOOGLE) as (keyof typeof GOOGLE)[]).map((k) => (
                    <span key={k}><strong>{GOOGLE[k].rating} ★</strong> {GOOGLE[k].nombre} · {GOOGLE[k].total} reseñas</span>
                  ))}
                </p>
              </div>
              <div className="reviews-nav">
                <button type="button" className="btn btn-ink btn-sm" onClick={() => slide(-1)}>← Anterior</button>
                <button type="button" className="btn btn-ink btn-sm" onClick={() => slide(1)}>Siguiente →</button>
              </div>
            </div>
            <ul className="reviews-track" ref={track} data-lenis-prevent-horizontal aria-label="Reseñas de clientes">
              {RESENAS.map((r) => (
                <li key={r.autor} className="review">
                  <span className="stars" role="img" aria-label="5 de 5 estrellas">★★★★★</span>
                  <blockquote>«{r.texto}»</blockquote>
                  <p className="review-who"><strong>{r.autor}</strong> · {GOOGLE[r.suc].nombre}</p>
                </li>
              ))}
            </ul>
            <div className="reviews-cta">
              <p>¿Ya nos visitaste? Déjanos una reseña en Google:</p>
              <div className="row">
                <a href={GOOGLE.sa.href} target="_blank" rel="noopener noreferrer" className="btn btn-ink btn-accent btn-sm">San Antonio de las Minas</a>
                <a href={GOOGLE.centro.href} target="_blank" rel="noopener noreferrer" className="btn btn-ink btn-accent btn-sm">Centro Histórico</a>
              </div>
            </div>
          </div>
        </section>

        {/* ── Sucursales ── */}
        <section id="sucursales" className="branches" aria-labelledby="branches-title">
          <img className="deco deco-tr deco-sm" src={ILU.quesos} alt="" aria-hidden="true" loading="lazy" />
          <img className="deco deco-bl" src={ILU.quesoHojas} alt="" aria-hidden="true" loading="lazy" />
          <div className="wrap">
            <p className="ribbon"><span>Fotos del lugar</span></p>
            <h2 id="branches-title" className="display js-rise">Elige tu sucursal</h2>
            <div className="branch-grid">
              <article className="branch js-card">
                <button type="button" className="branch-photo" onClick={() => gallery.show(SA.nombre, FOTOS_SA)}
                  aria-label={`Ver fotos de ${SA.nombre}`}>
                  <img src={O.terraza} srcSet={O.terrazaSet} sizes="(min-width: 900px) 45vw, 100vw"
                    alt={HERO_PHOTO.alt} loading="lazy" />
                  <span className="branch-photo-cta">Ver fotos del lugar</span>
                </button>
                <div className="branch-body">
                  <h3 className="branch-name">{SA.nombre}</h3>
                  <p className="body">{SA.intro}</p>
                  <div className="row">
                    <a href={menuHref(SA.path)} className="btn btn-ink btn-accent">Ver el menú</a>
                    {SA.maps && <a href={SA.maps} target="_blank" rel="noopener noreferrer" className="btn btn-ink">Cómo llegar</a>}
                    {SA.phoneHref && <a href={SA.phoneHref} className="btn btn-ink">Llamar {SA.phone}</a>}
                  </div>
                </div>
              </article>
              <article className="branch js-card">
                <button type="button" className="branch-photo" onClick={() => gallery.show(CH.nombre, FOTOS_CH)}
                  aria-label={`Ver fotos de ${CH.nombre}`}>
                  <img src={O.centro} alt={HERO_PHOTO_CENTRO.alt} loading="lazy"
                    style={{ objectPosition: HERO_PHOTO_CENTRO.position }} />
                  <span className="branch-photo-cta">Ver fotos del lugar</span>
                </button>
                <div className="branch-body">
                  <h3 className="branch-name">{CH.nombre}</h3>
                  <p className="body">{CH.intro}</p>
                  {CH.direccion && <p className="branch-address">{CH.direccion}</p>}
                  <div className="row">
                    <a href={menuHref(CH.path)} className="btn btn-ink btn-accent">Ver el menú</a>
                    {CH.maps && <a href={CH.maps} target="_blank" rel="noopener noreferrer" className="btn btn-ink">Cómo llegar</a>}
                    {CH.phoneHref
                      ? <a href={CH.phoneHref} className="btn btn-ink">Llamar {CH.phone}</a>
                      : <a href={CH.instagram} target="_blank" rel="noopener noreferrer" className="btn btn-ink">Escríbenos en Instagram</a>}
                  </div>
                </div>
              </article>
            </div>
          </div>
        </section>

      </main>

      {picker && <MenuPicker onClose={() => setPicker(false)} />}

      {gallery.open && <Gallery title={gallery.open.title} photos={gallery.open.photos} start={gallery.open.start} onClose={gallery.close} />}

      {/* ── Pie (compartido con las páginas legales) ── */}
      <SiteFooter />
    </>
  );
}
