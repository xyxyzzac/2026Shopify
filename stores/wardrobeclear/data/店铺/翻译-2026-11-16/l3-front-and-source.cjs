// L3-a 只读：① 前台 ?locale=de 抓隐私政策，看 Liquid 是否渲染；② 汇总 nl 需要翻的「短串」清单（标题/类型/meta/菜单）
const fs = require('fs');
const path = require('path');
const ROOT = path.resolve(__dirname, '../../../../..');
const OUT = __dirname;
const TOKEN = JSON.parse(fs.readFileSync(path.join(ROOT, '.tools/secrets/store-token.json'), 'utf8')).access_token;
const API = 'https://xhj8pg-ir.myshopify.com/admin/api/2024-10/graphql.json';
const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36';

async function gql(query, variables) {
  const r = await fetch(API, { method: 'POST', headers: { 'Content-Type': 'application/json', 'X-Shopify-Access-Token': TOKEN }, body: JSON.stringify({ query, variables }) });
  return r.json();
}

(async () => {
  const out = { at: new Date().toISOString() };

  // ① 前台 ?locale=de 抓隐私政策（只读，单次，不重试）
  const url = 'https://wardrobeclear.com/policies/privacy-policy?locale=de';
  try {
    const r = await fetch(url, { headers: { 'User-Agent': UA, 'Accept-Language': 'de-DE,de;q=0.9' }, redirect: 'follow' });
    const t = await r.text();
    out.front = {
      url, status: r.status, bytes: Buffer.byteLength(t), finalUrl: r.url,
      hasLiteralLastUpdated: t.includes('{{ last_updated }}'),
      hasLiteralShopName: t.includes('{{ shop_name }}'),
      hasLiteralShopifyNetwork: t.includes('shopify_network_intelligence_enabled'),
      hasRenderedShopName: /WardrobeClear/.test(t),
      looksLike429: /Too Many Requests|local_rate_limited/i.test(t),
    };
    fs.writeFileSync(path.join(OUT, 'l3-de-privacy.html'), t, 'utf8');
  } catch (e) {
    out.front = { url, error: String(e.message) };
  }
  console.log('前台 ?locale=de →', JSON.stringify(out.front));

  // ② 短串清单（商品标题/类型/SEO、页面标题、集合标题、菜单）
  const q = `{
    products(first: 50) { nodes { id title productType } }
    pages(first: 50) { nodes { id handle title } }
    collections(first: 20) { nodes { id handle title } }
    menus(first: 10) { nodes { id handle title items { title } } }
  }`;
  const j = await gql(q);
  const d = j.data;
  out.counts = {
    products: d.products.nodes.length,
    pages: d.pages.nodes.length,
    collections: d.collections.nodes.length,
    menus: d.menus.nodes.length,
  };
  out.products = d.products.nodes.map(p => ({ id: p.id, title: p.title, productType: p.productType }));
  out.pages = d.pages.nodes.map(p => ({ id: p.id, handle: p.handle, title: p.title }));
  out.collections = d.collections.nodes.map(c => ({ id: c.id, title: c.title }));
  out.menus = d.menus.nodes.map(m => ({ id: m.id, title: m.title, items: m.items.map(i => i.title) }));
  fs.writeFileSync(path.join(OUT, 'l3-short-strings-source.json'), JSON.stringify(out, null, 1), 'utf8');
  console.log('短串清单：商品', out.counts.products, '页面', out.counts.pages, '集合', out.counts.collections, '菜单', out.counts.menus);
  console.log('页面标题：', out.pages.map(p => p.title).join(' | '));
  console.log('菜单：', out.menus.map(m => m.title + '[' + m.items.join(',') + ']').join(' | '));
})().catch(e => { console.error('FATAL', e.message); process.exit(1); });
