import { useId } from 'react';
import selloMx from '../assets/menu/sello-mx.webp';
import selloNuevo from '../assets/menu/sello-nuevo.webp';
import type { Tag } from '../lib/types';
import { useLang } from './lang';

/**
 * Distintivos de la carta impresa:
 * - Medalla: cerveza premiada, ícono antes del nombre.
 * - Bandera de México: junto al nombre (Patriota, Mexicana).
 * - Sello «¡Nuevo!»: estrella amarilla junto al nombre.
 * - Vegetariano / Picante: etiqueta discreta en texto.
 */

/** Medalla dorada con listón rojo, como en la carta de cervezas. */
export function Medal({ size = 34 }: { size?: number }) {
  const { t } = useLang();
  const id = useId().replace(/:/g, '');
  const teeth = Array.from({ length: 16 }, (_, i) => {
    const a = (i / 16) * Math.PI * 2;
    const r = i % 2 ? 9.2 : 10.6;
    return `${(16 + Math.cos(a) * r).toFixed(2)},${(12 + Math.sin(a) * r).toFixed(2)}`;
  }).join(' ');
  return (
    <svg className="medal" width={size * 0.8} height={size} viewBox="0 0 32 40" role="img" aria-label={t.medal}>
      <defs>
        <radialGradient id={`g${id}`} cx="40%" cy="35%" r="70%">
          <stop offset="0" stopColor="#ffe680" />
          <stop offset=".55" stopColor="#f5bd1f" />
          <stop offset="1" stopColor="#c98a0b" />
        </radialGradient>
      </defs>
      <path d="M9 18 4.5 37l6-3.2 3.5 5.2 4-19z" fill="#d7322a" />
      <path d="M23 18l4.5 19-6-3.2-3.5 5.2-4-19z" fill="#b3241d" />
      <polygon points={teeth} fill={`url(#g${id})`} stroke="#b07a08" strokeWidth=".6" />
      <circle cx="16" cy="12" r="6.4" fill="none" stroke="#fff3c4" strokeWidth="1" opacity=".85" />
      <path d="m16 8.4 1.1 2.3 2.5.3-1.8 1.7.5 2.5-2.3-1.2-2.3 1.2.5-2.5-1.8-1.7 2.5-.3z" fill="#fff6d1" />
    </svg>
  );
}

/** Bandera de México: el gráfico original de la carta (entregado por el restaurante). */
export function Flag() {
  const { t } = useLang();
  return <img className="flag" src={selloMx} width={26} height={11} alt={t.flag} />;
}

/** Sello «¡Nuevo!»: el gráfico original de la carta (entregado por el restaurante). */
export function NewSeal() {
  const { t } = useLang();
  return <img className="seal seal--img" src={selloNuevo} width={40} height={40} alt={t.newLabel} />;
}

/** Distintivos que van después del nombre (bandera, sello, etiquetas de texto). */
export function Tags({ tags }: { tags: Tag[] }) {
  const { t } = useLang();
  const after = tags.filter((x) => x !== 'medalla');
  if (!after.length) return null;
  return (
    <span className="tags">
      {after.includes('mexico') && <Flag />}
      {after.includes('nuevo') && <NewSeal />}
      {after.filter((x) => x !== 'mexico' && x !== 'nuevo').map((tag) => (
        <span key={tag} className={`tag tag--${tag}`}>{tag === 'vegetariano' ? t.vegetariano : t.picante}</span>
      ))}
    </span>
  );
}
