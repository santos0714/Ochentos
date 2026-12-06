# Datos pendientes de confirmar con Ochentos

El contenido inicial se transcribió del PDF **MENU.OCTUBRE.2026.ESPAÑOL.OCHENTOS** (16 páginas, todas son imágenes; no tienen texto seleccionable). No se inventó ningún precio, ingrediente ni producto. Estos puntos necesitan confirmación; todos se corrigen desde el Excel sin tocar código.

## Requieren decisión del restaurante

| Producto (id) | Qué dice el PDF | Qué hice | Qué confirmar |
|---|---|---|---|
| Shots (`coctel-shots`) | «Tequila $150 // $250», «Mezcal $150 // $250», sin decir qué distingue cada precio | Variantes «Tequila · opción A/B», «Mezcal · opción A/B» | Nombre real de cada opción (¿casa / premium?, ¿sencillo / doble?) |
| Frutti di Mare (`pasta-frutti-vino-blanco`, `pasta-frutti-pomodoro`) | Dos versiones con viñeta, $460 y $480, sin nombre propio | Dos productos: «· al vino blanco» y «· pomodoro», nombrados por su salsa | Nombre con que las piden los meseros |
| Medalla (`cerveza-chivito-lai`, `cerveza-ochentos`) | Ícono de medalla junto al nombre, sin explicación | Etiqueta `medalla`: medalla dorada con listón antes del nombre y la fila resaltada | ¿Qué premio es? Se puede agregar al campo «detalle» |
| Nombres en verde y rojo | Verde: Alitas vegetarianas, Vegetariana, Margarita, Tre Formaggi. Rojo: Patriota, Camarón, BBQ | Columna `color` (verde / rojo): el nombre se muestra en ese color, como en la carta | Si verde = vegetariano, agregar la etiqueta `vegetariano` a esos productos: así aparece el chip «Vegetariano» (hoy no aparece porque ningún producto la tiene) |
| Asterisco (*) | Algunos cocteles y ensaladas llevan «*» antes del nombre | No se muestra | ¿Qué significa? |
| Bandera de México | Junto a Patriota (coctel y pizza) y Mexicana | Etiqueta `mexico`: bandera junto al nombre | — |
| Pan (`extra-orden-pan` y nota de Pastas) | Pastas: «pan ciabatta»; Extras: «pan de la casa»; ambos $45 | Se respetó cada texto | ¿Es el mismo pan? |
| Orden de pollo / camarón | Aparece en Ensaladas y en Extras con el mismo precio | Se conservaron ambos, como en el PDF | ¿Dejar solo en Extras? (poner `publicado = no` en el otro) |
| Docena surtida (`postre-docena-surtida`) | «Docena surtida $200» seguida de 4 galletas | Un producto con las 4 galletas como opciones | ¿La docena combina las 4? |
| Old Fashion, Mohito, Peliroja | Así escritos en el PDF | Se respetaron (pueden ser nombres de la casa) | ¿Old Fashioned, Mojito, Pelirroja? |

## Dos sucursales (noviembre 2026)

Los dos menús (`/san-antonio/` y `/centro-historico/`) son por ahora iguales y salen del mismo `menu.xlsx` (columna `sucursal` = `ambas`). Falta:

| Dato | Estado | Dónde se cambia |
|---|---|---|
| Centro Histórico: ubicación y teléfono | Hecho el 29-nov-2026 con los datos de su ficha de Google (Av. Adolfo López Mateos 1107-D, Zona Centro, Casa Antero · 646 113 8066), autorizados por el cliente | `src/config/branches.ts` |
| Centro Histórico: foto de portada | Fachada enviada por el cliente (765 px de ancho: en computadora se ve algo suave; una foto más grande mejora) | `src/config/photos.ts` |
| Promos | Sección vacía con el texto «Pregunta por las promociones vigentes.» | Excel: productos con `categoria = promos` |
| De temporada | Sección vacía con la nota de temporada de la carta | Excel: productos con `categoria = temporada` |

