"""Assemble index.html from the page shell, the app script and the official-schedule dataset.

Data pipeline (re-run when the schedules change):
  1. Download Annex 2A and 2B from commerce.gov.in into a folder of their own.
  2. pdftotext -layout each annex to 2A.txt / 2B.txt (used only to find pages).
  3. python3 -I tools/extract.py <src_dir> data/hs6.txt <rows.json>   (pdfplumber table extraction)
  4. Convert rows.json to data/sched.json (see make_sched below), then run this script.
  5. Trade figures: python3 -I tools/tradestat.py <dir> 2025, then
     python3 -I tools/trade.py <dir> 2025 data/hs6.txt data/trade.json
  6. ICAI's top-100 list: python3 -I tools/icai.py <list.xls> data/icai_top100.json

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


if __name__ == '__main__':
    if len(sys.argv) == 4:
        make_sched(*sys.argv[1:4])
    head = (root / 'tools' / 'shell_head.html').read_text()
    app = (root / 'tools' / 'app.js').read_text()
    sched = (root / 'data' / 'sched.json').read_text()
    trade = (root / 'data' / 'trade.json').read_text()
    icai = (root / 'data' / 'icai_top100.json').read_text()
    hs = [l.strip() for l in open(root / 'data' / 'hs6.txt') if l.strip()]
    data = json.loads(sched)
    missing = [h for h in hs if h not in data or not data[h]['in'] or not data[h]['om']]
    assert not missing, missing
    tr = json.loads(trade)['rows']
    assert all(h in tr for h in hs), [h for h in hs if h not in tr]
    lost = [r[1] for r in json.loads(icai)['rows'] if r[1][:6] not in hs]
    assert not lost, ('ICAI top-100 lines outside the sample', lost)
    # keep </script> out of the embedded JSON
    sched = sched.replace('</', '<\\/')
    assert app.count('__SCHED__') == 1 and app.count('__TRADE__') == 1 and app.count('__ICAI__') == 1
    app = app.replace('__SCHED__', sched).replace('__TRADE__', trade.replace('</', '<\\/')).replace('__ICAI__', icai.replace('</', '<\\/'))
    page = head + '<script>\n' + app + '\n</script>\n</body>\n</html>\n'
    (root / 'index.html').write_text(page)
    print('index.html', len(page), 'bytes;', len(hs), 'products')
