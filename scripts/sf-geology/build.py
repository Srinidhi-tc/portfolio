"""Builds the San Francisco geologic map used by the StraboSpot case study.

  python scripts/sf-geology/fetch.py <cache>      (create the cache folder first)
  python scripts/sf-geology/build.py <cache>

Sources: Macrostrat (CC-BY 4.0) carrying USGS OFR 98-354, OFR 98-137 and MF-2337;
AWS Terrain Tiles for elevation; OpenStreetMap via OpenFreeMap / OpenMapTiles.
Every boundary comes from those sources. Nothing here is drawn by hand.
"""
import sys, os, glob, json, math, re, urllib.request, collections
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import mvt, numpy as np
from PIL import Image
D = sys.argv[1]
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
W, H = 1000, 620
LON0, LON1, LATC = -122.552, -122.308, 37.705
mx = lambda lon: (lon + 180) / 360
my = lambda lat: (1 - math.asinh(math.tan(math.radians(lat))) / math.pi) / 2
K = W / (mx(LON1) - mx(LON0)); X0 = mx(LON0); Y0 = my(LATC) - H / 2 / K
pj = lambda lon, lat: ((mx(lon) - X0) * K, (my(lat) - Y0) * K)

def group(p):
    n = (p['name'] or '').strip(); d = (p.get('descrip') or '')
    s = n if p['source_id'] != 38 or n != 'Franciscan Complex' else d.split(':')[0][:60]
    l = s.lower()
    if not n or l == 'water': return None
    if 'fault rocks' in l: return 'fr'
    if 'fill' in l and 'ravine' not in l or 'bay mud' in l: return 'fill'
    if 'colma' in l: return 'col'
    if 'merced' in l or 'marine and nonmarine sand' in l: return 'mer'
    if 'serpentin' in l or 'ultramafic' in l: return 'sp'
    if 'greenstone' in l or 'volcanic' in l: return 'gs'
    if 'chert' in l: return 'ch'
    if 'lange' in l or 'associated rocks' in l or 'metamorphic' in l or 'limestone' in l or 'undivided' in l or l == 'franciscan complex': return 'mel'
    if 'sandstone' in l or 'graywacke' in l: return 'ss'
    return 'surf'

def clip(pts, b, closed=True):
    x0, y0, x1, y1 = b
    for ax, lim, sg in ((0, x0, 1), (0, x1, -1), (1, y0, 1), (1, y1, -1)):
        o = []
        for i in range(len(pts)):
            a, c = pts[i - 1], pts[i]; ia = (a[ax] - lim) * sg >= 0; ic = (c[ax] - lim) * sg >= 0
            if ia != ic:
                t = (lim - a[ax]) / (c[ax] - a[ax]); o.append((a[0] + t * (c[0] - a[0]), a[1] + t * (c[1] - a[1])))
            if ic: o.append(c)
        pts = o
        if not pts: return []
    return pts

def clipline(pts, b):
    x0, y0, x1, y1 = b; out = []; cur = []
    for a, c in zip(pts, pts[1:]):
        t0, t1 = 0., 1.; dx, dy = c[0] - a[0], c[1] - a[1]; ok = True
        for p, q in ((-dx, a[0] - x0), (dx, x1 - a[0]), (-dy, a[1] - y0), (dy, y1 - a[1])):
            if p == 0:
                if q < 0: ok = False
            elif p < 0: t0 = max(t0, q / p)
            else: t1 = min(t1, q / p)
        if not ok or t0 > t1:
            if cur: out.append(cur); cur = []
            continue
        s = (a[0] + t0 * dx, a[1] + t0 * dy); e = (a[0] + t1 * dx, a[1] + t1 * dy)
        if t0 > 0 and cur: out.append(cur); cur = []
        if not cur: cur = [s]
        cur.append(e)
        if t1 < 1: out.append(cur); cur = []
    if cur: out.append(cur)
    return out

def dp(p, tol):
    if len(p) < 3: return p
    keep = {0, len(p) - 1}; st = [(0, len(p) - 1)]
    while st:
        i, j = st.pop(); ax, ay = p[i]; dx, dy = p[j][0] - ax, p[j][1] - ay; L = math.hypot(dx, dy); m = 0; k = -1
        for q in range(i + 1, j):
            d = abs((p[q][0] - ax) * dy - (p[q][1] - ay) * dx) / L if L else math.hypot(p[q][0] - ax, p[q][1] - ay)
            if d > m: m, k = d, q
        if m > tol: keep.add(k); st += [(i, k), (k, j)]
    return [p[i] for i in sorted(keep)]