| Bebidas de la barra | Por pedido del cliente (29-nov-2026) vuelve a ser una sola categoría con su nombre original, **Bebidas de la barra**, con Shots y Digestivos al final, como en la carta. La categoría `shots` quedó con `publicado = no`. «Bebidas» se llama **Bebidas sin alcohol** | Excel › Categorias (nombre) |

## Página de inicio (borrador en `/inicio/`, noviembre 2026)

Rediseñada el 28-nov-2026 (ya no usa la base «Safari Lodge»). Textos, fotos, tipografías y colores son de Ochentos. Falta:

| Dato | Estado | Dónde se cambia |
|---|---|---|
| «Best Pizza 2026 · Restaurant Guru» | Tomado del collage de Instagram (certificado «Best Pizza in Villa de Juárez»). Confirmar que se puede usar | `src/web/App.tsx` (fila de datos de la portada) |
| Fotos de platillos y del lugar | La escena usa solo 7 fotos reales (terraza, mesa con pizzas y 4 de Instagram en baja resolución, 360–640 px). Pedir originales y más fotos: bebidas, el lugar, gente, el horno. Con más fotos, «Nosotros» puede llevar imágenes distintas a las de platillos y «Lo que servimos» puede sumar Bebidas | `src/assets/`, `src/web/Reel.tsx` |
| Carrusel de «Lo que servimos» | Pizzas (6), Pastas (5) y Ensaladas (5) con fotos del Instagram del restaurante (tomadas con sesión iniciada, en alta resolución, recortadas a 4:5 · 720×900). Confirmar que se pueden usar y, si hay, cambiar por fotos originales | `src/assets/instagram/`, `CATS` en `src/web/Reel.tsx` |
| Video para la portada | Hoy la foto de la terraza se acerca al hacer scroll; con un video de la terraza o del horno la portada gana vida | `src/web/App.tsx` (`.hero-media`) |
| Inglés | La página de inicio solo está en español | — |
| Horario y «Trabaja con nosotros» | No se muestran: ochentos.com no publica el horario completo, y el formulario de empleo necesita un correo o servicio de formularios | — |
| Centro Histórico en la página | Ya muestra dirección, teléfono y «Cómo llegar» | `src/config/branches.ts` |
| Cartelera musical | Muestra la imagen de noviembre 2026 y manda a Instagram. Cambiar la imagen cada mes (o quitarla) | `src/assets/instagram/cartelera-noviembre.jpg` |
| Eventos | La sección solo muestra la cartelera musical y remite a Instagram. Pedir al restaurante qué eventos hay (fechas, tipo, fotos) | `src/web/App.tsx` (#eventos) |
| Apoyo a la comunidad | Solo dice lo que viene en la carta (sustentabilidad y responsabilidad social). Pedir qué hacen concretamente (programas, causas, fotos) | `src/web/App.tsx` (#comunidad) |
| Dominio propio | Hecho el 29-nov-2026: la página de inicio está en la raíz y publicada como propuesta en https://santos0714.github.io/Ochentos/ (sin indexar en buscadores). Falta conectarla a ochentos.com y quitar el modo propuesta (`noindex`, `robots.txt` del flujo y `VITE_PROPUESTA`) | `.github/workflows/pages.yml`, `index.html` |

## Correcciones ortográficas aplicadas

Para que el menú digital no herede erratas evidentes del PDF, se corrigió: Campary → Campari · Bayleiys → Baileys · Kahlua → Kahlúa · chedar → cheddar · mozarella → mozzarella · ricota → ricotta · fortina → fontina · praline → praliné · pate → paté · garnitura → guarnición · syrope → syrup · cema carbonara → crema carbonara · porkbelly → pork belly · cilanto → cilantro · Zuccini → Zucchini · Fambruesa → Frambuesa · Chardonay → Chardonnay · Topochico → Topo Chico · 400Conejos → 400 Conejos · «con con» → «con» · respondabilidad → responsabilidad (texto de portada).

Si alguna era intencional, se revierte en el Excel.

## Contenido que el PDF no incluye

- **Fotografías de los platillos.** No existe ninguna foto de producto en el PDF ni en ochentos.com (el sitio solo tiene una foto del lugar y una de una pizza sin identificar). El menú funciona sin fotos y cada foto se sube desde el panel cuando esté lista. No se generaron fotos artificiales.
- **Horario.** No se pudo leer de la ficha de Google Maps; si se desea en el pie del menú, se agrega en `src/config/brand.ts`.
- **Menú en inglés.** Ya hay botón ES · EN. La traducción es un **borrador** hecho para el menú digital (no se pudo descargar el PDF en inglés de ochentos.com): conviene compararla con ese PDF o que la revise el restaurante. Se corrige en las columnas `*_en` y en la hoja Traducciones del Excel. Se conservaron los nombres propios (Patriota, Chivito Lai, Love Potion…). Los especiales de Centro del 5-dic-2026 (Combo Calzone, Pasta con pesca del día, Sliders italianos, Sopa / Crema del día) también llevan inglés en borrador.

## Páginas legales de la página web (borrador, 28-nov-2026)

`/aviso-de-privacidad/` y `/terminos/` ya existen y están enlazadas en el pie, junto con las leyendas «Evite el exceso · Prohibida la venta de bebidas alcohólicas a menores de edad». Los datos que faltan aparecen en la página marcados en amarillo como «Pendiente». **Antes de publicar, revisar los textos con un abogado** (la ley de datos personales es nueva, de marzo de 2025).

| Dato | Para qué | Dónde se cambia |
|---|---|---|
| Nombre o razón social del responsable | Aviso de privacidad (responsable) y pie (©) | `src/config/legal.ts` › `responsable` |
| Domicilio para oír y recibir notificaciones | Aviso de privacidad | `src/config/legal.ts` › `domicilio` |
| Correo o teléfono para solicitudes de privacidad (derechos ARCO) | Aviso de privacidad y términos | `src/config/legal.ts` › `contactoPrivacidad` |
| ¿Emiten facturas? | Si sí, el aviso agrega los datos fiscales que se piden | `src/config/legal.ts` › `emiteFacturas` |
| ¿Envían promociones por WhatsApp o redes? | Hoy el aviso lo describe como finalidad opcional; confirmar o quitar | `src/web/Legal.tsx` |
| Permiso para usar el sello de Restaurant Guru y las fotos de Instagram | Portada y carruseles | — |
| Menú (trabajo aparte, pedir autorización): precios con impuestos incluidos, propina voluntaria y leyendas de alcohol | PROFECO / publicidad de alcohol | menú digital |

## Entregables del restaurante (29-nov-2026)

| Asunto | Estado | Dónde se cambia |
|---|---|---|
| **Licencia de la tipografía Sweet Purple** | El archivo entregado es la **versión demo («solo uso personal»)**. Se usa en el eslogan del menú. Antes de publicar, comprar la licencia comercial en almarkhatype.com (o cambiar de tipografía) | `src/assets/fonts/`, `src/styles/menu.css` |
| Tamaños de pizza | El gráfico entregado dice **Chica 10" (6 reb.), Mediana 12" (8), Grande 14" (12), Extra grande 16" (12), Familiar 18" (16)**; el menú (carta de octubre) usa Personal 10", Chica, Mediana, Grande, Familiar. Confirmar cuál es el vigente; por ahora solo se usaron los dibujos, sin texto | Excel › variantes de pizzas |
| Foto de bebida sin nombre | Venía una foto de una bebida roja con naranja; no se usó porque no se sabe qué bebida es | `public/fotos/` + columna `foto` |
| Apoyo a la comunidad | El mosaico tiene 3 imágenes de su Instagram (paneles solares, ahorro de agua, actividades sustentables). Faltan fotos propias de sus acciones sociales | `COMUNIDAD` en `src/web/App.tsx`, `src/assets/comunidad/` |

| Fotos de cada sucursal (galería) | En «Elige tu sucursal», la foto de cada lugar abre una galería. Hoy San Antonio tiene 2 fotos (terraza y mesa) y Centro Histórico 1 (fachada, baja resolución). Pedir más fotos de cada lugar: interior, terraza, horno, de noche | `FOTOS_SA` y `FOTOS_CH` en `src/web/App.tsx` |
| Logotipo de Centro Histórico | El entregado dice «Centro Histórico * San Antonio de las Minas»; por pedido del cliente, el menú de Centro usa un recorte que solo dice «Ochentos Pizza · Centro Historico». Si el restaurante tiene esa versión original, cambiarla | `src/assets/logo-centro.webp` |
| Orden del menú | Se ordenó como la carta impresa: Comer = Entradas, Del Bar, Ensaladas, Pastas, Pizzas (con la subsección «Algo diferente…»), Extras; Beber = Cerveza artesanal, Bebidas de la barra, Carta de vinos, Bebidas sin alcohol (orden confirmado por el cliente). La categoría `algo-diferente` quedó con `publicado = no` (sus pizzas pasaron a Pizzas). Orden confirmado por el cliente | Excel › Categorias (`orden`) |
| El Chivo Gruñón | Logotipo entregado («LOGO QUE YO EDITÉ CON FONDO NEGRO.png») con un óvalo crema detrás. Va en Cerveza artesanal del menú y en la franja «Cerveza artesanal de El Chivo Gruñón» de la página web. Si tienen Instagram o página de la cervecería, se puede enlazar | `src/assets/menu/chivo-grunon.webp`, `CERVEZAS` en `src/web/App.tsx` |
| Reseñas de Google | Calificación y número de reseñas copiados el 29-nov-2026 (San Antonio 4.7 · 7,598; Centro 4.9 · 538): no se actualizan solos, revisarlos cada tanto. Las reseñas se muestran con nombre e inicial del apellido. Si el restaurante obtiene su enlace directo «Escribir una reseña» (Perfil de Negocio de Google › Pedir reseñas), conviene cambiarlo: hoy el botón abre la pestaña de reseñas en Maps | `GOOGLE` y `RESENAS` en `src/web/App.tsx` |
| Novedades (carteles) | 5 carteles de sus publicaciones de Instagram de noviembre 2026 (cartelera de San Antonio, «Entre flores y canciones», semana de Centro, tarjetas de regalo, celebraciones). Cambiarlos cada mes; mejor si el restaurante manda los originales | `NOVEDADES` en `src/web/App.tsx`, `src/assets/novedades/` |
| «Mi orden» en el menú | Lista para enseñar al mesero (no envía ni cobra). Confirmar con el restaurante que los meseros la acepten así; el total es aproximado (no incluye extras ni propina) | `src/public/order.tsx` |

## Menú de diciembre 2026 (actualizado el 5-dic-2026)

Nuevo tamaño de pizza: **Chica 10"**; los demás se recorrieron (Mediana 12", Grande 14", **Extra Grande 16"**, Familiar 18"). Se quitaron de la carta el Pastel de chocolate, el claret «Pinkey» y la segunda opción de destilado de los cocteles de $190 (quedan con `publicado = no` o precio único). Nuevos: Brownie y Limonada «Weritos». Dudas ya resueltas:

Dudas resueltas por el cliente (5-dic-2026): Extra Grande 16" = 12 rebanadas y Familiar 18" = 16 rebanadas; Limonada «Weritos» va sin descripción; Orden de camarón cuesta $80 (el $60 de la página de Postres es un error de la carta). Brownie: variantes «Rebanada: 60 | À la mode: 110».
