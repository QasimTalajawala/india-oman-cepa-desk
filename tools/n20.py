"""Read Notification No. 20/2026-Customs (India's CEPA rates from 1 June 2026) into data/n20.json.

usage: pdftotext -layout <notification.pdf> n20.txt
       python3 -I tools/n20.py n20.txt data/n20.json

Table I gives the basic customs duty (BCD) for each tariff item, Table II the BCD and the agriculture
infrastructure and development cess (AIDC), Table III the tariff-rate quotas with their in-quota rates.
A tariff item can have several rows (different goods under one code); all are kept, in order.
Table III is short and laid out irregularly, so it is transcribed below and checked by hand against the page.
"""
import json, re, sys

src, out_path = sys.argv[1], sys.argv[2]
lines = open(src, encoding='utf-8', errors='replace').read().splitlines()
find = lambda s: next(i for i, l in enumerate(lines) if l.strip() == s)
t2, t3 = find('TABLE II'), find('TABLE III')
rows = {}


def add(item, sno, desc, bcd, aidc, table, quota=None, cond=None):
    rows.setdefault(item, []).append([sno, desc, bcd, aidc, table, quota, cond])


def parse(a, b, pat, table):
    """Each row has one line with its S.No, code and rate; a long description wraps onto the lines around it.
    A run of wrapped lines between two rows is split at a blank line, else shared half and half."""
    L = [l for l in lines[a:b] if 'taxguru' not in l]
    hits = [(i, pat.match(l)) for i, l in enumerate(L)]
    idx = [i for i, m in hits if m]
    frag = {i: ([], []) for i in idx}
    for k in range(len(idx) + 1):
        lo = idx[k - 1] + 1 if k else 0
        hi = idx[k] if k < len(idx) else len(L)
        run = L[lo:hi]
        if k == 0 or k == len(idx):
            continue
        cut = next((j for j, l in enumerate(run) if not l.strip()), None)
        if cut is None:  # no blank line: share the run, giving an odd line to the row whose own line has no text
            n = len(run)
            cut = n // 2 if not (hits[idx[k]][1].group(3) or '').strip() else n - n // 2
        prev, nxt = run[:cut], run[cut:]
        frag[idx[k - 1]][1].extend(x for x in prev if x.strip())
        frag[idx[k]][0].extend(x for x in nxt if x.strip())
    seen = []
    for i in idx:
        g = hits[i][1].groups()
        sno, desc = int(g[0]), g[2] or ''
        before, after = frag[i]
        codes = re.findall(r'\b\d{8}\b', ' '.join(before + [L[i]]))
        text = ' '.join([re.sub(r'\b\d{8}\b|\bor\b', ' ', x) for x in before] + [desc] + after)
        text = re.sub(r'\s+', ' ', text).strip()
        for c in dict.fromkeys(codes):
            if table == 'I':
                add(c, sno, text, float(g[3]), None, 'I')
            else:
                add(c, sno, text, float(g[3]), float(g[4]), 'II')
        seen.append(sno)
    return seen


r1 = re.compile(r'^\s*(\d{1,5})\s+(\d{8})?(?:\s+or)?\s*(.*?)\s{2,}([\d.]+)\s*$')
r2 = re.compile(r'^\s*(\d{1,4})\s+(\d{8})?\s*(.*?)\s{2,}([\d.]+)\s+([\d.]+)\s*$')
seen1 = parse(0, t2, r1, 'I')
seen2 = parse(t2, t3, r2, 'II')

T3 = [  # S.No, tariff items, quota, in-quota BCD %, in-quota AIDC %, condition
    (1, '08041010', 'Up to 2,000 tonnes', 0, 0, ''), (2, '08041090', 'Up to 2,000 tonnes', 0, 0, ''),
    (3, '25151210', '100 KT', 5, 20, 'Goods with CIF value greater or equal to USD 150 per MT'),
    (4, '25151220', '1.5 million sq mtr', 5, 20, 'Goods with CIF value greater or equal to USD 25 per sq mtr'),
    (5, '29053100', '150 KT', 4.5, 0, ''), (6, '38170011', '10,49,000 KGS', 6.75, 0, ''), (7, '38170019', 'NIL', 6.75, 0, ''),
    (8, '39011010 39011020 39011090 39012000 39014010 39014090 39019000', '75 KT for all goods combined', 6.75, 0, ''),
    (9, '39021000 39023000 39029000', '10.7 KT for all goods combined', 6.75, 0, ''),
    (10, '39022000', 'NIL', 6.96, 0, ''), (11, '39031100', 'NIL', 6.75, 0, ''), (12, '39031910', 'NIL', 6.75, 0, ''),
    (13, '39031990', '34,802 KGS', 6.75, 0, ''), (14, '39033000', '1,054 KGS', 6.75, 0, ''), (15, '39041010', 'NIL', 6.75, 0, ''),
    (16, '39041020', '1,66,666 KGS', 6.75, 0, ''), (17, '39041090', '3,55,937 KGS', 6.75, 0, ''), (18, '39042100', '6,000 KGS', 6.75, 0, ''),
    (19, '39042200', 'NIL', 6.75, 0, ''), (20, '39043010', 'NIL', 6.75, 0, ''), (21, '39043090', 'NIL', 6.75, 0, ''),
    (22, '34044000', 'NIL', 6.75, 0, ''), (23, '39046910', 'NIL', 6.75, 0, ''), (24, '39049010', 'NIL', 6.75, 0, ''),
    (25, '39049090', 'NIL', 6.75, 0, ''), (26, '39076110 39076190 39076930', '2 KT for all goods combined', 6.75, 0, ''),
    (27, '39095000', 'NIL', 6.75, 0, ''), (28, '68022110 68022120 68022190', '1.5 million sq mtr for all goods combined', 15, 20, ''),
    (29, '74081110', 'NIL', 4, 0, ''), (30, '74081190', 'NIL', 4, 0, ''), (31, '74081910', 'NIL', 4, 0, ''),
    (32, '74081920', 'NIL', 4, 0, ''), (33, '74081990', 'NIL', 4, 0, ''), (34, '76011010', '3,04,34,909 KGS', 6.75, 0, ''),
    (35, '76012010', '81,296 KGS', 6.75, 0, ''), (36, '76012020', 'NIL', 6.75, 0, ''), (37, '76051100', '1,99,100 KGS', 6.75, 0, '')]
for sno, items, q, b, a, c in T3:
    for it in items.split():
        add(it, sno, 'All goods', float(b), float(a), 'III', q, c)

gaps = lambda s: sorted(set(range(1, max(s) + 1)) - set(s))
assert not gaps(seen1), ('Table I serial numbers missing', gaps(seen1)[:20])
assert not gaps(seen2), ('Table II serial numbers missing', gaps(seen2)[:20])
assert any('come into force on the 1st day of June, 2026' in l for l in lines)
json.dump({'notification': 'Notification No. 20/2026-Customs dated 31 May 2026, G.S.R. 423(E), under section 25(1) of the Customs Act, 1962; in force from 1 June 2026; F. No. CBIC-190354/222/2023-TRU',
           'tables': {'I': len(seen1), 'II': len(seen2), 'III': len(T3)}, 'rows': rows},
          open(out_path, 'w'), ensure_ascii=False, separators=(',', ':'))
print(out_path, 'Table I', len(seen1), 'rows; Table II', len(seen2), 'rows; Table III', len(T3), 'rows;', len(rows), 'tariff items')
