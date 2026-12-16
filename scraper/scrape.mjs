// Haalt de aanbiedingen op en schrijft docs/data/aanbiedingen.json.
//   AH, Aldi, Jumbo en DekaMarkt: via de PrijsProfeet API (zie prijsprofeet.mjs).
//   Lidl en PLUS: van hun eigen website, met PrijsProfeet als aanvulling (volgende week) en vangnet.
// Gebruik:  node scraper/scrape.mjs            (alle winkels)
//           node scraper/scrape.mjs ah plus    (alleen deze winkels)
import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { normalize } from './normalize.mjs';
import { CATEGORIES } from './categories.mjs';
import { RETAILERS, fetchRetailer, normalizePP } from './prijsprofeet.mjs';
import { mergeFamilies, mergeSimilar, mergeDeals } from './merge.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
const OUT_DIR = path.join(here, '..', 'docs', 'data');
const OUT_FILE = path.join(OUT_DIR, 'aanbiedingen.json');
const DEBUG_DIR = path.join(here, '..', 'debug');
const extractor = (name) => readFile(path.join(here, 'extractors', `${name}.js`), 'utf8');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

// Welke bron per winkel
// - Alleen PrijsProfeet:            AH, Aldi, Jumbo, DekaMarkt
// - Eigen website + PrijsProfeet:   Lidl en PLUS. De website levert deze week (met foto's, links en kortingstekst);
//   PrijsProfeet vult volgende week aan (Lidl) en neemt het over als de website-scraper faalt (vangnet).
const ALL = ['ah', 'jumbo', 'lidl', 'aldi', 'plus', 'dekamarkt'];
const SITE = ['lidl', 'plus'];
const MIN_SITE = { lidl: 15, plus: 40 }; // minder dan dit = scraper werkt niet goed, gebruik het vangnet

// ---------- PLUS via de website (Playwright) ----------

async function dismissCookies(page) {
  // Kies waar mogelijk de privacyvriendelijke optie.
  const labels = [/^(alles )?weigeren$/i, /alleen (noodzakelijke|functionele)/i, /^afwijzen$/i, /niet akkoord/i,
    /^(alles )?accepteren$/i, /^akkoord$/i, /accepteer/i];
  for (const re of labels) {
    const btn = page.getByRole('button', { name: re }).first();
    if (await btn.isVisible({ timeout: 500 }).catch(() => false)) {
      await btn.click().catch(() => {});
      await sleep(800);
      return;
    }
  }
}

/** Scrollt tot er geen nieuwe items meer bijkomen én de onderkant bereikt is
 *  (werkt ook bij een binnenste scrollvlak, zoals bij PLUS). */
async function scrollAll(page, selector, { maxRounds = 80 } = {}) {
  let last = -1;
  let stable = 0;
  const vp = page.viewportSize();
  await page.mouse.move(vp.width / 2, vp.height / 2);
  for (let i = 0; i < maxRounds; i++) {
    await page.mouse.wheel(0, 1600);
    const atBottom = await page.evaluate(() => {
      window.scrollBy(0, 1600);
      let bottom = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 50;
      for (const el of document.querySelectorAll('.screen-container, [class*="scroll"]')) {
        if (el.scrollHeight > el.clientHeight + 50) {
          el.scrollTop += 1600;
          bottom = bottom && el.scrollTop + el.clientHeight >= el.scrollHeight - 50;
        }
      }
      return bottom;
    });
    await sleep(900);
    const n = await page.locator(selector).count();
    stable = n === last ? stable + 1 : 0;
    last = n;
    if (atBottom && stable >= 4) break;
  }
  return last;
}

