# Gráficos extraídos del menú impreso

Origen: `MENU.OCTUBRE.2026.ESPAÑOL.OCHENTOS.pdf` (cada página es una imagen de 1242×2208).
Resultado en `src/assets/menu/`:

- `monitos.webp`: fondo de dibujos de gente conviviendo (portada). Solo las líneas, en blanco
  sobre transparente; la página lo usa como máscara (`.monitos` en `src/web/site.css`), así el
  color y la intensidad se eligen en CSS. Las zonas tapadas por letras, logotipo, chivo y
  arbustos se rellenaron con trazos del mismo dibujo, porque no existe el original sin texto.
- `liston.webp` / `liston-doble.webp`: listón crema de los títulos (página «Pizzas») sin las
  letras, con cola en V a la derecha / en los dos extremos.

Para regenerar (Python con Pillow y NumPy; `pdfimages` viene con MiKTeX o Poppler):

```bash
pdfimages -png MENU.OCTUBRE.2026.ESPAÑOL.OCHENTOS.pdf img      # img-000.png = portada
py monitos.py img-000.png salida/
py liston.py img-011.png salida/                                 # img-011.png = Pizzas
```

Después se convierten a WebP (los monitos al 80 % de tamaño) y se copian a `src/assets/menu/`.
