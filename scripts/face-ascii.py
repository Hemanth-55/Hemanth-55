# Turns a portrait photo into ASCII brightness levels for the face in the hero and repo headers.
# Usage: python3 -I scripts/face-ascii.py PHOTO scripts/data/face-96.json 96   (the photo itself is not kept in the repo)
# Writes {"cols","rows","cells":["0-9 per character"]}: the brightness level of each character cell.
import sys, json
from PIL import Image, ImageOps, ImageFilter, ImageDraw
src, out, rows = sys.argv[1], sys.argv[2], int(sys.argv[3])
im = Image.open(src).convert('L')
W, H = im.size; s = W / 1320
im = im.crop((int(330*s), int(210*s), int(1170*s), int(1100*s)))
w, h = im.size
mask = Image.new('L', (w, h), 0)
ImageDraw.Draw(mask).ellipse((int(w*.07), int(h*.01), int(w*.95), int(h*.99)), fill=255)
ImageDraw.Draw(mask).polygon([(0, int(h*.6)), (int(w*.17), int(h*.66)), (int(w*.2), int(h*.8)), (int(w*.17), h), (0, h)], fill=0)  # leave the hand out: face only
mask = mask.filter(ImageFilter.GaussianBlur(w * .035))
# lift the shadows, then boost local contrast so the eyes, nose and beard line read at small sizes
eq = ImageOps.autocontrast(im, cutoff=2).point(lambda v: int(255 * (v / 255) ** .6))
eq = eq.filter(ImageFilter.UnsharpMask(radius=12, percent=300, threshold=0)).filter(ImageFilter.UnsharpMask(radius=2, percent=120, threshold=0))
eq = Image.composite(eq, Image.new('L', (w, h), 0), mask)
cols = round(rows * (w / h) / 0.55)
sm = eq.resize((cols, rows), Image.LANCZOS).load()
orig = Image.composite(im, Image.new('L', (w, h), 0), mask).resize((cols, rows), Image.LANCZOS).load()
cells = [''.join(('0' if orig[x, y] < 16 else str(min(9, sm[x, y] * 10 // 256))) for x in range(cols)) for y in range(rows)]
json.dump({'cols': cols, 'rows': rows, 'cells': cells}, open(out, 'w'))
print(cols, rows)
