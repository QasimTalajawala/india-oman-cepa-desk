"""Convert the ICAI Muscat Chapter list "India's Export of Top 100 items to Oman" (.xls, from DGCI&S tradestat)
into data/icai_top100.json: [[rank, hs8, commodity, value FY 2024-25, value FY 2025-26], ...] in US$ million.
usage: python3 -I tools/icai.py <list.xls> data/icai_top100.json     (needs xlrd)
"""
import json, sys
import xlrd

sh = xlrd.open_workbook(sys.argv[1]).sheet_by_index(0)
out = []
for r in range(sh.nrows):
    v = sh.row_values(r)
    try:
        rank = int(float(v[0]))
    except (TypeError, ValueError):
        continue
    code = str(v[1]).split('.')[0].strip().zfill(8)
    num = lambda x: round(float(x), 2) if str(x).strip() not in ('', '-') else 0.0
    out.append([rank, code, ' '.join(str(v[2]).split()), num(v[3]), num(v[4])])
assert len(out) == 100, len(out)
json.dump({"title": "India's Export of Top 100 items to Oman", "fy": "2025-26", "unit": "US$ million", "rows": out},
          open(sys.argv[2], 'w'), ensure_ascii=False, separators=(',', ':'))
print(sys.argv[2], len(out), 'items', len({r[1][:6] for r in out}), 'six-digit codes')
