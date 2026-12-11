#!/bin/bash
# Haalt elke dag de AH-aanbiedingen op vanaf deze Mac en zet ze op je website.
# Wordt automatisch gestart door macOS (zie installeer.sh). Logboek: ~/Aanbiedingen/ah.log
set -euo pipefail

REPO="bajtigchelaar-dev/Aanbiedingen"
DIR="$HOME/Aanbiedingen"
export PATH="/usr/local/bin:/opt/homebrew/bin:$PATH"

echo "=== $(date '+%a %d %b %Y %H:%M') ==="

# Maximaal één keer per dag (macOS start de taak ook na opstarten of ontwaken).
STAMP="$DIR/.laatst-opgehaald"
if [ "${1:-}" != "--nu" ] && [ -f "$STAMP" ] && [ "$(cat "$STAMP")" = "$(date +%F)" ]; then
  echo "Vandaag al opgehaald."
  exit 0
fi

# Even wachten tot het netwerk er is (na ontwaken of opstarten).
for i in $(seq 1 30); do
  curl -fsS --max-time 5 -o /dev/null https://api.github.com && break
  sleep 10
done

TOKEN="$(security find-generic-password -a "$USER" -s aanbiedingen-github -w)"

cd "$DIR"
# Nieuwste versie van de code ophalen, zodat updates op GitHub ook hier gelden.
curl -fsSL "https://codeload.github.com/$REPO/tar.gz/main" | tar xz --strip-components=1
npm install --no-audit --no-fund --silent
npx playwright install chromium >/dev/null

# Alleen AH, naar docs/data/ah.json
OUT_NAME=ah node scraper/scrape.mjs ah
GITHUB_TOKEN="$TOKEN" REPO="$REPO" node mac/upload.mjs docs/data/ah.json

date +%F > "$STAMP"
