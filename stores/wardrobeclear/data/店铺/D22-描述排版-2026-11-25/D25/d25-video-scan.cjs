// D25 附带扫描：全店描述里有没有「签名已过期」的外链视频/图片（只读）
const fs = require('fs');
const path = require('path');
const root = path.resolve(__dirname, '../../../../../..');
const tok = JSON.parse(fs.readFileSync(path.join(root, '.tools/secrets/store-token.json'), 'utf8')).access_token;
const SHOP = 'xhj8pg-ir.myshopify.com';
const API = `https://${SHOP}/admin/api/2025-10`;

async function gql(query, variables) {
  const r = await fetch(`${API}/graphql.json`, {
    method: 'POST', headers: { 'Content-Type': 'application/json', 'X-Shopify-Access-Token': tok },
    body: JSON.stringify({ query, variables })
  });
  const j = await r.json();
  if (j.errors) throw new Error('GQL ' + JSON.stringify(j.errors).slice(0, 300));
  return j.data;
}

async function main() {
  let all = [], cursor = null, pages = 0;
  do {
    const q = `query($c: String) { products(first: 50, after: $c) { pageInfo { hasNextPage endCursor } nodes { handle title descriptionHtml } } }`;
    const d = await gql(q, { c: cursor });
    all = all.concat(d.products.nodes);
    cursor = d.products.pageInfo.hasNextPage ? d.products.pageInfo.endCursor : null;
    pages++;
  } while (cursor && pages < 10);

  const rows = [];
  for (const p of all) {
    const h = p.descriptionHtml || '';
    const videos = (h.match(/<video\b/gi) || []).length;
    const iframes = (h.match(/<iframe\b/gi) || []).length;
    const signed = (h.match(/x-expires=(\d+)/gi) || []).map((m) => Number(m.split('=')[1]));
    const expired = signed.filter((t) => t * 1000 < Date.now()).length;
    const tiktok = (h.match(/tiktokcdn/gi) || []).length;
    if (videos || iframes || signed.length || tiktok) {
      rows.push({ handle: p.handle, video: videos, iframe: iframes, signed_urls: signed.length, expired_signed: expired, tiktokcdn_refs: tiktok });
    }
  }
  fs.writeFileSync(path.join(__dirname, 'd25-video-scan.json'), JSON.stringify({ scanned: all.length, hits: rows }, null, 2), 'utf8');
  console.log('scanned=' + all.length + ' hits=' + rows.length);
  for (const r of rows) console.log(`${r.handle.slice(0, 60)} | video=${r.video} iframe=${r.iframe} signed=${r.signed_urls} expired=${r.expired_signed} tiktok=${r.tiktokcdn_refs}`);
}
main().catch((e) => { console.log('ERR ' + e.message); process.exit(3); });
