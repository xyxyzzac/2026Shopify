(async () => {
  const out = { url: location.href };
  const btn = document.querySelector('button[name="add"]') || document.querySelector('form[action*="/cart/add"] button[type="submit"]') || document.querySelector('.hdt-product-form button[type="submit"]');
  out.btnFound = !!btn;
  out.btnText = btn ? btn.innerText.trim().slice(0, 40) : null;
  out.disabled = btn ? btn.disabled : null;
  try {
    if (btn) btn.click();
    await new Promise((s) => setTimeout(s, 4000));
    const r = await fetch('/cart.js?cb=' + Date.now(), { cache: 'no-store' });
    const c = await r.json();
    out.cart = {
      item_count: c.item_count,
      total_price: c.total_price,
      currency: c.currency,
      items: (c.items || []).map((i) => [i.title.slice(0, 60), i.quantity, i.price, i.final_price])
    };
  } catch (e) { out.err = String(e); }
  return JSON.stringify(out);
})()
