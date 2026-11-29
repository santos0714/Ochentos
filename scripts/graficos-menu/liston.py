"""Extrae el listón de título del menú (página «Pizzas») sin letras, sobre transparente.

- Cuerpo crema con bordes rotos y la cola en V a la derecha (sin la sombra del kraft:
  la sombra la pone CSS para que funcione sobre cualquier fondo).
- Las letras rojas se rellenan con la misma textura crema del listón.
- Se le agrega un filo café, como en la carta.
"""
import sys
import numpy as np
from PIL import Image, ImageFilter

src, out_dir = sys.argv[1], sys.argv[2]
page = Image.open(src).convert('RGB')
box = (0, 40, 660, 330)
im = page.crop(box)
a = np.asarray(im).astype(np.float32)
r, g, b = a[..., 0], a[..., 1], a[..., 2]
gray = a.mean(2)

red = (r > 140) & (g < 120) & (r - g > 60)
cream = (gray > 200) & ~red
redm = np.asarray(Image.fromarray((red * 255).astype(np.uint8)).filter(ImageFilter.MaxFilter(5))) > 127

# cuerpo = crema + letras, sin huecos
body = cream | redm
bi = Image.fromarray((body * 255).astype(np.uint8)).filter(ImageFilter.MaxFilter(3)).filter(ImageFilter.MinFilter(3))
body = np.asarray(bi) > 127
# rellenar huecos: lo que no se alcanza desde el borde exterior es interior
H, W = body.shape
outside = np.zeros_like(body)
outside[0, :] = ~body[0, :]; outside[-1, :] = ~body[-1, :]; outside[:, -1] = ~body[:, -1]
for _ in range(400):
    grown = outside.copy()
    grown[1:, :] |= outside[:-1, :]; grown[:-1, :] |= outside[1:, :]
    grown[:, 1:] |= outside[:, :-1]; grown[:, :-1] |= outside[:, 1:]
    grown &= ~body
    if (grown == outside).all():
        break
    outside = grown
body = ~outside
# quedarse con la franja principal (filas con mucho cuerpo)
rows = body.mean(1)
ys = np.nonzero(rows > 0.5)[0]
y0, y1 = ys.min() - 6, ys.max() + 6
body[:max(0, y0)] = False; body[y1:] = False
# conservar solo la pieza principal (crece desde el centro del listón)
seed = np.zeros_like(body); cy = (y0 + y1) // 2; seed[cy, 60] = True
for _ in range(2000):
    grown = seed.copy()
    grown[1:, :] |= seed[:-1, :]; grown[:-1, :] |= seed[1:, :]
    grown[:, 1:] |= seed[:, :-1]; grown[:, :-1] |= seed[:, 1:]
    grown &= body
    if (grown == seed).all():
        break
    seed = grown
body = seed

# rellenar las letras con textura crema: parche limpio + color local
clean = body & ~redm & cream
ys, xs = np.nonzero(clean)
# parche limpio de 48x48 dentro del listón
patch = None
for py in range(int(np.percentile(ys, 30)), int(np.percentile(ys, 70)) - 48, 6):
    for px in range(8, 200, 6):
        if clean[py:py + 48, px:px + 48].mean() > 0.97 and not redm[py:py + 48, px:px + 48].any():
            patch = a[py:py + 48, px:px + 48].copy(); break
    if patch is not None:
        break
assert patch is not None, 'sin parche limpio'
tile = np.tile(patch, (H // 48 + 1, W // 48 + 1, 1))[:H, :W]
w = clean.astype(np.float32)
blur = lambda x, s: np.asarray(Image.fromarray(x.astype(np.float32)).filter(ImageFilter.GaussianBlur(s))) if False else None
def gblur(ch, s):
    return np.asarray(Image.fromarray(np.clip(ch, 0, 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(s))).astype(np.float32)
num = np.dstack([gblur(a[..., k] * w, 20) for k in range(3)])
den = gblur(w * 255, 20)[..., None] / 255 + 1e-3
local = num / den
synth = tile - patch.reshape(-1, 3).mean(0) + local
out = a.copy()
fillm = redm & body
out[fillm] = synth[fillm]

# filo café alrededor del cuerpo
bodyi = Image.fromarray((body * 255).astype(np.uint8))
rim = (np.asarray(bodyi.filter(ImageFilter.MaxFilter(7))) > 127) & ~body
rgb = out.copy()
rgb[rim] = [122, 84, 52]
alpha_m = body | rim
alpha = np.asarray(Image.fromarray((alpha_m * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(0.8)))

# recortar al contenido
yy, xx = np.nonzero(alpha > 10)
cy0, cy1, cx0, cx1 = yy.min(), yy.max() + 1, xx.min(), xx.max() + 1
rgba = np.dstack([np.clip(rgb, 0, 255).astype(np.uint8), alpha])[cy0:cy1, cx0:cx1]
img = Image.fromarray(rgba, 'RGBA')
img.save(out_dir + '/liston.png')
img.save(out_dir + '/liston.webp', 'WEBP', quality=88, method=6)
for name, col in (('petroleo', (15, 52, 60)), ('blanco', (255, 255, 255))):
    p = Image.new('RGB', (img.size[0] + 40, img.size[1] + 40), col); p.paste(img, (20, 20), img); p.save(out_dir + f'/liston-prev-{name}.png')
print(img.size)
