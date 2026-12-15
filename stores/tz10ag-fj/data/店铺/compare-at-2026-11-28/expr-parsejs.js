(() => {
  try {
    const j = JSON.parse(document.body.innerText);
    return JSON.stringify({
      title: j.title,
      handle: j.handle,
      price: j.price,
      compare_at_price: j.compare_at_price,
      compare_at_price_min: j.compare_at_price_min,
      variants: (j.variants || []).slice(0, 3).map((v) => [v.title, v.price, v.compare_at_price])
    });
  } catch (e) {
    return JSON.stringify({ err: String(e), head: (document.body.innerText || '').slice(0, 200) });
  }
})()
