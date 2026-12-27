# India–Oman CEPA Desk

A lookup tool for the India–Oman Comprehensive Economic Partnership Agreement (CEPA), built for the ICAI Muscat Chapter CEPA AI Hackathon.

Type a product or an HS code. The tool returns the import duty with and without the CEPA, how it phases down year by year, the product-specific rule of origin, and the steps and documents to claim the preferential rate. It works in both directions: India → Oman (Omani import duty) and Oman → India (Indian import duty).

![Home page](docs/home.png)

![Product page](docs/product.png)

![Origin check](docs/origin.png)

## What it does

- **Search**: by product description, six-digit HS code or eight-digit national line, with suggestions as you type. A code outside the 157 products never opens a neighbouring one: the tool says it isn't in the sample, gives the code's rule of origin from Annex 3B, and lists the nearest codes it holds. A description that only matches the small print of a tariff line opens the closest product with a caution. Codes that lost a leading zero in a spreadsheet, and codes India has since renumbered, are recognised.
- **Product-group icons**: each product carries a line icon for its group (fuels, chemicals, iron and steel, food and farm produce and so on, 20 groups by HS chapter), in the lookup header, the suggestions and the product list. They show the kind of product, not the exact one: the HS code and description decide classification.
- **Product page**: shows the duty headline (base rate → this year's CEPA rate, with the end rate and year beneath it on lines still phasing down; "this year" follows today's date), a year-by-year chart for lines that phase down, and three key facts: rule of origin, proof of origin and tariff line. Collapsible rows hold the duty-saving calculator, the rule of origin in detail, every national line with its official modality and source, trade data, and an export: a PDF report of the whole analysis (duty, rule of origin, origin-check answers and result, documents, sources), or a short version copied as text.
- **Origin check**: plain questions for the product you looked up (is it really made in the exporting country, does it use imported materials, and if so which, at what cost), with a live answer that updates as you type: likely qualifies or not, and why. It asks for any missing cost or HS code rather than assuming one, applies the 10% tolerance (by value, or for textiles of chapters 50–63 by weight), and accepts HS codes typed with dots or eight digits. A count shows how many questions are answered, with a Reset beside it. The rule is stated in one plain sentence; the build-up method and the legal tests with article references sit in collapsible sections. The exporting country follows the direction switch, and each product keeps its own answers. Where the importing country gives a line no CEPA cut, the result says so even if the origin rule is met. The worked example (aluminium profiles) is marked as invented figures on screen and in the PDF.
- **Documents**: a step-by-step checklist for each direction, each step citing the article it comes from, with a count of steps done and a way to clear the ticks.
- **Three tabs that follow the search**: Lookup, Origin check and Documents all use the product and direction chosen at the top. The reference pages below sit in the footer of every page, with the dark-mode switch.
- **All products** (footer): all 157 products, ranked by two-way trade, with their treatment on both sides. An "ICAI top 100 exports" filter lists the products in the order of ICAI's list.
- **Glossary** (footer): the codes and terms in plain English. Codes such as CTSH, VA, MFN or TRQ are underlined wherever they appear and show their meaning on hover or tap.
- **Data & sources** (footer): what was verified and how, coverage, key dates, sources, limits and the disclaimer.
- **Light by default**, with a small dark-mode switch (moon icon) in the footer. The choice is kept in the visitor's browser.
- **AI** (when opened inside Claude, signed in): Claude classifies a free-text description to an HS code under the General Rules of Interpretation, reading the sample's list of codes and the likeliest national lines, and drafts a short client note from one line's data. The AI never supplies rates: every rate and rule shown comes from the official schedules in the dataset. It runs on the viewer's own Claude account, which is asked for permission the first time. If a request fails, the message says why. Outside Claude the AI buttons are hidden and everything else works.

## Coverage

- **ICAI's top 100:** the tool covers every line on the ICAI Muscat Chapter's list of India's top 100 exports to Oman. That list is eight-digit, FY 2025–26, worth US$3.24 bn, and its 100 lines fall under 90 six-digit products. Each of these products shows its rank on ICAI's list, and ICAI's own wording and eight-digit codes work as search terms. The build stops if any line on the list is missing from the sample.
- **157 HS six-digit products in all:** 700 national lines in India's schedule and 363 in Oman's, 1,063 in total. The products beyond ICAI's list were chosen from DGCI&S data for two-way trade, so Oman → India imports are covered too.
- **Share of trade, FY 2025–26 (DGCI&S):** together the products carry 91.3% of two-way India–Oman trade (US$11.19 bn). That is 83.0% of India's exports to Oman and 96.0% of its imports from Oman. 90 of the products are among the 100 largest six-digit lines by two-way value.

## Data and accuracy

| Data | Source | Status |
|---|---|---|
| Base rates (MFN as on 1 Apr 2022) and modalities, India | CEPA Annex 2A (Department of Commerce) | Verified |
| Base rates and staging categories, Oman | CEPA Annex 2B | Verified |
| Product-specific rules of origin | CEPA Annex 3B, and Annexure-B of India's Notification No. 48/2026-Customs (N.T.) | Verified |
| Origin, certification and verification procedures | CEPA Chapter 3, Annexes 3A and 3C | Verified, with article references |
| India's rates for CEPA year 1 (from 1 June 2026) | Notification No. 20/2026-Customs, Tables I to III, matched line by line | Verified |
| Later years, and Oman's phased lines | Worked out from the official modality, assuming equal yearly cuts | Projected |
| Trade values | DGCI&S export–import data bank (tradestat.commerce.gov.in), FY 2025–26 | Official statistics |
| Top-100 export list | ICAI Muscat Chapter, from DGCI&S (eight-digit, FY 2025–26) | As shared with participants |

