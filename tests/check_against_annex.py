"""Cross-check every national line in data/sched.json against the annex text (a second, independent reading of the PDFs).
usage: python3 -I tests/check_against_annex.py <sources dir made by tools/fetch_sources.sh>
For each India line, the S.No and 8-digit code must appear on one line of 2A.txt with the base rate and the modality nearby;
for each Oman line, the 8-digit code must appear in 2B.txt with its base rate and staging.
"""
import json, pathlib, re, sys

root = pathlib.Path(__file__).resolve().parent.parent
src = pathlib.Path(sys.argv[1] if len(sys.argv) > 1 else 'sources')
sched = json.load(open(root / 'data' / 'sched.json'))
A = open(src / '2A.txt', encoding='utf-8', errors='replace').read().splitlines()
B = open(src / '2B.txt', encoding='utf-8', errors='replace').read().splitlines()
norm = lambda s: re.sub(r'\s+', ' ', s).strip()
idxA, idxB = {}, {}
for i, l in enumerate(A):
    m = re.match(r'\s*(\d+)\s+(\d{7,8})\b', l)
    if m: idxA.setdefault((int(m.group(1)), m.group(2).zfill(8)), i)
for i, l in enumerate(B):
    m = re.match(r'\s*(\d+)\s+(\d{7,8})\b', l)
    if m: idxB.setdefault(m.group(2).zfill(8), []).append(i)
bad, n = [], 0
for h, d in sched.items():
    for sno, h8, desc, mfn, mod in d['in']:
        n += 1
        i = idxA.get((sno, h8))
        if i is None:
            bad.append(('India line not found', sno, h8)); continue
        win = norm(' '.join(A[max(0, i - 3):i + 4])).replace('T EI', 'TEI')
        if re.sub(r'\.0+$', '', mfn.split('%')[0].split(' ')[0]) not in win: bad.append(('India base rate', sno, h8, mfn))
        if mod.split()[0][:3] not in win: bad.append(('India modality', sno, h8, mod))
    for h8, desc, mfn, mod in d['om']:
        n += 1
        ok = any((mfn in norm(' '.join(B[max(0, i - 2):i + 3]))) and (mod in norm(' '.join(B[max(0, i - 2):i + 3]))) for i in idxB.get(h8, []))
        if not ok: bad.append(('Oman line', h8, mfn, mod))
print(f'{n} national lines checked, {len(bad)} problems')
for b in bad[:50]: print(' ', b)
sys.exit(1 if bad else 0)
