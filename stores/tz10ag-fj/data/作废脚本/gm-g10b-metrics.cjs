const fs = require('fs');
const tok = JSON.parse(fs.readFileSync('.tools/secrets/store-token-glomyx.json', 'utf8')).access_token;
const API = 'https://tz10ag-fj.myshopify.com/admin/api/2025-01/graphql.json';
async function gql(query, variables) {
  const r = await fetch(API, { method: 'POST', headers: { 'X-Shopify-Access-Token': tok, 'Content-Type': 'application/json' }, body: JSON.stringify({ query, variables }) });
  const j = await r.json();
  if (j.errors) throw new Error(JSON.stringify(j.errors));
  return j.data;
}
const P = { cam: 'gid://shopify/Product/15581384867928', bm: 'gid://shopify/Product/15521516421208' };
function metrics(h) {
  const imgs = [...h.matchAll(/<img[^>]+src="([^"]+)"/g)].map(m => m[1].replace(/^https:\/\/cdn\.shopify\.com\/s\/files\/[^/]+\/[^/]+\/files\//, 'FILES:'));
  const text = h.replace(/<style[\s\S]*?<\/style>/gi, ' ').replace(/<[^>]+>/g, ' ').replace(/&amp;/g, '&').replace(/&nbsp;/g, ' ').replace(/[ \t]+/g, ' ').replace(/\n+/g, '\n').trim();
  const cnt = (re) => (h.match(re) || []).length;
  return {
    htmlLen: h.length, textLen: text.length, imgCount: imgs.length, imgs,
    styleTags: cnt(/<style/gi), h2: cnt(/<h2/gi), h3: cnt(/<h3/gi), ul: cnt(/<ul/gi), li: cnt(/<li/gi), fig: cnt(/<figure/gi),
    sections: {
      title: /<h2/i.test(h), intro: /Capture everyday moments/i.test(h), keyfeatures: /Key features/i.test(h),
      coloroptions: /Color options/i.test(h), inthebox: /In the box/i.test(h), battery: /Important battery note/i.test(h),
      guide: /Color &amp; Accessory Guide|Color & Accessory Guide/i.test(h),
      faq: /FAQ|Frequently asked/i.test(h), spectable: /<table/i.test(h),
      shippingReturns: /Shipping &amp; Returns|Shipping & Returns/i.test(h), care: /Customer care/i.test(h),
      trusticons: /Free shipping on qualifying orders/i.test(h)
    },
    hits: {
      mystore: cnt(/myshopline/gi), buvoraq: cnt(/buvoraq/gi), bdzuml: cnt(/bdzuml/gi),
      freeShippingEuro: cnt(/€29/gi), threeDays: cnt(/3 business days/gi), nine: cnt(/9–13|9-13/gi), fourteen: cnt(/9–14|9-14/gi), tenDays: cnt(/10 business days/gi), seven: cnt(/5–7|7 business days/gi)
    },
    textSample: text.slice(0, 400)
  };
}
async function main() {
  const out = {};
  for (const k of ['cam', 'bm']) {
    const d = await gql(`query($id:ID!){product(id:$id){id title templateSuffix status updatedAt descriptionHtml}}`, { id: P[k] });
    const m = metrics(d.product.descriptionHtml);
    out[k] = { title: d.product.title, suffix: d.product.templateSuffix, status: d.product.status, updatedAt: d.product.updatedAt, ...m };
    fs.writeFileSync(`stores/tz10ag-fj/data/店铺/前台bug-2026-11-28/g10b-desc-${k}.html`, d.product.descriptionHtml);
  }
  fs.writeFileSync('stores/tz10ag-fj/data/店铺/前台bug-2026-11-28/g10b-metrics.json', JSON.stringify(out, null, 2));
  for (const k of ['cam', 'bm']) {
    const o = out[k];
    console.log(`== ${k} suffix=${o.suffix} htmlLen=${o.htmlLen} textLen=${o.textLen} imgs=${o.imgCount} h2=${o.h2} h3=${o.h3} li=${o.li} fig=${o.fig}`);
    console.log('   sections', JSON.stringify(o.sections));
    console.log('   hits', JSON.stringify(o.hits));
    console.log('   imgs', o.imgs.join(' , '));
  }
}
main().catch(e => { console.error(e); process.exit(1); });
