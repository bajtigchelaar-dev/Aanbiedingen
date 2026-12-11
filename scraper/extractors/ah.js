// Draait in de pagina https://www.ah.nl/bonus — geeft ruwe aanbiedingen terug.
(() => {
  const clean = (s) => (s || '').replace(/\s+/g, ' ').trim();
  const headings = [...document.querySelectorAll('h2, h3')];
  const cards = [...document.querySelectorAll('[data-testid="product-card-link-container"]')];

  // Zet koppen en kaarten in documentvolgorde, zodat elke kaart de afdeling erboven krijgt.
  const all = [
    ...headings.map((el) => ({ type: 'h', el })),
    ...cards.map((el) => ({ type: 'c', el })),
  ].sort((a, b) => (a.el.compareDocumentPosition(b.el) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1));

  const periodMatch = document.body.innerText.match(/(\d{1,2})(?: [a-z]+)? t\/m (\d{1,2}) ([a-z]+)/i);
  const periodText = periodMatch ? periodMatch[0] : '';

  let section = null;
  const out = [];
  for (const x of all) {
    if (x.type === 'h') { section = clean(x.el.innerText); continue; }
    const a = x.el;
    const box = a.parentElement;
    const href = a.getAttribute('href') || '';
    // "Gratis bezorging bij X euro" zijn alleen online bezorgacties: overslaan.
    if (/\/groep\/FREE/i.test(href)) continue;
    const label = a.getAttribute('aria-label') || '';
    const title = clean(box.querySelector('p')?.innerText) || label.split(',')[0];
    const img = box.querySelector('img');
    // Korting staat zichtbaar op de kaart ("2+2 gratis", "2 voor 4.00"); anders uit het aria-label.
    const visible = box.innerText.split('\n').map(clean)
      .filter((l) => l && l !== title && !/^uitgelicht$/i.test(l) && !/^\*/.test(l));
    const parts = label.split(', ');
    const deal = visible.find((l) => /gratis|voor|korting|halve|prijs|%|\d\+\d/i.test(l))
      || (parts.length > 1 ? parts[parts.length - 1] : '');
    const priceMatch = deal.match(/(\d+[.,]\d{2})/);
    out.push({
      title,
      deal: deal.replace(/^uitgelicht\s*/i, ''),
      priceNow: priceMatch ? priceMatch[1].replace(',', '.') : null,
      priceOld: null,
      img: img ? img.currentSrc || img.src : null,
      href: new URL(a.getAttribute('href'), location.origin).href,
      section,
      periodText,
      text: clean(box.innerText),
    });
  }
  return out;
})();
