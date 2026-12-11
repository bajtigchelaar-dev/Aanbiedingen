# Aanbiedingen: AH · Lidl · Aldi · PLUS

Alle supermarktaanbiedingen op één plek, ingedeeld in categorieën zoals op de AH Bonus-pagina.

- **Categorieën** in AH-stijl (Groente, Vlees, Kaas, Zuivel, …), met de aanbiedingen van alle vier de winkels bij elkaar
- **Zoeken** op product of merk
- **Hartjes**: bewaar aanbiedingen in *Mijn lijst*, gegroepeerd per supermarkt, met afvinken in de winkel
- **Nu geldig / Volgende week**: kijk op zondag alvast naar de aanbiedingen van maandag
- Per aanbieding: foto, winkel, korting, prijs, actieperiode en een link naar de website van de supermarkt
- Werkt op telefoon en computer, en kan als app op het beginscherm

## Hoe het werkt

```
GitHub Actions (2× per dag)
  └─ scraper/scrape.mjs    opent de aanbiedingenpagina's in een browser (Playwright)
       ├─ extractors/*.js  leest de aanbiedingen uit de pagina
       ├─ normalize.mjs    zet alles om naar één formaat + datums
       └─ categories.mjs   deelt in naar AH-categorieën
  └─ docs/data/aanbiedingen.json
GitHub Pages
  └─ docs/index.html       de website die je vriendin gebruikt
```

De aanbiedingen worden elke dag om ±06:15 en ±18:15 opgehaald. Zo staan de nieuwe aanbiedingen
van AH, Lidl en Aldi (maandag) en PLUS (woensdag) er altijd op tijd in, zodra de winkels ze online zetten.
AH zet de Bonus van volgende week meestal vanaf het weekend online; Aldi heeft een aparte pagina
*Aanbiedingen volgende week*; Lidl toont acties "vanaf maandag" een paar dagen van tevoren.
PLUS laat de nieuwe folder pas op woensdag op de website zien.

## Installeren (eenmalig, ±15 minuten)

1. **Maak een GitHub-account** op <https://github.com> (gratis) als je die nog niet hebt.
2. **Maak een nieuwe repository**: klik op **New**, noem hem bijvoorbeeld `aanbiedingen`, kies **Public**
   (nodig voor gratis GitHub Pages) en klik op **Create repository**.
3. **Upload de bestanden**: klik op *uploading an existing file* en sleep de **inhoud** van deze map erin
   (dus `docs`, `scraper`, `.github`, `package.json`, …). Klik op **Commit changes**.
   > Tip: de map `.github` is op een Mac verborgen. Druk in Finder op **Cmd + Shift + .** om hem te zien.
4. **Geef de automatische taak schrijfrechten**: *Settings → Actions → General → Workflow permissions*
   → kies **Read and write permissions** → **Save**.
5. **Zet de website aan**: *Settings → Pages* → bij *Source* kies **Deploy from a branch**,
   branch **main**, map **/docs** → **Save**.
6. **Haal de eerste aanbiedingen op**: tabblad **Actions** → *Aanbiedingen ophalen* → **Run workflow**.
   Na ±5 minuten is hij klaar (groen vinkje).
7. **Open de website**: `https://<jouw-gebruikersnaam>.github.io/aanbiedingen/`
   Zet hem op de telefoon via *Delen → Zet op beginscherm* (iPhone) of *⋮ → Toevoegen aan startscherm* (Android).

Tot de eerste run klaar is, toont de website een voorbeeld met een deel van de echte aanbiedingen van week 50.

## AH ophalen vanaf de Mac

AH blokkeert verkeer uit datacenters, dus ook dat van GitHub. Daarom haalt GitHub 's nachts alleen
Lidl, Aldi en PLUS op, en haalt je Mac elke ochtend (07:10, of zodra de Mac daarna aangaat) de AH-aanbiedingen op
via je eigen internetverbinding. Die komen in `docs/data/ah.json` en de website voegt ze samen.

Eenmalig instellen:

1. Installeer Node.js (LTS) via <https://nodejs.org>.
2. Maak op GitHub een token: *Settings → Developer settings → Personal access tokens → Fine-grained tokens →
   Generate new token*. Kies bij *Repository access* alleen **Aanbiedingen**, en geef bij *Permissions →
   Contents* **Read and write**. Kopieer het token.
3. Open **Terminal** en plak:

   ```bash
   bash -c "$(curl -fsSL https://raw.githubusercontent.com/bajtigchelaar-dev/Aanbiedingen/main/mac/installeer.sh)"
   ```

   Plak het token als erom gevraagd wordt. Het wordt in de sleutelhanger van macOS bewaard.

Logboek: `~/Aanbiedingen/ah.log`. Handmatig ophalen: `bash ~/Aanbiedingen/mac/ah-ophalen.sh --nu`.
Stoppen: `launchctl bootout gui/$(id -u)/nl.aanbiedingen.ah`.

## Als een winkel niet lukt

Onderaan de website staat per winkel hoeveel aanbiedingen er zijn opgehaald, of **⚠ ophalen mislukt**.
De andere winkels blijven gewoon werken, en de laatst opgehaalde aanbiedingen blijven staan.

Mogelijke oorzaken:

- **De supermarkt heeft de website aangepast.** Dan moet de bijbehorende extractor in
  `scraper/extractors/` worden bijgewerkt. Dat zijn korte bestanden: vraag Claude om hulp
  en geef de foutmelding uit het tabblad *Actions* mee.
- **De website weigert de server van GitHub.** Sommige winkels beveiligen hun site tegen
  verkeer uit datacenters. Dan kun je het ophalen op je eigen computer doen:

  ```bash
  npm install
  npx playwright install chromium
  npm run scrape            # of: npm run scrape ah   (alleen één winkel)
  HEADFUL=1 npm run scrape  # met zichtbare browser, om te zien wat er gebeurt
  git add docs/data && git commit -m "Aanbiedingen" && git push
  ```

## Lokaal bekijken

```bash
npm run serve     # opent docs/ op http://localhost:3000
npm test          # controleert datum-herkenning en categorie-indeling
```

## Aanpassen

- **Categorieën of trefwoorden**: `scraper/categories.mjs`. Een product in de verkeerde categorie?
  Voeg een trefwoord toe aan de juiste regel (bovenste regels gaan voor).
- **Tijden van ophalen**: `.github/workflows/aanbiedingen.yml` (cron-regels, in UTC).
- **Kleuren en weergave**: bovenaan `docs/index.html`.

De hartjes en afgevinkte producten worden in de browser zelf bewaard (per apparaat).

## Netjes gebruiken

Dit is bedoeld voor eigen gebruik. De scraper bezoekt elke winkel twee keer per dag, net als
iemand die de website opent. Zet de frequentie niet veel hoger en bied de data niet publiek aan.
Foto's en productinformatie zijn van de supermarkten zelf; via **Bekijk ↗** ga je naar hun website.