area = lambda r: abs(sum(r[i - 1][0] * r[i][1] - r[i][0] * r[i - 1][1] for i in range(len(r)))) / 2
fmt = lambda v: ('%.1f' % v).rstrip('0').rstrip('.') if '.' in '%.1f' % v else '%.1f' % v
def path(p, z=False): return 'M' + 'L'.join(f'{fmt(x)},{fmt(y)}' for x, y in p) + ('Z' if z else '')

def merge(lines):
    """Join pieces that share an end point (tile seams)."""
    key = lambda q: (round(q[0] * 5), round(q[1] * 5)); lines = [l for l in lines if len(l) > 1]; ch = True
    while ch:
        ch = False; ends = {}
        for i, l in enumerate(lines):
            if l is None: continue
            for e in (0, -1):
                k = key(l[e]); j = ends.get(k)
                if j is not None and j != i and lines[j] is not None and lines[i] is not None:
                    a, b = lines[j], lines[i]
                    if key(a[0]) == k: a = a[::-1]
                    if key(a[-1]) != k: continue
                    if key(b[-1]) == k and key(b[0]) != k: b = b[::-1]
                    lines[j] = a + b[1:]; lines[i] = None; ch = True; break
                ends[k] = i
        lines = [l for l in lines if l]
    return lines

def tiles(prefix):
    for f in glob.glob(f'{D}/{prefix}_*.bin'):
        z, x, y = map(int, re.findall(r'_(\d+)_(\d+)_(\d+)\.bin', f)[0]); n = 2 ** z
        dec = mvt.decode(open(f, 'rb').read())
        def to(l, x=x, y=y, n=n):
            e = l['extent']; return lambda q: (((x + q[0] / e) / n - X0) * K, ((y + q[1] / e) / n - Y0) * K)
        box = ((x / n - X0) * K, (y / n - Y0) * K, ((x + 1) / n - X0) * K, ((y + 1) / n - Y0) * K)
        yield dec, to, box

VIEW = (-6, -6, W + 6, H + 6)
# ---- rock units: full polygons by map_id
meta = {}
for dec, to, box in tiles('rock'):
    for f in dec.get('units', {'features': []})['features']:
        p = f['props']
        if p['source_id'] in (38, 88, 90): meta[p['map_id']] = p
cache = f'{D}/polys.json'
if not os.path.exists(cache):
    ids = sorted(meta); feats = []
    for i in range(0, len(ids), 40):
        u = 'https://macrostrat.org/api/v2/geologic_units/map?format=geojson_bare&map_id=' + ','.join(map(str, ids[i:i + 40]))
        feats += json.load(urllib.request.urlopen(u, timeout=120))['features']
    json.dump(feats, open(cache, 'w'))
feats = json.load(open(cache))
units = collections.defaultdict(list); skipped = collections.Counter()
quad = pj(-122.5, 37.75)[1]
order = {38: 0, 90: 1, 88: 2}
raw = []; hit = []
for f in feats:
    p = f['properties']; m = meta.get(p['map_id'])
    if not m: continue
    g = group(m)
    if not g: skipped[m['name']] += 1; continue
    # MF-2337 is used only north of the 7.5' quad line, where OFR 98-354 stops
    b = (VIEW[0], VIEW[1], VIEW[2], quad) if m['source_id'] == 38 else (VIEW[0], quad, VIEW[2], VIEW[3])
    geo = f['geometry']; polys = geo['coordinates'] if geo['type'] == 'MultiPolygon' else [geo['coordinates']]
    for poly in polys:
        d = ''
        for k, ring in enumerate(poly):
            r = clip([pj(*c[:2]) for c in ring[:-1]], b)
            if len(r) < 3 or area(r) < (0.5 if k == 0 else 0.3):
                if k == 0: break
                continue
            if k == 0: hit.append((order[m['source_id']], g, r, m['name'], m['age']))
            r = dp(r + [r[0]], 0.28)[:-1]
            if len(r) > 2: d += path(r, True)
        if d: raw.append((order[m['source_id']], g, d))
