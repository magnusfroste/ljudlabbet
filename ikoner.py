#!/usr/bin/env python3
"""ikoner.py – genererar appikoner ur samma form som favicon.svg."""
import os
from PIL import Image, ImageDraw

HERE = os.path.dirname(os.path.abspath(__file__))
PUB = os.path.join(HERE, "public")
PAPPER = (251, 247, 239, 255)
TEAL = (31, 111, 107, 255)
GULD = (217, 162, 27, 255)
TRATT = (217, 207, 184, 255)


def rita(size, kant=True, radie=None):
    S = size * 4
    im = Image.new("RGBA", (S, S), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    r = radie if radie is not None else int(0.22 * size)
    d.rounded_rectangle([0, 0, S - 1, S - 1], radius=r * 4, fill=PAPPER)
    k = S / 64.0
    # högtalarkropp + tratt
    d.rounded_rectangle([9 * k, 22 * k, 21 * k, 42 * k], radius=4 * k, fill=TEAL)
    d.polygon([(21 * k, 24 * k), (37 * k, 13 * k), (37 * k, 51 * k), (21 * k, 40 * k)], fill=TEAL)
    # en tjock våge båge
    bb = [34 * k, 18 * k, 60 * k, 46 * k]
    d.arc(bb, start=-58, end=58, fill=GULD, width=max(3, int(6 * k)))
    return im.resize((size, size), Image.LANCZOS)


def main():
    rita(512).save(os.path.join(PUB, "icon-512.png"))
    rita(192).save(os.path.join(PUB, "icon-192.png"))
    rita(512, radie=0).save(os.path.join(PUB, "icon-maskable-512.png"))
    rita(180).save(os.path.join(PUB, "apple-touch-icon.png"))
    rita(48).save(os.path.join(PUB, "favicon-48.png"))
    print("ikoner klara")


main()
