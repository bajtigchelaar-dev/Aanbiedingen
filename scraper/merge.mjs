// Voegt losse varianten van hetzelfde soort product samen tot één kaart,
// bijvoorbeeld "AH 85% Groenteshot spinazie / wortel / rode biet" → "AH Groenteshots (diverse soorten)".
// Alleen als winkel, korting en looptijd gelijk zijn: anders zijn het echt verschillende aanbiedingen.
import { createHash } from 'node:crypto';

// [herkenning op productnaam, naam op de kaart]
const FAMILIES = [
  [/verspakket/, 'Verspakketten'],
  [/groenteshot|fruitshot|gembershot|\bginger (?!beer|ale)|\bshots?\b/, 'Shots'],
  [/smoothie/, 'Smoothies'],
  [/maaltijdsalade/, 'Maaltijdsalades'],
  [/maaltijdsoep|verse soep/, 'Verse soepen'],
  [/\bbowl/, 'Bowls'],
];
const HOUSE = /^(ah|jumbo|plus|dekamarkt|deka|lidl|aldi)\b/i;

function familyOf(title) {
  const t = title.toLowerCase();
  for (const [re, label] of FAMILIES) if (re.test(t)) return label;
  return null;
}

// De losse producten achter een kaart (voor het venster bij het aanklikken).
const MAX_ITEMS = 60;
const itemsOf = (o) => o.items || [{ titel: o.titel, info: o.info || null, prijs: o.prijs ?? null, vanPrijs: o.vanPrijs || null, foto: o.foto || null, link: o.link || null }];
function collectItems(list) {
  const seen = new Set();
  const out = [];
  for (const it of list.flatMap(itemsOf)) {
    const k = `${it.titel}|${it.info}`;
    if (seen.has(k)) continue;
    seen.add(k);
    out.push(it);
  }
  return out.sort((a, b) => a.titel.localeCompare(b.titel, 'nl')).slice(0, MAX_ITEMS);
}

const priceNum = (o) => (typeof o.prijs === 'number' ? o.prijs : Infinity);
const countOf = (o) => {
  const m = (o.info || '').match(/keuze uit (\d+)/);
  return m ? Number(m[1]) : 1;
};

export function mergeFamilies(offers) {
  const groups = new Map();
  const out = [];
  for (const o of offers) {
    const fam = familyOf(o.titel || '');
    if (!fam || !o.korting) {
      // Al gegroepeerd door de bron ("keuze uit 4 producten")? Dan wel de soortnaam als titel.
      if (fam && countOf(o) > 1) {
        const brand = (o.titel.match(HOUSE) || [''])[0];
        o = { ...o, titel: `${brand ? `${brand} ` : ''}${fam} (diverse soorten)`, zoek: [o.titel, o.zoek].filter(Boolean).join(' | ') };
      }
      out.push(o);
      continue;
    }
    const key = [o.winkel, fam, o.korting.toLowerCase(), o.van, o.tot].join('|');
    if (!groups.has(key)) groups.set(key, { fam, list: [] });
    groups.get(key).list.push(o);
  }
  for (const [key, { fam, list }] of groups) {
    if (list.length === 1 && countOf(list[0]) === 1) { out.push(list[0]); continue; }
    const rep = [...list].sort((a, b) => (!!b.foto - !!a.foto) || priceNum(a) - priceNum(b))[0];
    const brand = (rep.titel.match(HOUSE) || [''])[0];
    const n = list.reduce((t, o) => t + countOf(o), 0);
    const size = (rep.info || '').split(' · ').find((x) => !/keuze uit/.test(x));
    out.push({
      ...rep,
      id: createHash('sha1').update(`fam|${key}`).digest('hex').slice(0, 12),
      titel: `${brand ? `${brand} ` : ''}${fam} (diverse soorten)`,
      prijs: Math.min(...list.map(priceNum)) === Infinity ? rep.prijs : Math.min(...list.map(priceNum)),
      info: [size, `keuze uit ${n} producten`].filter(Boolean).join(' · '),
      zoek: list.map((o) => [o.titel, o.zoek].filter(Boolean).join(' | ')).join(' | ').slice(0, 600),
      items: collectItems(list),
    });
  }
  return out;
}

