#!/usr/local/bin/python3
"""Rebuild the homepage scroll-reveal frames.

Drop the two source frames into _source_files/hero-scroll-reveal/ as
frame-dark.jpg and frame-lit.jpg (any size; falls back to the -1376 files),
then run:  /usr/local/bin/python3 scripts/build-hero-reveal.py

Writes assets/img/hero-reveal/{dark,lit}-{768,1376}.{webp,jpg}. The page
references only those names, so no HTML/CSS/JS edit is needed.

The green outline is traced in a 1376x768 coordinate space. A new frame must
keep that exact aspect ratio (1376:768 = 1.7917, e.g. 2752x1536 or 4128x2304)
and the same framing, or the outline drifts. This script refuses a frame
whose ratio is off by more than 0.5%.
"""
import os, sys
from PIL import Image, ImageOps

SRC = '_source_files/hero-scroll-reveal'
OUT = 'assets/img/hero-reveal'
RATIO = 1376 / 768
WIDTHS = [768, 1376]

os.makedirs(OUT, exist_ok=True)
for name in ('dark', 'lit'):
    path = next((p for p in (f'{SRC}/frame-{name}.jpg', f'{SRC}/frame-{name}-1376.jpg') if os.path.exists(p)), None)
    if not path:
        sys.exit(f'missing source frame for {name}')
    im = ImageOps.exif_transpose(Image.open(path)).convert('RGB')
    r = im.width / im.height
    if abs(r - RATIO) / RATIO > 0.005:
        sys.exit(f'{path} is {im.width}x{im.height} (ratio {r:.4f}); the outline needs {RATIO:.4f}')
    for w in WIDTHS:
        h = round(w / RATIO)
        v = im.resize((w, h), Image.LANCZOS)
        v.save(f'{OUT}/{name}-{w}.webp', 'WEBP', quality=80, method=6)
        v.save(f'{OUT}/{name}-{w}.jpg', 'JPEG', quality=82, progressive=True, optimize=True)
        print(name, w, os.path.getsize(f'{OUT}/{name}-{w}.webp') // 1024, 'KB webp,',
              os.path.getsize(f'{OUT}/{name}-{w}.jpg') // 1024, 'KB jpg')
