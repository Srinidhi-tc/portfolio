"""Field data for the StraboSpot iPad prototype: contours, elevations, spots and travel times.

  python scripts/sf-geology/field.py <cache>      (runs build.py first)

Travel times are estimates: a shortest path over OpenStreetMap roads at the speeds below,
then on foot off road. No live traffic, and road crossings are treated as junctions.
"""
import sys, os, heapq
HERE = os.path.dirname(os.path.abspath(__file__))
__file__ = os.path.join(HERE, 'build.py')
exec(open(__file__, encoding='utf8').read().split('# ---- check a point')[0])
import contourpy
from PIL import ImageDraw

SPEED = dict(drive=dict(hwy=80, main=30, mid=24, minor=18, off=4), hike=dict(hwy=0, main=4.5, mid=4.5, minor=4.5, off=3.5))  # km/h
UNIT_KM = 40075.0167 * math.cos(math.radians(LATC)) / K

def sample(px, py):
    X = px / K + X0; Y = py / K + Y0
    return M[np.clip(((Y * n - min(ys)) * 256).astype(int), 0, M.shape[0] - 1), np.clip(((X * n - min(xs)) * 256).astype(int), 0, M.shape[1] - 1)]
gx_, gy_ = np.meshgrid(np.arange(0, W + 1, 2.0), np.arange(0, H + 1, 2.0)); E = sample(gx_, gy_)
for _ in range(2):
    for ax in (0, 1): E = (np.roll(E, 1, ax) + 2 * E + np.roll(E, -1, ax)) / 4

# contours every 20 m, heavier every 100 m
cg = contourpy.contour_generator(gx_, gy_, E); thin = heavy = ''
for lv in range(20, 400, 20):
    for l in cg.lines(lv):
        if len(l) > 8:
            d = path(dp([tuple(q) for q in l], .25))
            if lv % 100: thin += d
            else: heavy += d
open(f'{A}/contours.svg', 'w', newline='\n').write(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} {H}" width="{W*2}" height="{H*2}" fill="none" stroke="#8A5A2B" stroke-linejoin="round"><path d="{thin}" stroke-opacity=".5" stroke-width=".5"/><path d="{heavy}" stroke-opacity=".85" stroke-width="1"/></svg>')

# cost grid, one cell per map unit
wet = np.zeros((H, W), bool)
for sub in re.findall(r'<path d="([^"]*)"/>', water):
    m = np.zeros((H, W), bool)
    for r in re.findall(r'M([^MZ]*)Z', sub):
        im = Image.new('1', (W, H)); ImageDraw.Draw(im).polygon([tuple(map(float, q.split(','))) for q in r.split('L')], fill=1); m ^= np.asarray(im)
    wet |= m
def times(mode, start):
    sp = SPEED[mode]; v = np.where(wet, 0.0, sp['off'])
    for k in ('minor', 'mid', 'main', 'hwy'):
        if not sp[k]: continue
        im = Image.new('1', (W, H)); dr = ImageDraw.Draw(im)
        for l in roads.get(k, []): dr.line([(a, b) for a, b in l], fill=1, width=1)
        v[np.asarray(im)] = sp[k]
    v = v.tolist(); T = [[1e9] * W for _ in range(H)]; L = [[0.0] * W for _ in range(H)]
    x, y = start; T[y][x] = 0; q = [(0.0, x, y)]
    nb = [(1, 0, 1), (-1, 0, 1), (0, 1, 1), (0, -1, 1), (1, 1, 2 ** .5), (1, -1, 2 ** .5), (-1, 1, 2 ** .5), (-1, -1, 2 ** .5)]
    while q:
        t, x, y = heapq.heappop(q)
        if t > T[y][x] or t > 75: continue
        for dx, dy, s in nb:
            a, b = x + dx, y + dy
            if 0 <= a < W and 0 <= b < H and v[b][a] > 0 and v[y][x] > 0:
                u = t + s * UNIT_KM / 2 * (1 / v[y][x] + 1 / v[b][a]) * 60
                if u < T[b][a]: T[b][a] = u; L[b][a] = L[y][x] + s * UNIT_KM; heapq.heappush(q, (u, a, b))
    return np.array(T), np.array(L)

