"""Optimize the selected book cover into assets/cover.webp. Requires Pillow."""

from pathlib import Path
from PIL import Image

ROOT = Path(__file__).resolve().parents[2]
SRC = ROOT / "covers" / "Systems Consciousness 101 Book Cover.png"
DST = ROOT / "syscon-funnel" / "assets" / "cover.webp"

image = Image.open(SRC).convert("RGB")
image.thumbnail((1200, 1800))
image.save(DST, "WEBP", quality=82, method=6)
print(f"{image.size[0]}x{image.size[1]} | {DST.stat().st_size} bytes")
