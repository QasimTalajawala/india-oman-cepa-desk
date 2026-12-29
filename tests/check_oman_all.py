"""Cross-check data/oman_all.json (read from the PDF tables) against the annex text (a second, independent reading).
usage: python3 -I tests/check_oman_all.py <folder holding 2B.txt>
"""
import collections, json, pathlib, re, sys

root = pathlib.Path(__file__).resolve().parent.parent
rows = json.load(open(root / 'data' / 'oman_all.json'))
sched = json.load(open(root / 'data' / 'sched.json'))
text, at = {}, {}
lines = open(pathlib.Path(sys.argv[1]) / '2B.txt', encoding='utf-8', errors='replace').read().splitlines()
for n, l in enumerate(lines):
    m = re.match(r'\s*(\d+)\s+(\d{7,8})\b(.*)', l)
    if m:
        at[int(m.group(1))] = n
        text[int(m.group(1))] = (m.group(2).zfill(8), re.sub(r'\s+', ' ', m.group(3)).replace(' %', '%').strip())
bad, wrapped = [], 0
for i, (code, desc, base, mod) in enumerate(rows, 1):
    t = text.get(i)
    if not t or t[0] != code:
        bad.append((i, code, 'code', t)); continue
    if 'minimum' in base:
        wrapped += 1
        near = ' '.join(lines[max(0, at[i] - 4):at[i] + 5])  # the wording wraps over the lines around the code
        if code[:2] != '24' or '100%' not in near or 'minimum' not in near: bad.append((i, code, 'minimum charge not found'))
        continue
    want = f'{base}% {mod}' if base.isdigit() else f'{base} {mod}'
    if not t[1].endswith(want):
        bad.append((i, code, want, t[1][-60:]))
by = {r[0]: r for r in rows}
for d in sched.values():
    for code, _, base, mod in d['om']:
        if by[code][2:] != [base, mod]: bad.append((code, 'differs from sched.json'))
print(f'{len(rows)} Omani lines checked ({wrapped} tobacco lines with a minimum charge), {len(bad)} problems', dict(collections.Counter(r[3] for r in rows)))
for b in bad[:30]: print(' ', b)
sys.exit(1 if bad or len(rows) != len(text) else 0)
