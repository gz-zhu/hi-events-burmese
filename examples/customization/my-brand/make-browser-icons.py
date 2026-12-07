#!/usr/bin/env python3
import sys
from pathlib import Path

from PIL import Image

source = Path(sys.argv[1])
target = Path(sys.argv[2])
with Image.open(source) as image:
    icon = image.convert("RGBA")
size = max(icon.size)
canvas = Image.new("RGBA", (size, size))
canvas.paste(icon, ((size - icon.width) // 2, (size - icon.height) // 2))
target.mkdir(parents=True, exist_ok=True)
for name, pixels in (("favicon.png", 32), ("apple-touch-icon.png", 180), ("icon-192.png", 192), ("icon-512.png", 512)):
    canvas.resize((pixels, pixels), Image.Resampling.LANCZOS).save(target / name, optimize=True)
canvas.resize((48, 48), Image.Resampling.LANCZOS).save(target / "favicon.ico", sizes=[(16, 16), (32, 32), (48, 48)])
