import { useEffect, useRef } from 'react';
import { MuralBackdrop } from './Mural';
import { BRAND } from '../config/brand';
import type { Branch } from '../config/branches';
import { ThemeToggle } from './theme';
import { useLang } from './lang';

const BASE = import.meta.env.BASE_URL;

/** Portada compacta: logo, sucursal y enlace pequeño para cambiar de sucursal. */
export function Hero({ branch, other }: { branch: Branch; other?: Branch | null }) {
  const { lang, t } = useLang();
  const photo = useRef<HTMLDivElement>(null);
  const content = useRef<HTMLDivElement>(null);

  // Paralaje suave: el mural se desplaza más lento que la página y el texto se desvanece.
  useEffect(() => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    let raf = 0;
    const onScroll = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const y = Math.min(window.scrollY, 900);
        if (photo.current) photo.current.style.transform = `translate3d(0, ${y * 0.35}px, 0)`;
        if (content.current) {
          content.current.style.transform = `translate3d(0, ${y * 0.15}px, 0)`;
          content.current.style.opacity = String(Math.max(0, 1 - y / 520));
        }
      });
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => { cancelAnimationFrame(raf); window.removeEventListener('scroll', onScroll); };
  }, []);

  return (
    <header className="hero">
      {/* Portada como la carta impresa: mural de los monitos sobre cartón (pedido del cliente) */}
      <MuralBackdrop ref={photo} />
      <div className="hero__top">
        <ThemeToggle variant="plain" />
      </div>
      <div className="hero__content" ref={content}>
        {/* Cada menú con su propio logotipo (el de la sucursal ya dice su nombre) */}
        <h1 className="hero__logo">
          {/* el logotipo lleva a la página web (5-dic-2026, pedido del cliente) */}
          <a href={BASE} className="hero__home" aria-label={`${BRAND.name} · ${branch.subtitle} — ${t.homePage}`}>
            <img src={branch.logo} alt="" />
          </a>
        </h1>
        <p className="hero__tagline">{lang === 'es' ? BRAND.tagline : t.tagline}</p>
        {other && (
          <a className="hero__switch" href={`${BASE}${other.path}/`}>
            {t.changeBranch} <span aria-hidden="true">·</span> {other.nombre}
          </a>
        )}
      </div>
    </header>
  );
}

export function Intro({ branch }: { branch: Branch }) {
  const { lang, t } = useLang();
  return (
    <section className="intro reveal-intro" aria-label={t.about}>
      <p className="intro__kicker">{t.menu}</p>
      <p className="intro__text">{lang === 'en' ? branch.intro_en : branch.intro}</p>
      <p className="intro__tag">{BRAND.hashtag}</p>
    </section>
  );
}
