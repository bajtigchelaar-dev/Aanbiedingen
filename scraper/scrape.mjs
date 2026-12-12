// Haalt de aanbiedingen op van AH, Lidl, Aldi en PLUS en schrijft docs/data/aanbiedingen.json.
// Gebruik:  node scraper/scrape.mjs            (alle winkels)
//           node scraper/scrape.mjs ah lidl    (alleen deze winkels)
//           HEADFUL=1 node scraper/scrape.mjs  (browser zichtbaar, handig bij problemen)
import { chromium } from 'playwright';
import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { normalize } from './normalize.mjs';
import { CATEGORIES } from './categories.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
const OUT_DIR = path.join(here, '..', 'docs', 'data');
// OUT_NAME=ah schrijft naar docs/data/ah.json (gebruikt door de Mac voor AH).
const OUT_FILE = path.join(OUT_DIR, `${process.env.OUT_NAME || 'aanbiedingen'}.json`);
const DEBUG_DIR = path.join(here, '..', 'debug');
const extractor = (name) => readFile(path.join(here, 'extractors', `${name}.js`), 'utf8');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

// ISO-weeknummer, nodig voor AH (?week=51)
function isoWeek(d) {
  const t = new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()));
  const day = t.getUTCDay() || 7;
  t.setUTCDate(t.getUTCDate() + 4 - day);
  const yearStart = new Date(Date.UTC(t.getUTCFullYear(), 0, 1));
  return Math.ceil(((t - yearStart) / 86400000 + 1) / 7);
}
function nextMonday(d = new Date()) {
  const n = new Date(d);
  n.setDate(d.getDate() + ((8 - d.getDay()) % 7 || 7));
  return n;
}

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

// ---------- per supermarkt ----------

const CARD = '[data-testid="product-card-link-container"]';

/** Herkent een blokkadepagina van de beveiliging en stopt dan met een duidelijke melding (geen omweg). */
async function assertNotBlocked(page, name) {
  const text = await page.evaluate(() => document.body?.innerText.slice(0, 2000) || '');
  if (/verzoek is geblokkeerd|access denied|request (was )?blocked|referentienummer/i.test(text)) {
    throw new Error(`${name} blokkeert deze verbinding (beveiligingspagina). Haal ${name} op vanaf een thuisverbinding.`);
  }
}

async function scrapeAH(page) {
  const js = await extractor('ah');
  const out = [];
  await open(page, 'https://www.ah.nl/bonus');
  await assertNotBlocked(page, 'AH');
  await page.waitForSelector(CARD, { timeout: 15000 }).catch(() => {});
  await scrollAll(page, CARD, { maxRounds: 30 });
  const current = await page.evaluate(js);
  out.push(...current);

  // Volgende week: AH zet die meestal vanaf vrijdag/zaterdag online.
  const wk = isoWeek(nextMonday());
  await sleep(4000); // rustig aan: even wachten voor de volgende pagina
  await open(page, `https://www.ah.nl/bonus?week=${wk}`);
  if (page.url().includes(`week=${wk}`)) {
    await page.waitForSelector(CARD, { timeout: 15000 }).catch(() => {});
    await scrollAll(page, CARD, { maxRounds: 30 });
    const next = await page.evaluate(js);
    if (next.length && next[0].periodText !== current[0]?.periodText) out.push(...next);
  }
  return out;
}

async function scrapeLidl(page) {
  const js = await extractor('lidl');
  // De levensmiddelen-aanbiedingen staan allemaal op deze pagina. De "vanaf …"-pagina's in het menu
  // zijn non-food (speelgoed, huishouden, wintersport) en slaan we over.
  await open(page, 'https://www.lidl.nl/c/aanbiedingen/a10008785');
  const tiles = '.product-grid-box';
  // Lidl tekent de producttegels pas als ze in beeld komen. Daarom: bovenaan beginnen en
  // rustig naar beneden scrollen (een sprong naar onderen slaat de tussenliggende tegels over).
  const count = () => page.locator(tiles).count();
  console.log(`  Lidl: ${await count()} producten bij openen`);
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
    const n = await count();
    stable = atBottom && n === last ? stable + 1 : 0;
    last = n;
  }
  console.log(`  Lidl: ${await page.locator(tiles).count()} producten op de pagina`);
  await mkdir(DEBUG_DIR, { recursive: true }).catch(() => {});
  await page.screenshot({ path: path.join(DEBUG_DIR, 'lidl.png') }).catch(() => {});
  return page.evaluate(js);
}

