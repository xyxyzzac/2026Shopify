(async () => {
  const handles = [
    'glomyx-4k-64mp-flip-screen-digital-camera',
    'diy-led-pixel-curtain-lights',
    'glomyx-e2-84-a2-christmas-light',
    'brightmas-smart-balcony-lights',
    'jdm-advent-calendar',
    'glowlume-lights',
    'larex-electric-baby-swing-with-mesh-seat-1729731650716799878',
    'ninja-fireside360-outdoor-heater-fire-pit-top-cover',
    'festilume-e2-84-a2-smart-animated-christmas-balcony-lights',
    'smart-animated-christmas-balcony-lights-1'
  ];
  const out = [];
  for (const h of handles) {
    try {
      const r = await fetch('/products/' + h + '.js?cb=' + Date.now(), { headers: { accept: 'application/json' }, cache: 'no-store' });
      if (r.status !== 200) { out.push([h, 'HTTP' + r.status]); await new Promise((s) => setTimeout(s, 700)); continue; }
      const j = await r.json();
      const cmps = (j.variants || []).map((v) => v.compare_at_price).filter((x) => x !== null && x !== undefined);
      out.push([h, 'price=' + j.price, 'variants=' + (j.variants || []).length, 'with_compare=' + cmps.length, 'sample=' + JSON.stringify(cmps.slice(0, 2))]);
    } catch (e) { out.push([h, 'ERR ' + String(e)]); }
    await new Promise((s) => setTimeout(s, 700));
  }
  return JSON.stringify(out, null, 1);
})()
