#!/usr/bin/env bash
# Download the official India–Oman CEPA texts used by the data pipeline (Department of Commerce, Government of India)
# and make the page-split text files that tools/extract.py uses to find pages.
# usage: tools/fetch_sources.sh <dir>     (needs curl and pdftotext from poppler-utils)
set -euo pipefail
dir=${1:-sources}
mkdir -p "$dir"
base="https://www.commerce.gov.in/files/2025-12"
get(){ curl -sS -L --max-time 180 -o "$dir/$2" "$base/$1"; echo "fetched $2"; }
get 17062025_Final-Updated_2A-India-Goods-Schedule-Cleanv2-uploaded.pdf annex2A_india.pdf
get 17062025_Final-2B-Oman-Goods-Schedule-Clean-uploaded.pdf annex2B_oman.pdf
get 4.-Chapter-2-Trade-In-Goods.pdf ch2_goods.pdf
get 7.-Chapter-3-Rules-Of-Origin.pdf ch3_roo.pdf
get 8.-Annex-3A-Minimum-Required-Information.pdf annex3A_info.pdf
get 9.-Annex-3B-Product-Specific-Rules.pdf annex3B_psr.pdf
get 10.-Annex-3C-Certificate-of-Origin-Template.pdf annex3C_coo.pdf
pdftotext -layout "$dir/annex2A_india.pdf" "$dir/2A.txt"
pdftotext -layout "$dir/annex2B_oman.pdf" "$dir/2B.txt"
echo "done: $dir"