/** Klikt op "Toon meer" tot alle producten geladen zijn (stopt als er niets meer bijkomt). */
async function clickLoadMore(page, re, itemSelector, max = 40) {
  let stuck = 0;
  for (let i = 0; i < max && stuck < 2; i++) {
    const btn = page.locator('button, a, [role="button"]').filter({ hasText: re }).last();
    if (!(await btn.isVisible({ timeout: 2000 }).catch(() => false))) break;
    const before = await page.locator(itemSelector).count();
    await btn.scrollIntoViewIfNeeded().catch(() => {});
    await btn.click({ timeout: 5000 }).catch(() => {});
    await page.waitForFunction(
      ([sel, n]) => document.querySelectorAll(sel).length > n, [itemSelector, before], { timeout: 10000 },
    ).catch(() => {});
    const after = await page.locator(itemSelector).count();
    stuck = after > before ? 0 : stuck + 1;
  }
}

async function open(page, url) {
  await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 60000 });
  await sleep(2500);
  await dismissCookies(page);
}


async function scrapePlus(page) {
  const js = await extractor('plus');
  await open(page, 'https://www.plus.nl/aanbiedingen');
  await scrollAll(page, '.plp-item-wrapper', { maxRounds: 100 });
  return page.evaluate(js);
}

async function scrapeLidl(page) {
  const js = await extractor('lidl');
  await open(page, 'https://www.lidl.nl/c/aanbiedingen/a10008785');
  const tiles = '.product-grid-box';
  // Lidl tekent de tegels pas als ze in beeld komen: bovenaan beginnen en rustig naar beneden scrollen.
  await page.evaluate(() => window.scrollTo(0, 0));
  await sleep(500);
  let stable = 0;
  let last = -1;
  for (let i = 0; i < 120 && stable < 6; i++) {
    const atBottom = await page.evaluate(() => {
      window.scrollBy(0, 500);
      return window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 50;
    });
    await sleep(700);
    const n = await page.locator(tiles).count();
    stable = atBottom && n === last ? stable + 1 : 0;
    last = n;
  }
  console.log(`  Lidl-website: ${last} producten op de pagina`);
  return page.evaluate(js);
}

const SITE_SCRAPERS = { lidl: scrapeLidl, plus: scrapePlus };

async function scrapeSite(stores, todayDate) {
  const results = {};
  if (!stores.length) return results;
  let browser;
  try {
    const { chromium } = await import('playwright');
    browser = await chromium.launch({ headless: !process.env.HEADFUL });
  } catch (e) {
    for (const s of stores) results[s] = new Error(`browser start niet: ${e.message}`);
    return results;
  }
  const context = await browser.newContext({ locale: 'nl-NL', timezoneId: 'Europe/Amsterdam', viewport: { width: 1366, height: 900 } });
  for (const store of stores) {
    const page = await context.newPage();
    try {
      const raw = await SITE_SCRAPERS[store](page);
      results[store] = normalize(store, raw, todayDate);
    } catch (e) {
      results[store] = e;
      try {
        await mkdir(DEBUG_DIR, { recursive: true });
        await page.screenshot({ path: path.join(DEBUG_DIR, `${store}.png`) });
      } catch {}
    } finally {
      await page.close();
    }
  }
  await browser.close();
  return results;
}

// ---------- hoofdprogramma ----------

