"""Extrae el fondo de «monitos» de la portada del menú (página 1) como líneas sobre transparente.

1. Mapa de líneas: lo que es más oscuro que el papel kraft alrededor (los trazos del dibujo).
2. Máscara de lo que no es fondo (logotipo naranja, textos café, chivo, arbustos verdes).
3. Relleno de los huecos con trazos copiados del mismo dibujo (misma columna, otra altura).
4. Recorte, mosaico sin costuras y salida: blanco con alfa = intensidad de la línea.
"""
import sys
import numpy as np
from PIL import Image, ImageFilter

src, out_dir = sys.argv[1], sys.argv[2]
im = Image.open(src).convert('RGB')
a = np.asarray(im).astype(np.float32)
H, W = a.shape[:2]

gray_img = Image.fromarray(a.mean(2).astype(np.uint8))
gmed = np.asarray(gray_img.filter(ImageFilter.MedianFilter(3))).astype(np.float32)
bg = np.asarray(gray_img.filter(ImageFilter.GaussianBlur(16))).astype(np.float32)
g2 = np.asarray(gray_img.filter(ImageFilter.GaussianBlur(1.8))).astype(np.float32)

# 1 · trazos: más oscuros que el papel del alrededor (pasa-banda: ignora el grano fino del kraft)
line = np.clip((bg - g2 - 8) / 8.0, 0, 1)
# conserva solo lo que forma trazo continuo (las motitas sueltas tienen poca densidad local)
dens = np.asarray(Image.fromarray((line * 255).astype(np.uint8)).filter(ImageFilter.BoxBlur(7))).astype(np.float32) / 255
line = line * np.clip((dens - 0.06) / 0.08, 0, 1)

# 2 · lo que no es fondo, medido sobre la imagen desenfocada (las motitas del papel se diluyen)
ab = np.asarray(im.filter(ImageFilter.GaussianBlur(3))).astype(np.float32)
r, g, b = ab[..., 0], ab[..., 1], ab[..., 2]
gb = ab.mean(2)
mx, mn = ab.max(2), ab.min(2)
sat = (mx - mn) / (mx + 1)
# colores medidos: papel ≈ (185,145,97) · naranja ≈ (219,104,21) · texto ≈ (108,73,42)
orange = (r > 190) & (b < 70) & (g < 140)
green = g > r + 30
dark = gb < 100
neutral = (mx - mn) < 35          # el chivo (gris/blanco/negro)
light = gb > 185
raw = orange | green | dark | neutral | light
m = Image.fromarray((raw * 255).astype(np.uint8))
m = m.filter(ImageFilter.MinFilter(3)).filter(ImageFilter.MaxFilter(27))
mask = np.asarray(m) > 127
print('mask', round(float(mask.mean()), 3))

# 3 · rellenar huecos con el mismo dibujo desplazado verticalmente
fill = line.copy()
todo = mask.copy()
for off in [-560, 560, -280, 280, -840, 840, -1120, 1120, -420, 420, -700, 700, -980, 980]:
    ys, xs = np.nonzero(todo)
    sy = ys + off
    ok = (sy >= 0) & (sy < H)
    ys, xs, sy = ys[ok], xs[ok], sy[ok]
    good = ~mask[sy, xs]
    fill[ys[good], xs[good]] = line[sy[good], xs[good]]
    todo[ys[good], xs[good]] = False
fill[todo] = 0
feather = np.asarray(Image.fromarray((mask * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(5))).astype(np.float32) / 255
L = line * (1 - feather) + fill * feather

# 4 · recorte (arriba del chivo y los arbustos) y mosaico sin costuras
top, bottom = 0, 1470
L = L[top:bottom]
h, w = L.shape
def seam(x, axis, n=90):
    x = x.copy()
    size = x.shape[axis]
    ramp = np.linspace(0, 1, n, dtype=np.float32)
    if axis == 1:
        left, right = x[:, :n].copy(), x[:, size - n:].copy()
        x[:, size - n:] = right * (1 - ramp) + np.maximum(right, left) * ramp * 0 + left * ramp
    else:
        topb, botb = x[:n].copy(), x[size - n:].copy()
        x[size - n:] = (botb.T * (1 - ramp) + topb.T * ramp).T
    return x
T = seam(seam(L, 1), 0)

# Suavizado y contraste: líneas limpias, sin el grano del papel
T = np.asarray(Image.fromarray((T * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(0.6))).astype(np.float32) / 255

alpha = (T * 255).astype(np.uint8)
rgba = np.dstack([np.full_like(alpha, 255)] * 3 + [alpha])
img = Image.fromarray(rgba, 'RGBA')
img.save(out_dir + '/monitos.png')
img.save(out_dir + '/monitos.webp', 'WEBP', quality=82, method=6)
# vistas de revisión
prev = Image.new('RGB', img.size, (15, 52, 60)); prev.paste(img, (0, 0), img)
prev.save(out_dir + '/monitos-prev-petroleo.jpg', quality=85)
k = Image.new('RGB', img.size, (196, 160, 116))
dk = Image.fromarray(np.dstack([np.full_like(alpha, 90), np.full_like(alpha, 62), np.full_like(alpha, 38), (alpha * 0.55).astype(np.uint8)]), 'RGBA')
k.paste(dk, (0, 0), dk); k.save(out_dir + '/monitos-prev-kraft.jpg', quality=85)
Image.fromarray((mask[top:bottom] * 255).astype(np.uint8)).save(out_dir + '/monitos-mask.png')
print(img.size)
