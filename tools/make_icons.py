#!/usr/bin/env python3
"""Draw simple ANDUOR home-screen icons. No third-party libraries."""
import math
import struct
import zlib
from pathlib import Path

NAVY = (16, 43, 78, 255)
GOLD = (214, 155, 36, 255)
ROOT = Path(__file__).resolve().parents[1] / "icons"


def chunk(tag, data):
    return struct.pack(">I", len(data)) + tag + data + struct.pack(">I", zlib.crc32(tag + data) & 0xFFFFFFFF)


def write_png(path, size, pixel):
    raw = bytearray()
    for y in range(size):
        raw.append(0)
        for x in range(size):
            raw.extend(pixel(x, y, size))
    ihdr = struct.pack(">IIBBBBB", size, size, 8, 6, 0, 0, 0)
    png = b"\x89PNG\r\n\x1a\n" + chunk(b"IHDR", ihdr) + chunk(b"IDAT", zlib.compress(bytes(raw), 9)) + chunk(b"IEND", b"")
    path.write_bytes(png)


def sun(x, y, size, reach):
    cx = (size - 1) / 2
    cy = (size - 1) / 2
    dx = (x - cx) / (size * reach)
    dy = (y - cy) / (size * reach)
    radius = math.hypot(dx, dy)
    angle = math.atan2(dy, dx)
    ray = math.cos(8 * angle) > 0.45 and 0.34 < radius < 0.72
    if radius <= 0.26 or ray:
        return GOLD
    return NAVY


def main():
    ROOT.mkdir(parents=True, exist_ok=True)
    write_png(ROOT / "icon-192.png", 192, lambda x, y, s: sun(x, y, s, 0.46))
    write_png(ROOT / "icon-512.png", 512, lambda x, y, s: sun(x, y, s, 0.46))
    # Maskable icons are cropped into a circle; keep the sun inside the safe zone.
    write_png(ROOT / "icon-maskable-512.png", 512, lambda x, y, s: sun(x, y, s, 0.34))


if __name__ == "__main__":
    main()
