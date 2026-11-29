/**
 * Revisa menu.xlsx antes de publicarlo (sustituye al antiguo panel /admin/).
 * Muestra los errores por hoja, fila y columna, las fotos que faltan y un
 * resumen por sucursal. No modifica nada.
 *
 * Uso:  npm run revisar                    (revisa public/menu.xlsx)
 *       npm run revisar -- otra-ruta.xlsx  (revisa otro archivo)
 * Sale con código 1 si hay errores (útil antes de publicar).
 */
import { existsSync, readFileSync } from 'node:fs';
import { basename, resolve } from 'node:path';
import { readWorkbook } from '../src/lib/excel/reader';
import { parseMenu } from '../src/lib/excel/validate';
import { buildSections } from '../src/lib/format';
import { SUCURSALES, type SucursalId } from '../src/lib/types';

const root = resolve(new URL('..', import.meta.url).pathname);
const file = resolve(process.argv.slice(2).find((a) => !a.startsWith('-')) ?? `${root}/public/menu.xlsx`);
if (!existsSync(file)) {
  console.error(`No existe ${file}`);
  process.exit(1);
}
const b = readFileSync(file);
const buf = b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength) as ArrayBuffer;

let parsed;
try {
  parsed = parseMenu(await readWorkbook({ name: basename(file), size: b.length, arrayBuffer: async () => buf }));
} catch (e) {
  console.error(`✗ ${(e as Error).message}`);
  process.exit(1);
}
const { menu, errors, warnings } = parsed;

console.log(`\nRevisión de ${basename(file)}\n`);
if (errors.length) {
  console.log(`✗ ${errors.length} error(es). Estas filas NO se mostrarán en el menú:\n`);
  for (const e of errors) console.log(`  · ${e.sheet}${e.row ? `, fila ${e.row}` : ''}${e.column ? `, columna «${e.column}»` : ''}: ${e.message}`);
  console.log('');
}
for (const w of warnings) console.log(`  ! ${w.sheet}${w.row ? `, fila ${w.row}` : ''}: ${w.message}`);

const missing = menu.products.filter((p) => p.imagen && !existsSync(`${root}/public/fotos/${p.imagen}`));
if (missing.length) {
  console.log(`! Fotos nombradas en el Excel que no están en public/fotos (se mostrará el producto sin foto):`);
  for (const p of missing) console.log(`  · ${p.id}: ${p.imagen}`);
  console.log('');
}

for (const id of Object.keys(SUCURSALES) as SucursalId[]) {
  const secs = buildSections(menu, '', id);
  const n = secs.reduce((t, s) => t + s.products.length, 0);
  console.log(`  ${SUCURSALES[id]}: ${n} productos en ${secs.length} secciones`);
}
const sinIngles = menu.products.filter((p) => p.publicado && !p.nombre_en && !p.descripcion_en).length;
if (sinIngles) console.log(`  Inglés: ${sinIngles} producto(s) sin ninguna traducción (se muestran en español)`);
console.log(errors.length ? '\n✗ Corrija los errores antes de publicar.\n' : '\n✓ Listo para publicar.\n');
process.exit(errors.length ? 1 : 0);
