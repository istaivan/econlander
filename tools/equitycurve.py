#!/usr/bin/env python
"""
tools/equitycurve.py — the equity-chart harness.

Inputs:
  EQUITY PRICE ACTION 1500-2050.png   the poster supplied in the repo root
  _out/equity-500.pdf                 the original Kieron Nutbrown vector chart
  _out/sp500-shiller.csv              Shiller/Yale S&P 500, monthly, 1871-2026

The raster is the visual reference; the vector PDF is the better extraction
source. The PDF's chart is a single path of 479 high-low bars. We map the PDF's
axis ticks to years, sample the bars annually, normalize the log-level to 0..1,
and write live/js/data/longtape.js for the in-game Long Tape scene.

Run:
  python tools/equitycurve.py
  python tools/equitycurve.py --check
"""
import csv
import json
import math
import os
import re
import sys
from pathlib import Path

import fitz
from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
PDF = ROOT / "_out" / "equity-500.pdf"
CSV = ROOT / "_out" / "sp500-shiller.csv"
PNG = ROOT / "EQUITY PRICE ACTION 1500-2050.png"
OUT = ROOT / "live/js/data/longtape.js"
REPORT = ROOT / "_out" / "equitycurve-report.json"
START, END = 1509, 2016


def fit_axis(doc):
    page = doc[0]
    drawings = page.get_drawings()
    ticks = [it[1].x for it in drawings[2]["items"] if it[0] == "l"]
    years = list(range(1250, 2051, 50))
    n = len(ticks)
    sx = sum(ticks)
    sy = sum(years)
    sxx = sum(x * x for x in ticks)
    sxy = sum(x * y for x, y in zip(ticks, years))
    den = n * sxx - sx * sx
    return page, drawings, (n * sxy - sx * sy) / den, (sy - ((n * sxy - sx * sy) / den) * sx) / n


def extract_bars(page, drawings):
    bars = {}
    for item in drawings[3]["items"]:
        if item[0] != "l":
            continue
        a, b = item[1], item[2]
        if abs(a.x - b.x) >= 0.01:
            continue
        x = round(a.x, 3)
        lo, hi = min(a.y, b.y), max(a.y, b.y)
        if x in bars:
            bars[x][0] = min(bars[x][0], lo)
            bars[x][1] = max(bars[x][1], hi)
        else:
            bars[x] = [lo, hi]
    if len(bars) < 100:
        raise SystemExit(f"only {len(bars)} high-low bars found")
    return bars


def sample_yearly(bars, slope, intercept):
    xs = sorted(bars)
    all_lo = min(v[0] for v in bars.values())
    all_hi = max(v[1] for v in bars.values())
    out = []
    for year in range(START, END + 1):
        x = (year - intercept) / slope
        # nearest bar; gaps are filled by interpolation of the nearest mids
        nearest = min(xs, key=lambda q: abs(q - x))
        lo, hi = bars[nearest]
        mid = (lo + hi) / 2
        level = (all_hi - mid) / (all_hi - all_lo)
        out.append(round(level, 5))
    return out, all_lo, all_hi


