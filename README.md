# India–Oman CEPA Desk

A lookup tool for the India–Oman Comprehensive Economic Partnership Agreement (CEPA), built for the ICAI Muscat Chapter CEPA AI Hackathon.

Type a product or an HS code. The tool returns the import duty with and without the CEPA, how it phases down year by year, the product-specific rule of origin, and the steps and documents to claim the preferential rate. It works in both directions: India → Oman (Omani import duty) and Oman → India (Indian import duty).

![Home page](docs/home.png)

![Product page](docs/product.png)

## What it does

- **Search**: by product description, six-digit HS code or eight-digit national line, with suggestions as you type.
- **Product page**: shows the duty headline (base rate → CEPA rate), a year-by-year chart for lines that phase down, and three key facts: rule of origin, proof of origin and tariff line. Collapsible rows hold the duty-saving calculator, the rule of origin in detail, every national line with its official modality and source, trade data, and a client brief.
- **Origin check**: tests a bill of materials against the product-specific rule. It covers change of classification, value addition by the build-down or build-up method, de minimis, cumulation and minimal operations.
- **Documents**: a step-by-step checklist for each direction, each step citing the article it comes from.
- **Products**: all 100 products, ranked by two-way trade, with their treatment on both sides.
- **Data & sources**: what was verified and how, coverage, key dates, sources, limits and the disclaimer.
- **AI** (when opened inside Claude): Claude classifies a free-text description to an HS code under the General Rules of Interpretation, using search tools over the dataset, and drafts a short client note from one line's data. The AI never supplies rates: every rate and rule shown comes from the official schedules in the dataset. Outside Claude the AI buttons are hidden and everything else works.

## Coverage

- **100 HS six-digit products**: 496 national lines in India's schedule and 248 in Oman's, 744 in total.
- **Chosen from DGCI&S trade data for FY 2024–25**: together they carry 89.4% of two-way India–Oman trade, made up of 75.1% of India's exports to Oman and 98.3% of its imports from Oman.
- **Overlap with the top 100**: 69 of the products are among the 100 largest lines by two-way value. The rest are kept because each shows a particular treatment or drives a worked example.

## Data and accuracy

| Data | Source | Status |
|---|---|---|
| Base rates (MFN as on 1 Apr 2022) and modalities, India | CEPA Annex 2A (Department of Commerce) | Verified |
| Base rates and staging categories, Oman | CEPA Annex 2B | Verified |
| Product-specific rules of origin | CEPA Annex 3B | Verified |
| Origin, certification and verification procedures | CEPA Chapter 3, Annexes 3A and 3C | Verified, with article references |
| Current-year rate on lines that phase down (174 lines) | Derived from the official modality, assuming equal annual cuts | Indicative |
| Trade values | DGCI&S export–import data bank (tradestat.commerce.gov.in), FY 2024–25 | Official statistics |

**How the schedules were checked**

- **Two independent readings:** each national line was extracted from the annex PDFs as a table, with pdfplumber. It was then compared with a second, independent reading of the same pages as plain text, by `tests/check_against_annex.py`. All 744 lines agree.
- **Rules of origin:** the product-specific rules were read from Annex 3B and encoded in full, so codes outside the sample also show their rule.
- **Status labels:** every figure in the tool carries one: Verified, Indicative, Secondary source or Pending.

**Known limits**

- **Current-year rates:** the binding year-by-year rates are set in Notification 20/2026-Customs (India) and Oman's implementing schedule, which are not loaded yet. Until they are, rates on phased lines are estimates and labelled Indicative.
- **Origin notification:** India's Notification 48/2026-Customs (N.T.) gives the rules of origin legal effect and has not been cross-checked.
- **Base rates:** these are the schedules' reference rates as on 1 April 2022. Today's applied MFN rate may be lower, and the importer may claim the lower rate (Art. 2.4.3).
- **Duty saving:** covers customs duty only. VAT, IGST, cesses, surcharges and trade-remedy duties are left out.

## Data confidentiality

Built only from public sources: the official CEPA text, government trade statistics and public notices. No confidential client, employer or business data was used. The origin-check example uses invented figures.

## Project layout

```
index.html                  the built tool: one self-contained file
tools/shell_head.html       page shell and styles
tools/app.js                application script (data placeholders filled at build time)
tools/build.py              assembles index.html from the shell, the script and the data
tools/fetch_sources.sh      downloads the official CEPA texts
tools/extract.py            extracts national lines from Annex 2A and 2B (pdfplumber tables)
tools/tradestat.py          fetches India–Oman trade by HS six-digit line from DGCI&S
tools/trade.py              turns that into data/trade.json for the sample
data/hs6.txt                the 100 HS codes in the sample
data/sched.json             national lines for those codes, from the annexes
data/trade.json             FY 2024–25 trade values and ranks
tests/                      browser tests and the annex cross-check
```

## Build

```bash
tools/fetch_sources.sh sources                                   # official PDFs + text (needs curl, pdftotext)
python3 -I tools/extract.py sources data/hs6.txt rows.json       # needs pdfplumber
python3 -I tools/tradestat.py sources 2024                       # needs requests
python3 -I tools/trade.py sources 2024 data/hs6.txt data/trade.json
python3 -I tools/build.py rows.json data/hs6.txt data/sched.json # writes index.html
```

Run `python3 -I tools/build.py` alone to rebuild `index.html` from the data already in `data/`.

## Tests

The browser tests need Node.js and Playwright (`npm install playwright`, then `npx playwright install chromium`).

```bash
node tests/all_lines.test.js           # every product, both directions, every national line
node tests/origin_and_search.test.js   # origin-check scenarios and 8-digit search
node tests/navigation.test.js          # search, suggestions, tabs and deep links
node tests/layout.test.js              # 4 widths × 2 themes × every view: overflow, errors, labels
node tests/ai_mock.test.js             # AI classification and client note with a simulated model
python3 -I tests/check_against_annex.py sources   # 744 national lines against the annex text
```

## Disclaimer

Prototype for demonstration and evaluation only. Not legal, tax or customs advice. Confirm phased-down rates in the implementing notifications before relying on them.

Built with the help of Claude (Anthropic).
