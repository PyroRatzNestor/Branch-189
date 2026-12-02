#!/usr/bin/env python3
"""Rebuild the Branch 189 site map and zone list from the Atlas GeoJSON layers.

Usage (from the repo root, Python 3.8+, no extra packages):
    python3 tools/build_site_map.py

Reads  docs/gis/*.geojson (Atlas exports, same file names)
Writes the inline SVG between the SITE-MAP markers in index.html
       assets/site-data.js  (zone list used by the wet-check zone log and the
                             ACC2 / ICD decoder register)
The asset table in the Site Map card is written by hand - update its counts
if the Atlas layers change (the script prints the new counts).
"""
import collections
import json
import math
import os
import re
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
GIS = os.path.join(ROOT, "docs", "gis")
INDEX = os.path.join(ROOT, "index.html")
SITE_DATA = os.path.join(ROOT, "assets", "site-data.js")
START, END = "<!-- SITE-MAP:START -->", "<!-- SITE-MAP:END -->"

W, PAD = 600, 40
HALO = 'paint-order="stroke" stroke="#fff" stroke-width="2.5" stroke-linejoin="round"'
STATION_LABELS = {  # Atlas "Asset ID" -> (label, dx, dy, anchor)
    "West Pump": ("West (Bixby 2)", -8, -12, "end"),
    "East Pump": ("East (Bixby 1)", 4, 16, "start"),
    "Site Controller": ("Hunter ACC2", 8, -9, "start"),
}


def layer(name):
    with open(os.path.join(GIS, name + ".geojson"), encoding="utf-8") as f:
        return json.load(f)["features"]


def esc(s):
    return str(s).replace("&", "&amp;").replace("<", "&lt;").replace(">", "&gt;").replace('"', " in.")


class Labels:
    """Greedy label placement so text doesn't overlap earlier labels."""

    def __init__(self):
        self.boxes = []

    def free(self, b):
        return not any(b[0] < c[2] and c[0] < b[2] and b[1] < c[3] and c[1] < b[3] for c in self.boxes)

    def place(self, x, y, text, fs=9):
        w, h = len(text) * fs * 0.62, fs
        for ax, ay, an in [(x + 5, y + 3, "start"), (x - 5, y + 3, "end"), (x, y - 6, "middle"), (x, y + 12, "middle"),
                           (x + 6, y - 5, "start"), (x - 6, y - 5, "end"), (x + 6, y + 11, "start"), (x - 6, y + 11, "end")]:
            left = ax if an == "start" else ax - w if an == "end" else ax - w / 2
            box = (left, ay - h, left + w, ay)
            if self.free(box):
                self.boxes.append(box)
                return ax, ay, an
        self.boxes.append((x + 5, y - 6, x + 5 + w, y + 3))
        return x + 5, y + 3, "start"


