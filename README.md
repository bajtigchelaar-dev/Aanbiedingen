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
GitHub Actions (elke nacht)
  └─ scraper/scrape.mjs
       ├─ prijsprofeet.mjs  AH, Jumbo, Lidl, Aldi, DekaMarkt via de PrijsProfeet API (gratis, zonder key)
       ├─ extractors/plus.js PLUS van plus.nl (de API geeft bij PLUS geen kortingstekst)
       └─ categories.mjs    deelt in naar AH-categorieën en laat non-food weg
  └─ docs/data/aanbiedingen.json
GitHub Pages
  └─ docs/index.html        de website
```

**Voorwaarde PrijsProfeet:** bij gratis gebruik moet op elke pagina met hun data zichtbaar
"PrijsProfeet" met een link staan. Dat staat onderaan de website en in Mijn lijst. Haal dat niet weg.
Zie <https://github.com/PrijsProfeet/supermarkt-api> voor de API en de voorwaarden.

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
