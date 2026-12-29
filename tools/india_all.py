"""Read every line of India's schedule (Annex 2A) from the PDF tables, for the codes the tool does not cover in detail.
usage: python3 -I tools/india_all.py <annex2A_india.pdf> data/india_all.json   (about a minute on four cores)
Each row is [8-digit code, official description, base rate, modality], in the order of the serial numbers in the annex.
"""
import json, pathlib, re, sys
from multiprocessing import Pool
import pdfplumber

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
from oman_all import part


def tidy(r):
    sno, code, desc, base, mod = r
    desc = re.sub(r'^[\s\-–]+', '', desc).strip()
    if re.fullmatch(r'[\d.]+', mod):  # the modality is printed once in a cell shared with the line above (marble, 6802.21)
        desc, base, mod = base, mod, None
    mod = mod and re.sub(r'^T ?E ?I$', 'TEI', mod)
    return [code, desc, re.sub(r'\.00$', '', base), mod and mod.replace(' %', '%')]


if __name__ == '__main__':
    pdf, out = sys.argv[1:3]
    with pdfplumber.open(pdf) as d:
        n = len(d.pages)
    step = 20
    with Pool(4) as p:
        rows = [r for x in p.map(part, [(pdf, i, i + step) for i in range(0, n, step)], chunksize=1) for r in x]
    want = list(range(1, len(rows) + 1))
    got = [r[0] for r in rows]
    if got != want:
        print('serial numbers out of order or missing:', sorted(set(range(1, max(got) + 1)) - set(got))[:40], [g for g in set(got) if got.count(g) > 1][:20])
    rows = [tidy(r) for r in rows]
    for i, r in enumerate(rows):
        if r[3] is None:
            assert rows[i - 1][0][:6] == r[0][:6]
            r[3] = rows[i - 1][3]
    assert all(r[2] and r[3] for r in rows)
    open(out, 'w').write('[\n' + ',\n'.join(json.dumps(r, ensure_ascii=False) for r in rows) + '\n]\n')
    print(len(rows), 'lines')
