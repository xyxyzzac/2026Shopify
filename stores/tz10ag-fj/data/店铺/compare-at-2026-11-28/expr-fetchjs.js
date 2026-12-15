(async () => {
  const out = { url: location.href };
  try {
    const r = await fetch('/products/glomyx-4k-64mp-flip-screen-digital-camera.js?cb=' + Date.now(), { headers: { accept: 'application/json' }, cache: 'no-store' });
    out.status = r.status;
    const t = await r.text();
    out.bytes = t.length;
    if (r.status === 200) {
      const j = JSON.parse(t);
      out.title = j.title;
      out.variants = (j.variants || []).slice(0, 4).map((v) => [v.title, v.price, v.compare_at_price]);
      out.keys = Object.keys(j).filter((k) => /compare|price/i.test(k));
    } else {
      out.body = t.slice(0, 200);
    }
  } catch (e) {
    out.err = String(e);
  }
  return JSON.stringify(out);
})()
