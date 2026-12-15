"""Extract official schedule rows for the sample HS6 codes using pdfplumber tables.
usage: python3 -I extract.py <src_dir> <hs6_file> <out_json>
"""
import sys, re, json, pdfplumber

src, hs6file, outp = sys.argv[1:4]
HS6 = [l.strip() for l in open(hs6file) if l.strip()]
want = set(HS6)

def pages_for(txt):
    pages = open(txt, encoding='utf-8', errors='ignore').read().split('\f')
    hit = set()
    for i, p in enumerate(pages):
        for m in re.finditer(r'^\s*\d{1,5}\s+(\d{7,8})\s', p, re.M):
            c = m.group(1).zfill(8)
            if c[:6] in want:
                hit.add(i)
    return sorted(hit)

def clean(s):
    return re.sub(r'\s+', ' ', (s or '').replace('<Br>', ' ')).strip()

def extract(pdf, txt, side):
    rows = []
    pg = pages_for(txt)
    with pdfplumber.open(pdf) as doc:
        for i in pg:
            page = doc.pages[i]
            for t in page.extract_tables():
                for r in t:
                    cells = [clean(c) for c in r if c is not None]
                    if len(cells) < 4:
                        continue
                    # find code cell
                    idx = next((k for k, c in enumerate(cells) if re.fullmatch(r'\d{7,8}', c)), None)
                    if idx is None or idx == 0:
                        continue
                    code = cells[idx].zfill(8)
                    if code[:6] not in want:
                        continue
                    sno = cells[idx - 1]
                    rest = cells[idx + 1:]
                    if len(rest) < 2:
                        continue
                    mod = rest[-1]; mfn = rest[-2]; desc = ' '.join(rest[:-2])
                    rows.append(dict(side=side, sno=sno, hs8=code, desc=desc, mfn=mfn, mod=mod, page=i + 1))
    return rows

out = extract(f'{src}/annex2A_india.pdf', f'{src}/2A.txt', 'in') + extract(f'{src}/annex2B_oman.pdf', f'{src}/2B.txt', 'om')
# dedupe
seen = set(); res = []
for r in out:
    k = (r['side'], r['sno'], r['hs8'])
    if k in seen: continue
    seen.add(k); res.append(r)
json.dump(res, open(outp, 'w'), ensure_ascii=False, indent=0)
from collections import Counter
print(Counter(r['side'] for r in res))
for h in HS6:
    c = Counter(r['side'] for r in res if r['hs8'][:6] == h)
    if not c.get('in') or not c.get('om'):
        print('missing', h, dict(c))
