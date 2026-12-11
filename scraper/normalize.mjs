// Zet ruwe items van de extractors om naar één vast formaat, inclusief geldigheidsdatums.
import { createHash } from 'node:crypto';
import { categorize } from './categories.mjs';

const MONTHS = { jan: 0, feb: 1, maa: 2, mrt: 2, apr: 3, mei: 4, jun: 5, jul: 6, aug: 7, sep: 8, okt: 9, nov: 10, dec: 11 };

const iso = (d) => d.toISOString().slice(0, 10);
const addDays = (d, n) => new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate() + n));

/** Kies het jaar zodat de datum het dichtst bij de referentiedatum ligt (rond de jaarwisseling). */
function withYear(day, month, ref) {
  let best = null;
  for (const y of [ref.getUTCFullYear() - 1, ref.getUTCFullYear(), ref.getUTCFullYear() + 1]) {
    const d = new Date(Date.UTC(y, month, day));
    if (!best || Math.abs(d - ref) < Math.abs(best - ref)) best = d;
  }
  return best;
}

function monthIndex(word) {
  if (!word) return null;
  const k = word.toLowerCase().slice(0, 3);
  return k in MONTHS ? MONTHS[k] : null;
}

/** Zondag op of na datum d (einde van een maandag-tot-zondag-week). */
function sundayOnOrAfter(d) {
  const dow = d.getUTCDay(); // 0 = zondag
  return addDays(d, (7 - dow) % 7);
}

/**
 * Herkent o.a.: "7 t/m 13 dec", "9 december t/m 15 dec", "07/12 - 13/12",
 * "vanaf 10/12 - 13/12", "vanaf 07/12", "vanaf MA 14/12".
 */
export function parsePeriod(text, ref, store) {
  const t = (text || '').toLowerCase();
  let m;
  // dd/mm - dd/mm
  if ((m = t.match(/(\d{1,2})\/(\d{1,2})\s*-\s*(\d{1,2})\/(\d{1,2})/))) {
    const van = withYear(+m[1], +m[2] - 1, ref);
    let tot = withYear(+m[3], +m[4] - 1, ref);
    if (tot < van) tot = new Date(Date.UTC(tot.getUTCFullYear() + 1, tot.getUTCMonth(), tot.getUTCDate()));
    return { van: iso(van), tot: iso(tot) };
  }
  // "d [maand] t/m d maand"
  if ((m = t.match(/(\d{1,2})(?:\s+([a-z]+))?\s+t\/m\s+(\d{1,2})\s+([a-z]+)/))) {
    const endMonth = monthIndex(m[4]);
    let startMonth = monthIndex(m[2]);
    if (startMonth === null) startMonth = +m[1] > +m[3] ? (endMonth + 11) % 12 : endMonth;
    if (endMonth !== null) {
      const van = withYear(+m[1], startMonth, ref);
      let tot = withYear(+m[3], endMonth, ref);
      if (tot < van) tot = new Date(Date.UTC(tot.getUTCFullYear() + 1, tot.getUTCMonth(), tot.getUTCDate()));
      return { van: iso(van), tot: iso(tot) };
    }
  }
  // "vanaf [dag] dd/mm" zonder einddatum → t/m zondag (Plus: t/m dinsdag)
  if ((m = t.match(/vanaf\s+(?:[a-z]+\.?\s+)?(\d{1,2})\/(\d{1,2})/))) {
    const van = withYear(+m[1], +m[2] - 1, ref);
    const tot = store === 'plus' ? addDays(van, 6) : sundayOnOrAfter(van);
    return { van: iso(van), tot: iso(tot) };
  }
  return null;
}

function toNumber(s) {
  if (s == null) return null;
  const m = String(s).replace(',', '.').match(/\d+(\.\d+)?/);
  return m ? Number(m[0]) : null;
}

const cleanDeal = (s) => (s || '').replace(/\s+/g, ' ').replace(/€\s?/g, '€').trim();
// "2 VOOR" (Aldi) + prijs → "2 voor €6.00"
const fullDeal = (deal, price) => {
  const d = cleanDeal(deal);
  return /^\d+\s+voor$/i.test(d) && price ? `${d.toLowerCase()} €${price}` : d;
};

export function normalize(store, raw, ref = new Date()) {
  const seen = new Map();
  for (const r of raw) {
    if (!r.title) continue;
    const period = parsePeriod(r.periodText, ref, store);
    const offer = {
      id: '',
      winkel: store,
      titel: r.title.replace(/\s+/g, ' ').trim(),
      korting: fullDeal(r.deal, r.priceNow),
      prijs: toNumber(r.priceNow),
      vanPrijs: r.priceOld ? String(r.priceOld).replace(/\s+/g, ' ').trim() : null,
      info: r.unit || null,
      foto: r.img || null,
      link: r.href || null,
      categorie: categorize({ store, title: r.title, section: r.section }),
      afdeling: r.section || null,
      van: period?.van || null,
      tot: period?.tot || null,
    };
    offer.id = createHash('sha1').update(`${store}|${offer.titel}|${offer.van}`).digest('hex').slice(0, 12);
    // Hetzelfde product staat soms in meerdere secties (bijv. "uitgelicht" én de afdeling): houd de beste.
    const prev = seen.get(offer.id);
    if (!prev || (prev.categorie === 'nonfood' && offer.categorie !== 'nonfood')) seen.set(offer.id, offer);
  }
  return [...seen.values()];
}
