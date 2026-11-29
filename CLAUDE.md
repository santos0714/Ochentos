# CLAUDE.md · Menú digital Ochentos Pizza

Proyecto de Eduardo (YARAX) para Ochentos Pizza, Ensenada. Menú digital para celular, leído en la mesa por sticker NFC. Responde y documenta en **español**.

## Reglas de trabajo (del cliente)

- **«Menú» y «página web» son trabajos separados.** Si te dice que trabajemos en el «menú», toca solo lo del menú; si dice «página web», solo lo externo a los menús (inicio, historia, eventos, etc.). **Pide autorización antes de pasar de uno a otro.**
- Conservar la naturaleza y las **tipografías de ochentos.com**: Rye, Yellowtail (títulos en script rojo), Bebas Neue (nombres), Old Standard TT (cursivas), Karla (texto). No cambiar estilo ni tipografía sin que lo pida.
- **Nunca inventar** precios, ingredientes, productos, horarios ni datos de contacto. Si falta un dato, se deja vacío y se anota en `docs/PENDIENTES.md`.
- **No hacer commit ni push sin que lo pida.** (El 28-nov-2026 pidió explícitamente no subir los cambios a GitHub.)
- Antes de algo grande o ambiguo, conversarlo primero: le gusta discutir opciones antes de construir.
- Público: muchos **adultos mayores**. Preferir palabras sobre íconos, áreas grandes de toque, nada que dependa de deslizar de lado o de gestos ocultos.

## Cómo funciona

- **Todo el menú vive en `public/menu.xlsx`.** No hay base de datos, servidor ni panel de administración (se quitó a propósito: el administrador tiene acceso al código y al Excel). La página lee el Excel publicado en cada visita.
- Hojas: `Productos`, `Categorias`, `Traducciones` (es → en, textos cortos que se repiten), `Instrucciones`. Columnas definidas en `src/lib/excel/schema.ts`; validación en `src/lib/excel/validate.ts`.
- **Dos sucursales, un Excel:** `/san-antonio/` y `/centro-historico/` (cada NFC abre la suya; desde el 29-nov-2026 la raíz `index.html` es la página de inicio y el pie del menú enlaza de regreso a ella). Columna `sucursal`: `ambas` | `san-antonio` | `centro`. Datos por sucursal en `src/config/branches.ts` (dirección, teléfono, Google Maps e Instagram de cada una; los de Centro Histórico salen de su ficha de Google, autorizados por el cliente el 29-nov-2026).
- **Español / English:** la entrada muestra solo dos botones (Español, English); en la barra queda ES · EN. Contenido en inglés: columnas `*_en` + hoja Traducciones; textos de interfaz en `src/lib/i18n.ts` (todo texto nuevo de interfaz va en ES y EN). La traducción actual es un borrador (ver PENDIENTES).
- **Diseño actual (acordeón):** barra fija Comer · Beber · Postres (columna `grupo` de Categorias); Promos y De temporada arriba (columna `tipo`); cada categoría es un recuadro con «Ver / Ocultar», «N opciones» y «Cerrar …» al final; una abierta a la vez (Pizzas por defecto); la abierta tiene tono crema, borde rojo y título fijo; subcategorías de Beber (Tinto, Blanco…) son acordeones; pizzas con «Ver precios en: Personal/Chica/Mediana/Grande/Familiar» (un solo precio por fila; Personal aparece solo cuando alguna pizza tenga ese precio); filas compactas; chip «Vegetariano» solo si algún producto tiene la etiqueta `vegetariano` (no asumir que nombre verde = vegetariano); botón flotante «↑ Categorías».
- **«Mi orden»** (`src/public/order.tsx`, `OrderSheet.tsx`): en el detalle de cada platillo, «+ Agregar …» (un botón por tamaño o variante; si hay sabores sin «:», primero se elige uno). Botón fijo «Mi orden (N)» abajo a la izquierda con la lista **en español** y letra grande para enseñarla al mesero, con «−/+» y «Vaciar mi orden». **No envía ni cobra nada**: se guarda solo en el celular (localStorage, una lista por sucursal).
- Distintivos de la carta impresa: etiquetas `nuevo` (sello amarillo), `medalla` (cervezas premiadas), `mexico` (bandera), columna `color` (`verde` / `rojo` en el nombre).
- **Fotos:** columna `foto` + archivo en `public/fotos/`. Miniatura a la derecha de la fila, «Ver foto» en la primera de cada sección, grande en el detalle. Las ilustraciones de `src/preview/demo-photos.ts` son **solo para la vista previa**; nunca deben llegar al sitio publicado.
- Se probó y se descartó (por ahora) un **carrusel** de pizzas: para este público la lista es más clara.
- **Entregables del restaurante (29-nov-2026)**, carpeta `../Nueva carpeta/OCHENTOS PIZZA - GRÁFICOS MENÚ/`, procesados con `scripts/graficos-menu/preparar-entregables.py`:
  - Entrada y portada del menú sobre el **mural de los monitos + cartón** (`src/public/Mural.tsx`), con ilustraciones de la carta en las esquinas.
  - **Cada menú con su logotipo** naranja (`branch.logo` en `branches.ts`): San Antonio → `logo-san-antonio.webp`; Centro → `logo-centro.webp` (recorte del entregado: solo «Ochentos Pizza · Centro Historico», sin San Antonio, pedido del cliente). El nombre de la sucursal ya no se repite como texto.
  - Eslogan «¡Del campo sólo lo mejor!» en **Sweet Purple** (pedido del cliente; `src/assets/fonts/`). **Es versión demo, solo uso personal: falta comprar la licencia comercial antes de publicar.**
  - Sellos originales de la carta (¡Nuevo! y bandera de México) en `Tags.tsx`; íconos de tamaño originales en el selector de pizzas; logotipo de **Galletas Angelinos** en Postres (categoría `postres`) y de **El Chivo Gruñón** (cervecería hermana de Ochentos, de ahí son las cervezas artesanales) en Cerveza artesanal.
  - Descripciones de platillos **sin itálica**. Botones de idioma: los dos blancos, mismo ícono (sin rojo).
  - **Orden de la carta impresa** (columna `orden` de Categorias): Comer = Entradas, Del Bar, Ensaladas, Pastas, Pizzas, Extras; Beber = Cerveza artesanal, Bebidas de la barra (con Shots y Digestivos al final, una sola categoría), Carta de vinos, Bebidas sin alcohol. «Algo diferente…» es **subsección de Pizzas** (columna `subcategoria`), no categoría.
  - Fotos originales en `public/fotos/` (nombre = id del producto) y asignadas en la columna `foto` del Excel: Triple Ochentos, Tres Quesos, Lasagna, Pesto Pasta, Fattoush, Tiramisú.

