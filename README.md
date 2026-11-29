# Menú digital · Ochentos Pizza

Menú de consulta para teléfonos, tablets y computadoras, con el logotipo y las tipografías de Ochentos, fotografía real del lugar, modo claro y oscuro, y animaciones cuidadas.

**Todo el menú vive en un archivo de Excel: `menu.xlsx`.** No hay base de datos, servidor ni cuentas que mantener. Para cambiar precios, platillos o fotos se reemplaza ese archivo (y se suben las fotos a la carpeta `fotos`).

No incluye carrito, pedidos ni pagos.

---

## 1. Cómo funciona

```
sitio publicado/
├── san-antonio/      menú de San Antonio de las Minas   (enlace para QR / NFC)
├── centro-historico/ menú de Centro Histórico           (enlace para QR / NFC)
├── index.html        por ahora, el menú de San Antonio (después será la página de inicio)
├── menu.xlsx         ← EL MENÚ (lo que diga este archivo es lo que se ve)
└── fotos/            ← fotos de los platillos (pizza-hawaiana.webp, …)
```

Los dos menús leen **el mismo** `menu.xlsx`. La columna `sucursal` decide en cuál aparece cada producto o sección: `ambas` (o vacío), `san-antonio` o `centro`. Los datos de cada sucursal (texto de portada, ubicación, teléfono) están en `src/config/branches.ts`.

Cada vez que alguien abre el menú, la página lee el `menu.xlsx` publicado. Reemplazar ese archivo cambia el menú, sin tocar código ni volver a compilar.

- Las filas con errores se omiten (el resto del menú sigue funcionando). `npm run revisar` las lista por hoja, fila y columna.
- Si una fila nombra una foto que todavía no se ha subido, el platillo se muestra sin foto (nunca una imagen rota).
- Las fotos de la portada y de la sección Pizzas son fotos reales tomadas de ochentos.com; están en `src/assets` y se cambian en `src/config/photos.ts`.

## 2. Actualizar el menú

No hay panel de administración: **todo se cambia en `public/menu.xlsx`** (y las fotos en `public/fotos`).

1. Abra `public/menu.xlsx` en Excel y haga los cambios. La hoja «Instrucciones» explica cada columna.
2. Guárdelo con el mismo nombre (`menu.xlsx`, formato Libro de Excel .xlsx).
3. Revíselo antes de publicar:
   ```bash
   npm run revisar        # o: npm run revisar -- ruta/a/otro.xlsx
   ```
   Muestra los errores por hoja, fila y columna (esas filas no aparecerían en el menú), las fotos nombradas que faltan en `public/fotos` y cuántos productos ve cada sucursal. Termina con «✓ Listo para publicar» o «✗ Corrija los errores».
4. Para verlo en el navegador: `npm run dev` y abra `/san-antonio/` o `/centro-historico/`.
5. Publique (sección 5).

### Columnas de la hoja «Productos»

| Columna | Qué escribir |
|---|---|
| `id` | Identificador único: minúsculas, números y guiones (`pizza-chorizo`). No lo cambie en productos existentes. |
| `categoria` | id de la hoja Categorias (`pizzas`, `pastas`…). |
| `nombre`, `descripcion` | Texto libre. |
| `precio` | Solo el número (`260`). Si el producto tiene tamaños, escriba `-`. |
| `variantes` | `Chica: 360 \| Mediana: 440 \| Grande: 550`. Si tiene precio único, escriba `-`. |
| `opciones` | Sabores separados por ` / ` (`Fresa / Mango / Kiwi`). |
| `etiquetas` | Separadas por coma: `nuevo` (sello amarillo «¡Nuevo!»), `medalla` (medalla de cerveza premiada), `mexico` (bandera junto al nombre), `vegetariano`, `picante`. |
| `color` | Color del nombre como en la carta impresa: `verde` o `rojo`. Vacío = color normal. |
| `sucursal` | `ambas` (o vacío), `san-antonio` o `centro`. |
| `nombre_en`, `detalle_en`, `descripcion_en`, `opciones_en` | Inglés, para el botón ES · EN. Vacío = se muestra el español. |
| `publicado` | `sí` o `no`. «no» oculta el producto sin borrar su fila. |
| `orden` | Número; menor aparece primero en su categoría. |
| `foto` | Nombre del archivo en la carpeta `fotos` (`pizza-hawaiana.webp`). Vacío = sin foto. |

