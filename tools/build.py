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
 10. India's full schedule: python3 -I tools/india_all.py annex2A_india.pdf data/india_all.json (joined to the notification by india_rest below)
 11. data/updates.json holds the date the rates were last checked and the list of updates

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
                rates = sorted({(x[2], x[3]) for k in kids for x in N[k]}, key=lambda x: (x[0], x[1] or 0))
                if rows or len(rates) > 1:
                    out[sno] = {'k': 'a', 'i': kids or [code], 'r': sorted({round(b + (a or 0), 2) for b, a in (rates or [(x[2], x[3]) for x in rows])})}; st['a'] += 1
                elif kids:
                    out[sno] = ent([x for k in kids for x in N[k]], 'r', sorted(kids)); st['r'] += 1
                elif 'moratorium' in r[4]:
                    out[sno] = {'k': 'm'}; st['m'] += 1
                else:
                    st['none'] += 1
    return out, st


# Table III of the notification prints 3404.40.00 at S.No 22. There is no such code in the tariff, and the serial number stands
# between 3904.30.90 and 3904.69.10, where 3904.40.00 of the agreement is missing
MISPRINT = {'34044000': '39044000'}


def india_rest(rows, n20, hs):
    """India's lines outside the detailed products: [code, description, base rate, modality, notified entry, serial numbers].
    Lines that India has renumbered since 2022 are given under the current codes, as these are used on the Bill of Entry."""
    N = {MISPRINT.get(k, k): v for k, v in n20['rows'].items()}
    ann = {}
    for i, (code, desc, base, mod) in enumerate(rows, 1):
        if code[:6] not in hs:
            ann.setdefault(code[:6], {'in': [], 'om': []})['in'].append([i, code, desc, base, mod])
    m, st = n20_match(ann, {'rows': N})
    assert st['exc_listed'] == 0, st
    out, parents = [], {}
    f8 = lambda c: f'{c[:4]}.{c[4:6]}.{c[6:]}'
    ent = lambda x: {f: v for f, v in {'k': 'x', 'b': x[2], 'a': x[3], 't': x[4], 'q': x[5], 'c': x[6]}.items() if v not in (None, '', [])}
    for d in ann.values():
        for i, code, desc, base, mod in d['in']:
            e = m.get(str(i))
            if e is None or e['k'] == 'm':
                out.append([code, desc, base, mod, None if mod.startswith('EXC') else {'k': 'm' if e else 'n'}, ''])
            elif e['k'] == 'x':
                x = {f: v for f, v in e.items() if f in 'kbatqc' and v not in (None, '', [])}
                if code in MISPRINT.values():
                    x['w'] = [f8(k) for k, v in MISPRINT.items() if v == code][0]
                out.append([code, desc, base, mod, x, e['s'][0]])
            else:
                for c in e['i']:
                    parents.setdefault(c, []).append((code, desc, base, mod))
    done = {r[0] for r in out}
    new = [c for c in N if c[:6] not in hs and c not in done and c not in parents]
    for c in [*parents, *new]:
        ps = parents.get(c, [])
        bm = {p[2:] for p in ps}
        base, mod = next(iter(bm)) if len(bm) == 1 else ('', '')
        was = list(dict.fromkeys(p[0] for p in ps))
        for x in N[c]:
            own = '' if x[1].lower().strip(' .') == 'all goods' else x[1]
            if was == [c]:  # one code with several goods at different rates
                desc = own
            else:
                desc = own or (ps[0][1] if len(ps) == 1 else '')
                note = 'new code, was ' + ', '.join(f8(w) for w in was[:3]) + (' and others' if len(was) > 3 else '') if was else 'new code'
                desc = f'{desc} ({note})' if desc else note[0].upper() + note[1:]
            assert desc, (c, x)
            out.append([c, desc, base, mod, ent(x), x[0]])
    out.sort(key=lambda r: r[0])
    return out, st, len(parents), len(new)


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
    # India's lines outside the detailed products, in the same form, with the serial number in the notification
    in_all, irates, itxt = json.load(open(root / 'data' / 'india_all.json')), {}, []
    rest, ist, nren, nnew = india_rest(in_all, json.load(open(root / 'data' / 'n20.json')), set(hs))
    for code, desc, base, mod, e, sno in rest:
        k = irates.setdefault(json.dumps([base, mod, e], ensure_ascii=False), len(irates))
        itxt.append(f"{code}\t{k}\t{sno}\t{desc}")
    in_js = json.dumps({'n': len(in_all), 'r': [json.loads(k) for k in irates], 't': '\n'.join(itxt)}, ensure_ascii=False, separators=(',', ':')).replace('</', '<\\/')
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
    assert app.count('__INALL__') == 1
    app = app.replace('__INALL__', in_js).replace('__OMALL__', om_js).replace('__UPD__', upd.replace('</', '<\\/'))
    words = '\n'.join(l.strip() for l in (root / 'data' / 'words.txt').read_text().splitlines() if l.strip() and not l.startswith('#'))
    assert app.count('__WORDS__') == 1
    app = app.replace('__WORDS__', json.dumps(words))
    head = head.replace('__OMN__', f'{len(om_all):,}').replace('__INN__', f'{len(in_all):,}').replace('__CHECKED__', json.loads(upd)['checked'])
    page = head + '<script>\n' + app + '\n</script>\n</body>\n</html>\n'
    (root / 'index.html').write_text(page)
    print('index.html', len(page), 'bytes;', len(hs), 'products; Notification 20/2026 matches', n20s)
    print('India outside the detailed products:', len(rest), 'lines shown,', nren, 'under new codes,', nnew, 'new codes with no line in the annex;', ist)
