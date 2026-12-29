# India–Oman CEPA Desk

This is a lookup tool for the India-Oman Comprehensive Economic Partnership Agreement (CEPA). It was built for the ICAI Muscat Chapter CEPA AI Hackathon.

Enter a product or an HS code. The tool shows the import duty with and without the CEPA, the rate for each year, the rule of origin for the product, and the steps and documents needed to claim the CEPA rate. It works in both directions: India to Oman (Omani import duty) and Oman to India (Indian import duty).

![Home page](docs/home.png)

![Product page](docs/product.png)

![Origin check](docs/origin.png)

## What it does

- **Search**: You can search by product description, six-digit HS code or eight-digit national line, and suggestions appear as you type. If a code is not one of the 157 products covered in detail, the tool shows the duty from the full schedule of the importing country, the rule of origin from Annex 3B and the nearest products it covers. It does not open a different product. About 700 everyday words, such as mobile phone, TMT bars or turmeric, are linked to their HS heading in `data/words.txt`, because the official descriptions often use other terms. If only a part of the search matches, the tool lists the possible products and does not open one. It also recognises codes that have lost a leading zero in a spreadsheet, and codes that India has since renumbered.
- **Product page**: This shows the base rate and this year's CEPA rate. If the duty is still reducing, it also shows the final rate and the year, with a chart of the rate for each year. "This year" follows today's date. Below this are the rule of origin, the proof of origin and the tariff line. Further sections have the duty saving calculator, the rule of origin in detail, all national lines with their official modality and source, and trade data.
- **Origin check**: This asks simple questions about the product you searched, such as whether it is made in the exporting country and which imported materials it has. The result updates as you type and gives the reasons. If a cost or HS code is missing, the tool asks for it and does not assume one. It applies the 10% allowance by value, or by weight for textiles of chapters 50 to 63. The build-up method and the legal tests with article references are in separate sections. The exporting country follows the direction switch, and the answers are saved separately for each product. If the importing country has not given a CEPA rate on the line, the result says so even if the origin rule is met. The worked example (aluminium profiles) is marked as made up figures on screen and in the PDF.
- **Documents**: This is a checklist of steps for each direction, with the article or notification for each step. It shows how many steps are done, and the ticks can be cleared.
- **PDF report**: You can export a PDF for one product with the duty, the rule of origin, your origin check answers and result, the documents and the sources. You can also copy a short version as text.
- **AI**: Claude can classify a product description to an HS code using the General Rules of Interpretation, and can draft a short client note using only the data for one line. The AI does not supply any rates. All rates and rules are from the official schedules. The AI works only when the tool is opened inside Claude with a Claude login. It runs on the viewer's own Claude account, which is asked for permission the first time. If a request fails, the message gives the reason. Outside Claude the AI buttons are hidden and everything else works.
- **All products** (in the footer): This lists all 157 products by the value of two-way trade, with the duty on both sides. An "ICAI top 100 exports" option shows the products in the order of ICAI's list. Each product has an icon for its group (20 groups by HS chapter).
- **Data and sources** (in the footer): This explains what was checked and how, with the coverage, key dates, sources, limitations and disclaimer.
- **Date and mistakes**: The date on which the rates were last checked is shown on each product page, under the search results, in the PDF and on the Data and sources page, which also has a list of updates. A link on these pages can be used to report a mistake.
- **Glossary** (in the footer): This explains the codes and terms. Codes such as CTSH, VA, MFN or TRQ are underlined in the tool and show their meaning when you hover over them or tap them.
- **Dark mode**: The tool opens in light mode. There is a small moon icon in the footer to switch to dark mode, and the choice is saved in the browser.

## Coverage