raw.sort(key=lambda r: r[0])
under = collections.defaultdict(str); over = collections.defaultdict(str)
for o, g, d in raw: (under if o == 1 else over)[g] += d
# ---- structure lines
def collect(prefix, layer, sel, z=0.0):
    out = collections.defaultdict(list)
    for dec, to, box in tiles(prefix):
        l = dec.get(layer)
        if not l: continue
        t = to(l)
        for f in l['features']:
            k = sel(f)
            if k is None: continue
            for part in f['geom']:
                for c in clipline([t(q) for q in part], box):
                    if len(c) > 1: out[k].append(c)
    return out
def structure(f):
    p = f['props']; d = (p['descrip'] or '').lower(); t = p['type']
    if t in ('shoreline', 'contact'): return None
    c = 'concealed' if 'concealed' in d else 'approx' if 'approx' in d or 'inferred' in d or 'question' in d else 'certain'
    if 'fault' in t: return (p['source_id'], 'fault', c, p['name'])
    return (p['source_id'], 'syncline' if 'sync' in t else 'anticline', c, p['name'])
S = []
for (src, kind, c, name), ls in collect('rock', 'lines', structure).items():
    # small-scale state map only offshore, beyond the detailed quads
    b = (VIEW[0], VIEW[1], VIEW[2], quad) if src == 38 else (VIEW[0], quad, VIEW[2], VIEW[3])
    if src == 548: b = (VIEW[0], VIEW[1], pj(-122.5, 37.7)[0], VIEW[3])
    d = ''
    for l in merge(ls):
        for q in clipline(l, b):
            q = dp(q, 0.2)
            if sum(math.dist(a, b2) for a, b2 in zip(q, q[1:])) > 2.5: d += path(q)
    if d: S.append(dict(kind=kind, certainty=c, name=name, src=src, d=d))
# ---- water, roads
RC = {'motorway': 'hwy', 'trunk': 'hwy', 'primary': 'main', 'secondary': 'main', 'tertiary': 'mid', 'minor': 'minor'}
roads = collect('osm12', 'transportation', lambda f: None if f['props'].get('ramp') else RC.get(f['props'].get('class')))
rd = {k: ''.join(path(dp(q, 0.25)) for l in merge(v) for q in clipline(l, VIEW)) for k, v in roads.items()}
water = ''
for dec, to, box in tiles('osm_13'):
    l = dec.get('water')
    if not l: continue
    t = to(l); b = (box[0] - .4, box[1] - .4, box[2] + .4, box[3] + .4)
    b = (max(b[0], VIEW[0]), max(b[1], VIEW[1]), min(b[2], VIEW[2]), min(b[3], VIEW[3]))
    if b[0] >= b[2] or b[1] >= b[3]: continue
    for f in l['features']:
        if f['props'].get('intermittent') or f['props'].get('class') == 'swimming_pool': continue
        w = ''
        for r in f['geom']:
            r = clip([t(q) for q in r[:-1]], b)
            if len(r) > 2 and area(r) > 0.6: w += path(dp(r + [r[0]], 0.15)[:-1], True)
        if w: water += f'<path d="{w}"/>'  # one path per piece, so tile overlaps never cancel out
