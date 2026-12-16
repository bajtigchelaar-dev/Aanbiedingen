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
  ['aldi', 'Kogelbiefstuk', 'Vlees vis en vega', 'vlees'],
  ['aldi', 'Gemarineerde zalmfilets', 'Vlees vis en vega', 'vis'],
  ['aldi', 'MY VAY Vegan Oosterse burgers', 'Vlees vis en vega', 'vega'],
  ['aldi', 'UP2FASHION Aluminium of lamswollen inlegzolen', 'Kleding', 'nonfood'],
  ['aldi', 'WC EEND Action gel of toiletblokken 2-pack', 'A merken voor ALDI prijzen', 'huishouden'],
  ['aldi', 'Rode paprika\'s', 'Aardappelen groenten en fruit', 'groente'],
  ['aldi', 'Elstar appels', 'Aardappelen groenten en fruit', 'fruit'],
  ['aldi', 'DAYLICIOUS Bloemkoolroosjes', 'Aardappelen groenten en fruit', 'groente'],
  ['aldi', 'Katenspek', 'Weekacties', 'vlees'],
  ['aldi', 'ROMEO Hondenjas', 'Huisdier', 'nonfood'],
  ['aldi', 'CACHET Vloeibare kattensnacks 12-pack', 'Weekacties', 'huisdier'],
  ['aldi', 'GOURMET Jamón ibérico de Cebo', 'Weekacties', 'vleeswaren'],
  ['aldi', 'MOLENLAND Goudse kaas jong belegen 48+ stuk', 'Weekacties', 'kaas'],
  ['aldi', 'WIJKO EN HEINZ Satésaus, ketchup zero en mayonaise', 'Een luxe kerst maar dan goedkoop', 'soepen'],
  ['aldi', 'ALDI Melk- of witte chocolade', 'Een luxe kerst maar dan goedkoop', 'snoep'],
  ['plus', 'Lays, Doritos, Duyvis', 'Gratis bezorging', 'nonfood'],
  ['plus', 'Royal Club Rose lemonade 0% suiker', 'Maak december sprankelender met Royal Club', 'frisdrank'],
  ['ah', 'AH Boerenkool 300 gram', 'Groente, aardappelen', 'groente'],
  ['ah', 'Alle De Vegetarische Slager', 'Vegetarisch, vegan en plantaardig', 'vega'],
  ['lidl', 'Milbona Goudse stuk jong', '', 'kaas'],
  ['lidl', 'Monchou', '', 'kaas'],
  ['lidl', 'Kokosmakronen', '', 'snoep'],
  ['aldi', 'Bak en braad wikkel', '', 'huishouden'],
  ['aldi', 'Engelse marmelade', '', 'ontbijt'],
  ['aldi', 'Vogelvoederschijf', '', 'nonfood'],
  ['aldi', 'El Mojón Blanco', '', 'alcohol'],
  ['aldi', 'La Forchetière Touraine', '', 'alcohol'],
  ['aldi', 'Nesquik', '', 'ontbijt'],
  ['aldi', 'Wintervoedselpakket', '', 'nonfood'],
  ['aldi', 'Schuimrol', '', 'bakkerij'],
  ['aldi', 'Airfryerspray', '', 'soepen'],
  ['aldi', 'Effectspray', '', 'drogisterij'],
  ['aldi', 'Hard Iced Tea peach-lemon 6-pack', '', 'alcohol'],
  ['aldi', 'Geurparels', '', 'huishouden'],
  ['aldi', 'Halvamel of goudband', '', 'zuivel'],
  ['aldi', 'Ovensnacks', '', 'diepvries'],
  ['dekamarkt', 'Simon Levelt (diverse soorten)', '', 'koffie'],
  ['dekamarkt', 'DekaVers Tartaar 2 stuks', '', 'vlees'],
  ['dekamarkt', 'Glenlivet Founders reserve', '', 'alcohol'],
  ['dekamarkt', 'Grand Marnier Rouge', '', 'alcohol'],
  ['plus', 'Alle Crosta Mollica', 'Extra scherp geprijsd!', 'maaltijden'],
  ['plus', 'Kies & Mix Feestelijk PLUS Mini stollen', 'Extra scherp geprijsd!', 'bakkerij'],
  ['plus', 'Feestelijk PLUS (Kies & Mix) Mousse', 'Extra scherp geprijsd!', 'zuivel'],
  ['lidl', 'Kordaat Kordaat', '', 'alcohol'],
  ['aldi', 'Délice collection', '', 'snoep'],
  ['jumbo', 'Jumbo Shoarma met paprika 400g', 'Aardappelen, groente en fruit/Verspakketten', 'vlees'],
  ['ah', 'Pickwick Thee met kaneel', 'Koffie, thee', 'koffie'],
  ['ah', 'Lipton Ice tea sparkling', 'Koffie, thee', 'frisdrank'],
  ['aldi', 'Ijsthee perzik', '', 'frisdrank'],
  ['ah', 'AH Groenteshot spinazie appel', 'Fruit, verse sappen', 'fruit'],
  ['plus', 'PLUS Vers sap en smoothie', 'Aardappelen, groente, fruit', 'fruit'],
  ['jumbo', 'Coca-Cola Zero 1,5 L', 'Frisdrank en sappen', 'frisdrank'],
  ['jumbo', 'Appelsientje Sinaasappelsap 1 L', 'Frisdrank en sappen', 'frisdrank'],
  ['ah', 'Pasta met spinazie en ricotta', 'Maaltijden, salades', 'maaltijden'],
  ['ah', 'AH Gesneden verspakket yakisoba', 'Groente, aardappelen/Gesneden verspakketten', 'maaltijden'],
  ['plus', 'PLUS Verspakket Lasagne, eenpansgerecht Griekse stijl', 'Aardappelen, groente, fruit', 'maaltijden'],
];
for (const [store, title, section, want] of cats) {
  assert.equal(categorize({ store, title, section }), want, `${store}: ${title}`);
}
console.log(`✓ ${cases.length} datumtests en ${cats.length} categorietests geslaagd`);
