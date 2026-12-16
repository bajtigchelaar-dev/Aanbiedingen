// Aanbiedingen ophalen via de PrijsProfeet API (https://www.prijsprofeet.nl/api).
// Gratis, zonder key; voorwaarde: zichtbare bronvermelding op de website (staat in de footer).
// Limiet zonder key: 30 verzoeken per minuut op de lijst-endpoints, dus we wachten ruim 2 s per pagina.
import { createHash } from 'node:crypto';
import { categorize, byKeyword, override, headOverride } from './categories.mjs';

const BASE = 'https://www.prijsprofeet.nl/api/v1';
const UA = 'Aanbiedingen/1.0 (+https://bajtigchelaar-dev.github.io/Aanbiedingen/)';
const PAUSE_MS = 2200;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

// Onze winkelcode → PrijsProfeet retailer-key
export const RETAILERS = { ah: 'albert_heijn', lidl: 'lidl', aldi: 'aldi', jumbo: 'jumbo', dekamarkt: 'dekamarkt', plus: 'plus' };

async function getJson(url, attempt = 1) {
  const res = await fetch(url, { headers: { 'User-Agent': UA, Accept: 'application/json' } });
  if (res.status === 429 || res.status === 503) {
    const wait = Number(res.headers.get('retry-after') || 30) * 1000;
    if (attempt > 4) throw new Error(`PrijsProfeet: te veel verzoeken (${res.status})`);
    await sleep(wait);
    return getJson(url, attempt + 1);
  }
  if (!res.ok) throw new Error(`PrijsProfeet ${res.status}: ${(await res.text()).slice(0, 200)}`);
  const notice = res.headers.get('x-prijsprofeet-notice');
  if (notice) console.warn(`  PrijsProfeet meldt: ${notice}`);
  return res.json();
}

/** Alle lopende en komende acties van één keten, pagina voor pagina (zoals de voorwaarden het bedoelen). */
export async function fetchRetailer(retailer) {
  const all = [];
  for (let page = 1; page <= 200; page++) {
    const url = `${BASE}/products?retailer=${retailer}&is_promotional=true&page_size=100&page=${page}&sort_by=product_id&sort_order=asc`;
    const j = await getJson(url);
    all.push(...(j.products || []));
    if (!j.products?.length || all.length >= j.total) break;
    await sleep(PAUSE_MS);
  }
  return all;
}

// PrijsProfeet-categorieën (18 + verzorging) → onze AH-indeling. 'a|b' = trefwoord kiest, anders de eerste.
const UNIFIED = {
  'groente-fruit': 'groente|fruit',
  'zuivel-eieren': 'zuivel',
  vega: 'vega',
  kaas: 'kaas|vleeswaren',
  vlees: 'vlees|vleeswaren',
  vis: 'vis',
  'brood-bakkerij': 'bakkerij',
  maaltijden: 'maaltijden',
  ontbijt: 'ontbijt',
  'pasta-rijst-wereldkeuken': 'pasta',
  'soepen-conserven-sauzen': 'soepen',
  'kruiden-specerijen': 'soepen',
  'snoep-koek-chips': 'snoep|borrel',
  frisdrank: 'frisdrank',
  'koffie-thee': 'koffie',
  'bier-wijn-sterke-drank': 'alcohol',
  bier: 'alcohol',
  wijn: 'alcohol',
  'sterke-drank': 'alcohol',
  diepvries: 'diepvries',
  huisdier: 'huisdier',
  huishouden: 'huishouden',
  'baby-kind': 'baby',
  huidverzorging: 'drogisterij',
  haarverzorging: 'drogisterij',
  deodorant: 'drogisterij',
  mondverzorging: 'drogisterij',
  gezondheid: 'drogisterij',
  drogisterij: 'drogisterij',
};

const NONFOOD_SECTION = /(non-food|hema|koken, tafelen|vrije tijd|speelgoed|kleding|bloemen|planten|wonen|tuin|kerstdecoratie|elektronica|multimedia|cadeau)/i;

function categorizeProduct(store, p) {
  const name = p.name || '';
  if (byKeyword(name) === 'nonfood') return 'nonfood';
  const ov = override(name);
  if (ov) return ov;
  const section = (p.retailer_category || '').split('/')[0];
  if (NONFOOD_SECTION.test(p.retailer_category || '')) return 'nonfood';
  // 1. de afdeling van de winkel zelf (AH, Jumbo, DekaMarkt, PLUS geven die mee)
  if (section) {
    const c = categorize({ store, title: name, section });
    if (c !== 'overig') return c;
  }
  // 2. de genormaliseerde PrijsProfeet-categorie, verfijnd met trefwoorden
  const u = UNIFIED[p.unified_category];
  if (u) {
    const opts = u.split('|');
    const kw = byKeyword(name);
    let cat = opts.includes(kw) ? kw : opts[0];
    const ho = headOverride(name); // "Gyros met paprika" is vlees, ook al staat het bij groente
    if (ho) cat = ho;
    if (cat === 'huisdier') return categorize({ store, title: name, section: 'huisdier' });
    return cat;
  }
  // 3. alleen de productnaam
  return byKeyword(name) || 'overig';
}