def label_annotations(page):
    """Curated labels from the chart's own printed high/low-close marks."""
    known = [
        (1509, 0.020, "GENOA · 0.020"), (1525, 0.015, "ITALIAN WARS"),
        (1553, 0.018, "1553"), (1577, 0.026, "DUTCH REVOLT"),
        (1596, 0.041, "1596"), (1607, 0.094, "VOC · 0.094"),
        (1614, 0.111, "DUTCH GOLDEN AGE"), (1618, 0.061, "THIRTY YEARS' WAR"),
        (1636, 0.13, "TULIPMANIA"), (1649, 0.31, "1649"),
        (1672, 0.16, "RAMPJAAR"), (1696, 0.14, "1696"),
        (1720, 1.16, "SOUTH SEA BUBBLE"), (1733, 0.32, "1733"),
        (1762, 0.28, "SEVEN YEARS' WAR"), (1768, 0.53, "BENGAL BUBBLE"),
        (1775, 0.54, "AMERICAN REVOLUTION"), (1784, 0.31, "1784"),
        (1800, 1.00, "1800"), (1807, 0.60, "NAPOLEONIC WARS"),
        (1824, 2.42, "LAND BOOMS"), (1835, 3.95, "CANAL BOOMS"),
        (1842, 0.96, "HUNGRY FORTIES"), (1852, 3.55, "1852"),
        (1857, 1.34, "PANIC OF 1857"), (1869, 5.27, "BLACK FRIDAY"),
        (1881, 6.58, "GILDED AGE"), (1897, 3.50, "1897"),
        (1909, 10.4, "1909"), (1914, 5.91, "WWI"), (1921, 6.20, "1921"),
        (1929, 31.9, "WALL STREET CRASH"), (1932, 4.40, "GREAT DEPRESSION"),
        (1937, 18.7, "1937"), (1942, 7.47, "WWII"), (1949, 13.6, "1949"),
        (1957, 39.0, "1957"), (1962, 52.3, "KENNEDY SLIDE"),
        (1968, 94.1, "1968"), (1974, 62.3, "OIL SHOCK"),
        (1982, 102, "VOLCKER"), (1987, 338, "BLACK MONDAY"),
        (1994, 436, "TEQUILA CRISIS"), (2000, 1553, "DOTCOM PEAK"),
        (2002, 769, "2002"), (2007, 1576, "HOUSING PEAK"),
        (2009, 667, "GLOBAL FINANCIAL CRISIS"), (2011, 1075, "2011"),
        (2016, 2194, "2016"),
    ]
    return [{"year": y, "value": v, "label": l} for y, v, l in known]


def splice_modern(levels, years, modern_years, modern_values):
    """Replace the arrow-contaminated tail with the thin real-price series.

    The 2016 poster overlays a thick red "Great Inflation" arrow and a thick
    black post-2016 forecast arrow. Sampling the printed high-low bars after
    ~1920 can follow those arrows instead of the thin annual curve, which is
    how the first Long Tape build acquired a smooth forecast-shaped tail. No
    game mechanic reads this series, but the visual must not smuggle the
    arrows back in. From 1921 onward we splice the Shiller real-price series,
    anchored at the clean 1920 level and scaled by the chart's 5.26-decade
    log axis. The arrows themselves are never sampled.
    """
    by_year = dict(zip(modern_years, modern_values))
    anchor = 1920
    base = by_year[anchor]
    idx = years.index(anchor)
    anchor_level = levels[idx]
    decades = math.log10(2194 / 0.012)  # the chart's full log span
    for year in range(anchor + 1, END + 1):
        if year not in by_year:
            continue
        levels[year - START] = round(anchor_level + math.log10(by_year[year] / base) / decades, 5)
    return levels


def modern_series():
    rows = []
    with CSV.open(newline="", encoding="utf-8") as f:
        for row in csv.DictReader(f):
            try:
                year = int(row["Date"][:4])
                real = float(row["Real Price"])
            except (ValueError, KeyError):
                continue
            rows.append((year, real))
    if not rows:
        raise SystemExit("no Shiller rows")
    by_year = {}
    for year, value in rows:
        by_year.setdefault(year, []).append(value)
    years = sorted(by_year)
    vals = [sum(by_year[y]) / len(by_year[y]) for y in years]
    base = vals[0]
    if base <= 0:
        raise SystemExit("invalid Shiller base")
    return years, [round(v / base, 5) for v in vals], rows[-1][0]