Reglas:
- **El archivo es el menú.** Borrar una fila quita ese producto de la página. Para ocultarlo un tiempo, use `publicado = no`.
- Celda vacía = sin dato.
- Las categorías se editan en la hoja Categorias (nombre, orden, texto bajo el título, nota al final y publicado). Un texto con ` | ` bajo el título se muestra como leyenda; así aparecen los tamaños de pizza (`Chica 12" · 8 rebanadas | …`). Con pulgadas, cada tamaño se dibuja como un círculo a escala que queda fijo arriba mientras se recorre la sección. Un tamaño aparece en cuanto al menos una pizza tiene precio para él; las que no lo tengan muestran «—».
- **Inglés.** Al abrir el menú, la entrada muestra solo dos botones: Español y English; según la elección se abre el menú en ese idioma. En la barra queda un selector ES · EN para cambiar sin volver a entrar. Categorias tiene `nombre_en`, `descripcion_en` y `nota_en`. La hoja **Traducciones** (`es` → `en`) traduce textos cortos que se repiten: tamaños (Chica → Small), Pinta, Copa, Tinto… Los tamaños de `descripcion_en` de Pizzas deben usar esos mismos nombres en inglés. Los textos fijos de la página están en `src/lib/i18n.ts`.
- **Cómo se ve (noviembre 2026):** pensado para el celular a una mano. Barra fija arriba con **Comer · Beber · Postres** (columna `grupo` de Categorias: `comer`, `beber` o `postres`). Cada categoría es un **acordeón** con su nombre y número de productos; solo hay una abierta a la vez y Pizzas abre por defecto. En Beber, las subcategorías (Tinto, Blanco…) son acordeones propios. Filas compactas: nombre y precio en una línea, ingredientes en una línea chica. En pizzas, «Ver precios en: Personal / Chica / Mediana…» muestra un solo precio por pizza. Chip **Vegetariano** (aparece solo cuando algún producto tiene la etiqueta `vegetariano`). Botón flotante «↑ Categorías» para volver al índice. Cada enlace NFC abre su sucursal; arriba hay un enlace pequeño «Cambiar de sucursal».
- En Categorias, la columna `tipo` marca secciones especiales: `promo` (Promos, al inicio del menú) y `temporada` (botón de color propio en la barra). Se muestran aunque no tengan productos, con el texto de `descripcion`. También tienen columna `sucursal`.

## 3. Fotos de los platillos

1. Prepare la foto: horizontal o cuadrada, en WebP, JPG o PNG, de unos 1200 px de lado y menos de 500 KB (por ejemplo, exportándola desde el celular o con squoosh.app).
2. Nómbrela con el id del producto, sin espacios ni acentos: `pizza-margarita.webp`.
3. Guárdela en `public/fotos/`.
4. En el Excel, escriba ese nombre en la columna `foto` de la fila del platillo. `npm run revisar` avisa si el nombre no coincide con ningún archivo.

En el menú, la foto aparece como miniatura a la derecha del platillo (la primera de cada sección con «Ver foto») y en grande al tocarlo. Las fotos HEIC del iPhone no funcionan: en el iPhone, Ajustes › Cámara › Formatos › «Más compatible».

## 4. Ejecutar localmente (para quien mantenga el código)

Requisitos: Node.js 20 o superior.

```bash
npm install
npm run dev          # menú en http://localhost:5173/san-antonio/ y /centro-historico/
npm run revisar      # revisa public/menu.xlsx (errores por fila, fotos faltantes)
npm test             # pruebas del Excel (lectura, validación, índice, inglés)
npm run build        # compila a dist/ (incluye menu.xlsx y la carpeta fotos)
```

`public/menu.xlsx` es el menú inicial, transcrito del PDF de octubre 2026 (`src/data/seed.json`). `npm run menu:inicial -- --force` lo regenera desde ese archivo; normalmente no hace falta.

Variables opcionales al compilar (ver `.env.example`; ninguna es secreta):

| Variable | Para qué |
|---|---|
| `VITE_BASE_PATH` | `/` para un dominio o subdominio propio; `/menu-digital/` si va dentro de otra ruta. |

## 5. Publicar y actualizar el sitio

Cualquier alojamiento de páginas estáticas sirve; no necesita servidor ni base de datos. Recomendado: **GitHub + Cloudflare Pages** (gratuito), porque así actualizar el menú es subir un archivo desde el navegador.

**Una sola vez:**
1. Suba esta carpeta a un repositorio de GitHub.
2. Cloudflare › Workers & Pages › Create › Pages › conectar el repositorio. Build command: `npm run build` · Output directory: `dist`.

**Cada actualización del menú:**
1. En GitHub, entre a la carpeta `public` › «Add file» › «Upload files».
2. Arrastre el nuevo `menu.xlsx` (y, si hay, las fotos nuevas dentro de `public/fotos`) › «Commit changes».
3. Cloudflare vuelve a publicar solo; en uno o dos minutos el menú muestra los cambios.

Alternativa sin GitHub: compilar una vez con `npm run build` y subir la carpeta `dist` por arrastre (Netlify Drop o Cloudflare Pages «Upload assets»). Para actualizar, se reemplazan `menu.xlsx` y las fotos en esa carpeta y se vuelve a subir.

