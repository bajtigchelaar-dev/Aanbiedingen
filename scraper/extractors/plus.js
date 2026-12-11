// Draait op https://www.plus.nl/aanbiedingen
(() => {
  const clean = (s) => (s || '').replace(/\s+/g, ' ').trim();
  const headings = [...document.querySelectorAll('h2')];
  const items = [...document.querySelectorAll('.plp-item-wrapper')];
  const all = [
    ...headings.map((el) => ({ type: 'h', el })),
    ...items.map((el) => ({ type: 'i', el })),
  ].sort((a, b) => (a.el.compareDocumentPosition(b.el) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1));

  const pageMatch = document.body.innerText.match(/(maandag|dinsdag|woensdag|donderdag|vrijdag|zaterdag|zondag) (\d{1,2} [a-z]+) t\/m (maandag|dinsdag|woensdag|donderdag|vrijdag|zaterdag|zondag) (\d{1,2} [a-z]+)/i);
  const pagePeriod = pageMatch ? `${pageMatch[2]} t/m ${pageMatch[4]}` : '';

  let section = '';
  const out = [];
  for (const x of all) {
    if (x.type === 'h') { section = clean(x.el.innerText); continue; }
    const it = x.el;
    const title = clean(it.querySelector('.plp-item-name')?.innerText);
    if (!title) continue;
    const int = clean(it.querySelector('.product-header-price-integer')?.innerText).replace(/\.$/, '');
    const dec = clean(it.querySelector('.product-header-price-decimals')?.innerText);
    const labels = [...it.querySelectorAll('.promo-offer-label')].map((l) => clean(l.innerText)).filter(Boolean);
    const text = clean(it.innerText);
    const ownPeriod = text.match(/t\/m (\d{1,2} [a-z]+)/i);
    // Let op: er staan soms ook spaarzegel-plaatjes in de tegel; pak de echte productfoto.
    const img = it.querySelector('img[id$="ProductImage"]') || it.querySelector('.plp-item-image img');
    const exampleText = clean(it.querySelector('.plp-item-complementary')?.innerText);
    const example = exampleText && /Bijv\./.test(exampleText)
      ? [exampleText.replace(/\s*t\/m \d{1,2} [a-z]+\.?\s*$/i, '')]
      : text.match(/Bijv\..*?voor \d+\.\d{2}\./);
    out.push({
      title,
      deal: labels.filter((l) => !/gratis bezorging/i.test(l)).join(' · ') || labels.join(' · '),
      priceNow: int ? `${int}.${dec || '00'}` : null,
      priceOld: clean(it.querySelector('.product-header-price-previous')?.innerText) || null,
      unit: example ? example[0] : null,
      img: img && img.src ? img.src.replace(/w=\d+&h=\d+/, 'w=240&h=240') : null,
      href: (it.querySelector('a[href]') || it.closest('a[href]'))?.href
        || `https://www.plus.nl/zoekresultaten?SearchTerm=${encodeURIComponent(title)}`,
      section,
      periodText: ownPeriod ? `${pageMatch ? pageMatch[2] : ''} t/m ${ownPeriod[1]}` : pagePeriod,
      text,
    });
  }
  return out;
})();
