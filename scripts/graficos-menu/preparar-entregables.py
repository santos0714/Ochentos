"""Prepara los gráficos y fotos que entregó el restaurante (carpeta «OCHENTOS PIZZA - GRÁFICOS MENÚ»)
para la página web y el menú digital. Uso:

    py preparar-entregables.py "<carpeta OCHENTOS PIZZA - GRÁFICOS MENÚ>" "<carpeta ochentos>"

- Mural original de los monitos → máscara (blanco + alfa) para `.monitos` y la portada del menú.
- Textura de cartón, sello de Restaurant Guru, logo de Angelinos, sellos ¡Nuevo! y México.
- Logotipo de cada sucursal en naranja con sombra (Centro: el entregado; San Antonio: el mismo estilo).
- Íconos de tamaños de pizza (5, sin texto) y algunas ilustraciones para decorar.
- Fotos de platillos: 4:5 para la web (src/assets/platillos) y para el menú (public/fotos, nombre = id del producto).
"""
import os
import sys

import numpy as np
from PIL import Image, ImageFilter, ImageOps

SRC, PROJ = sys.argv[1], sys.argv[2]
G = os.path.join(SRC, 'GRÁFICOS')
F = os.path.join(SRC, 'FOTOS PLATILLOS')
OUT = os.path.join(PROJ, 'src', 'assets', 'menu')
PLAT = os.path.join(PROJ, 'src', 'assets', 'platillos')
FOTOS = os.path.join(PROJ, 'public', 'fotos')
for d in (OUT, PLAT, os.path.join(OUT, 'tamanos'), os.path.join(OUT, 'ilustraciones')):
    os.makedirs(d, exist_ok=True)


