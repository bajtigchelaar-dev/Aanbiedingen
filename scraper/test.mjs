// Snelle controles van datum-herkenning en categorie-indeling:  npm test
import assert from 'node:assert/strict';
import { parsePeriod } from './normalize.mjs';
import { categorize } from './categories.mjs';

const ref = new Date(Date.UTC(2026, 11, 9)); // wo 9 dec 2026

const cases = [
  ['7 t/m 13 dec', 'ah', '2026-12-07', '2026-12-13'],
  ['28 t/m 3 jan', 'ah', '2026-12-28', '2027-01-03'],
  ['9 december t/m 15 dec', 'plus', '2026-12-09', '2026-12-15'],
  ['9 december t/m 19 jan', 'plus', '2026-12-09', '2027-01-19'],
  ['07/12 - 13/12', 'lidl', '2026-12-07', '2026-12-13'],
  ['vanaf 10/12 - 13/12', 'lidl', '2026-12-10', '2026-12-13'],
  ['vanaf MA 14/12', 'lidl', '2026-12-14', '2026-12-20'],
  ['vanaf 11/12', 'aldi', '2026-12-11', '2026-12-13'],
  ['vanaf 28/12', 'aldi', '2026-12-28', '2027-01-03'],
];
for (const [txt, store, van, tot] of cases) {
  assert.deepEqual(parsePeriod(txt, ref, store), { van, tot }, txt);
}

const cats = [
  ['plus', 'PLUS Grapefruits rood', 'Aardappelen, groente, fruit', 'fruit'],
  ['plus', 'PLUS zoete aardappel', 'Aardappelen, groente, fruit', 'groente'],
  ['plus', 'Royal Club Tonic 0% suiker', 'Maak december sprankelender met Royal Club', 'frisdrank'],
  ['plus', 'Stella Artois Pils fles', 'Heel veel bieren nu in de aanbieding', 'alcohol'],
  ['plus', 'Hak Easy Eats! Pasta Pomodoro', 'Klaar in 2 minuten', 'maaltijden'],
  ['ah', 'Alle Hak in potten en pakken', 'Groente, aardappelen', 'groente'],
  ['ah', 'Alle Dove en Axe', 'Etos acties', 'drogisterij'],
  ['ah', 'Alle AH Rauwkost', 'Online aanbiedingen', 'maaltijden'],
  ['lidl', 'Kiwi gold', 'Werelden van nood/Eten en dichtbij voedsel/Groenten & fruit/Fruit', 'fruit'],
  ['aldi', 'El Árbol Cabernet Sauvignon en Chardonnay', 'Een luxe kerst maar dan goedkoop', 'alcohol'],
  ['aldi', 'Tonijnfilet', 'Een luxe kerst maar dan goedkoop', 'vis'],
  ['aldi', 'Raclette-spek', 'Een luxe kerst maar dan goedkoop', 'vlees'],
  ['aldi', 'Sterbroodjes', 'Weekend Vers', 'bakkerij'],
  ['aldi', 'Chocolade kerstman', '', 'snoep'],
];
for (const [store, title, section, want] of cats) {
  assert.equal(categorize({ store, title, section }), want, `${store}: ${title}`);
}
console.log(`✓ ${cases.length} datumtests en ${cats.length} categorietests geslaagd`);
