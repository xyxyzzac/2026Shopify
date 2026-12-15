(async () => {
  const handles = ['glomyx-4k-64mp-flip-screen-digital-camera', 'diy-led-pixel-curtain-lights', 'glomyx-e2-84-a2-christmas-light'];
  const out = {};
  for (const h of handles) {
    try {
      const r = await fetch('/products/' + h + '.js?cb=' + Date.now(), { headers: { accept: 'application/json' }, cache: 'no-store' });
      if (r.status !== 200) { out[h] = { status: r.status }; continue; }
      const j = await r.json();
      out[h] = {
        price: j.price,
        compare_at_price: j.compare_at_price,
        compare_at_price_min: j.compare_at_price_min,
        compare_at_price_max: j.compare_at_price_max,
        compare_at_price_varies: j.compare_at_price_varies,
        variants: (j.variants || []).map((v) => [v.title, v.price, v.compare_at_price]).slice(0, 4)
      };
    } catch (e) { out[h] = { err: String(e) }; }
  }
  return JSON.stringify(out);
})()
