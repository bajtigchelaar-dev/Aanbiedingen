// Draait op een Lidl-aanbiedingenpagina (bijv. https://www.lidl.nl/c/aanbiedingen/a10008785).
(() => {
  const clean = (s) => (s || '').replace(/\s+/g, ' ').trim();
  const out = [];
  for (const tile of document.querySelectorAll('.product-grid-box')) {
    let meta = {};
    try { meta = JSON.parse(decodeURIComponent(tile.getAttribute('data-gridbox-impression') || '{}')); } catch (e) {}
    const lines = tile.innerText.split('\n').map(clean).filter(Boolean);
    const text = lines.join(' | ');
    const title = clean(tile.getAttribute('fulltitle')) || meta.name || lines[1] || lines[0];
    const prices = lines.filter((l) => /^\d+[.,]\d{2}$/.test(l));
    // Korting: eerst "-25%", dan teksten als "1+1 gratis" of "2e halve prijs" (niet de titelregel zelf).
    const dealLines = lines.filter((l) => !l.includes(title) && !/^zonder|^met lidl plus$|^alleen|^\d+([.,]\d+)?$/i.test(l));
    const deal = dealLines.find((l) => /^-\d+\s?%$/.test(l))
      || dealLines.find((l) => /gratis|halve prijs|korting|\d+\s?\+\s?\d+|\d+ voor/i.test(l)) || '';
    const period = text.match(/(\d{2}\/\d{2})\s*-\s*(\d{2}\/\d{2})/) || text.match(/vanaf\s+\w+\.?\s+(\d{2}\/\d{2})/i);
    const lidlPlus = /met Lidl Plus/i.test(text);
    const img = tile.querySelector('img');
    out.push({
      title,
      deal: (lidlPlus ? 'Lidl Plus ' : '') + deal,
      priceNow: meta.price != null ? String(meta.price) : (prices[prices.length - 1] || null),
      priceOld: prices.length > 1 ? prices[0] : null,
      unit: lines.find((l) => /^\d+([.,]\d+)?\s?(g|kg|ml|l|cl|st|stuks?)\b/i.test(l)) || null,
      img: img ? img.currentSrc || img.src : null,
      href: tile.querySelector('a')?.href || null,
      section: meta.wonCategoryPrimary || meta.category || '',
      periodText: period ? period[0] : '',
      text,
    });
  }
  return out;
})();
