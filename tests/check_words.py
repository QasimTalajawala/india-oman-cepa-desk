"""Check data/words.txt: every HS code is in Oman's schedule, and no word points to two different codes.
usage: python3 -I tests/check_words.py
"""
import json, pathlib, re, sys

root = pathlib.Path(__file__).resolve().parent.parent
codes = [r[0] for r in json.load(open(root / 'data' / 'oman_all.json'))]
stem = lambda w: re.sub(r'(?<=[^s])s$', '', re.sub(r'ies$', 'y', w))
seen, bad, n = {}, [], 0
for line in (root / 'data' / 'words.txt').read_text().splitlines():
    if not line.strip() or line.startswith('#'):
        continue
    words, hs = line.split('>')
    for c in hs.split():
        if not re.fullmatch(r'\d{4}(\.\d{1,2}(\.\d{2})?)?', c) or not any(x.startswith(c.replace('.', '')) for x in codes):
            bad.append(('code not in the schedule', c, words[:40]))
    for w in words.split(','):
        n += 1
        k = ' '.join(stem(x) for x in re.split(r'[^a-z0-9]+', w.strip().lower()) if x)
        if seen.setdefault(k, hs) != hs:
            bad.append(('word listed twice', w.strip(), seen[k], hs))
print(f'{n} words checked, {len(bad)} problems')
for b in bad:
    print(' ', b)
sys.exit(1 if bad else 0)