const HUISMERK = /^(ah|jumbo|plus|dekamarkt|deka|lidl|aldi)$/i;

/** Titel voor een actie met meerdere producten: het gemeenschappelijke begin ("Brouwerij 't IJ"), anders de representant. */
function groupTitle(list, rep) {
  if (list.length === 1) return rep.name;
  const words = list.map((p) => (p.name || '').split(/\s+/));
  const prefix = [];
  for (let i = 0; i < words[0].length; i++) {
    const w = words[0][i];
    if (words.every((ws) => ws[i] && ws[i].toLowerCase() === w.toLowerCase())) prefix.push(w); else break;
  }
  const meaningful = prefix.length >= 2 || (prefix.length === 1 && !HUISMERK.test(prefix[0]) && prefix[0].length > 2);
  return meaningful ? `${prefix.join(' ')} (diverse soorten)` : rep.name;
}

const euro = (n) => `€${Number(n).toFixed(2)}`;

/** Korting als korte tekst, bijvoorbeeld "1+1 gratis", "2 voor €4.00", "-25%", "Lidl Plus". */
function dealText(p) {
  const kws = (p.promotional_keywords || []).map((k) => k.replace(/\s+/g, ' ').trim());
  const good = kws.find((k) => /gratis|\bvoor\b|korting|%|halve prijs|\d\s?\+\s?\d|op=op|2e|tweede/i.test(k) && !/^bonus$/i.test(k));
  if (good) {
    const t = good.replace(/^online\s+/i, '');
    return t === t.toUpperCase() ? t.toLowerCase() : t; // "VOOR 4.99" → "voor 4.99"
  }
  if (p.loyalty_price && p.loyalty_program) return `${p.loyalty_program}-prijs`;
  if (p.multi_buy_quantity && p.multi_buy_price) return `${p.multi_buy_quantity} voor ${euro(p.multi_buy_price)}`;
  if (p.savings_percentage >= 5) return `-${Math.round(p.savings_percentage)}%`;
  if (p.promotion_type === 'limited' || kws.some((k) => /op=op/i.test(k))) return 'OP=OP';
  return '';
}

/**
 * Zet PrijsProfeet-producten om naar onze aanbiedingen.
 * Varianten van dezelfde actie (zelfde promo_group_id en startdatum) worden één kaart, net als op de AH-site.
 */
// Eén product binnen een actie, voor het venster "welke producten horen erbij".
function ppItem(p) {
  const loyalty = p.loyalty_price && p.loyalty_price < p.price;
  return {
    titel: p.name,
    info: p.quantity || null,
    prijs: loyalty ? p.loyalty_price : p.price ?? null,
    vanPrijs: loyalty ? euro(p.price) : p.original_price ? euro(p.original_price) : null,
    foto: p.image_url || null,
    link: p.product_url || null,
  };
}

export function normalizePP(store, products, todayIso) {
  const keep = products.filter((p) =>
    !p.online_only &&
    !/FREE/i.test(p.promo_group_id || '') &&                // AH "gratis bezorging"-acties (alleen online)
    (p.promotion_status === 'active' || p.promotion_status === 'upcoming') &&
    (!p.valid_until || p.valid_until >= todayIso));

  const groups = new Map();
  for (const p of keep) {
    const key = `${p.promo_group_id || p.product_id}|${p.valid_from || ''}`;
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push(p);
  }

  const out = [];
  for (const [key, list] of groups) {
    // Representant: liefst een product mét foto en mét van-prijs.
    const rep = [...list].sort((a, b) => (!!b.image_url - !!a.image_url) || (!!b.original_price - !!a.original_price))[0];
    const loyalty = rep.loyalty_price && rep.loyalty_price < rep.price;
    const n = list.length;
    const categorie = categorizeProduct(store, rep);
    const offer = {
      id: createHash('sha1').update(`${store}|${key}`).digest('hex').slice(0, 12),
      winkel: store,
      titel: groupTitle(list, rep),
      korting: dealText(rep),
      prijs: loyalty ? rep.loyalty_price : rep.price ?? null,
      vanPrijs: loyalty ? euro(rep.price) : rep.original_price ? euro(rep.original_price) : null,
      info: [rep.quantity, n > 1 ? `keuze uit ${n} producten` : ''].filter(Boolean).join(' · ') || null,
      foto: rep.image_url || null,
      link: rep.product_url || null,
      categorie,
      afdeling: rep.retailer_category || rep.unified_category || null,
      van: rep.valid_from || null,
      tot: rep.valid_until || null,
    };
    if (n > 1) {
      offer.zoek = list.map((p) => p.name).join(' | ').slice(0, 400);
      offer.items = list.map(ppItem);
    }
    out.push(offer);
  }
  return out;
}
