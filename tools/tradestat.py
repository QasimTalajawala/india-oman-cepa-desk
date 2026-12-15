"""Fetch India's country-wise all-commodity trade with Oman (6-digit HS, US$ million) from tradestat.commerce.gov.in.
usage: python3 -I tradestat.py <out_dir> <year e.g. 2024>
"""
import sys, re, requests

out, year = sys.argv[1], sys.argv[2]
BASE = "https://tradestat.commerce.gov.in/eidb/"
s = requests.Session()
s.headers["User-Agent"] = "cepa-desk-prototype (public trade statistics)"

for flow, page, suf in [("export", "country_wise_all_commodities_export", "cwace"),
                        ("import", "country_wise_all_commodities_import", "cwaci")]:
    r = s.get(BASE + page, timeout=120)
    r.raise_for_status()
    tok = re.search(r'name="_token" value="([^"]+)"', r.text).group(1)
    # field names differ per page: read them from the form
    names = re.findall(r'<select[^>]*name="(Eidb[^"]+)"', r.text)
    yr = next(n for n in names if "Year" in n)
    cn = next(n for n in names if "Cnt" in n)
    rp = next(n for n in names if "Report" in n)
    lv = next(n for n in names if "ComLevel" in n)
    oman = re.search(r'value="(\d+,OMAN)"', r.text).group(1)
    data = {"_token": tok, yr: year, cn: oman, rp: "2", lv: "6"}
    p = s.post(BASE + page, data=data, timeout=180)
    p.raise_for_status()
    open(f"{out}/ts_{flow}_{year}.html", "w").write(p.text)
    print(flow, p.status_code, len(p.text), data)
