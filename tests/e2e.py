"""
Prueba de extremo a extremo en navegador real (Chromium) contra `vite preview`.
Ejercita el menú público (leído de dist/menu.xlsx), el comando «npm run revisar»
y el flujo de publicar: reemplazar menu.xlsx y subir una foto a dist/fotos.

Uso:  npm run build && npx vite preview --port 4173 &   y luego   python3 tests/e2e.py
"""
import io, os, re, sys, shutil
from pathlib import Path
from openpyxl import load_workbook
from PIL import Image, ImageDraw
from playwright.sync_api import sync_playwright, expect

BASE = os.environ.get('BASE', 'http://localhost:4173')
OUT = Path(os.environ.get('OUT', '/tmp/e2e'))
OUT.mkdir(parents=True, exist_ok=True)
# Chromium de Playwright; en otra máquina basta con «python -m playwright install chromium».
CHROME = os.environ.get('CHROME') or next(iter(__import__('glob').glob('/opt/pw-browsers/chromium*/chrome-linux*/chrome')), None)
results = []

def check(name, cond, detail=''):
    results.append((name, bool(cond), detail))
    print(('PASA ' if cond else 'FALLA') + f'  {name}' + (f'  ({detail})' if detail else ''))

def enter(pg, choice='Español'):
    """La entrada al menú pide el idioma: dos botones."""
    pg.wait_for_selector('.gate__btn')
    pg.locator('.gate__btn', has_text=choice).click()
    pg.wait_for_selector('.acc')

