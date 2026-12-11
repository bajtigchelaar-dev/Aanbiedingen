#!/bin/bash
# Eenmalige installatie op de Mac: daarna haalt de Mac elke ochtend de AH-aanbiedingen op.
# Starten in Terminal met:
#   bash -c "$(curl -fsSL https://raw.githubusercontent.com/bajtigchelaar-dev/Aanbiedingen/main/mac/installeer.sh)"
set -euo pipefail

REPO="bajtigchelaar-dev/Aanbiedingen"
DIR="$HOME/Aanbiedingen"
LABEL="nl.aanbiedingen.ah"
PLIST="$HOME/Library/LaunchAgents/$LABEL.plist"
UUR=7          # tijdstip van ophalen (uur)
MINUUT=10      # tijdstip van ophalen (minuut)
export PATH="/usr/local/bin:/opt/homebrew/bin:$PATH"

echo
echo "Aanbiedingen – AH ophalen vanaf deze Mac"
echo "========================================"

# 1. Node.js aanwezig?
if ! command -v node >/dev/null 2>&1; then
  echo
  echo "Node.js is nog niet geïnstalleerd."
  echo "Download de LTS-versie via https://nodejs.org, installeer hem en start dit script opnieuw."
  exit 1
fi
echo "✓ Node.js $(node -v)"

# 2. GitHub-token opslaan in de sleutelhanger van macOS
echo
echo "Plak je GitHub-token (je ziet niets verschijnen terwijl je plakt; dat is normaal) en druk op Enter:"
read -rs TOKEN
echo
if [ -z "$TOKEN" ]; then echo "Geen token ingevoerd, gestopt."; exit 1; fi
STATUS=$(curl -s -o /dev/null -w '%{http_code}' -H "Authorization: Bearer $TOKEN" "https://api.github.com/repos/$REPO")
if [ "$STATUS" != "200" ]; then
  echo "Dit token werkt niet voor $REPO (code $STATUS). Controleer het token en probeer opnieuw."
  exit 1
fi
security add-generic-password -U -a "$USER" -s aanbiedingen-github -w "$TOKEN"
unset TOKEN
echo "✓ Token veilig opgeslagen in de sleutelhanger"

# 3. Code en browser installeren
mkdir -p "$DIR"
cd "$DIR"
echo "… code downloaden"
curl -fsSL "https://codeload.github.com/$REPO/tar.gz/main" | tar xz --strip-components=1
echo "… onderdelen installeren (kan een paar minuten duren)"
npm install --no-audit --no-fund --silent
npx playwright install chromium
chmod +x mac/ah-ophalen.sh
echo "✓ Geïnstalleerd in $DIR"

# 4. Dagelijkse taak instellen (ook bij opstarten, met maximaal één keer per dag)
mkdir -p "$HOME/Library/LaunchAgents"
cat > "$PLIST" <<EOF
<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0">
<dict>
  <key>Label</key><string>$LABEL</string>
  <key>ProgramArguments</key>
  <array><string>/bin/bash</string><string>$DIR/mac/ah-ophalen.sh</string></array>
  <key>StartCalendarInterval</key>
  <dict><key>Hour</key><integer>$UUR</integer><key>Minute</key><integer>$MINUUT</integer></dict>
  <key>RunAtLoad</key><true/>
  <key>StandardOutPath</key><string>$DIR/ah.log</string>
  <key>StandardErrorPath</key><string>$DIR/ah.log</string>
</dict>
</plist>
EOF
# Markeer vandaag als gedaan, zodat de taak niet tegelijk met de eerste run hieronder start.
date +%F > "$DIR/.laatst-opgehaald"
launchctl bootout "gui/$(id -u)/$LABEL" 2>/dev/null || true
launchctl bootstrap "gui/$(id -u)" "$PLIST"
echo "✓ Dagelijkse taak ingesteld: elke dag om $(printf '%02d:%02d' $UUR $MINUUT), of zodra de Mac daarna aangaat"

# 5. Meteen een eerste keer ophalen
echo
echo "… eerste keer AH ophalen"
bash "$DIR/mac/ah-ophalen.sh" --nu && echo && echo "Klaar! Over een paar minuten staat AH op je website." \
  || { rm -f "$DIR/.laatst-opgehaald"; echo; echo "Ophalen is niet gelukt. Stuur de tekst hierboven naar Claude."; exit 1; }