- **ICAI's top 100**: The tool covers all 100 lines on the ICAI Muscat Chapter's list of India's top 100 exports to Oman (eight-digit, FY 2025-26, US$3.24 bn). These lines fall under 90 six-digit products. Each of these products shows its rank on ICAI's list, and you can search using ICAI's wording and eight-digit codes. The build stops if any line on the list is missing.
- **157 products in all**: There are 700 national lines in India's schedule and 363 in Oman's, which is 1,063 in total. The products beyond ICAI's list were selected mainly by the value of two-way trade in the DGCI&S data, so that imports from Oman are also covered.
- **Both full schedules**: The tool has all 7,872 lines of Oman's schedule (Annex 2B) and all 12,556 lines of India's schedule (Annex 2A), so the duty can be seen for any HS code or by a word in the official description. In Oman's schedule 7,721 lines (98.08%) go to 0%, and in India's schedule 9,767 lines (77.79%) have a concession. Both are the same as the official figures.
- **India's current codes**: India's rates for this year are from Notification 20/2026-Customs, and the tool shows the table and serial number to quote on the Bill of Entry. Where India has renumbered a code since 2022, the tool shows the current code and the earlier one.
- **Share of trade in FY 2025-26 (DGCI&S)**: Together the products cover 91.3% of trade between India and Oman (US$11.19 bn). This is 83.0% of India's exports to Oman and 96.0% of its imports from Oman. 90 of the products are among the 100 largest six-digit lines by two-way value.

## Data and accuracy

| Data | Source | Status |
|---|---|---|
| Base rates (MFN on 1 April 2022) and modalities, India | CEPA Annex 2A (Department of Commerce) | Verified |
| Base rates and staging categories, Oman | CEPA Annex 2B | Verified |
| Product-specific rules of origin | CEPA Annex 3B, and Annexure-B of India's Notification No. 48/2026-Customs (N.T.) | Verified |
| Origin, certification and verification procedures | CEPA Chapter 3, Annexes 3A and 3C | Verified, with article references |
| India's rates for CEPA year 1 (from 1 June 2026) | Notification No. 20/2026-Customs, Tables I to III, matched line by line | Verified |
| Later years, and Oman's phased lines | Calculated from the official modality, assuming equal reductions every year | Projected |
| Trade values | DGCI&S export-import data bank (tradestat.commerce.gov.in), FY 2025-26 | Official statistics |
| Top 100 export list | ICAI Muscat Chapter, from DGCI&S (eight-digit, FY 2025-26) | As shared with participants |

**How the schedules were checked**

- **Two separate readings**: Each national line was read from the annex PDFs as a table, using pdfplumber. It was then compared with a second reading of the same pages as plain text, using `tests/check_against_annex.py`. All 1,063 lines agree. The same was done for all 7,872 lines of Oman's schedule (`tests/check_oman_all.py`) and all 12,556 lines of India's schedule (`tests/check_india_all.py`), and they agree as well.
- **Rules of origin**: The product-specific rules were read from Annex 3B in full, so codes which are not covered also show their rule. Every row was checked against the annex. The origin check was compared with Chapter 3 (Art. 3.3 value addition, 3.5 de minimis, 3.6 minimal operations, 3.7 cumulation, 3.10 indirect materials).
- **India's origin notification**: Notification No. 48/2026-Customs (N.T.) dated 29 May 2026 gives the origin rules legal effect in India. Its product table (170 codes) was read separately using `tools/parse_n48.py` and matches the tool's rules with no differences (`tests/check_against_n48.py`). Its 35 rules and the certificate form were compared with Chapter 3 and Annex 3C, and the conditions, percentages and time limits are the same. Each rule number is one higher than the article, so Art. 3.5 is Rule 6.
- **India's tariff notification**: Every Indian line of the 157 products was matched to Notification No. 20/2026-Customs using `tools/n20.py` and the build. There are 464 lines with a CEPA rate. Of these, 449 are listed under the same code and 10 under codes which India has since renumbered. 458 of these 459 lines match the year 1 rate calculated from the agreement exactly. One line (2309.90.31, prawn and shrimp feed) is notified at a lower rate, so the tool shows the notified rate. The 5 lines which have no reduction in the first years and the 236 excluded lines are not listed, as expected. If the notification splits a rate into basic customs duty and AIDC, or sets a tariff-rate quota, the tool says so. The rest of India's schedule was matched in the same way. In the whole schedule, 9,533 lines are listed in the notification under the same code, and 9,498 of them match the rate calculated from the agreement. The others mostly have a normal duty which India has changed since 2022, and the tool shows the notified rate. 6 lines are not in the notification, and the tool asks the user to check the current code. The notification prints the code at S.No 22 of Table III as 3404.40.00. There is no such code, so the tool shows it as 3904.40.00 and says that it appears to be a misprint.
- **Status labels**: Every rate in the tool has a label, which is Verified, Projected (calculated from the official schedule), Reported (from a published report) or Set by notification.

