#!/bin/sh
# Renders LaunchAnnouncement.html to the three-page PDF next to it, with headless Chrome.
cd "$(dirname "$0")" || exit 1
PDF="CantuPhillip-LingoBlack-Launch-Announcement.pdf"
CHROME="/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"
"$CHROME" --headless=new --disable-gpu --no-pdf-header-footer \
  --virtual-time-budget=5000 \
  --print-to-pdf="$PWD/$PDF" "file://$PWD/LaunchAnnouncement.html" 2>/dev/null || exit 1
echo "Built $PDF"
