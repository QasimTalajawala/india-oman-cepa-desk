"""Read every line of Oman's schedule (Annex 2B) from the PDF tables, for the codes the tool does not cover in detail.
usage: python3 -I tools/oman_all.py <annex2B_oman.pdf> data/oman_all.json   (about half a minute on four cores)
Each row is [8-digit code, official description, base rate, modality]. A base rate printed with a minimum charge (tobacco) is kept
as "100% with a minimum charge", because the wording wraps over several cells.
"""
import json, re, sys
from multiprocessing import Pool
import pdfplumber

cl = lambda s: re.sub(r'\s+', ' ', re.sub(r'<br>', ' ', s or '', flags=re.I)).strip()


def part(a):
    pdf, lo, hi = a
    rows = []
    with pdfplumber.open(pdf) as d:
        for i in range(lo, min(hi, len(d.pages))):
            pg = d.pages[i]
            for t in pg.extract_tables():
                for r in t:
                    c = [cl(x) for x in r if x is not None]
                    k = next((j for j, x in enumerate(c) if re.fullmatch(r'\d{7,8}', x)), None)
                    if k and len(c[k + 1:]) >= 2:
                        rest = c[k + 1:]
                        rows.append([int(c[k - 1]), c[k].zfill(8), ' '.join(rest[:-2]), rest[-2], rest[-1]])
            pg.close()
    return rows


def tidy(r):
    sno, code, desc, base, mod = r
    if not base:  # the rate was printed inside the description cell
        m = re.match(r'(.*?)\s+(\d+%)$', desc)
        desc, base = m.group(1), m.group(2)
    base = base.replace(' %', '%')
    if 'minimum' in base:
        base = mod = '100% with a minimum charge'
    desc = re.sub(r'^[\s\-–]+', '', desc).strip().rstrip('.,;: ')
    return [code, desc, base.rstrip('%') if re.fullmatch(r'\d+%', base) else base, mod]


if __name__ == '__main__':
    pdf, out = sys.argv[1:3]
    with pdfplumber.open(pdf) as d:
        n = len(d.pages)
    step = -(-n // 4)
    with Pool(4) as p:
        rows = [r for x in p.map(part, [(pdf, i, i + step) for i in range(0, n, step)]) for r in x]
    assert [r[0] for r in rows] == list(range(1, len(rows) + 1)), 'a serial number is missing'
    rows = [tidy(r) for r in rows]
    assert len({r[0] for r in rows}) == len(rows)
    open(out, 'w').write('[\n' + ',\n'.join(json.dumps(r, ensure_ascii=False) for r in rows) + '\n]\n')
    print(len(rows), 'lines')