async function main() {
  const args = process.argv.slice(2);
  const stores = args.length ? args.filter((s) => ALL.includes(s)) : ALL;
  const today = new Date();
  const todayIso = today.toISOString().slice(0, 10);

  let previous = { offers: [], status: {} };
  try { previous = JSON.parse(await readFile(OUT_FILE, 'utf8')); } catch {}

  const fresh = {};
  const status = { ...(previous.status || {}) };
  const clean = (store, offers) => {
    const unknown = offers.filter((o) => o.categorie === 'overig');
    if (unknown.length) console.log(`  ${store}: niet in te delen (weggelaten): ${unknown.slice(0, 30).map((o) => o.titel).join('; ')}`);
    return offers.filter((o) => o.categorie !== 'nonfood' && o.categorie !== 'overig');
  };

  // 1. PrijsProfeet voor alle winkels (ook Lidl en PLUS, als aanvulling en vangnet)
  const api = {};
  for (const store of stores) {
    try {
      console.log(`→ ${store}: PrijsProfeet…`);
      api[store] = clean(store, normalizePP(store, await fetchRetailer(RETAILERS[store]), todayIso));
      console.log(`  ${api[store].length} aanbiedingen`);
    } catch (e) {
      api[store] = e;
      console.warn(`  ✗ PrijsProfeet ${store}: ${e.message}`);
    }
    await sleep(2200);
  }

  // 2. Eigen websites voor Lidl en PLUS
  const siteStores = stores.filter((s) => SITE.includes(s));
  if (siteStores.length) console.log(`→ websites: ${siteStores.join(', ')}…`);
  const site = await scrapeSite(siteStores, today);

  // 3. Per winkel de beste combinatie kiezen
  for (const store of stores) {
    const fromApi = api[store] instanceof Error ? null : api[store];
    let fromSite = null;
    if (SITE.includes(store)) {
      if (site[store] instanceof Error) console.warn(`  ✗ ${store}-website: ${site[store].message}`);
      else if (site[store]) fromSite = clean(store, site[store]);
      if (fromSite && fromSite.length < MIN_SITE[store]) {
        console.warn(`  ${store}-website gaf maar ${fromSite.length} aanbiedingen: vangnet gebruiken`);
        fromSite = null;
      }
    }
    let offers;
    let bron;
    if (fromSite) {
      // Website voor deze week; uit PrijsProfeet alleen wat later begint (volgende week).
      const later = (fromApi || []).filter((o) => o.van && o.van > todayIso);
      offers = [...fromSite, ...later];
      bron = later.length ? 'website + PrijsProfeet' : 'website';
    } else if (fromApi && fromApi.length) {
      offers = fromApi;
      bron = SITE.includes(store) ? 'PrijsProfeet (reserve)' : 'PrijsProfeet';
    }
    if (offers?.length) {
      offers = mergeSimilar(mergeDeals(mergeFamilies(offers))); // losse shots, verspakketten en meerstuks-acties samenvoegen
      fresh[store] = offers;
      status[store] = { ok: true, aantal: offers.length, bron, tijd: new Date().toISOString() };
      console.log(`  ✓ ${store}: ${offers.length} aanbiedingen (${bron})`);
    } else {
      const fout = (api[store] instanceof Error && api[store].message) || (site[store] instanceof Error && site[store].message) || '0 aanbiedingen gevonden';
      status[store] = { ...(status[store] || {}), ok: false, fout: String(fout).slice(0, 300), poging: new Date().toISOString() };
      console.warn(`  ✗ ${store}: ${fout}`);
    }
  }

  // Nieuwe data per winkel vervangt de oude; winkels die mislukten houden hun vorige data. Verlopen acties gaan eruit.
  const kept = (previous.offers || []).filter((o) => !(o.winkel in fresh) && ALL.includes(o.winkel));
  const offers = [...kept, ...Object.values(fresh).flat()]
    .filter((o) => !o.tot || o.tot >= todayIso)
    .sort((a, b) => a.categorie.localeCompare(b.categorie) || a.titel.localeCompare(b.titel));

  await mkdir(OUT_DIR, { recursive: true });
  await writeFile(OUT_FILE, JSON.stringify({
    bijgewerkt: new Date().toISOString(),
    bron: 'PrijsProfeet, lidl.nl en plus.nl',
    categorieen: CATEGORIES.filter((c) => c.id !== 'nonfood'),
    status: Object.fromEntries(Object.entries(status).filter(([k]) => ALL.includes(k))),
    offers,
  }));
  console.log(`Klaar: ${offers.length} aanbiedingen → ${path.relative(process.cwd(), OUT_FILE)}`);
  if (!Object.keys(fresh).length) process.exitCode = 1;
}

main().catch((e) => { console.error(e); process.exit(1); });
