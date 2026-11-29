"""Generate PWA icons for SystemsGabochie. Requires Pillow."""

from pathlib import Path
from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "assets"
OUT.mkdir(exist_ok=True)

INK = (11, 31, 42)
TEAL = (15, 118, 110)
CREAM = (247, 245, 239)

FONT_BIG = ImageFont.truetype(r"C:\Windows\Fonts\georgiab.ttf", 210)
FONT_SMALL = ImageFont.truetype(r"C:\Windows\Fonts\arialbd.ttf", 30)


def centered(draw, text, font, box, fill):
    left, top, right, bottom = box
    bbox = draw.textbbox((0, 0), text, font=font)
    width = bbox[2] - bbox[0]
    height = bbox[3] - bbox[1]
    x = left + (right - left - width) / 2 - bbox[0]
    y = top + (bottom - top - height) / 2 - bbox[1]
    draw.text((x, y), text, font=font, fill=fill)


def make(size: int, path: Path, maskable: bool = False) -> None:
    image = Image.new("RGB", (size, size), INK)
    draw = ImageDraw.Draw(image)

    inset = int(size * (0.16 if maskable else 0.10))
    draw.rounded_rectangle(
        (inset, inset, size - inset, size - inset),
        radius=int(size * 0.16),
        fill=TEAL,
    )

    scale = size / 512
    big = ImageFont.truetype(r"C:\Windows\Fonts\georgiab.ttf", int(210 * scale))
    small = ImageFont.truetype(r"C:\Windows\Fonts\arialbd.ttf", int(28 * scale))

    centered(draw, "SG", big, (inset, inset, size - inset, size - inset - int(size * 0.06)), CREAM)
    centered(
        draw,
        "SYSTEMS GABOCHIE",
        small,
        (inset, size - inset - int(size * 0.14), size - inset, size - inset),
        CREAM,
    )

    image.save(path, "PNG", optimize=True)
    print(f"{path.name}: {size}x{size}, {path.stat().st_size} bytes")


make(192, OUT / "icon-192.png")
make(512, OUT / "icon-512.png")
make(512, OUT / "icon-maskable-512.png", maskable=True)
