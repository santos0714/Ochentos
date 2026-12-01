/**
 * Orilla de papel rasgado (SVG) para el corte entre secciones de la página web.
 * Es una máscara: la parte llena es el papel de la sección de arriba que «cuelga» sobre la
 * de abajo (clase .tear en site.css). Se repite a lo ancho: empieza y termina a la misma altura.
 *
 *   node scripts/graficos-menu/rasgado-svg.mjs
 */
import { writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const out = fileURLToPath(new URL('../../src/assets/menu/rasgado.svg', import.meta.url));
const W = 640, H = 28, BASE = 13;

// generador fijo (mismo dibujo en cada corrida)
let seed = 80;
const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);

const pts = [];
let y = BASE, drift = 0;
for (let x = 0; x <= W; x += 4) {
  drift += (rnd() - 0.5) * 2.2;
  drift *= 0.86;
  const jag = (rnd() - 0.5) * 3.2;                 // fibras: pequeños picos
  const wave = 3.2 * Math.sin((x / W) * Math.PI * 6) + 1.6 * Math.sin((x / W) * Math.PI * 14 + 1);
  y = BASE + wave + drift * 2 + jag;
  // regresa a la altura base en las orillas para que la repetición no se note
  const edge = Math.min(1, x / 40, (W - x) / 40);
  pts.push([x, BASE + (y - BASE) * edge]);
}
const d = `M0 0L${pts.map(([x, yy]) => `${x} ${Math.max(3, Math.min(H - 2, yy)).toFixed(1)}`).join('L')}L${W} 0Z`;
writeFileSync(out, `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}"><path d="${d}" fill="#000"/></svg>\n`);
console.log('listo:', out);