async function scrapeAldi(page) {
  const js = await extractor('aldi');
  const out = [];
  for (const url of ['https://www.aldi.nl/aanbiedingen.html', 'https://www.aldi.nl/aanbiedingen-volgende-week.html']) {
    try {
      await open(page, url);
      await scrollAll(page, '.product-tile', { maxRounds: 40 });
      out.push(...(await page.evaluate(js)));
    } catch (e) {
      console.warn(`  Aldi ${url}: ${e.message}`);
    }
  }
  return out;
}

async function scrapePlus(page) {
  const js = await extractor('plus');
  await open(page, 'https://www.plus.nl/aanbiedingen');
  await scrollAll(page, '.plp-item-wrapper', { maxRounds: 100 });
  return page.evaluate(js);
}

const STORES = { ah: scrapeAH, lidl: scrapeLidl, aldi: scrapeAldi, plus: scrapePlus };

// ---------- hoofdprogramma ----------

async function main() {
  const wanted = process.argv.slice(2).filter((s) => s in STORES);
  const stores = wanted.length ? wanted : Object.keys(STORES);
  const today = new Date();
  const todayIso = today.toISOString().slice(0, 10);

  let previous = { offers: [], status: {} };
  try { previous = JSON.parse(await readFile(OUT_FILE, 'utf8')); } catch {}

  // BROWSER_CHANNEL=chrome gebruikt de Google Chrome die al op de computer staat.
  const browser = await chromium.launch({ headless: !process.env.HEADFUL, channel: process.env.BROWSER_CHANNEL || undefined });
  const context = await browser.newContext({
    locale: 'nl-NL',
    timezoneId: 'Europe/Amsterdam',
    viewport: { width: 1366, height: 900 },
  });

  const fresh = {};
  const status = { ...(previous.status || {}) };
  for (const store of stores) {
    const page = await context.newPage();
    const t0 = Date.now();
    try {
      console.log(`→ ${store}…`);
      const raw = await STORES[store](page);
      // Non-food (kleding, gereedschap, bloemen, enz.) laten we weg.
      const all = normalize(store, raw, today);
      const unknown = all.filter((o) => o.categorie === 'overig');
      if (unknown.length) console.log(`  Niet in te delen (weggelaten): ${unknown.map((o) => o.titel).join('; ')}`);
      const offers = all.filter((o) => o.categorie !== 'nonfood' && o.categorie !== 'overig');
      if (!offers.length) throw new Error('0 aanbiedingen gevonden (is de website veranderd?)');
      fresh[store] = offers;
      status[store] = { ok: true, aantal: offers.length, tijd: new Date().toISOString(), sec: Math.round((Date.now() - t0) / 1000) };
      console.log(`  ✓ ${offers.length} aanbiedingen`);
    } catch (e) {
      status[store] = { ...(status[store] || {}), ok: false, fout: String(e.message || e).slice(0, 300), poging: new Date().toISOString() };
      console.warn(`  ✗ ${store}: ${e.message}`);
      // Leg vast wat de browser te zien kreeg, zodat we kunnen zien wat er misging.
      try {
        await mkdir(DEBUG_DIR, { recursive: true });
        await page.screenshot({ path: path.join(DEBUG_DIR, `${store}.png`), fullPage: false });
        const info = await page.evaluate(() => ({ titel: document.title, url: location.href, tekst: document.body?.innerText.slice(0, 1500) }));
        await writeFile(path.join(DEBUG_DIR, `${store}.txt`), JSON.stringify(info, null, 2));
        console.warn(`    pagina: "${info.titel}" (${info.url})`);
        console.warn(`    tekst: ${info.tekst.replace(/\s+/g, ' ').slice(0, 400)}`);
      } catch {}
    } finally {
      await page.close();
    }
  }
  await browser.close();

  // Combineer: nieuwe data per winkel vervangt de oude; winkels die mislukten houden hun vorige data.
  // Verlopen aanbiedingen (tot < vandaag) gaan eruit.
  const kept = (previous.offers || []).filter((o) => !(o.winkel in fresh) && o.categorie !== 'nonfood');
  const all = [...kept, ...Object.values(fresh).flat()]
    .filter((o) => !o.tot || o.tot >= todayIso)
    .sort((a, b) => a.categorie.localeCompare(b.categorie) || a.titel.localeCompare(b.titel));

  await mkdir(OUT_DIR, { recursive: true });
  await writeFile(OUT_FILE, JSON.stringify({ bijgewerkt: new Date().toISOString(), categorieen: CATEGORIES.filter((c) => c.id !== 'nonfood'), status, offers: all }, null, 1));
  console.log(`Klaar: ${all.length} aanbiedingen → ${path.relative(process.cwd(), OUT_FILE)}`);

  if (!Object.keys(fresh).length) process.exitCode = 1;
}

main().catch((e) => { console.error(e); process.exit(1); });
