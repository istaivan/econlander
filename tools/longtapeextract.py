#!/usr/bin/env python3
"""Extract the thin 1509-2016 curve from the Nutbrown poster.

The 2016 poster overlays two thick arrows on the historical line: a red
"Great Inflation" arrow and a black post-2016 forecast arrow. The earlier
vector extraction followed those arrows after ~1920, which made the game's
Long Tape look like a forecast. This script follows only the thin grey/black
annual curve, excludes red pixels, and writes a new level table.

The mapping is calibrated on 1700 and 1800, where the old extraction and the
thin line agree, then the path is tracked from 1920 forward by continuity.
"""
from PIL import Image
import json
import math

SRC = 'EQUITY PRICE ACTION 1500-2050.png'
OUT = 'tools/longtape-extracted.json'
OVERLAY = '_smoke/longtape-extract-overlay.png'

im = Image.open(SRC).convert('RGB')
W, H = im.size

# The plotted area. 1509 is the first printed bar; 2016 is the last. The
# horizontal labels live below y=1340 and are never sampled.
X_1500, X_2016 = 96, 1312
Y_TOP, Y_BOT = 100, 1300


def x_at(year):
    return X_1500 + (year - 1500) / 516.0 * (X_2016 - X_1500)


def groups_at(year, half=1):
    x = int(round(x_at(year)))
    ys = set()
    for xx in range(x - half, x + half + 1):
        for y in range(Y_TOP, 1320):
            r, g, b = im.getpixel((xx, y))
            mx = max(r, g, b)
            # Thin curve is grey/black. Exclude the saturated red arrow and
            # the pale paper.
            if mx < 190 and (mx - min(r, g, b)) < 26 and r <= g + 22:
                ys.add(y)
    groups = []
    for y in sorted(ys):
        if groups and y - groups[-1][-1] <= 2:
            groups[-1].append(y)
        else:
            groups.append([y])
    return [(g[0], g[-1], (g[0] + g[-1]) / 2, len(g)) for g in groups]


# Calibrate the pixel y -> game level mapping from two clean early years.
# Old data at 1700 and 1800 is visibly the thin line (the arrows start later).
# (pixel y, known level) pairs, not (year, level): 1700 sits at y=1011 and
# 1800 at y=886, so level falls as pixel y grows.
cal = [(1011, 0.23825), (886, 0.35399)]
# Least-squares line through (pixel y, level).
ys = [p[0] for p in cal]
levels = [p[1] for p in cal]
# level = a*y + b
n = len(ys)
my = sum(ys) / n
ml = sum(levels) / n
a = sum((y - my) * (l - ml) for y, l in zip(ys, levels)) / sum((y - my) ** 2 for y in ys)
b = ml - a * my
print('mapping level = %.8f*y + %.5f' % (a, b))
print('calibration: 1700 ->', a * 1011 + b, '1800 ->', a * 886 + b)

# Track the thin line forward from the last clean point, 1920. The old level
# 0.5437 is trustworthy (the arrows have not separated yet); turn it into y.
def y_for_level(level):
    return (level - b) / a

start_year = 1920
start_y = y_for_level(0.5437)
print('start y 1920 =', round(start_y, 1))

path = {start_year: start_y}
prev = start_y
for year in range(1921, 2017):
    gs = groups_at(year)
    # Candidate groups: small vertical runs are the annual close; long runs
    # are high-low bars, and short groups far away are labels. Prefer a small
    # group within 90 px of the previous close, then the nearest group.
    small = [g for g in gs if 1 <= g[3] <= 14]
    cand = [g for g in small if abs(g[2] - prev) <= 90]
    if not cand:
        cand = [g for g in gs if abs(g[2] - prev) <= 120]
    if cand:
        # A tiny penalty keeps the tracker on a stable line when two nearby
        # antialiased fragments of the same stroke are present.
        g = min(cand, key=lambda q: abs(q[2] - prev) + 0.15 * q[3])
        prev = g[2]
    path[year] = prev

levels_out = {y: a * path[y] + b for y in sorted(path)}
print('2016 level', round(levels_out[2016], 5), 'y', round(path[2016], 1))
print('samples', {y: round(levels_out[y], 4) for y in (1929, 1932, 1950, 1980, 2000, 2008, 2016)})

# Overlay for visual inspection.
ov = im.copy()
px = ov.load()
for year in sorted(path):
    x = int(round(x_at(year)))
    y = int(round(path[year]))
    for dy in (-1, 0, 1):
        for dx in (-1, 0, 1):
            if 0 <= x + dx < W and 0 <= y + dy < H:
                px[x + dx, y + dy] = (0, 160, 255)
ov.save(OVERLAY)

json.dump({
    'source': SRC,
    'calibration': {'y1700': 1011, 'y1800': 886, 'a': a, 'b': b},
    'years': sorted(levels_out),
    'levels': [round(levels_out[y], 6) for y in sorted(levels_out)],
    'note': 'thin annual curve only; thick red and black forecast arrows excluded',
}, open(OUT, 'w'), indent=2)
print('wrote', OUT, 'and', OVERLAY)
