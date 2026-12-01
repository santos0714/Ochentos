/**
 * Dibuja el listón crema de los títulos en vector (SVG), para que el borde quede nítido a
 * cualquier tamaño. Antes era un recorte de la carta impresa en baja resolución (liston.py)
 * y el filo café se veía «masticado».
 *
 * Mismas medidas que los recortes anteriores (618×215 y 696×215), así el `border-image`
 * de site.css (rebanadas de 118 / 40 px) sigue igual.
 *
 *   node scripts/graficos-menu/liston-svg.mjs
 */
import { writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const out = fileURLToPath(new URL('../../src/assets/menu/', import.meta.url));
const H = 215, T = 7, B = H - 7, MID = H / 2, NOTCH = 70;

// Borde de papel apenas irregular: ondas suaves (siempre igual en cada corrida)
const wobble = (s, seed) => 0.7 * Math.sin(s / 23 + seed) + 0.4 * Math.sin(s / 9.5 + seed * 2.3) + 0.18 * Math.sin(s / 4.1 + seed * 5.1);

/** Puntos de a→b con el borde ondulado (perpendicular a la línea). */
function edge([x0, y0], [x1, y1], seed) {
  const len = Math.hypot(x1 - x0, y1 - y0), n = Math.max(2, Math.round(len / 6));
  const nx = -(y1 - y0) / len, ny = (x1 - x0) / len, pts = [];
  for (let i = 0; i <= n; i++) {
    const t = i / n, w = i === 0 || i === n ? 0 : wobble(t * len, seed);
    pts.push([x0 + (x1 - x0) * t + nx * w, y0 + (y1 - y0) * t + ny * w]);
  }
  return pts;
}
const f = (n) => n.toFixed(1);
const path = (pts, close) => 'M' + pts.map(([x, y]) => `${f(x)} ${f(y)}`).join('L') + (close ? 'Z' : '');
const join = (...segs) => segs.flatMap((s, i) => (i ? s.slice(1) : s));

function svg(W, double) {
  const L = 4, R = W - 4;
  const right = join(edge([R, T], [R - NOTCH, MID], 3), edge([R - NOTCH, MID], [R - 2, B], 4));
  const left = double ? join(edge([L + 2, B], [L + NOTCH, MID], 7), edge([L + NOTCH, MID], [L, T], 8)) : null;
  const top = edge(double ? [L, T] : [0, T], [R, T], 1);
  const bottom = edge([R - 2, B], double ? [L + 2, B] : [0, B], 2);
  const shape = double ? join(top, right, bottom, left) : join(top, right, bottom);
  const d = path(shape, true);
  // sin el filo del lado izquierdo en el listón sencillo: va pegado al borde de la pantalla
  const rim = double ? d : path(shape, false);
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
<defs>
<linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fdfaf3"/><stop offset=".55" stop-color="#f7f1e8"/><stop offset="1" stop-color="#ede4d3"/></linearGradient>
<filter id="p" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".85" numOctaves="2" seed="4"/><feColorMatrix values="0 0 0 0 .17  0 0 0 0 .21  0 0 0 0 .13  0 0 0 -1.1 .45"/><feComposite in2="SourceGraphic" operator="in"/></filter>
<clipPath id="c"><path d="${d}"/></clipPath>
</defs>
<path d="${d}" fill="url(#g)"/>
<rect width="${W}" height="${H}" clip-path="url(#c)" filter="url(#p)" opacity=".55"/>
<path d="${rim}" fill="none" stroke="#2c3622" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"/>
</svg>
`;
}

writeFileSync(out + 'liston.svg', svg(618, false));
writeFileSync(out + 'liston-doble.svg', svg(696, true));
console.log('listo:', out);
