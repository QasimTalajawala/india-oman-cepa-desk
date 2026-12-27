"""Read Annexure-B (Product Specific Rules) of India's Notification 48/2026-Customs (N.T.) into data/psr_n48.json.
usage: python3 -I tools/parse_n48.py <csnt48-2026.pdf>   (needs pdftotext)
Rows are read by column position: code, description, rule.
"""
import html, json, pathlib, re, subprocess, sys

root = pathlib.Path(__file__).resolve().parent.parent
xml = subprocess.run(['pdftotext', '-bbox', sys.argv[1], '-'], capture_output=True, text=True, check=True).stdout
WORD = re.compile(r'<word xMin="([\d.]+)" yMin="([\d.]+)" xMax="[\d.]+" yMax="[\d.]+">(.*?)</word>')
rows, on = [], False
for page in xml.split('<page ')[1:]:
    words = [(float(x), float(y), html.unescape(t)) for x, y, t in WORD.findall(page)]
    lines = []
    for w in sorted(words, key=lambda w: w[1]):
        if lines and w[1] - lines[-1][0][1] < 4: lines[-1].append(w)
        else: lines.append([w])
    for ws in lines:
        ws.sort()
        text = ' '.join(w[2] for w in ws)
        if text.startswith('TABLE 1:'): on = True; continue
        if text.startswith('Annexure-C'): on = False
        if not on or text in ('Product Specific', 'HS Code Description of Product', 'Rule (PSR)'): continue
        code, desc, rule = (' '.join(w[2] for w in ws if lo <= w[0] < hi) for lo, hi in ((0, 195), (195, 420), (420, 999)))
        if code and not (rows and rows[-1][0].endswith((',', ', ex'))): rows.append([code, desc, rule])
        elif rows: rows[-1] = [' '.join(filter(None, p)) for p in zip(rows[-1], (code, desc, rule))]
json.dump(rows, open(root / 'data' / 'psr_n48.json', 'w'), ensure_ascii=False, indent=0)
print(len(rows), 'rows')