// Meerstuks-acties ("3 voor €5", "2 + 1 gratis", "2e halve prijs") gelden bij de winkel vaak voor een hele reeks:
// zelfde winkel, korting, looptijd en categorie = één kaart ("AH Ananas met dip, Mango met dip en meer").
const MERGE_CATS = new Set(['fruit', 'groente']);
const MULTI = /^\d+\s*voor\b|\d\s*\+\s*\d|^2e\b|tweede/i;

export function mergeDeals(offers) {
  const groups = new Map();
  const out = [];
  for (const o of offers) {
    const brand = ((o.titel || '').match(HOUSE) || [''])[0].toLowerCase();
    // Alleen huismerk-producten (AH, Jumbo, PLUS, …) uit de versafdeling: daar zijn het echt dezelfde actie-bakjes.
    // A-merken met dezelfde korting zijn vaak verschillende acties en blijven los.
    if (!o.korting || !MULTI.test(o.korting) || /diverse soorten/.test(o.titel) || !brand || !MERGE_CATS.has(o.categorie)) { out.push(o); continue; }
    const key = [o.winkel, o.categorie, o.korting.toLowerCase().replace(/\s+/g, ''), o.van, o.tot, brand].join('|');
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push(o);
  }
  for (const [key, list] of groups) {
    if (list.length === 1) { out.push(list[0]); continue; }
    const rep = [...list].sort((a, b) => (!!b.foto - !!a.foto) || priceNum(a) - priceNum(b))[0];
    const brand = (rep.titel.match(HOUSE) || [''])[0];
    const strip = (t) => t.replace(HOUSE, '').trim();
    const names = [...new Set(list.map((o) => strip(o.titel)))].sort((a, b) => a.length - b.length);
    const titel = `${brand ? `${brand} ` : ''}${names.slice(0, 2).join(', ')}${names.length > 2 ? ' en meer' : ''}`;
    const n = list.reduce((t, o) => t + countOf(o), 0);
    out.push({
      ...rep,
      id: createHash('sha1').update(`deal|${key}`).digest('hex').slice(0, 12),
      titel,
      prijs: Math.min(...list.map(priceNum)) === Infinity ? rep.prijs : Math.min(...list.map(priceNum)),
      info: `keuze uit ${n} producten`,
      zoek: list.map((o) => [o.titel, o.zoek].filter(Boolean).join(' | ')).join(' | ').slice(0, 600),
      items: collectItems(list),
    });
  }
  return out;
}

// Algemene regel: producten die op álle kenmerken gelijk zijn, zijn varianten van één actie.
// Zelfde winkel, looptijd, meerstuks-korting, prijs, afdeling en merk; inhoud (gewicht/ml) mag tot 20% verschillen.
const SIZE = /(\d+(?:[.,]\d+)?)\s?(kg|kilo|gram|gr|g|ml|cl|liter|l|stuks?|st)\b/i;
const SPELING = 1.2;

function sizeOf(o) {
  const parts = (o.info || '').split(' · ').filter((x) => !/keuze uit/.test(x));
  const hit = parts.find((x) => SIZE.test(x)) || (o.titel.match(SIZE) || [])[0];
  if (!hit) return null;
  const [, num, unit] = hit.match(SIZE);
  let n = Number(num.replace(',', '.'));
  let u = unit.toLowerCase();
  if (u === 'kg' || u === 'kilo') { n *= 1000; u = 'g'; } else if (u === 'gram' || u === 'gr') u = 'g';
  else if (u === 'l' || u === 'liter') { n *= 1000; u = 'ml'; } else if (u === 'cl') { n *= 10; u = 'ml'; }
  else if (u.startsWith('st')) u = 'st';
  return n > 0 ? { n, u } : null;
}

