"""One-shot icon generator. Run from frontend/public/.
Produces square PNGs at favicon, apple-touch, and PWA sizes from cart-logo.png.
Maskable icon has a brand-dark background and ~10% safe-zone padding so Android's
circle/squircle mask never clips the logo."""
from PIL import Image
from pathlib import Path

SRC = Path('cart-logo.png')
BRAND_BG = (5, 6, 26, 255)  # #05061A — matches index.html theme-color

src = Image.open(SRC).convert('RGBA')

def fit_into_square(size: int, pad_ratio: float = 0.08, bg=BRAND_BG):
    """Returns a square RGBA image with the logo fit-to-contain inside (1-2*pad_ratio)."""
    canvas = Image.new('RGBA', (size, size), bg)
    inner = int(size * (1 - 2 * pad_ratio))
    s = src.copy()
    s.thumbnail((inner, inner), Image.LANCZOS)
    x = (size - s.width) // 2
    y = (size - s.height) // 2
    canvas.paste(s, (x, y), s)
    return canvas

# Favicons (browser tab) — keep PNG for crisp small-size rendering
fit_into_square(32).save('favicon-32.png', optimize=True)
fit_into_square(192).save('icon-192.png', optimize=True)
fit_into_square(512).save('icon-512.png', optimize=True)

# Maskable variants — bigger padding so Android's circular crop doesn't clip
def maskable(size: int):
    return fit_into_square(size, pad_ratio=0.12)

maskable(192).save('icon-192-maskable.png', optimize=True)
maskable(512).save('icon-512-maskable.png', optimize=True)

# Apple touch icon (iOS home screen) — 180x180, no transparency
apple = fit_into_square(180, pad_ratio=0.08)
apple.convert('RGB').save('apple-touch-icon.png', optimize=True)

# Multi-size .ico for legacy browsers and tab pin
ico = fit_into_square(64)
ico.save('favicon.ico', sizes=[(16, 16), (32, 32), (48, 48), (64, 64)])

print('OK — wrote favicon-32, icon-192/512, maskable, apple-touch-icon, favicon.ico')