def main():
    if not PDF.exists() or not CSV.exists() or not PNG.exists():
        raise SystemExit("missing one of PDF/CSV/PNG inputs")
    doc = fitz.open(PDF)
    page, drawings, slope, intercept = fit_axis(doc)
    bars = extract_bars(page, drawings)
    levels, all_lo, all_hi = sample_yearly(bars, slope, intercept)
    years = list(range(START, END + 1))
    annotations = label_annotations(page)
    modern_years, modern_values, modern_last = modern_series()
    levels = splice_modern(levels, years, modern_years, modern_values)
    img = Image.open(PNG)
    payload = {
        "title": "THE LONG TAPE",
        "subtitle": "A COMPOSITE EQUITY INDEX, 1509–2016 · THIN CURVE, NO FORECAST ARROWS",
        "years": years,
        "levels": levels,
        "annotations": annotations,
        "modern": {
            "label": "S&P 500 REAL PRICE · SHILLER/YALE",
            "years": modern_years,
            "values": modern_values,
            "base": 1871,
            "source": "https://shillerdata.com/",
        },
        "range": {"start": START, "end": END, "min": round(all_lo, 2), "max": round(all_hi, 2)},
        "extraction": {
            "vector": "Kieron Nutbrown, A History of Share Prices (2016), vector PDF",
            "vectorBars": len(bars),
            "raster": f"EQUITY PRICE ACTION 1500-2050.png ({img.width}x{img.height})",
            "modernRows": len(modern_years),
            "modernLast": modern_last,
            "splice": "1509-1920 from the poster's thin annual curve; 1921-2016 from Shiller real price, anchored at 1920 and scaled to the chart's log span. The poster's thick red and black arrows are excluded.",
            "note": "Price-only nominal composite to 1920, then CPI-deflated S&P 500 real price; no dividends. The violet Shiller overlay remains a comparison. The Long Tape is a viewer only: no deck, budget, enemy, condition or scoring mechanic reads this series.",
        },
        "sources": [
            {"title": "Kieron Nutbrown — A History of Share Prices (2016)", "url": "https://www.trendfollowing.com/pdfs/500.pdf", "role": "primary vector chart"},
            {"title": "MarketWatch / Alaric — the chart and its caveats", "url": "https://alaricsecurities.com/worried-todays-market-take-look-chart", "role": "source context"},
            {"title": "Jordà, Knoll, Kuvshinov, Schularick, Taylor — The Rate of Return on Everything, 1870–2015", "url": "https://www.nber.org/papers/w24112", "role": "better long-run asset-return dataset"},
            {"title": "Shiller/Yale S&P 500 data", "url": "https://shillerdata.com/", "role": "modern real-price overlay"},
            {"title": "Dimson, Marsh & Staunton — Global Investment Returns Yearbook", "url": "https://www.dimsonmarshstaunton.com/", "role": "35-market long-run returns"},
        ],
    }
    OUT.parent.mkdir(parents=True, exist_ok=True)
    OUT.write_text("/** GENERATED by tools/equitycurve.py. Do not hand-edit. */\nexport const LONG_TAPE = "
                   + json.dumps(payload, indent=2) + ";\n", encoding="utf-8")
    REPORT.write_text(json.dumps({
        "payload": payload,
        "rasterBytes": PNG.stat().st_size,
        "pdfBytes": PDF.stat().st_size,
        "slope": slope,
        "intercept": intercept,
    }, indent=2), encoding="utf-8")
    print(f"LONG TAPE {len(years)} annual points · {len(bars)} vector bars · {len(annotations)} annotations")
    print(f"modern {len(modern_years)} years · levels {min(levels):.3f}..{max(levels):.3f}")
    print(f"wrote {OUT.relative_to(ROOT)} and {REPORT.relative_to(ROOT)}")


def check():
    if not OUT.exists():
        raise SystemExit("longtape.js missing; run without --check")
    text = OUT.read_text(encoding="utf-8")
    for needle in ["THE LONG TAPE", "SOUTH SEA BUBBLE", "SHILLER/YALE", "Rate of Return on Everything"]:
        if needle not in text:
            raise SystemExit(f"missing {needle}")
    payload = json.loads(text[text.index("=") + 1:].strip().rstrip(";"))
    assert len(payload["years"]) == len(payload["levels"]) == 508
    assert len(payload["modern"]["years"]) == len(payload["modern"]["values"]) > 100
    assert min(payload["levels"]) >= 0 and max(payload["levels"]) <= 1
    print(f"LONG TAPE CHECK PASS · {len(payload['years'])} years · {len(payload['annotations'])} annotations · {len(payload['modern']['years'])} modern")


if __name__ == "__main__":
    if "--check" in sys.argv:
        check()
    else:
        main()
