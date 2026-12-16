#!/bin/sh
# Renders MarketingSEOAnalyticsPlan.html to the PDF next to it, with headless Chrome.
#
# It prints twice. The first print shows which page each section lands on. Those
# numbers are then written into the empty <i class="pg" data-for="..."></i> tags
# (the contents and the four cards on page 2) in a temporary copy, and that copy
# is printed again. The HTML you edit is never changed by this script.
cd "$(dirname "$0")" || exit 1
SRC="MarketingSEOAnalyticsPlan.html"
PDF="CantuPhillip-Marketing-SEO-Analytics-Plan.pdf"
TMP=".build.html"
CHROME="/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"

print_pdf() {
  "$CHROME" --headless=new --disable-gpu --no-pdf-header-footer \
    --generate-pdf-document-outline --virtual-time-budget=5000 \
    --print-to-pdf="$PWD/$PDF" "file://$PWD/$1" 2>/dev/null
}

print_pdf "$SRC" || exit 1

fill_numbers() {
python3 - "$SRC" "$PDF" "$TMP" <<'PY'
import re, sys
from pypdf import PdfReader
src, pdf, tmp = sys.argv[1:4]
reader = PdfReader(pdf)
pages = {name.lstrip("/"): reader.get_destination_page_number(dest) + 1
         for name, dest in reader.named_destinations.items()}
html = open(src, encoding="utf-8").read()
missing = set()
def fill(m):
    page = pages.get(m.group(2))
    if page is None:
        missing.add(m.group(2))
        return m.group(0)
    return "%s%d%s" % (m.group(1), page, m.group(3))
html = re.sub(r'(<i\s+class="pg"\s+data-for="([\w-]+)"\s*>)[^<]*(</i\s*>)', fill, html)
open(tmp, "w", encoding="utf-8").write(html)
if missing:
    print("No page found for:", ", ".join(sorted(missing)))
print(" ".join("%s=%d" % kv for kv in sorted(pages.items(), key=lambda kv: kv[1])))
PY
}

# Two rounds, in case a number changing width moves a section to another page.
for round in 1 2; do
  if ! fill_numbers; then
    echo "Page numbers were not filled in (python3 with pypdf is needed). The PDF was still built."
    rm -f "$TMP"
    exit 0
  fi
  print_pdf "$TMP" || exit 1
done
rm -f "$TMP"
echo "Built $PDF"