def rock(q):
    h = [t for t in hit if inside(q, t[2])]; h.sort(key=lambda t: (t[0], -area(t[2]))); return h[-1][1] if h else None
def inside(q, r):
    c = False
    for i in range(len(r)):
        a, b = r[i - 1], r[i]
        if (a[1] > q[1]) != (b[1] > q[1]) and q[0] < (b[0] - a[0]) * (q[1] - a[1]) / (b[1] - a[1]) + a[0]: c = not c
    return c
SITES = [('Mount Davidson', 404, 138, 'ch'), ('Edgehill Heights', 380, 114, 'ch'), ('Red Rock Hill', 452, 97, 'ch'), ('Bernal Hill', 558, 113, 'ch'), ('Bayview Hill', 650, 258, 'ch'),
         ('McLaren Park', 534, 236, 'gs'), ('Twin Peaks', 430, 75, 'gs'), ('San Bruno Mountain, north slope', 477, 385, 'ss'), ('San Bruno Mountain, south slope', 520, 420, 'ss'),
         ('San Bruno Mountain, southwest ridge', 500, 440, 'ss'), ('Point San Bruno', 703, 570, 'ss'), ('Daly City', 340, 360, 'col'), ('Lake Merced', 268, 300, 'col'), ('Hunters Point', 700, 175, 'sp')]
# nearest through road to the state park entrance on Guadalupe Canyon Parkway
gate = pj(-122.4343, 37.6968)
start = min(((int(a), int(b)) for k in ('main', 'mid') for l in roads[k] for a, b in l if 0 < a < W - 1 and 0 < b < H - 1), key=lambda q: math.dist(q, gate))
print('start', start, 'gate', gate)
res_ = {m: times(m, start) for m in SPEED}
spots = []
for i, (name, x, y, want) in enumerate(SITES):
    got = rock((x, y)); assert got == want, (name, got)
    lon = (x / K + X0) * 360 - 180; lat = math.degrees(math.atan(math.sinh(math.pi * (1 - 2 * (y / K + Y0)))))
    s = dict(id=f'SF-{i+1:02d}', name=name, x=x, y=y, u=want, lat=round(lat, 4), lon=round(lon, 4), elev=int(round(float(sample(np.array(x), np.array(y))))), bearing=round(math.degrees(math.atan2(x - start[0], start[1] - y)) % 360))
    for m in SPEED:
        T, L = res_[m]; t = T[y, x]; s[m] = None if t > 75 else [round(float(t)), round(float(L[y, x]) * .621371, 1)]
    spots.append(s); print(s)
iso = {}
for m in SPEED:
    T = np.minimum(res_[m][0], 200)
    for _ in range(3):
        for ax in (0, 1): T = (np.roll(T, 1, ax) + 2 * T + np.roll(T, -1, ax)) / 4
    T[[0, -1], :] = 200; T[:, [0, -1]] = 200
    g = contourpy.contour_generator(np.arange(W) + .5, np.arange(H) + .5, T); iso[m] = {}
    for lv in (15, 30, 45):
        iso[m][lv] = ''.join(path(dp([tuple(q) for q in l], .45)[:-1], True) for l in g.lines(lv) if len(l) > 30)
        land = ~wet; print(m, lv, 'land reached %.0f%%' % (100 * ((res_[m][0] <= lv) & land).sum() / land.sum()), len(iso[m][lv]))
gr = 8; ex, ey = np.meshgrid(np.arange(0, W + 1, gr), np.arange(0, H + 1, gr))
json.dump(dict(spots=spots, start=dict(name='San Bruno Mountain', x=start[0], y=start[1]), iso=iso, elev=dict(step=gr, cols=ex.shape[1], z=np.rint(sample(ex, ey)).astype(int).ravel().tolist()),
          proj=dict(x0=X0, y0=Y0, k=K)), open(f'{ROOT}/src/data/sfField.json', 'w', newline='\n'), separators=(',', ':'))
print(os.path.getsize(f'{A}/contours.svg'), os.path.getsize(f'{ROOT}/src/data/sfField.json'))
x, y = pj(-122.4208, 37.6879); print('brief centre', x, y, float(sample(np.array(x), np.array(y))))