**How the schedules were checked**

- **Two independent readings:** each national line was extracted from the annex PDFs as a table, with pdfplumber. It was then compared with a second, independent reading of the same pages as plain text, by `tests/check_against_annex.py`. All 1,063 lines agree.
- **Rules of origin:** the product-specific rules were read from Annex 3B and encoded in full, so codes outside the sample also show their rule. Every row was checked against the annex, and the origin logic against Chapter 3 (Art. 3.3 value addition, 3.5 de minimis, 3.6 minimal operations, 3.7 cumulation, 3.10 indirect materials).
- **India's origin notification:** Notification No. 48/2026-Customs (N.T.) of 29 May 2026 gives the origin rules legal effect in India. Its product table (170 codes) was read separately by `tools/parse_n48.py` and matches the tool's rules with no differences (`tests/check_against_n48.py`). Its 35 rules and the certificate form were compared with the text of Chapter 3 and Annex 3C: the conditions, percentages and time limits are the same. Each rule number is one higher than the article, so Art. 3.5 is Rule 6.
- **India's notification:** every Indian line in the sample was matched to Notification No. 20/2026-Customs by `tools/n20.py` and the build. Of 464 lines with a CEPA cut, 449 are listed under the same code and 10 under codes India has since renumbered; 458 of these 459 match the year-1 rate worked out from the agreement exactly, and one (prawn and shrimp feed) is notified lower, so the notified rate is shown. The 5 lines still in their agreed no-cut years and the 236 excluded lines are, as expected, not listed. Where the notification splits a rate into basic customs duty and AIDC, or sets a tariff-rate quota, the tool says so.
- **Status labels:** every figure in the tool carries one: Verified, Projected (worked out from the official phase-down), Reported (named publication) or Set by notification.

**Known limits**

- **Current-year rates:** India's rates for CEPA year 1 come from Notification No. 20/2026-Customs, dated 31 May 2026 (G.S.R. 423(E), the first tranche of concessions), read in full from the copies published by TaxGuru. The concession applies only where the importer proves Omani origin under CAROTAR 2020. India's rates from 1 June 2027 and Oman's phased rates are projected with equal yearly cuts until their notifications are loaded.
- **Base rates:** these are the schedules' reference rates as on 1 April 2022. Today's applied MFN rate may be lower, and the importer may claim the lower rate (Art. 2.4.3). Excluded lines have no CEPA rate, so the tool shows their 2022 MFN duty with its date and points to the current tariff.
- **PDF export:** uses the browser's Save as PDF. The claude.ai artifact viewer blocks printing, so there the button says so and points to the GitHub Pages copy; Copy as text works everywhere.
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
tools/icai.py               converts ICAI's top-100 list (.xls) into data/icai_top100.json
tools/n20.py                reads Notification 20/2026-Customs (India's first-year rates) into data/n20.json
tools/parse_n48.py          reads the product rules of Notification 48/2026-Customs (N.T.) into data/psr_n48.json
data/hs6.txt                the 157 HS codes in the sample
data/sched.json             national lines for those codes, from the annexes
data/trade.json             FY 2025–26 trade values and ranks
data/icai_top100.json       ICAI's list of India's top 100 exports to Oman
data/n20.json               Notification 20/2026-Customs: every tariff item with its rate, AIDC and quota
data/psr_n48.json           Notification 48/2026-Customs (N.T.), Annexure-B: product rules as notified in India
tests/                      browser tests, the annex cross-check and the origin-notification cross-check
```

## Build

```bash
tools/fetch_sources.sh sources                                   # official PDFs + text (needs curl, pdftotext)
python3 -I tools/extract.py sources data/hs6.txt rows.json       # needs pdfplumber
python3 -I tools/tradestat.py sources 2025                       # needs requests
python3 -I tools/trade.py sources 2025 data/hs6.txt data/trade.json
python3 -I tools/icai.py <ICAI list.xls> data/icai_top100.json  # needs xlrd
pdftotext -layout <Notification 20/2026.pdf> n20.txt && python3 -I tools/n20.py n20.txt data/n20.json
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
node tests/see_why.test.js             # phone: "See why" reaches the result, also right after typing
node tests/features.test.js            # this year's rate, labels, counters and resets, glossary, PDF report
node tests/ai_mock.test.js             # AI classification and client note with a simulated model
node tests/review.test.js              # codes outside the sample, excluded lines, stale or malformed AI, the worked example, later CEPA years, the origin notification
python3 -I tests/check_against_annex.py sources   # 1,063 national lines against the annex text
python3 -I tests/check_against_n48.py             # product rules against India's origin notification (needs Node.js)
```

## Disclaimer

Prototype for demonstration and evaluation only. Not legal, tax or customs advice. Confirm phased-down rates in the implementing notifications before relying on them.

Built with the help of Claude (Anthropic).
