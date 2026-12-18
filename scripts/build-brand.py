"""Regenerate docs/brand/*.svg and public/favicon.svg.

Run from the project root:  pip install fonttools brotli && python3 scripts/build-brand.py
"""
from fontTools.ttLib import TTFont
from fontTools.varLib import instancer
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
from fontTools.pens.boundsPen import BoundsPen

FONT = 'node_modules/@fontsource-variable/plus-jakarta-sans/files/plus-jakarta-sans-latin-wght-normal.woff2'
OUT = 'docs/brand/'

font = instancer.instantiateVariableFont(TTFont(FONT), {'wght': 600})
glyphs = font.getGlyphSet()
cmap = font.getBestCmap()
upm = font['head'].unitsPerEm

INK, INK_DARK = '#111827', '#F9FAFB'
ACCENT, ACCENT_DARK = '#0F766E', '#2DD4BF'
WHITE = '#F4FBF9'

# The Ledger L on a 64-unit grid: rounded stem top, curved inner fold, flat shelf with rounded end.
L_PATH = 'M14 17a4 4 0 0 1 8 0v21a5 5 0 0 0 5 5h19a4 4 0 0 1 0 8H22a8 8 0 0 1-8-8z'
HAIRLINE = 'M18 0H46A18 18 0 0 1 64 18V46A18 18 0 0 1 46 64H18A18 18 0 0 1 0 46V18A18 18 0 0 1 18 0ZM18 1H46A17 17 0 0 1 63 18V46A17 17 0 0 1 46 63H18A17 17 0 0 1 1 46V18A17 17 0 0 1 18 1Z'  # 1-unit inner border as a filled ring
BARS = [(27, 33), (35, 27), (43, 20)]  # (x, top); width 5, resting 2 units above the shelf at y=41
BAR_W, BAR_BOTTOM = 5, 41

# Pixel-snapped variant on a 32-unit grid for 16–32px favicons.
L_SMALL = 'M6 9a2 2 0 0 1 4 0v11a2 2 0 0 0 2 2h12a2 2 0 0 1 0 4H10a4 4 0 0 1-4-4z'
BARS_SMALL = [(13, 16), (18, 12), (23, 8)]  # width 3, bottom 20


def fmt(v):
    return f'{v:.2f}'.rstrip('0').rstrip('.')


def defs(uid, rich):
    bg = (f'<linearGradient id="{uid}-bg" x1="0" y1="0" x2="1" y2="1">'
          '<stop offset="0" stop-color="#0F766E"/><stop offset="1" stop-color="#0B5B55"/></linearGradient>')
    bars = (f'<linearGradient id="{uid}-bar" x1="0" y1="0" x2="0" y2="1">'
            '<stop offset="0" stop-color="#2DD4BF"/><stop offset="1" stop-color="#14B8A6"/></linearGradient>')
    if not rich:
        return bg + bars
    return bg + bars + (
        f'<linearGradient id="{uid}-l" x1="0" y1="0" x2="0" y2="1">'
        '<stop offset="0" stop-color="#FFFFFF"/><stop offset="1" stop-color="#E4F4F0"/></linearGradient>'
        f'<radialGradient id="{uid}-sheen" cx=".28" cy="0" r=".95">'
        '<stop offset="0" stop-color="#fff" stop-opacity=".14"/><stop offset=".65" stop-color="#fff" stop-opacity="0"/></radialGradient>')


def mark(uid, rich=False):
    l_fill = f'url(#{uid}-l)' if rich else WHITE
    sheen = f'<rect width="64" height="64" rx="18" fill="url(#{uid}-sheen)"/>' if rich else ''
    bars = ''.join(
        f'<rect x="{x}" y="{top}" width="{BAR_W}" height="{BAR_BOTTOM - top}" rx="2.5" fill="url(#{uid}-bar)"/>' for x, top in BARS)
    return (f'<rect width="64" height="64" rx="18" fill="url(#{uid}-bg)"/>{sheen}'
            f'<path fill="#fff" fill-opacity=".08" fill-rule="evenodd" d="{HAIRLINE}"/>'
            f'<path fill="{l_fill}" d="{L_PATH}"/>{bars}')


def favicon_mark():
    bars = ''.join(f'<rect x="{x}" y="{top}" width="3" height="{20 - top}" rx="1.5" fill="#2DD4BF"/>' for x, top in BARS_SMALL)
    return f'<rect width="32" height="32" rx="9" fill="#0D5C56"/><path fill="{WHITE}" d="{L_SMALL}"/>{bars}'


def placed(uid, x, y, size, rich=False):
    return f'<g transform="translate({fmt(x)} {fmt(y)}) scale({fmt(size / 64)})">{mark(uid, rich)}</g>'


def svg(w, h, body, defs_='', title='Ledgerly'):
    d = f'<defs>{defs_}</defs>' if defs_ else ''
    return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w} {h}" role="img" aria-labelledby="t">'
            f'<title id="t">{title}</title>{d}{body}</svg>\n')


def cap_height():
    pen = BoundsPen(glyphs)
    glyphs[cmap[ord('L')]].draw(pen)
    return pen.bounds[3] / upm


def text_paths(text, size, x0, baseline, tracking=-0.02):
    scale = size / upm
    x = x0
    paths = []
    for ch in text:
        name = cmap[ord(ch)]
        pen = SVGPathPen(glyphs, ntos=fmt)
        glyphs[name].draw(TransformPen(pen, (scale, 0, 0, -scale, x, baseline)))
        paths.append(pen.getCommands())
        x += glyphs[name].width * scale + tracking * size
    return paths, x - tracking * size


def wordmark(size, x0, baseline, ink, accent):
    paths, end = text_paths('Ledgerly', size, x0, baseline)
    return f'<path fill="{ink}" d="{"".join(paths[:6])}"/><path fill="{accent}" d="{"".join(paths[6:])}"/>', end


def lockup(uid, ink, accent):
    size, icon = 34, 48
    baseline = 32 + cap_height() * size / 2
    text, end = wordmark(size, icon + 4 + 14, baseline, ink, accent)
    assert end <= 236, end
    return svg(240, 64, placed(uid, 4, 8, icon) + text, defs(uid, False))


def stacked():
    _, width = text_paths('Ledgerly', 30, 0, 0)
    text, _ = wordmark(30, (160 - width) / 2, 118, INK, ACCENT)
    return svg(160, 136, placed('ls', 48, 16, 64, rich=True) + text, defs('ls', True))


files = {
    'ledgerly-icon.svg': svg(64, 64, mark('li'), defs('li', False)),
    'ledgerly-app-icon.svg': svg(64, 64, mark('la', rich=True), defs('la', True)),
    'ledgerly-favicon.svg': svg(32, 32, favicon_mark()),
    'ledgerly-lockup.svg': lockup('ll', INK, ACCENT),
    'ledgerly-lockup-dark.svg': lockup('ld', INK_DARK, ACCENT_DARK),
    'ledgerly-stacked.svg': stacked(),
}
for name, content in files.items():
    with open(OUT + name, 'w') as f:
        f.write(content)
with open('public/favicon.svg', 'w') as f:
    f.write(files['ledgerly-favicon.svg'])
print('wrote', ', '.join(files))
