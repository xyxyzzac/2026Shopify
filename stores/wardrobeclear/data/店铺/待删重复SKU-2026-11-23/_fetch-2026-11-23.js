// 只读快照脚本（2026-11-23）
// 用途：Admin API 401 期间，用前台公开端点拿三条同款 listing 的完整可重建信息。
// 输入：无。输出：同目录 snapshot-*.json。
// 只发 GET，不写店铺。
const https = require('https');
const fs = require('fs');
const path = require('path');

const OUT = __dirname;
const HOST = 'wardrobeclear.com';
const IDS = [15454997283049, 15455001116905, 15455000953065];

function get(u, depth = 0) {
  return new Promise((res) => {
    https
      .get(u, { headers: { 'User-Agent': 'Mozilla/5.0', Accept: '*/*' } }, (r) => {
        if ([301, 302, 307, 308].includes(r.statusCode) && r.headers.location && depth < 5) {
          const l = r.headers.location.startsWith('http')
            ? r.headers.location
            : new URL(r.headers.location, u).href;
          r.resume();
          return res(get(l, depth + 1));
        }
        const ch = [];
        r.on('data', (c) => ch.push(c));
        r.on('end', () => res({ status: r.statusCode, body: Buffer.concat(ch).toString('utf8') }));
      })
      .on('error', (e) => res({ status: 0, body: 'ERR ' + e.message }));
  });
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function getJson(url, tries = 3) {
  for (let i = 0; i < tries; i++) {
    const r = await get(url);
    if (r.status === 200) {
      try {
        return { ok: true, data: JSON.parse(r.body), url };
      } catch (e) {
        return { ok: false, status: 200, url, err: 'JSON parse: ' + e.message };
      }
    }
    if (r.status === 429 || r.status === 0) {
      await sleep(15000);
      continue;
    }
    return { ok: false, status: r.status, url, body: r.body.slice(0, 200) };
  }
  return { ok: false, status: 'retries-exhausted', url };
}

(async () => {
  // 1) 全量商品列表（公开端点），按 id 定位三条 listing 的 handle
  const found = {};
  const pages = [];
  for (let page = 1; page <= 6; page++) {
    const p = await getJson(`https://${HOST}/products.json?limit=250&page=${page}`);
    pages.push({ page, ok: p.ok, count: p.ok ? p.data.products.length : 0 });
    if (!p.ok) break;
    if (!p.data.products.length) break;
    for (const pr of p.data.products) {
      if (IDS.includes(pr.id)) found[pr.id] = pr;
    }
    if (Object.keys(found).length === IDS.length) break;
    await sleep(1200);
  }
  fs.writeFileSync(
    path.join(OUT, 'list-pages.json'),
    JSON.stringify({ host: HOST, fetchedAt: new Date().toISOString(), pages, foundIds: Object.keys(found).map(Number) }, null, 1)
  );

  const result = { fetchedAt: new Date().toISOString(), host: HOST, items: {} };

  for (const id of IDS) {
    const listed = found[id];
    if (!listed) {
      result.items[id] = { error: 'not found in products.json pages' };
      continue;
    }
    const handle = listed.handle;
    const conv = await getJson(`https://${HOST}/products/${handle}.js`);
    if (!conv.ok) {
      result.items[id] = { handle, error: ' .js failed', detail: conv };
      continue;
    }
    const j = conv.data;
    const variants = (j.variants || []).map((v) => ({
      id: v.id,
      title: v.title,
      option1: v.option1,
      option2: v.option2,
      option3: v.option3,
      price: v.price,             // 分
      compare_at_price: v.compare_at_price,
      sku: v.sku,
      grams: v.grams,
      available: v.available,
      featured_image: v.featured_image ? v.featured_image.src || v.featured_image : null,
    }));
    const prices = variants.map((v) => Number(v.price));
    const uniq = [...new Set(prices)].sort((a, b) => a - b);
    const snapshot = {
      source: `https://${HOST}/products/${handle}.js`,
      productId: j.id,
      handle: j.handle,
      title: j.title,
      vendor: j.vendor,
      type: j.type,
      tags: j.tags,
      published_at: j.published_at,
      created_at: j.created_at,
      description: j.description,
      descriptionHtmlLength: (j.description || '').length,
      options: j.options,
      variantsCount: (j.variants || []).length,
      imagesCount: (j.images || []).length,
      images: j.images,
      featuredImage: j.featured_image,
      priceMinCents: prices.length ? Math.min(...prices) : null,
      priceMaxCents: prices.length ? Math.max(...prices) : null,
      priceDistinctCents: uniq,
      currency: 'USD (store base)',
      variants,
    };
    fs.writeFileSync(path.join(OUT, `snapshot-${id}.json`), JSON.stringify(snapshot, null, 1));
    result.items[id] = {
      handle,
      title: j.title,
      variants: snapshot.variantsCount,
      images: snapshot.imagesCount,
      priceMinCents: snapshot.priceMinCents,
      priceMaxCents: snapshot.priceMaxCents,
      priceDistinctCents: uniq,
      colorsFromOption1: j.options && j.options[0] ? j.options[0].values.length : null,
      sizesFromOption2: j.options && j.options[1] ? j.options[1].values.length : null,
      file: `snapshot-${id}.json`,
    };
    await sleep(1500);
  }

  fs.writeFileSync(path.join(OUT, 'fetch-summary.json'), JSON.stringify(result, null, 1));
  console.log(JSON.stringify(result, null, 1));
})();