El archivo `public/_headers` agrega cabeceras de seguridad y pide a los navegadores que no guarden en caché `menu.xlsx`, para que los cambios se vean de inmediato.

## 6. Dominio

ochentos.com está en GoDaddy Website Builder, que no puede servir otra aplicación dentro de una ruta.

- **Dominio propio para el menú:** en Cloudflare Pages › Custom domains, agregue el dominio y siga las instrucciones de DNS.
- **Subdominio (`menu.ochentos.com`):** en GoDaddy › DNS, registro `CNAME` con nombre `menu` y como valor la dirección de Cloudflare Pages (p. ej. `ochentos-menu.pages.dev`); luego agréguelo en Custom domains.
- **Exactamente `ochentos.com/menu-digital`:** requiere mover el DNS a Cloudflare y usar `deploy/cloudflare-worker.js`, compilando con `VITE_BASE_PATH=/menu-digital/`. Revise los registros MX (correo) antes de cambiar los nameservers.

En el editor de GoDaddy, cambie el enlace «Menú» del sitio para que apunte a la dirección nueva, y use esa misma dirección en los códigos QR de las mesas.

## 7. Problemas habituales

| Mensaje o síntoma | Solución |
|---|---|
| «Faltan columnas obligatorias» | Se cambió o borró un encabezado. Recupere los encabezados de la versión anterior de `menu.xlsx` (historial de Git). |
| «La categoría X no existe» | Escriba el id exacto de la hoja Categorias, o cree la categoría en esa hoja. |
| «Tiene precio y variantes a la vez» | Deje uno y escriba `-` en el otro. |
| «El id … solo puede tener minúsculas…» | Sin acentos, espacios ni mayúsculas: `pizza-camaron-2`. |
| «El archivo debe ser .xlsx» | En Excel: Archivo › Guardar como › Libro de Excel (.xlsx). Desde Google Sheets: Archivo › Descargar › .xlsx. |
| Un producto no aparece | Su fila tiene un error (`npm run revisar`), tiene `publicado = no` o su `sucursal` es la otra. |
| Una foto no aparece | El nombre en la columna `foto` no coincide con el archivo en `fotos` (mayúsculas y extensión cuentan). `npm run revisar` lista las que faltan. |
| Subí el archivo y no cambia | Espere uno o dos minutos y recargue. Revise que el archivo se llame exactamente `menu.xlsx` y esté en la carpeta correcta. |

## 8. Estructura del proyecto

```
index.html                 menú público (sucursal por defecto)
san-antonio/index.html     menú de San Antonio de las Minas (data-sucursal="san-antonio")
centro-historico/index.html  menú de Centro Histórico (data-sucursal="centro")
public/menu.xlsx           EL MENÚ
public/fotos/              fotos de los platillos
src/data/source.ts         lectura de menu.xlsx y rutas de fotos
src/public/                componentes del menú (portada, barra, secciones, detalle, animaciones, tema)
src/lib/excel/             columnas (schema.ts), validación y comparación (validate.ts),
                           lectura (reader.ts) y plantilla (workbook.ts)
src/lib/i18n.ts            textos de la página en español e inglés y traducción del menú
src/data/seed.json         contenido transcrito del PDF (origen del menu.xlsx inicial)
src/data/seed-en.json      borrador en inglés del menú inicial
src/config/                textos de marca, sucursales (branches.ts) y fotos de portada
scripts/revisar-menu.ts    «npm run revisar»: revisa el Excel
scripts/gen-menu-xlsx.ts   regenera public/menu.xlsx desde src/data (solo arranque)
src/preview/               vista previa en un solo HTML (con ilustraciones de ejemplo)
tests/e2e.py               prueba en navegador real (Playwright)
docs/PENDIENTES.md         datos por confirmar con el restaurante
```

Prueba de navegador: `npm run build && npx vite preview --port 4173` y, en otra terminal, `python3 tests/e2e.py`. La prueba reemplaza temporalmente `dist/menu.xlsx` y sube una foto a `dist/fotos` para comprobar el flujo de publicar, y al final los restaura.

## 9. Versión de muestra en GitHub Pages

`.github/workflows/pages.yml` publica el sitio en `https://<usuario>.github.io/<repositorio>/` cada vez que se sube un cambio a la rama `main`. Esa versión lleva el aviso «Propuesta de diseño · aún no es el sitio oficial» y está bloqueada para buscadores (`VITE_PROPUESTA=1` y un `robots.txt` que lo impide). Para activarla una sola vez: en el repositorio, Settings › Pages › Source: **GitHub Actions**.

Cuando el restaurante apruebe, el sitio definitivo se publica sin `VITE_PROPUESTA` (sección 5), con su dominio.