**Limitations**

- **Rates for the current year**: India's rates for CEPA year 1 are from Notification No. 20/2026-Customs dated 31 May 2026 (G.S.R. 423(E)), which was read in full from the copies published by TaxGuru. The CEPA rate applies only if the importer proves Omani origin under CAROTAR 2020. India's rates from 1 June 2027 and Oman's phased rates are projected, assuming equal reductions every year, until their notifications are issued.
- **Base rates**: These are the MFN rates on 1 April 2022, which is the reference date in the schedules. Today's MFN rate may be lower, and the importer may claim the lower rate (Art. 2.4.3). Excluded lines have no CEPA rate, so the tool shows the MFN duty on 1 April 2022 and asks the user to check the current tariff.
- **PDF export**: This uses the browser's Save as PDF option. Printing is blocked in the claude.ai version, so the button there gives a link to the GitHub Pages version. Copy as text works in both.
- **Duty saving**: This covers customs duty only. VAT, IGST, cesses, surcharges and anti-dumping, countervailing or safeguard duties are not included.

## Data confidentiality

The tool uses only public sources, which are the official CEPA text, government trade statistics and public notices. No confidential client, employer or business data was used. The figures in the origin check example are made up.

## Project layout

```
index.html                  the built tool: one self-contained file
tools/shell_head.html       page shell and styles
tools/app.js                application script (data placeholders filled at build time)
tools/build.py              assembles index.html from the shell, the script and the data
tools/fetch_sources.sh      downloads the official CEPA texts
tools/extract.py            extracts national lines from Annex 2A and 2B (pdfplumber tables)
tools/oman_all.py           reads every line of Oman's schedule (Annex 2B) into data/oman_all.json
tools/india_all.py          reads every line of India's schedule (Annex 2A) into data/india_all.json
tools/tradestat.py          fetches India-Oman trade by HS six-digit line from DGCI&S
tools/trade.py              turns that into data/trade.json for the products covered
tools/icai.py               converts ICAI's top-100 list (.xls) into data/icai_top100.json
tools/n20.py                reads Notification 20/2026-Customs (India's first-year rates) into data/n20.json
tools/parse_n48.py          reads the product rules of Notification 48/2026-Customs (N.T.) into data/psr_n48.json
data/hs6.txt                the 157 HS codes covered
data/sched.json             national lines for those codes, from the annexes
data/oman_all.json          every line of Oman's schedule (Annex 2B)
data/india_all.json         every line of India's schedule (Annex 2A)
data/words.txt              everyday words and their HS headings, used by the search
data/updates.json           the date the rates were last checked, and the list of updates
data/trade.json             FY 2025-26 trade values and ranks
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
python3 -I tools/oman_all.py sources/annex2B_oman.pdf data/oman_all.json
python3 -I tools/india_all.py sources/annex2A_india.pdf data/india_all.json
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
node tests/review.test.js              # codes not covered, excluded lines, stale or malformed AI, the worked example, later CEPA years, the origin notification
node tests/words.test.js                # everyday words, weak matches and rules which cover only part of a heading
node tests/oman_schedule.test.js       # the duty in both countries for codes and words outside the 157 products
python3 -I tests/check_against_annex.py sources   # 1,063 national lines against the annex text
python3 -I tests/check_oman_all.py sources        # all 7,872 lines of Oman's schedule against the annex text
python3 -I tests/check_india_all.py sources       # all 12,556 lines of India's schedule against the annex text and the notification
python3 -I tests/check_words.py                   # every code in the word list is in both schedules
python3 -I tests/check_against_n48.py             # product rules against India's origin notification (needs Node.js)
```

## Disclaimer

This is a prototype for demonstration and evaluation only. It is not legal, tax or customs advice. Please confirm any projected rate in the implementing notification before relying on it.

Built with the help of Claude (Anthropic).
