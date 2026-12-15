(async () => {
  const out = {};
  const h = 'glomyx-4k-64mp-flip-screen-digital-camera';
  for (const p of ['/products/' + h + '.js?cb=' + Date.now(), '/products/' + h + '.json?cb=' + Date.now()]) {
    const r = await fetch(p, { headers: { accept: 'application/json' }, cache: 'no-store' });
    const hdrs = {};
    r.headers.forEach((v, k) => { if (/age|cache|x-|etag|date|vary|server/i.test(k)) hdrs[k] = v; });
    let body = null;
    if (r.status === 200) { const j = await r.json(); body = { compare_at_price: j.compare_at_price, price: j.price, firstVariant: (j.variants || [])[0] ? [(j.variants[0].price), (j.variants[0].compare_at_price)] : null }; }
    out[p.replace(/\?cb=\d+/, '')] = { status: r.status, headers: hdrs, body };
    await new Promise((res) => setTimeout(res, 1200));
  }
  return JSON.stringify(out, null, 1);
})()