def build():
    rcv, iso = layer("Remote-Control-Valves"), layer("Isolation-Valves")
    qc, main, site = layer("Quick-Connect-Hose-Bib"), layer("Main-Line"), layer("Site-Control-Assets")
    lateral = layer("Lateral-Line")

    pts = [f["geometry"]["coordinates"] for f in rcv + iso + qc + site]
    pts += [c for f in main + lateral for c in f["geometry"]["coordinates"]]
    x0, x1 = min(p[0] for p in pts), max(p[0] for p in pts)
    y0, y1 = min(p[1] for p in pts), max(p[1] for p in pts)
    k = math.cos(math.radians((y0 + y1) / 2))
    s = (W - 2 * PAD) / ((x1 - x0) * k)
    H = round((y1 - y0) * s + 2 * PAD + 20)
    X = lambda p: round(PAD + (p[0] - x0) * k * s, 1)
    Y = lambda p: round(PAD + (y1 - p[1]) * s, 1)
    ft_px = (W - 2 * PAD) / ((x1 - x0) * k * 111320 * 3.28084)
    lab = Labels()

    o = [f'<svg viewBox="0 0 {W} {H}" role="img" aria-label="Branch 189 Atlas site map" style="width:100%;max-width:600px;display:block;margin:6px auto;background:#f8fafc;border:1px solid #ddd;border-radius:8px" font-family="Arial" font-size="9">']
    for f in main:
        o.append('<polyline fill="none" stroke="#2563eb" stroke-width="3" points="' + " ".join(f"{X(c)},{Y(c)}" for c in f["geometry"]["coordinates"]) + '"/>')
    for f in lateral:
        o.append('<polyline fill="none" stroke="#60a5fa" stroke-width="1.5" stroke-dasharray="4 3" points="' + " ".join(f"{X(c)},{Y(c)}" for c in f["geometry"]["coordinates"]) + '"/>')
    for f in qc:
        c = f["geometry"]["coordinates"]
        o.append(f'<circle cx="{X(c)}" cy="{Y(c)}" r="3" fill="#7c3aed"/>')

    for f in site:
        a = f["properties"].get("Asset ID", "")
        c = f["geometry"]["coordinates"]
        x, y = X(c), Y(c)
        text, dx, dy, an = STATION_LABELS.get(a, (a, 8, -9, "start"))
        w = len(text) * 6.2
        left = x + dx if an == "start" else x + dx - w
        lab.boxes += [(left, y + dy - 10, left + w, y + dy), (x - 6, y - 6, x + 6, y + 6)]
        shape = (f'<rect x="{x-5}" y="{y-5}" width="10" height="10" fill="#111"/>' if f["properties"].get("Asset Type") == "Irrigation Controller"
                 else f'<circle cx="{x}" cy="{y}" r="6" fill="#111" stroke="#fde047" stroke-width="2"/>')
        o.append(shape + f'<text x="{x+dx}" y="{y+dy}" text-anchor="{an}" font-weight="bold" font-size="10" {HALO}>{esc(text)}</text>')

    # Isolation valves are numbered I1.. north to south, then west to east.
    iso = sorted(iso, key=lambda f: (-round(f["geometry"]["coordinates"][1], 4), f["geometry"]["coordinates"][0]))
    for i, f in enumerate(iso, 1):
        c = f["geometry"]["coordinates"]
        x, y = X(c), Y(c)
        tx, ty, an = lab.place(x, y, f"I{i}", 8)
        o.append(f'<path d="M{x},{y-5} L{x+4.5},{y+3} L{x-4.5},{y+3}Z" fill="#dc2626"><title>Isolation valve I{i}</title></path>'
                 f'<text x="{tx}" y="{ty}" text-anchor="{an}" fill="#b91c1c" font-size="8" {HALO}>I{i}</text>')

    zones, unknown = [], 0
    for f in rcv:
        p, c = f["properties"], f["geometry"]["coordinates"]
        x, y = X(c), Y(c)
        z, vtype, size = p.get("Zone Number", ""), p.get("Valve Type", ""), p.get("Valve Size", "")
        if not z or z == "Unknown":
            unknown += 1
            z, col, tip = f"U{unknown}", "#f59e0b", f"Unlabeled valve U{unknown} – zone/size/type unknown"
        else:
            col = "#16a34a" if vtype == "Hunter ICV" else "#0d9488"
            tip = f"Zone {z} – {size} {vtype}"
        zones.append({"n": z, "type": vtype, "size": size.replace('"', " in."), "lon": c[0], "lat": c[1]})
        tx, ty, an = lab.place(x, y, z)
        o.append(f'<rect x="{x-3.5}" y="{y-3.5}" width="7" height="7" fill="{col}" stroke="#fff" stroke-width=".8"><title>{esc(tip)}</title></rect>'
                 f'<text x="{tx}" y="{ty}" text-anchor="{an}" font-weight="bold" fill="#14532d" {HALO}>{z}</text>')

    bar = 100 * ft_px
    o.append(f'<text x="{W-12}" y="18" text-anchor="end" font-weight="bold" font-size="12">N ↑</text>')
    o.append(f'<line x1="12" y1="{H-14}" x2="{12+bar:.1f}" y2="{H-14}" stroke="#333" stroke-width="2"/><text x="{16+bar:.1f}" y="{H-11}" fill="#555">100 ft · from Atlas GIS (approx.)</text></svg>')

    zones.sort(key=lambda z: (z["n"].startswith("U"), int(re.sub(r"\D", "", z["n"]) or 0)))
    for z in zones:
        if z["n"].startswith("U"):
            z["a"] = f"Unlabeled valve {z['n']} – confirm zone #"
        else:
            kind = "drip zone kit" if z["type"] == "Hunter ICZ" else "valve"
            z["a"] = f"{z['type']} {z['size']} {kind} (Atlas)"
    counts = {
        "zoneValves": len(rcv), "unlabeledValves": unknown, "isolationValves": len(iso), "quickCouplers": len(qc),
        "mainlineSegments": len(main), "mainlineFt": round(sum(float(f["properties"].get("Length") or 0) for f in main)),
        "lateralSegments": len(lateral), "valveTypes": dict(collections.Counter(f"{z['type']} {z['size']}".strip() for z in zones)),
    }
    return "\n".join(o), zones, counts


def main():
    svg, zones, counts = build()
    with open(INDEX, encoding="utf-8") as f:
        html = f.read()
    if html.count(START) != 1 or html.count(END) != 1:
        sys.exit(f"index.html must contain exactly one {START} and one {END}")
    a, b = html.index(START) + len(START), html.index(END)
    html = html[:a] + "\n" + svg + "\n" + html[b:]
    with open(INDEX, "w", encoding="utf-8") as f:
        f.write(html)
    data = {"zones": [{k: z[k] for k in ("n", "a", "type", "size")} for z in zones], "counts": counts}
    with open(SITE_DATA, "w", encoding="utf-8") as f:
        f.write("// Generated by tools/build_site_map.py from docs/gis/*.geojson - do not edit by hand.\n")
        f.write("window.B189_SITE = " + json.dumps(data, ensure_ascii=False, indent=1) + ";\n")
    print(json.dumps(counts, indent=1))


if __name__ == "__main__":
    main()
