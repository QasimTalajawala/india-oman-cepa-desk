"""Assemble index.html from the page shell, the app script and the official-schedule dataset.

Data pipeline (re-run when the schedules change):
  1. Download Annex 2A and 2B from commerce.gov.in into a folder of their own.
  2. pdftotext -layout each annex to 2A.txt / 2B.txt (used only to find pages).
  3. python3 -I tools/extract.py <src_dir> data/hs6.txt <rows.json>   (pdfplumber table extraction)
  4. Convert rows.json to data/sched.json (see make_sched below), then run this script.
  5. Trade figures: python3 -I tools/tradestat.py <dir> 2025, then
     python3 -I tools/trade.py <dir> 2025 data/hs6.txt data/trade.json
  6. ICAI's top-100 list: python3 -I tools/icai.py <list.xls> data/icai_top100.json
  7. India's first-year rates: pdftotext -layout <Notification 20/2026-Customs.pdf> n20.txt, then
     python3 -I tools/n20.py n20.txt data/n20.json (matched to the sample's lines by n20_match below)
  8. Oman's full schedule: python3 -I tools/oman_all.py annex2B_oman.pdf data/oman_all.json
  9. data/words.txt gives the HS codes of everyday words that the official descriptions do not use
 10. data/updates.json holds the date the rates were last checked and the list of updates

usage: python3 -I tools/build.py   (from the project root)
"""
import json, pathlib, re, sys

root = pathlib.Path(__file__).resolve().parent.parent


def make_sched(rows_path, hs6_path, out_path):
    rows = json.load(open(rows_path))
    hs = [l.strip() for l in open(hs6_path) if l.strip()]

    def cd(s):
        s = re.sub(r'^[\s\-–]+', '', s)
        s = re.sub(r'\s+', ' ', s).strip()
        return s.replace('<br>', '; ').replace('<Br>', '; ')

    out = {}
    for h in hs:
        d = {'in': [], 'om': []}
        for r in rows:
            if r['hs8'][:6] != h:
                continue
            mod = re.sub(r'\s+', ' ', r['mod']).strip()
            if mod == 'T EI':
                mod = 'TEI'
            mod = mod.replace('TR to 25 %', 'TR to 25%')
            mfn = r['mfn'].strip()
            if r['side'] == 'om':
                d['om'].append([r['hs8'], cd(r['desc']), mfn.rstrip('%'), mod])
            else:
                d['in'].append([int(r['sno']), r['hs8'], cd(r['desc']), re.sub(r'\.00$', '', mfn), mod])
        d['in'].sort(key=lambda x: x[0])
        d['om'].sort(key=lambda x: x[0])
        out[h] = d
    pathlib.Path(out_path).write_text(json.dumps(out, ensure_ascii=False, separators=(',', ':')))


def n20_match(sched, n20):
    """Match each India line of the sample (Annex 2A, HS 2022 codes) to Notification 20/2026-Customs.
    x: same tariff item (rows paired in order when one code has several); r: renumbered, every current code under
    it carries one rate; a: renumbered into codes with different rates (left projected); m: not listed because the
    agreement gives no cut in year 1 (a moratorium). EXC lines get nothing."""
    N, out, st = n20['rows'], {}, {'x': 0, 'r': 0, 'a': 0, 'm': 0, 'none': 0, 'exc_listed': 0}
    # a Table III quota can be shared by several tariff items: g is how many share it
    share = {}
    for k, rs in N.items():
        for r in rs:
            if r[4] == 'III':
                share[r[0]] = share.get(r[0], 0) + 1
    ent = lambda rows, k, items: {'k': k, 'b': rows[0][2], 'a': rows[0][3], 't': rows[0][4], 's': sorted({r[0] for r in rows}),
                                  'i': items, 'q': rows[0][5], 'c': rows[0][6], 'g': share.get(rows[0][0]) if rows[0][4] == 'III' else None}
    for h, d in sched.items():
        mine = {r[1] for r in d['in']}
        by = {}
        for r in d['in']:
            by.setdefault(r[1], []).append(r)
        for code, ls in by.items():
            for j, r in enumerate(ls):
                sno, exc = str(r[0]), r[4].startswith('EXC')
                rows = N.get(code)
                if exc:
                    st['exc_listed'] += bool(rows)
                    continue
                if rows and (len(rows) == len(ls) or len(rows) == 1):
                    out[sno] = ent([rows[j] if len(rows) == len(ls) else rows[0]], 'x', [code]); st['x'] += 1
                    continue
                kids = [] if rows else ([k for k in N if k[:7] == code[:7] and k not in mine] or [k for k in N if k[:6] == code[:6] and k not in mine])
                rates = sorted({(x[2], x[3]) for k in kids for x in N[k]})
                if rows or len(rates) > 1:
                    out[sno] = {'k': 'a', 'i': kids or [code], 'r': sorted({round(b + (a or 0), 2) for b, a in (rates or [(x[2], x[3]) for x in rows])})}; st['a'] += 1
                elif kids:
                    out[sno] = ent([x for k in kids for x in N[k]], 'r', sorted(kids)); st['r'] += 1
                elif 'moratorium' in r[4]:
                    out[sno] = {'k': 'm'}; st['m'] += 1
                else:
                    st['none'] += 1
    return out, st


