"""Travel times from San Bruno Station (BART) for card 08, written to src/data/sfStation.json.

  python scripts/sf-geology/station.py <cache>

The station is just south of the drawn map, so the cache also needs OpenStreetMap tiles one row
further south (osm12 and osm_13). Same method and speeds as field.py. Touches no other output.
"""
import sys, os
HERE = os.path.dirname(os.path.abspath(__file__)); __file__ = os.path.join(HERE, 'build.py')
BUILD = open(__file__, encoding='utf8').read(); FIELD = open(os.path.join(HERE, 'field.py'), encoding='utf8').read()
cut = lambda s, a, z: s[s.index(a):s.index(z)]
BUILD = BUILD.replace('W, H = 1000, 620', 'W, H = 1000, 760').replace('- H / 2 / K', '- 620 / 2 / K')  # same map, extended south
exec(BUILD[:BUILD.index('# ---- rock units')]); exec(cut(BUILD, 'def collect(', 'def structure(')); exec(cut(BUILD, '# ---- water, roads', "svg = f'''"))
import heapq, contourpy
from PIL import ImageDraw
exec(cut(FIELD, 'SPEED = ', 'def sample(')); exec(cut(FIELD, '# cost grid', 'def rock('))
field = json.load(open(f'{ROOT}/src/data/sfField.json', encoding='utf8'))
station = pj(-122.4161, 37.6377)
start = min(((int(a), int(c)) for k in ('main', 'mid') for l in roads[k] for a, c in l if 0 < a < W - 1 and 0 < c < H - 1), key=lambda q: math.dist(q, station))
print('station', station, 'joins road at', start, 'km off', math.dist(station, start) * UNIT_KM)
res = {m: times(m, start) for m in SPEED}; out = []
for s in field['spots']:
    r = dict(id=s['id'], bearing=round(math.degrees(math.atan2(s['x'] - station[0], station[1] - s['y'])) % 360))
    for m in SPEED:
        t = res[m][0][s['y'], s['x']]; r[m] = None if t > 75 else [round(float(t)), round(float(res[m][1][s['y'], s['x']]) * .621371, 1)]
    out.append(r); print(s['name'], r)
iso = {}
for m in SPEED:
    T = np.minimum(res[m][0], 200)
    for _ in range(3):
        for ax in (0, 1): T = (np.roll(T, 1, ax) + 2 * T + np.roll(T, -1, ax)) / 4
    T[[0, -1], :] = 200; T[:, [0, -1]] = 200
    g = contourpy.contour_generator(np.arange(W) + .5, np.arange(H) + .5, T); land = ~wet[:620]
    iso[m] = {lv: ''.join(path(dp([tuple(q) for q in l], .45)[:-1], True) for l in g.lines(lv) if len(l) > 30) for lv in (15, 30, 45)}
    print(m, {lv: '%.0f%%' % (100 * ((res[m][0][:620] <= lv) & land).sum() / land.sum()) for lv in (15, 30, 45)})
json.dump(dict(start=dict(name='San Bruno Station', x=round(station[0], 1), y=round(station[1], 1)), spots=out, iso=iso), open(f'{ROOT}/src/data/sfStation.json', 'w', newline='\n'), separators=(',', ':'))
