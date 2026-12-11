// Draait op https://www.aldi.nl/aanbiedingen.html of /aanbiedingen-volgende-week.html
(() => {
  const clean = (s) => (s || '').replace(/\s+/g, ' ').trim();
  const q = (root, suffix) => root.querySelector(`[data-testid$="${suffix}"]`);
  // Secties hebben id's als "Vanaf-Ma--07-12--Weekacties": daar halen we startdatum en thema uit.
  const anchors = [...document.querySelectorAll('[id^="Vanaf-"]')];
  const tiles = [...document.querySelectorAll('.product-tile')];
  const all = [
    ...anchors.map((el) => ({ type: 'h', el })),
    ...tiles.map((el) => ({ type: 't', el })),
  ].sort((a, b) => (a.el.compareDocumentPosition(b.el) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1));

  let section = '';
  let start = '';
  const out = [];
  for (const x of all) {
    if (x.type === 'h') {
      const m = x.el.id.match(/^Vanaf-([A-Za-z]+)--(\d{2})-(\d{2})-(?:-(.*))?$/);
      if (m) { start = `${m[2]}/${m[3]}`; section = (m[4] || '').replace(/-+/g, ' ').trim(); }
      continue;
    }
    const t = x.el;
    const img = t.querySelector('img');
    const brand = clean(q(t, 'brand-name')?.innerText);
    const name = clean(q(t, 'product-name')?.innerText);
    out.push({
      title: [brand, name].filter(Boolean).join(' '),
      deal: clean(q(t, 'tag-promo-label')?.innerText),
      priceNow: clean(q(t, 'tag-current-price-amount')?.innerText) || null,
      priceOld: clean(q(t, 'tag-cross-price-label')?.innerText) || null,
      img: img ? (img.src || img.currentSrc) : null,
      href: t.querySelector('a[href*="/product/"]')?.href || t.closest('a')?.href || null,
      section,
      periodText: start ? `vanaf ${start}` : '',
      text: clean(t.innerText),
    });
  }
  return out;
})();