svg = f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} {H}" width="{W*2}" height="{H*2}" fill="none" stroke-linecap="round" stroke-linejoin="round">
<g fill="#CFE0EA" fill-rule="evenodd">{water}</g>
<path d="{rd.get('minor','')}" stroke="#5E5A52" stroke-opacity=".2" stroke-width=".45"/>
<path d="{rd.get('mid','')}" stroke="#5E5A52" stroke-opacity=".32" stroke-width=".7"/>
<path d="{rd.get('main','')}" stroke="#fff" stroke-opacity=".7" stroke-width="2"/><path d="{rd.get('main','')}" stroke="#77716A" stroke-opacity=".75" stroke-width=".9"/>
<path d="{rd.get('hwy','')}" stroke="#fff" stroke-width="3.4"/><path d="{rd.get('hwy','')}" stroke="#8B857C" stroke-width="1.9"/>
</svg>'''
A = f'{ROOT}/src/assets/sf-map'
open(f'{A}/streets.svg', 'w', encoding='utf8', newline='\n').write(svg)
# ---- hillshade from real elevation, as transparent black / white
fs = [(tuple(map(int, re.findall(r'_(\d+)_(\d+)_(\d+)\.bin', f)[0])), f) for f in glob.glob(f'{D}/dem_*')]
xs = [k[1] for k, _ in fs]; ys = [k[2] for k, _ in fs]; n = 2 ** 13
M = np.zeros(((max(ys) - min(ys) + 1) * 256, (max(xs) - min(xs) + 1) * 256))
for (z, x, y), f in fs:
    a = np.asarray(Image.open(f).convert('RGB')).astype(float); e = a[..., 0] * 256 + a[..., 1] + a[..., 2] / 256 - 32768
    j, i = (y - min(ys)) * 256, (x - min(xs)) * 256; M[j:j + 256, i:i + 256] = e
np.maximum(M, 0, out=M)
res = 40075016.7 * math.cos(math.radians(LATC)) / n / 256
for ax in (0, 1): M = (np.roll(M, 1, ax) + M * 2 + np.roll(M, -1, ax)) / 4  # soften survey noise
gy, gx = np.gradient(M, res); ze = 2.0
def shade(az, alt):
    az, alt = math.radians(az), math.radians(alt); lx, ly, lz = math.sin(az) * math.cos(alt), -math.cos(az) * math.cos(alt), math.sin(alt)
    return (-gx * ze * lx - gy * ze * ly + lz) / np.sqrt(1 + (gx * ze) ** 2 + (gy * ze) ** 2) / lz
s = .7 * shade(315, 45) + .3 * shade(270, 50) - 1
al = np.clip(np.where(s < 0, -s * .85, s * .6), 0, .62); rgba = np.zeros(M.shape + (4,), np.uint8)
rgba[..., :3] = np.where(s[..., None] > 0, 255, np.array([30, 34, 44])); rgba[..., 3] = al * 255
bx = [((X0) * n - min(xs)) * 256, (Y0 * n - min(ys)) * 256]; w = W / K * n * 256; h = H / K * n * 256
Image.fromarray(rgba).resize((1600, 992), Image.LANCZOS, box=(bx[0], bx[1], bx[0] + w, bx[1] + h)).save(f'{A}/hillshade.webp', quality=60, alpha_quality=35, method=4)
COLORS = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'palette.json')))
def layer(d): return ''.join(f'<path d="{v}" fill="{COLORS[k]}"/>' for k, v in d.items())
open(f'{A}/units.svg', 'w', encoding='utf8', newline='\n').write(
    f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} {H}" width="{W*2}" height="{H*2}" stroke="#4A463F" stroke-opacity=".6" stroke-width=".4" stroke-linejoin="round" fill-rule="evenodd">{layer(under)}{layer(over)}</svg>')
# only the bedrock units that the interface highlights ship as code
out = dict(units={k: over[k] for k in ('ch', 'gs', 'sp', 'ss', 'col')}, lines=S)
json.dump(out, open(f'{ROOT}/src/data/sfGeology.json', 'w', newline='\n'), separators=(',', ':'))
print('skipped', dict(skipped)); print({k: len(v) for k, v in over.items()}, 'under', {k: len(v) for k, v in under.items()})
print([(l['kind'], l['certainty'], l['name'], l['src'], len(l['d'])) for l in S]); print('roads', {k: len(v) for k, v in rd.items()}, 'water', len(water))
for f in (f'{ROOT}/src/data/sfGeology.json', f'{A}/units.svg', f'{A}/streets.svg', f'{A}/hillshade.webp'): print(os.path.getsize(f), f)
print('km', 21.49, 'elev max', M.max())
# ---- check a point: python build.py <cache> x,y x,y
def inside(q, r):
    c = False
    for i in range(len(r)):
        a, b = r[i - 1], r[i]
        if (a[1] > q[1]) != (b[1] > q[1]) and q[0] < (b[0] - a[0]) * (q[1] - a[1]) / (b[1] - a[1]) + a[0]: c = not c
    return c
for arg in sys.argv[2:]:
    q = tuple(map(float, arg.split(',')))
    h = [t for t in hit if inside(q, t[2])]; h.sort(key=lambda t: (t[0], -area(t[2])))
    X = q[0] / K + X0; Y = q[1] / K + Y0
    e = M[int((Y * n - min(ys)) * 256), int((X * n - min(xs)) * 256)]
    print(arg, h[-1][1::2] if h else None, 'lat %.4f lon %.4f elev %.0f m' % (math.degrees(math.atan(math.sinh(math.pi * (1 - 2 * Y)))), X * 360 - 180, e))