function sizeLabel(list) {
  const s = list.map(sizeOf).filter(Boolean);
  if (!s.length) return null;
  const fmt = ({ n, u }) => (u === 'g' && n >= 1000 ? `${+(n / 1000).toFixed(2)} kg` : u === 'ml' && n >= 1000 ? `${+(n / 1000).toFixed(2)} l` : `${+n.toFixed(0)} ${u === 'st' ? 'stuks' : u}`);
  const lo = s.reduce((a, b) => (b.n < a.n ? b : a)), hi = s.reduce((a, b) => (b.n > a.n ? b : a));
  return lo.n === hi.n ? fmt(lo) : `${fmt(lo).replace(/ \S+$/, '')}–${fmt(hi)}`;
}

export function mergeSimilar(offers) {
  const groups = new Map();
  const out = [];
  for (const o of offers) {
    const size = sizeOf(o);
    // Alleen meerstuks-acties ("2 voor 7.50", "1+1 gratis"): een percentage of op=op geldt per product.
    if (!o.korting || !MULTI.test(o.korting) || !size || typeof o.prijs !== 'number' || /diverse soorten/.test(o.titel)) { out.push(o); continue; }
    // Huismerk mag onderling samen; een A-merk alleen met hetzelfde merk (Syoss blijft los van Listerine).
    const house = ((o.titel || '').match(HOUSE) || [''])[0].toLowerCase();
    const merk = house || (o.titel || '').toLowerCase().split(/\s+/)[0];
    const key = [o.winkel, o.van, o.tot, o.korting.toLowerCase().replace(/\s+/g, ''), o.prijs.toFixed(2), o.categorie, size.u, merk].join('|');
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push({ o, size });
  }
  // Binnen een groep: op inhoud sorteren; een nieuwe kaart pas bij een sprong van meer dan 20% naar het vorige product.
  const clusters = [];
  for (const [key, items] of groups) {
    items.sort((a, b) => a.size.n - b.size.n);
    let cur = null;
    for (const it of items) {
      if (!cur || it.size.n > cur.last * SPELING) { cur = { key: `${key}|${it.size.n}`, list: [] }; clusters.push(cur); }
      cur.last = it.size.n;
      cur.list.push(it.o);
    }
  }
  for (const { key, list } of clusters) {
    if (list.length === 1) { out.push(list[0]); continue; }
    const rep = [...list].sort((a, b) => (!!b.foto - !!a.foto))[0];
    // Titel: het gezamenlijke begin van de namen ("AH 85% Groenteshot"), anders de eerste twee namen.
    const words = list.map((o) => o.titel.split(/\s+/));
    const common = [];
    for (let i = 0; i < words[0].length; i++) {
      const w = words[0][i];
      if (words.every((ws) => ws[i] && ws[i].toLowerCase() === w.toLowerCase())) common.push(w); else break;
    }
    const minWords = HOUSE.test(common[0] || '') ? 3 : 2; // "AH Verse" zegt te weinig, "AH Scharrel kip" wel
    const brand = (list[0].titel.match(HOUSE) || [''])[0];
    const strip = (t) => t.replace(HOUSE, '').trim();
    const titel = common.length >= minWords
      ? `${common.join(' ')} (diverse soorten)`
      : `${brand ? `${brand} ` : ''}${strip(list[0].titel)}, ${strip(list[1].titel)}${list.length > 2 ? ' en meer' : ''}`;
    const n = list.reduce((t, o) => t + countOf(o), 0);
    out.push({
      ...rep,
      id: createHash('sha1').update(`sim|${key}`).digest('hex').slice(0, 12),
      titel,
      info: [sizeLabel(list), `keuze uit ${n} producten`].filter(Boolean).join(' · '),
      zoek: list.map((o) => [o.titel, o.zoek].filter(Boolean).join(' | ')).join(' | ').slice(0, 600),
      items: collectItems(list),
    });
  }
  return out;
}