if __name__ == '__main__':
    if len(sys.argv) == 4:
        make_sched(*sys.argv[1:4])
    head = (root / 'tools' / 'shell_head.html').read_text()
    app = (root / 'tools' / 'app.js').read_text()
    sched = (root / 'data' / 'sched.json').read_text()
    trade = (root / 'data' / 'trade.json').read_text()
    icai = (root / 'data' / 'icai_top100.json').read_text()
    n20m, n20s = n20_match(json.loads(sched), json.load(open(root / 'data' / 'n20.json')))
    assert n20s['exc_listed'] == 0 and n20s['none'] == 0, n20s
    hs = [l.strip() for l in open(root / 'data' / 'hs6.txt') if l.strip()]
    # Oman's lines outside the detailed products, as one tab-separated text: code, index into the rate list, description
    om_all, rates = json.load(open(root / 'data' / 'oman_all.json')), []
    om_txt = []
    for code, desc, base, mod in om_all:
        if code[:6] in hs:
            continue
        if [base, mod] not in rates:
            rates.append([base, mod])
        om_txt.append(f"{code}\t{rates.index([base, mod])}\t{desc}")
    om_js = json.dumps({'n': len(om_all), 'r': rates, 't': '\n'.join(om_txt)}, ensure_ascii=False, separators=(',', ':')).replace('</', '<\\/')
    upd = (root / 'data' / 'updates.json').read_text()
    data = json.loads(sched)
    missing = [h for h in hs if h not in data or not data[h]['in'] or not data[h]['om']]
    assert not missing, missing
    tr = json.loads(trade)['rows']
    assert all(h in tr for h in hs), [h for h in hs if h not in tr]
    lost = [r[1] for r in json.loads(icai)['rows'] if r[1][:6] not in hs]
    assert not lost, ('ICAI top-100 lines outside the sample', lost)
    # keep </script> out of the embedded JSON
    sched = sched.replace('</', '<\\/')
    assert app.count('__SCHED__') == 1 and app.count('__TRADE__') == 1 and app.count('__ICAI__') == 1 and app.count('__N20__') == 1
    app = app.replace('__SCHED__', sched).replace('__TRADE__', trade.replace('</', '<\\/')).replace('__ICAI__', icai.replace('</', '<\\/')).replace('__N20__', json.dumps({k: {f: v for f, v in e.items() if v not in (None, '', [])} for k, e in n20m.items()}, separators=(',', ':')).replace('</', '<\\/'))
    assert app.count('__OMALL__') == 1 and app.count('__UPD__') == 1
    app = app.replace('__OMALL__', om_js).replace('__UPD__', upd.replace('</', '<\\/'))
    words = '\n'.join(l.strip() for l in (root / 'data' / 'words.txt').read_text().splitlines() if l.strip() and not l.startswith('#'))
    assert app.count('__WORDS__') == 1
    app = app.replace('__WORDS__', json.dumps(words))
    head = head.replace('__OMN__', f'{len(om_all):,}').replace('__CHECKED__', json.loads(upd)['checked'])
    page = head + '<script>\n' + app + '\n</script>\n</body>\n</html>\n'
    (root / 'index.html').write_text(page)
    print('index.html', len(page), 'bytes;', len(hs), 'products; Notification 20/2026 matches', n20s)