## Página web (inicio)

- Vive en la **raíz** del sitio (`index.html` → `src/web/`) desde el 29-nov-2026; `/inicio/` solo redirige a la raíz. Publicada como propuesta en GitHub Pages: https://santos0714.github.io/Ochentos/ (cada push a `main` publica; el repositorio ahora se llama «Ochentos», con mayúscula, y la ruta sigue ese nombre). Las **reseñas de Google** son un carrusel compacto con botones «Anterior / Siguiente». Los **títulos de sección** llevan 3D con sombra suave (al final de site.css). En celular la barra tiene **«Secciones ☰»** (índice para saltar a cualquier sección, `SECCIONES` en App.tsx) en lugar de «Ver el menú». Botones fijos de **WhatsApp e Instagram** abajo a la derecha; el de Instagram pregunta qué cuenta abrir (`BRAND.instagram` San Antonio, `BRAND.instagramCentro` Centro Histórico). Novedades y Comunidad abren sus fotos en la galería de la propia página (sin mandar a Instagram); carteles de Novedades en `NOVEDADES` / `src/assets/novedades/` (cambiarlos cada mes). La franja de El Chivo Gruñón es corta: logo, una línea y los nombres de las cervezas.
- Rediseño del 28-nov-2026, segunda versión (el cliente mandó como referencia la plantilla «Shutter Roll» de 21st.dev, MIT, guardada en `../Nueva carpeta/`): una **escena fija que avanza con el scroll** (`src/web/Reel.tsx` + `initReel` en `src/web/scenes.ts`). La terraza cubre la pantalla solo con el **logotipo blanco** (`logo-blanco.png`) y la señal «Desliza», sin botones ni texto (pedido del cliente), se encoge a un cuadro, llegan otras fotos cuadradas con el texto de Nosotros y flotan a distinto ritmo; el scroll entra a la foto de las pizzas («Restaurant Guru 2026» grande y «Best Pizza 2026» abajo), que luego se encoge y da paso a Pizzas, Pastas y Ensaladas: una categoría con varias fotos es un **carrusel suelto** (fotos 4:5 a desnivel y giradas que cruzan la pantalla con el scroll; al pasar el cursor se enderezan); con una sola foto, queda al centro. Fotos y orden en `CATS` de Reel.tsx; el largo de la escena se ajusta solo a la cantidad de fotos. Después de Ensaladas viene **Postres** (Tiramisú con el logotipo de Angelinos). Las fotos originales del restaurante llevan el nombre del platillo (`src/assets/platillos/`). Luego, en este orden (pedido del cliente): franja **Cerveza artesanal de El Chivo Gruñón** (petróleo, con su sello y la lista de cervezas de la carta, `CERVEZAS` en App.tsx), **Novedades** con la Cartelera musical (papel), Apoyo a la comunidad (olivo) con un **mosaico** de fotos que abren su publicación de Instagram (`COMUNIDAD` en App.tsx), **Reseñas en Google** (papel: calificación de cada sucursal, 6 reseñas de 5 estrellas copiadas tal cual y botones «Reseña para …» que abren la pestaña de reseñas de cada sucursal en Google Maps; `GOOGLE` y `RESENAS` en App.tsx), Sucursales «Visítanos · Elige tu sucursal» (blanco) y pie (olivo).
- **Botones de la página web:** alargados, discretos y **cuadrados con esquinas de 4 px** (borde fino, fondo transparente, el color entra desde la izquierda al pasar el cursor). Sin efecto de vidrio esmerilado (`backdrop-filter`) en ninguna parte: al cliente no le gusta.
- Entrada: cortina naranja con el logotipo blanco que se abre. Lugar de cada foto: `data-d` (escritorio) y `data-m` (celular) en `SQUARES` de Reel.tsx. Los enlaces «Nosotros» y «Platillos» de la barra llevan a momentos de la escena (`MARKS` en scenes.ts).
- **Paleta de la página web** (pedida por el cliente): naranja del logotipo `#f0701e` y blanco; **azul petróleo `#0f343c`** en la escena (desde Nosotros) y **olivo `#2c3622`** de Ensaladas en adelante (la barra cambia de petróleo a olivo en ese momento). Bebas Neue para títulos grandes, **Cinzel** (delgada, mayúsculas espaciadas) en la barra y señales, Yellowtail naranja para acentos, Karla para texto. El rojo y el papel crema quedan para el menú.
- **Gráficos del menú impreso** (`src/assets/menu/`, cómo se extrajeron en `scripts/graficos-menu/`): el **fondo de monitos** (desde el 29-nov-2026 es el **mural original** entregado por el restaurante, sin texto), muy tenue, detrás de la escena (petróleo), en Eventos, Comunidad y el pie (clase `.monitos`, color e intensidad por sección); y el **listón** crema de los títulos con cola en V (clase `.ribbon`, pegado al borde izquierdo como en la carta; `.ribbon-center` con cola en los dos extremos para títulos centrados). Texto del listón en Yellowtail rojo, como la carta.
- **WhatsApp:** círculo verde clásico fijo abajo a la derecha (`.wa` en App.tsx), abre `wa.me` con un mensaje ya escrito. Número y mensaje en `BRAND.whatsapp` / `whatsappMensaje` (`src/config/brand.ts`); el cliente confirmó que es el 646 163 1798.
- **Ilustraciones** de la carta (`src/assets/menu/ilustraciones/`) flotan con el scroll en Novedades y Sucursales (`.deco`). Sello oficial de Restaurant Guru (grande) junto a «Restaurant Guru 2026» con sombra 3D suave. La portada y la entrada usan el **logotipo con las dos sucursales** en blanco (`O.logoAmbas`). Cada categoría de la escena lleva sus ilustraciones (`ilus` en `CATS`) y Postres el logotipo de Angelinos en una esquina (`.r-partner`).
- **La barra cambia de tono con el fondo** (`data-tone` en `.nav`, `setTone` en scenes.ts): petróleo en la escena, naranja en Pizzas, papel en Pastas y Postres, olivo en Ensaladas y después.
- **Galería de sucursales** (`src/web/Gallery.tsx`): tocar la foto de una sucursal abre una ventana encima con «Anterior / Siguiente», contador, miniaturas y «Cerrar». Fotos en `FOTOS_SA` / `FOTOS_CH` de App.tsx.
- **Señal de scroll:** línea vertical a la derecha de la escena que se llena en naranja con el avance (`.r-progress`), y «Desliza» con una línea animada al pie de la portada.
- **Páginas legales** (borrador, revisar con abogado): `/aviso-de-privacidad/` y `/terminos/` (`src/web/Legal.tsx`, entrada `src/web/legal-main.tsx`). Pie y botón de WhatsApp compartidos en `src/web/Shared.tsx`; el pie lleva las leyendas de alcohol y los enlaces legales. Datos legales en `src/config/legal.ts`: lo que vale `null` se muestra como «Pendiente» (nunca inventarlo). Sin banner de cookies: el sitio no usa cookies de rastreo; si se agrega analítica, hará falta consentimiento.
- Con `prefers-reduced-motion`: sin entrada, sin suavizado ni movimiento con el puntero; el scroll sigue moviendo la escena. `src/web/slat.ts` (diseño anterior) ya no se usa.

## Comandos

```bash
npm install
npm run dev            # http://localhost:5173/san-antonio/ y /centro-historico/
npm run revisar        # revisa public/menu.xlsx: errores por fila, fotos faltantes, resumen por sucursal
npm test               # pruebas unitarias (Excel, índice, inglés)
npm run build          # dist/
npm run build:single   # dist-preview/preview.html: vista previa en un solo archivo (con ilustraciones de ejemplo)
npm run menu:inicial -- --force   # regenera public/menu.xlsx desde src/data/seed*.json (¡sobrescribe el Excel!)
```

Prueba en navegador: `npm run build && npx vite preview --port 4173` y en otra terminal `python3 tests/e2e.py` (requiere `pip install playwright openpyxl pillow` y `python -m playwright install chromium`).

Si cambias `src/data/seed.json` o `seed-en.json`, regenera el Excel con `menu:inicial -- --force` **solo** si el Excel no tiene ediciones manuales que se perderían; si las tiene, edita el Excel directamente.

## Pendientes con el restaurante

Ver `docs/PENDIENTES.md`: precios y rebanadas del tamaño Personal 10", confirmar si verde = vegetariano, revisión del inglés, nombres de opciones de shots, etc.