with sync_playwright() as p:
    browser = p.chromium.launch(executable_path=CHROME) if CHROME else p.chromium.launch()

    # ------------------------------------------------------------ menú público (móvil)
    ctx = browser.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=2, is_mobile=True, has_touch=True)
    page = ctx.new_page()
    errors = []
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.goto(BASE + '/san-antonio/')
    page.wait_for_selector('.gate__btn')
    check('la entrada muestra solo los dos botones de idioma',
          page.locator('.gate__btn').all_inner_texts() == ['Español', 'English'] and page.locator('.acc').count() == 0)
    enter(page)
    page.wait_for_timeout(900)
    page.screenshot(path=str(OUT / 'm1-portada.png'))
    n_sections = page.locator('.acc').count()
    counts = sum(int(x.split()[0]) for x in page.locator('.acc__count').all_inner_texts())
    check('15 categorías en el índice (con Promos y De temporada)', n_sections == 15, n_sections)
    check('el índice cuenta 110 productos', counts == 110, counts)
    order = [x.strip() for x in page.locator('.acc__name').all_inner_texts()[:3]]
    check('Promos y De temporada arriba, luego Pizzas', order == ['Promos', 'De temporada', 'Pizzas'], order)
    check('grupos Comer · Beber · Postres', page.locator('.tabs__tab').all_inner_texts() == ['Comer', 'Beber', 'Postres'])
    check('solo Pizzas abierta al entrar', page.locator('.acc.is-open').count() == 1 and page.locator('#cat-pizzas.is-open').count() == 1)
    names = page.locator('#cat-pizzas .row__name').all_inner_texts()
    check('orden de productos configurado', names[:3] == ['Triple Ochentos', 'Especial', 'Vegetariana'], names[:3])
    check('sin desplazamiento horizontal', page.evaluate('document.documentElement.scrollWidth <= innerWidth'))

    # selector de tamaño: un precio por pizza
    first_price = lambda: page.locator('#cat-pizzas .row', has_text='Triple Ochentos').locator('.row__price').inner_text().strip()
    check('pizza muestra un solo precio (Chica por defecto)', first_price().endswith('$360') and first_price().count('$') == 1, first_price())
    page.locator('#cat-pizzas .sizepick__opt', has_text='Grande').click()
    check('al elegir Grande cambia el precio', first_price().endswith('$550'), first_price())
    check('Personal no aparece sin precios', page.locator('#cat-pizzas .sizepick__opt', has_text='Personal').count() == 0)
    check('sin filtro Vegetariano mientras nada tenga la etiqueta', page.locator('.chip-veg').count() == 0)

    check('instrucción breve visible', page.locator('.menu-hint').inner_text().startswith('Toca una categoría'))
    check('las filas dicen «Ver» y la abierta «Ocultar»', page.locator('#h-pizzas .acc__action').inner_text().strip() == 'Ocultar' and page.locator('#h-pastas .acc__action').inner_text().strip() == 'Ver')
    check('selector de tamaño sin deslizar', page.evaluate("(() => { const o=document.querySelector('#cat-pizzas .sizepick__opts'); return o.scrollWidth <= o.clientWidth + 1; })()"))
    page.locator('#cat-pizzas .acc__close').click(); page.wait_for_timeout(300)
    check('«Cerrar pizzas» al final cierra la sección', page.locator('.acc.is-open').count() == 0 and page.locator('#h-pizzas').is_visible())
    # acordeón: abrir una cierra la anterior y queda bajo la barra
    page.locator('#h-pizzas').click(); page.wait_for_timeout(300)
    page.locator('#h-pastas').click()
    page.wait_for_timeout(400)
    check('abrir Pastas cierra Pizzas', page.locator('#cat-pastas.is-open').count() == 1 and page.locator('#cat-pizzas.is-open').count() == 0)
    top = page.evaluate("document.getElementById('cat-pastas').getBoundingClientRect().top")
    bar = page.evaluate("document.querySelector('.bar').getBoundingClientRect().bottom")
    check('la sección abierta queda bajo la barra sin taparse', -2 <= top - bar < 40, f'top={top:.0f} barra={bar:.0f}')
    page.screenshot(path=str(OUT / 'm2-pastas.png'))

    page.locator('.row__btn', has_text='Lasagna').click()
    dlg = page.locator('dialog.sheet')
    expect(dlg).to_have_attribute('open', '')
    page.wait_for_timeout(500)
    check('detalle abre con nombre', 'Lasagna' in dlg.locator('.sheet__name').inner_text())
    check('foco dentro del detalle', page.evaluate("document.querySelector('dialog.sheet').contains(document.activeElement)"))
    page.keyboard.press('Escape')
    page.wait_for_timeout(500)
    check('Escape cierra el detalle', dlg.get_attribute('open') is None)

    # Beber: subcategorías como acordeones
    page.locator('.tabs__tab', has_text='Beber').click()
    page.wait_for_timeout(1200)
    check('pestaña Beber marcada', page.locator('.tabs__tab[aria-current="true"]').inner_text() == 'Beber')
    page.locator('#h-vinos').click(); page.wait_for_timeout(400)
    check('vinos: subcategorías cerradas al inicio', page.locator('#cat-vinos .subacc').count() == 4 and page.locator('#cat-vinos .subacc.is-open').count() == 0)
    page.locator('#cat-vinos .subacc__head', has_text='Tinto').click(); page.wait_for_timeout(300)
    check('abrir Tinto muestra sus vinos', page.locator('#cat-vinos .subacc.is-open .row').count() == 6)
    page.mouse.wheel(0, 900); page.wait_for_timeout(500)
    page.screenshot(path=str(OUT / 'm3-vinos.png'))
    page.locator('.to-index.is-shown').click(); page.wait_for_timeout(500)
    check('«Categorías» vuelve al índice con todo cerrado', page.locator('.acc.is-open').count() == 0 and page.evaluate('scrollY') < 900)

    page.locator('.icon-btn--search').click()
    page.fill('#menu-search', 'camaron')
    page.wait_for_timeout(300)
    found = page.locator('.row').count()
    check('búsqueda sin acentos encuentra camarón', found >= 7, found)
    page.screenshot(path=str(OUT / 'm5-busqueda.png'))
    page.fill('#menu-search', 'sushi')
    page.wait_for_timeout(300)
    check('mensaje claro sin resultados', page.locator('text=Sin resultados').count() == 1)
    page.locator('.search .icon-btn').click()

    # ---- selector Claro / Oscuro
    page.evaluate('scrollTo(0,0)'); page.wait_for_timeout(300)
    page.locator('.hero__top button:has-text("Oscuro")').click()
    page.wait_for_timeout(900)
    check('selector cambia a oscuro', page.evaluate("document.documentElement.dataset.theme") == 'dark')
    page.reload(); enter(page)
    check('el tema elegido se recuerda', page.evaluate("document.documentElement.dataset.theme") == 'dark')
    page.locator('.hero__top button:has-text("Claro")').click()
    page.wait_for_timeout(900)

    # ---- Español / English
    page.reload(); enter(page, 'English')
    name = lambda i: page.locator(f'#h-{i} .acc__name').inner_text().strip()
    check('English abre el menú en inglés', page.evaluate("document.documentElement.lang") == 'en' and name('entradas') == 'Starters')
    check('grupos en inglés', page.locator('.tabs__tab').all_inner_texts() == ['Eat', 'Drink', 'Desserts'])
    sp = page.locator('#cat-pizzas .sizepick').inner_text().upper()
    check('selector de tamaño en inglés', 'SHOW PRICES FOR' in sp and 'SMALL' in sp, sp[:60])
    page.locator('.bar .lang button:has-text("ES")').click()
    page.wait_for_timeout(400)
    check('la barra permite cambiar a español', name('entradas') == 'Entradas')
    check('enlace pequeño para cambiar de sucursal', 'centro-historico' in page.locator('.hero__switch').get_attribute('href'))
    check('sin errores de JavaScript (móvil)', not errors, errors[:2])
    ctx.close()

    # ------------------------------------------------------------ escritorio
    ctx = browser.new_context(viewport={'width': 1366, 'height': 900})
    page = ctx.new_page()
    page.goto(BASE + '/san-antonio/')
    enter(page)
    page.wait_for_timeout(900)
    page.screenshot(path=str(OUT / 'd1-portada.png'))
    page.mouse.wheel(0, 700)
    page.wait_for_timeout(900)
    page.screenshot(path=str(OUT / 'd2-pizzas.png'))
    page.locator('.tabs__tab', has_text='Beber').click()
    page.wait_for_timeout(1100)
    page.locator('#h-cerveza-artesanal').click(); page.wait_for_timeout(400)
    page.screenshot(path=str(OUT / 'd3-cerveza.png'))
    page.locator('.row__btn', has_text='Chivito Lai').click()
    page.wait_for_timeout(500)
    page.screenshot(path=str(OUT / 'd4-detalle.png'))
    ctx.close()

    # ------------------------------------------------------------ revisar y publicar = reemplazar archivos
    ROOT = Path(__file__).resolve().parent.parent
    DIST = ROOT / 'dist'
    original = (DIST / 'menu.xlsx').read_bytes()
    wb = load_workbook(DIST / 'menu.xlsx')
    check('hojas Productos, Categorias, Traducciones, Instrucciones', wb.sheetnames == ['Productos', 'Categorias', 'Traducciones', 'Instrucciones'], wb.sheetnames)
    ws = wb['Productos']
    head = [c.value for c in ws[1]]
    col = {h: i + 1 for i, h in enumerate(head)}

    def row_of(ws, pid):
        for r in range(2, ws.max_row + 1):
            if ws.cell(r, 1).value == pid:
                return r
        raise KeyError(pid)

    # «npm run revisar» detecta errores por fila
    bad = OUT / 'menu-con-errores.xlsx'
    ws.cell(row_of(ws, 'entrada-caprese'), col['precio'], 'doscientos')
    wb.save(bad)
    import subprocess
    r = subprocess.run(['npx', 'vite-node', 'scripts/revisar-menu.ts', str(bad)], cwd=ROOT, capture_output=True, text=True)
    check('npm run revisar reporta el error con fila y columna', r.returncode == 1 and 'columna «precio»' in r.stdout, r.stdout[-200:])
    r = subprocess.run(['npx', 'vite-node', 'scripts/revisar-menu.ts'], cwd=ROOT, capture_output=True, text=True)
    check('npm run revisar aprueba el menú publicado', r.returncode == 0 and 'Listo para publicar' in r.stdout)

    # archivo editado: precio nuevo, producto nuevo, uno borrado y una foto
    wb = load_workbook(DIST / 'menu.xlsx'); ws = wb['Productos']
    ws.cell(row_of(ws, 'entrada-caprese'), col['precio'], 285)
    ws.cell(row_of(ws, 'pizza-margarita'), col['foto'], 'pizza-margarita.webp')
    ws.delete_rows(row_of(ws, 'bebida-cafe-te'))
    newrow = {h: None for h in head}
    newrow.update({'id': 'pizza-chorizo-prueba', 'categoria': 'pizzas', 'nombre': 'Chorizo (prueba)', 'descripcion': 'Chorizo de la casa y cebolla.',
                   'precio': '-', 'variantes': 'Chica: 280 | Grande: 470', 'moneda': 'MXN', 'etiquetas': 'nuevo', 'publicado': 'sí', 'orden': 115})
    ws.append([newrow[h] for h in head])
    good = OUT / 'menu.xlsx'; wb.save(good)

    ctx = browser.new_context(viewport={'width': 1280, 'height': 900})
    pub = ctx.new_page()
    errors = []
    pub.on('pageerror', lambda e: errors.append(str(e)))
    try:
        foto = DIST / 'fotos' / 'pizza-margarita.webp'
        Image.new('RGB', (800, 800), (180, 60, 30)).save(foto, 'WEBP')
        (DIST / 'menu.xlsx').write_bytes(good.read_bytes())
        pub.goto(BASE + '/san-antonio/'); enter(pub); pub.wait_for_timeout(500)
        check('muestra el producto nuevo', pub.locator('#cat-pizzas .row', has_text='Chorizo (prueba)').count() == 1)
        marg = pub.locator('#cat-pizzas .row', has_text='Margarita').first
        marg.scroll_into_view_if_needed(); pub.wait_for_timeout(800)
        check('muestra la foto subida', marg.locator('.row__photo img').evaluate('i => i.complete && i.naturalWidth > 0'))
        pub.locator('#h-entradas').click(); pub.wait_for_timeout(300)
        check('tras reemplazar menu.xlsx el menú muestra el precio nuevo', '$285' in pub.locator('.row', has_text='Caprese').inner_text())
        pub.locator('#h-bebidas').click(); pub.wait_for_timeout(300)
        check('quita el producto borrado del archivo', pub.locator('.row', has_text='Café regular').count() == 0)
        pub.screenshot(path=str(OUT / 'a5-publicado.png'))
        # foto nombrada pero no subida: no se muestra imagen rota
        wb = load_workbook(good); ws = wb['Productos']
        ws.cell(row_of(ws, 'pizza-bbq'), col['foto'], 'no-existe.webp')
        wb.save(DIST / 'menu.xlsx')
        pub.reload(); enter(pub)
        pub.locator('#h-algo-diferente').click(); pub.wait_for_timeout(300)
        pub.locator('.row', has_text='BBQ').first.scroll_into_view_if_needed(); pub.wait_for_timeout(1000)
        hidden = pub.evaluate("(() => { const it=[...document.querySelectorAll('.row')].find(e=>e.textContent.includes('BBQ')); const f=it && it.querySelector('.row__photo'); return !f || f.hidden; })()")
        check('foto faltante no se ve rota', hidden)
        check('sin errores de JavaScript (publicar)', not errors, errors[:2])
    finally:
        (DIST / 'menu.xlsx').write_bytes(original)
        (DIST / 'fotos' / 'pizza-margarita.webp').unlink(missing_ok=True)
    ctx.close()
    browser.close()

failed = [r for r in results if not r[1]]
print(f'\n{len(results) - len(failed)}/{len(results)} comprobaciones pasaron')
sys.exit(1 if failed else 0)
