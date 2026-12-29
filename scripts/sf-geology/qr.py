"""Makes the QR code on the lecture slide: QR version 2, level L, byte mode (up to 32 characters).
  python scripts/sf-geology/qr.py https://strabospot.org src/data/straboQr.json"""
import sys, json
text = sys.argv[1].encode(); assert len(text) <= 32
N, DATA, EC = 25, 34, 10
exp = [1]
for _ in range(254): v = exp[-1] << 1; exp.append(v ^ 0x11D if v & 256 else v)
log = {v: i for i, v in enumerate(exp)}; mul = lambda a, b: 0 if not a or not b else exp[(log[a] + log[b]) % 255]
bits = '0100' + f'{len(text):08b}' + ''.join(f'{b:08b}' for b in text) + '0000'
bits = bits[:DATA * 8]; bits += '0' * (-len(bits) % 8)
cw = [int(bits[i:i + 8], 2) for i in range(0, len(bits), 8)]
while len(cw) < DATA: cw.append((0xEC, 0x11)[(len(cw) - (len(bits) // 8)) % 2])
gen = [1]
for i in range(EC):
    g = gen + [0]
    for j, c in enumerate(gen): g[j + 1] ^= mul(c, exp[i])
    gen = g
rem = cw + [0] * EC
for i in range(DATA):
    c = rem[i]
    if c:
        for j, q in enumerate(gen): rem[i + j] ^= mul(q, c)
code = cw + rem[DATA:]
for i in range(EC):  # syndromes must all be zero
    s = 0
    for c in code: s = mul(s, exp[i]) ^ c
    assert s == 0
M = [[None] * N for _ in range(N)]
def finder(r, c):
    for y in range(-1, 8):
        for x in range(-1, 8):
            if 0 <= r + y < N and 0 <= c + x < N: M[r + y][c + x] = int(0 <= y <= 6 and 0 <= x <= 6 and (y in (0, 6) or x in (0, 6) or (2 <= y <= 4 and 2 <= x <= 4)))
finder(0, 0); finder(0, N - 7); finder(N - 7, 0)
for i in range(8, N - 8): M[6][i] = M[i][6] = int(i % 2 == 0)
for y in range(-2, 3):
    for x in range(-2, 3): M[18 + y][18 + x] = int(max(abs(x), abs(y)) != 1)
F = [(8, i) for i in (0, 1, 2, 3, 4, 5, 7, 8)] + [(i, 8) for i in (7, 5, 4, 3, 2, 1, 0)]          # row, col of bits 14..0
F2 = [(N - 1 - i, 8) for i in range(7)] + [(8, N - 8 + i) for i in range(8)]
for r, c in F + F2: M[r][c] = 0
fixed = [[v is not None for v in r] for r in M]; fixed[N - 8][8] = True; M[N - 8][8] = 1
stream = ''.join(f'{c:08b}' for c in code) + '0' * 7; k = 0; col = N - 1; up = True
while col > 0:
    if col == 6: col -= 1
    for r in (range(N - 1, -1, -1) if up else range(N)):
        for c in (col, col - 1):
            if not fixed[r][c]: M[r][c] = int(stream[k]); k += 1
    col -= 2; up = not up
assert k == len(stream), (k, len(stream))
MASK = [lambda r, c: (r + c) % 2 == 0, lambda r, c: r % 2 == 0, lambda r, c: c % 3 == 0, lambda r, c: (r + c) % 3 == 0, lambda r, c: (r // 2 + c // 3) % 2 == 0,
        lambda r, c: r * c % 2 + r * c % 3 == 0, lambda r, c: (r * c % 2 + r * c % 3) % 2 == 0, lambda r, c: ((r + c) % 2 + r * c % 3) % 2 == 0]
def done(m):
    q = [[v ^ int(not fixed[r][c] and MASK[m](r, c)) for c, v in enumerate(row)] for r, row in enumerate(M)]
    d = 0b01000 | m; e = d << 10
    for i in range(14, 9, -1):
        if e >> i & 1: e ^= 0b10100110111 << (i - 10)
    f = ((d << 10) | e) ^ 0b101010000010010
    if m == 0: assert f'{f:015b}' == '111011111000100'
    for i in range(15):
        b = f >> (14 - i) & 1
        for r, c in (F[i], F2[i]): q[r][c] = b
    return q
def score(q):
    t = 0
    for g in (q, list(zip(*q))):
        for row in g:
            s = ''.join(map(str, row)); run = 1
            for a, b in zip(s, s[1:] + 'x'):
                if a == b: run += 1
                else: t += run - 2 if run >= 5 else 0; run = 1
            t += 40 * sum(s[i:i + 11] in ('10111010000', '00001011101') for i in range(N - 10))
    t += 3 * sum(q[r][c] == q[r + 1][c] == q[r][c + 1] == q[r + 1][c + 1] for r in range(N - 1) for c in range(N - 1))
    return t + 10 * int(abs(sum(map(sum, q)) * 20 / N / N - 10))
best = min((done(m) for m in range(8)), key=score)
json.dump(dict(text=sys.argv[1], rows=[''.join(map(str, r)) for r in best]), open(sys.argv[2], 'w', newline='\n'))
print('\n'.join(''.join('##' if v else '  ' for v in r) for r in best))
