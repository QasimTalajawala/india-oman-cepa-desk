"""Turn the tradestat.commerce.gov.in result pages into data/trade.json for the sample.

Run tools/tradestat.py first (it saves ts_export_<year>.html and ts_import_<year>.html), then:
  python3 -I tools/trade.py <dir with ts_*.html> <year e.g. 2024> data/hs6.txt data/trade.json

trade.json: {"fy": "2024-25", "exp": [total US$ m, lines], "imp": [...],
             "top100": how many sample products are among the 100 largest lines by two-way value,
             "rows": {hs6: [export US$ m, export rank, import US$ m, import rank]}}
Ranks are by value in the financial year among all six-digit lines with trade recorded.
A product with no trade recorded in a direction gets null for that value and rank.
"""
import html, json, re, sys


def parse(path):
    t = open(path, encoding="utf-8", errors="replace").read()
    body = t.split("<tbody", 1)[1] if "<tbody" in t else t
    out = []
    for tr in re.findall(r"<tr[^>]*>(.*?)</tr>", body, re.S):
        tds = [html.unescape(re.sub(r"<[^>]+>", "", x)).strip() for x in re.findall(r"<td[^>]*>(.*?)</td>", tr, re.S)]
        if len(tds) < 5 or not re.fullmatch(r"\d{6}", tds[1]):
            continue
        val = lambda s: float(s.replace(",", "")) if re.fullmatch(r"-?[\d,]+(\.\d+)?", s) else None
        out.append((tds[1], tds[2], val(tds[3]), val(tds[4])))
    return out


def main(src, year, hs6_path, out_path):
    y = int(year)
    fy = f"{y}-{str(y + 1)[2:]}"
    hs = [l.strip() for l in open(hs6_path) if l.strip()]
    res = {"fy": fy, "rows": {}}
    ranks = {}
    for flow in ("export", "import"):
        rows = [r for r in parse(f"{src}/ts_{flow}_{year}.html") if r[3]]
        rows.sort(key=lambda r: -r[3])
        res[flow[:3]] = [round(sum(r[3] for r in rows), 2), len(rows)]
        ranks[flow] = {r[0]: (r[3], i + 1) for i, r in enumerate(rows)}
    comb = {}
    for flow in ("export", "import"):
        for h, (v, _) in ranks[flow].items():
            comb[h] = comb.get(h, 0) + v
    top = sorted(comb, key=lambda h: -comb[h])[:100]
    res["top100"] = sum(1 for h in top if h in hs)
    for h in hs:
        e = ranks["export"].get(h, (None, None))
        i = ranks["import"].get(h, (None, None))
        res["rows"][h] = [e[0], e[1], i[0], i[1]]
    open(out_path, "w").write(json.dumps(res, separators=(",", ":")))
    print(out_path, res["exp"], res["imp"], sum(1 for v in res["rows"].values() if v[0] or v[2]), "products with trade")


if __name__ == "__main__":
    main(*sys.argv[1:5])
