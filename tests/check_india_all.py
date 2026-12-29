"""Cross-check data/india_all.json (read from the PDF tables) in three ways.
1. against the annex text, which is a second, independent reading of the same pages
2. against data/sched.json, the detailed products
3. the notified rates: the year-1 rate worked out from the agreement (base rate and modality) against Notification 20/2026-Customs
usage: python3 -I tests/check_india_all.py <folder holding 2A.txt>
"""
import json, pathlib, re, sys

root = pathlib.Path(__file__).resolve().parent.parent
rows = json.load(open(root / 'data' / 'india_all.json'))
sched = json.load(open(root / 'data' / 'sched.json'))
N = json.load(open(root / 'data' / 'n20.json'))['rows']
lines = open(pathlib.Path(sys.argv[1]) / '2A.txt', encoding='utf-8', errors='replace').read().splitlines()
bad, at = [], {}
for n, l in enumerate(lines):
    m = re.match(r'\s*(\d+)\s+(\d{7,8})\b(.*)', l)
    if m:
        at[int(m.group(1))] = (n, m.group(2).zfill(8))
sq = lambda s: re.sub(r'[^a-z0-9.%/]', '', re.sub(r'(\d)\.00\b', r'\1', s).lower())
wrapped = 0
for i, (code, desc, base, mod) in enumerate(rows, 1):
    if i not in at or at[i][1] != code:
        bad.append((i, code, 'code', at.get(i))); continue
    n = at[i][0]
    if sq(lines[n]).endswith(sq(base + mod)):
        continue
    wrapped += 1  # a long rate or modality wraps over the lines around the code: every word of it must be there
    near = ' '.join(lines[max(0, n - 7):n + 8])
    words = re.findall(r'[A-Za-z0-9.%]+', re.sub(r'(\d)\.0+%', r'\1', base + ' ' + mod))
    hay = sq(near)
    miss = [w for w in words if sq(w) not in hay]
    if miss: bad.append((i, code, base, mod, 'not found near the line', miss))
num = {i: r for i, r in enumerate(rows, 1)}
for d in sched.values():
    for sno, code, desc, base, mod in d['in']:
        if num[sno][0] != code or num[sno][2] != base or num[sno][3] != mod: bad.append((sno, code, 'differs from sched.json', num[sno], base, mod))
print(f'{len(rows)} Indian lines checked against the annex ({wrapped} with wrapped wording), {len(bad)} problems')


def year1(b, m):
    if m.startswith('TEI'): return 0
    if 'moratorium' in m: return b
    if x := re.match(r'TEP over (\d+) years', m): return b - b / int(x[1])
    if x := re.match(r'TR of (\d+)% (?:over|phased in) (\d+) years', m): return b - b * int(x[1]) / 100 / int(x[2])
    if x := re.match(r'TRI of (\d+)%', m): return b * (1 - int(x[1]) / 100)
    if x := re.match(r'TRI up ?to ([\d.]+)%', m): return min(b, float(x[1]))
    if x := re.match(r'TR to (\d+) ?% (?:over|in) (\d+) years', m): return b - (b - int(x[1])) / int(x[2])


codes = {}
for r in rows: codes.setdefault(r[0], []).append(r)
same = diff = 0
for code, rs in codes.items():
    ns = N.get(code)
    if not ns:
        continue
    if any(r[3].startswith('EXC') for r in rs): bad.append((code, 'excluded in the annex but listed in the notification')); continue
    got = sorted({round(x[2] + (x[3] or 0), 2) for x in ns} | {round(x[2], 2) for x in ns})
    for r in rs:
        b = re.match(r'[\d.]+', r[2])
        e = year1(float(b[0]), r[3]) if b else 0
        if e is not None and any(abs(e - g) < .06 for g in got): same += 1
        else: diff += 1
print(f'{same} lines are notified at the rate worked out from the agreement, {diff} at another rate (India changed its normal duty after 2022, or the notification differs)')
if diff > 40: bad.append(('more differences than expected', diff))
for b in bad[:30]: print(' ', b)
sys.exit(1 if bad else 0)
