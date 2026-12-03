"""Prepare the founder-supplied originals without redrawing their geometry.
Run manually with Pillow after replacing src/brand/unifras-official-*.jpg.
"""
from pathlib import Path
from PIL import Image, ImageChops
from io import BytesIO
import base64

ROOT = Path(__file__).resolve().parents[1]
SOURCE = ROOT / 'src' / 'brand'
PUBLIC = ROOT / 'public'
ASSETS = PUBLIC / 'assets'

def crop_ink(image):
    mask = image.convert('L').point(lambda x: 255 if x < 210 else 0)
    box = mask.getbbox()
    if not box:
        raise ValueError('No logo pixels found')
    return image.crop(box)

def transparent(image):
    result = image.convert('RGBA')
    pixels = []
    for r, g, b, alpha in result.getdata():
        lightest_ink = min(r, g, b)
        if lightest_ink >= 247:
            pixels.append((r, g, b, 0))
        elif lightest_ink > 210:
            a = (247 - lightest_ink) / 37
            values = [max(0, min(255, round((v - 255 * (1-a)) / a))) for v in (r,g,b)]
            pixels.append((*values, round(alpha*a)))
        else:
            pixels.append((r,g,b,alpha))
    result.putdata(pixels)
    return result

def contain(image, size):
    result = image.copy()
    result.thumbnail(size, Image.Resampling.LANCZOS)
    return result

emblem = transparent(crop_ink(Image.open(SOURCE / 'unifras-official-emblem.jpg').convert('RGB')))
full = Image.open(SOURCE / 'unifras-official-full.jpg').convert('RGB')
wordmark = transparent(crop_ink(full.crop((0, round(full.height*.77), full.width, full.height))))
emblem.save(ASSETS / 'unifras-emblem.webp', lossless=True)
full.save(ASSETS / 'unifras-logo-full.webp', quality=95)

# Recompose only the supplied emblem and supplied wordmark pixels horizontally.
lockup = Image.new('RGBA', (640,160), 'white')
mark = contain(emblem,(174,132))
name = contain(wordmark,(418,92))
lockup.alpha_composite(mark, (18+(174-mark.width)//2,(160-mark.height)//2))
lockup.alpha_composite(name, (208,(160-name.height)//2))
lockup.convert('RGB').save(ASSETS / 'unifras-lockup.webp', lossless=True)

badge = Image.new('RGBA',(512,512),'white')
fitted = contain(emblem,(440,440))
badge.alpha_composite(fitted,((512-fitted.width)//2,(512-fitted.height)//2))
for size, name in [(512,'company-mark-512.png'),(192,'company-mark-192.png'),(180,'company-touch-180.png')]:
    badge.resize((size,size),Image.Resampling.LANCZOS).save(ASSETS/name)
for size in [16,32,48,96]:
    badge.resize((size,size),Image.Resampling.LANCZOS).save(PUBLIC/f'favicon-{size}x{size}.png')
badge.save(PUBLIC/'favicon.ico',sizes=[(16,16),(32,32),(48,48),(64,64)])

# Existing SVG URLs retain compatibility by embedding the official bitmap.
buf=BytesIO(); badge.save(buf,format='PNG')
svg='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><image width="512" height="512" href="data:image/png;base64,'+base64.b64encode(buf.getvalue()).decode('ascii')+'"/></svg>\n'
for target in [ASSETS/'company-symbol.svg',ASSETS/'company-symbol-backed.svg',ASSETS/'favicon.svg',PUBLIC/'favicon.svg']:
    target.write_text(svg,encoding='utf8')
print('Prepared original UNIFRAS emblem, horizontal lockup, full logo, and white-backed favicons.')