def save_webp(im, path, w=None, q=86):
    im = im.copy()
    if w and im.width > w:
        im = im.resize((w, round(im.height * w / im.width)), Image.LANCZOS)
    im.save(path, 'WEBP', quality=q, method=6)
    print(os.path.relpath(path, PROJ), im.size, os.path.getsize(path) // 1024, 'KB')


# 1 · Mural: líneas negras sobre transparente → máscara blanca (alfa = trazo)
m = Image.open(os.path.join(G, 'MURAL', 'MURAL-SINFONDO.png')).convert('RGBA')
a = np.asarray(m).astype(np.float32)
ink = (1 - a[..., :3].mean(2) / 255) * (a[..., 3] / 255)        # oscuro y opaco = trazo
alpha = np.clip(ink * 1.15, 0, 1)
mask = Image.fromarray(np.dstack([np.full(alpha.shape, 255, np.uint8)] * 3 + [(alpha * 255).astype(np.uint8)]), 'RGBA')
save_webp(mask, os.path.join(OUT, 'monitos.webp'), w=1300, q=80)

# 2 · Textura de cartón
save_webp(Image.open(os.path.join(G, 'MURAL', 'TEXTURA CARTÓN.jpg')).convert('RGB'), os.path.join(OUT, 'carton.webp'), q=80)

# 3 · Sellos y logos de terceros
save_webp(Image.open(os.path.join(G, 'SELLOS', 'RESTAURANT GURU.png')).convert('RGBA'), os.path.join(OUT, 'sello-restaurant-guru.webp'), w=640)
save_webp(Image.open(os.path.join(G, 'SELLOS', 'NUEVOWHITE.png')).convert('RGBA'), os.path.join(OUT, 'sello-nuevo.webp'), w=188)
save_webp(Image.open(os.path.join(G, 'SELLOS', 'MXWHITE.png')).convert('RGBA'), os.path.join(OUT, 'sello-mx.webp'), w=167)
save_webp(Image.open(os.path.join(G, 'LOGO PNG.png')).convert('RGBA'), os.path.join(OUT, 'angelinos.webp'), w=520)

# 4 · Logotipos de sucursal (naranja con sombra, como la carta)
ch = Image.open(os.path.join(G, 'CH.SANANTONIO.LOGO_Mesa de trabajo 1 copia.png')).convert('RGBA')
ch = ch.crop(ch.getbbox())
save_webp(ch, os.path.join(PROJ, 'src', 'assets', 'logo-centro.webp'), w=1400, q=90)

white = Image.open(os.path.join(PROJ, 'src', 'assets', 'logo-blanco.png')).convert('RGBA')
white = white.crop(white.getbbox())
al = white.split()[3]
scale = 3                                     # trabajar a mayor tamaño para un borde limpio
big = al.resize((al.width * scale, al.height * scale), Image.LANCZOS)
off = round(big.width * 0.0032)                # sombra desplazada, como el logo de Centro
W, H = big.width + off * 2, big.height + off * 2
orange = Image.new('RGBA', (W, H), (0, 0, 0, 0))
shadow = Image.new('RGBA', (W, H), (0, 0, 0, 0))
shadow.paste((58, 52, 48, 255), (off * 2, off * 2), big)
orange.paste((240, 112, 30, 255), (0, 0), big)
sa = Image.alpha_composite(shadow, orange)
save_webp(sa, os.path.join(PROJ, 'src', 'assets', 'logo-san-antonio.webp'), w=1400, q=90)

# 5 · Tamaños de pizza: 5 íconos sin texto (de chico a grande)
sz = Image.open(os.path.join(G, 'PIZZA', 'SIZES (2)WHITE.png')).convert('RGBA')
for i, (x0, x1) in enumerate([(0, 227), (375, 657), (795, 1135), (1229, 1622), (1726, 2203)]):
    piece = sz.crop((x0, 0, x1, sz.height))
    piece = piece.crop(piece.getbbox())
    save_webp(piece, os.path.join(OUT, 'tamanos', f'pizza-{i + 1}.webp'), w=160)

# 6 · Ilustraciones para decorar (recortadas al contenido)
ILU = {
    'quesos-salami': ('ENTRADAS', 'DERECHA.SUPERIOR..png'),
    'queso-hojas': ('ENTRADAS', 'IZQ.INFERIOR.png'),
    'rebanada': ('PIZZA', 'TOP.PIZZA.WHITE.png'),
    'pizza': ('PIZZA', 'BOTTOM.LEFT.WHITE.png'),
    'pasta-plato': ('PASTAS', 'TOP.PASTA.WHITE.png'),
    'ramita': ('PASTAS', 'PASTAS.PAG.2WHITE.png'),
    'camaron': ('PASTAS', 'DOODLE.2WHITE.png'),
    'almeja': ('PASTAS', 'DOODLE.3WHITE.png'),
}
for name, (folder, file) in ILU.items():
    im = Image.open(os.path.join(G, folder, file)).convert('RGBA')
    save_webp(im.crop(im.getbbox()), os.path.join(OUT, 'ilustraciones', f'{name}.webp'), w=520)

# 7 · Fotos de platillos (originales del restaurante)
FOTOS_PLATILLOS = {
    # archivo: (nombre web, id del producto en menu.xlsx)
    os.path.join('PIZZA', 'PIZZA.TRIPLE.OCHENTOS.jpg'): ('triple-ochentos', 'pizza-triple-ochentos'),
    os.path.join('PIZZA', 'PIZZA.TRES.QUESOS.jpg'): ('tres-quesos', 'pizza-tres-quesos'),
    os.path.join('PIZZA', 'PIZZA.TRES.QUESOS(1).jpg'): ('tres-quesos-2', None),
    os.path.join('PASTAS', 'LASAGNA.jpg'): ('lasagna', 'pasta-lasagna'),
    os.path.join('PASTAS', 'PASTA.PESTO.CAMARON.jpg'): ('pesto-pasta-camaron', 'pasta-pesto'),
    os.path.join('ENSALADAS', 'FATTOUSH.jpg'): ('fattoush', 'ensalada-fattoush'),
    os.path.join('POSTRES', 'TIRAMISÚ.jpg'): ('tiramisu', 'postre-tiramisu'),
}
for rel, (web, pid) in FOTOS_PLATILLOS.items():
    im = ImageOps.exif_transpose(Image.open(os.path.join(F, rel))).convert('RGB')
    card = ImageOps.fit(im, (720, 900), Image.LANCZOS)
    card.save(os.path.join(PLAT, f'{web}.jpg'), quality=82, optimize=True, progressive=True)
    print('platillos/', web, os.path.getsize(os.path.join(PLAT, f'{web}.jpg')) // 1024, 'KB')
    if pid:
        big = im.copy(); big.thumbnail((1200, 1200), Image.LANCZOS)
        big.save(os.path.join(FOTOS, f'{pid}.webp'), 'WEBP', quality=80, method=6)
        print('fotos/', pid, big.size, os.path.getsize(os.path.join(FOTOS, f'{pid}.webp')) // 1024, 'KB')
