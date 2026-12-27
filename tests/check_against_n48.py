"""Cross-check the tool's product rules (PSR_T, read from the agreement's Annex 3B) with Annexure-B of India's
Notification 48/2026-Customs (N.T.), read separately by tools/parse_n48.py into data/psr_n48.json.
usage: python3 -I tests/check_against_n48.py   (needs node)
"""
import json, pathlib, re, subprocess, sys

root = pathlib.Path(__file__).resolve().parent.parent
app = (root / 'tools' / 'app.js').read_text(encoding='utf-8')
cut = lambda a, b: app[app.index(a):app.index(b, app.index(a))]
js = cut('const PSR_T=[', 'function parseAlt') + 'console.log(JSON.stringify([PSR_T,JEW]))'
psr, jew = json.loads(subprocess.run(['node', '-e', js], capture_output=True, text=True, check=True).stdout)
tool, notes = {r[0]: r[1] for r in psr}, {r[0]: (r[2] if len(r) > 2 else '') for r in psr}

def norm(rule):
    r = re.sub(r'\s+', ' ', rule).strip()
    if r.startswith('Certified Oman/'): return 'GDB'
    if r.startswith('Melt and Pour'): return 'MP'
    r = re.sub(r'\(For silver bars.*', '', r)
    r = re.sub(r'CC except chapter ([\d &]+)', lambda m: 'CC-' + ','.join(re.findall(r'\d+', m[1])), r)
    r = re.sub(r'([\d.]+)\s*% VA', r'VA \1%', r)
    return re.sub(r'[\s%()]', '', r.replace(' or ', '|'))

seen, bad, split = set(), [], {'711311': [], '711319': []}
for code, desc, rule in json.load(open(root / 'data' / 'psr_n48.json', encoding='utf-8')):
    keys = re.findall(r'\d{4}-\d{4}|\d+', code)
    for k in keys:
        key = k.zfill(2) if code.startswith(('Chapter', 'ex Chapter')) else k.zfill(6) if len(k) == 5 else k
        if key in split:
            split[key].append((desc, float(re.fullmatch(r'CTSH\+VA([\d.]+)', norm(rule))[1]))); seen.add(key); continue
        seen.add(key)
        if tool.get(key) != norm(rule): bad.append((key, 'tool', tool.get(key), 'notification', norm(rule)))
        part = bool(re.search(r'\bex ' + ('Chapter ' if len(key) == 2 else '') + k.lstrip('0') + r'\b', code))
        if part != ('ex ' in notes.get(key, '')): bad.append((key, 'the "ex" (part only) mark differs'))
word = lambda s: sorted(re.findall(r'[a-z]+', s.lower()))
for key, fam in (('711311', 'JS'), ('711319', 'JG')):
    a, b = sorted((word(d), v) for d, v in split[key]), sorted((word(d), v) for d, v in jew[fam]['o'])
    if a != b: bad.append((key, a, b))
bad += [(k, 'in the tool, not in the notification') for k in tool if k not in seen]
print(f'{len(seen)} codes checked against Notification 48/2026, {len(bad)} differences')
for b in bad: print(' ', b)
sys.exit(1 if bad else 0)
