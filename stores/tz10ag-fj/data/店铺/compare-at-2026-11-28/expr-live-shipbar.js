(async () => {
  const r = await fetch(location.href.split('?')[0] + '?v=' + Date.now(), { cache: 'no-store' });
  const html = await r.text();
  const grab = (re) => { const m = html.match(re); return m ? m[1].replace(/\s+/g, ' ').trim() : null; };
  return JSON.stringify({
    url: location.href.split('?')[0],
    status: r.status,
    ship_away: grab(/away from free shipping/gi) ? (html.match(/[^<>]{0,40}away from free shipping/) || [''])[0].trim() : null,
    over_line: (html.match(/Free shipping on orders over[^<]{0,40}/) || [''])[0].trim(),
    has_dollar59: /over \$59/.test(html),
    blocks_viewers: /people are viewing/.test(html),
    blocks_adding: /people adding to cart/.test(html),
    blocks_sold: /items sold this month/.test(html),
    selling_fast: /Selling fast!/.test(html)
  });
})()
