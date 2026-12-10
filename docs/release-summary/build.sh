#!/bin/sh
# Renders ReleaseSummary.html to the one-page PDF next to it, with headless Chrome.
cd "$(dirname "$0")" || exit 1
PDF="CantuPhillip-LingoBlack-Release-Summary.pdf"
CHROME="/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"
"$CHROME" --headless=new --disable-gpu --no-pdf-header-footer \
  --virtual-time-budget=5000 \
  --print-to-pdf="$PWD/$PDF" "file://$PWD/ReleaseSummary.html" 2>/dev/null || exit 1
echo "Built $PDF"
