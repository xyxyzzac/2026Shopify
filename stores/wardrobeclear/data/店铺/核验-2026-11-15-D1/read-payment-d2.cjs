// D2 只读 v2：paymentSettings.supportedDigitalWallets + markets 结构（仅 query）
const fs = require('fs');
const path = require('path');
const OUT = __dirname;
const WS = 'C:\\Users\\zachary.liu\\Desktop\\6\\2026shopify';
const API = '2024-10';

const Q = `{
  shop {
    name
    currencyCode
    paymentSettings { supportedDigitalWallets }
  }
  markets(first: 10) {
    nodes {
      id name handle status
      currencySettings { baseCurrency { currencyCode } }
      webPresences(first: 5) { nodes { id defaultLocale { locale } domain { host } } }
    }
  }
}`;

(async () => {
  const j = JSON.parse(fs.readFileSync(path.join(WS, '.tools/secrets/store-token.json'), 'utf8'));
  const url = 'https://xhj8pg-ir.myshopify.com/admin/api/' + API + '/graphql.json';
  const r = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'X-Shopify-Access-Token': String(j.access_token) },
    body: JSON.stringify({ query: Q }),
  });
  const text = await r.text();
  fs.writeFileSync(path.join(OUT, 'admin-payment-markets-raw.json'), text, 'utf8');
  let gj; try { gj = JSON.parse(text); } catch (e) { gj = { parseError: e.message, head: text.slice(0, 300) }; }
  console.log('status', r.status);
  console.log('errors', JSON.stringify(gj.errors || null).slice(0, 600));
  console.log('shop', JSON.stringify(gj.data && gj.data.shop));
  const mk = (gj.data && gj.data.markets && gj.data.markets.nodes) || [];
  for (const m of mk) {
    console.log('MARKET', m.name, 'handle=' + m.handle, 'status=' + m.status, 'base=' + (m.currencySettings && m.currencySettings.baseCurrency && m.currencySettings.baseCurrency.currencyCode), 'domains=' + ((m.webPresences && m.webPresences.nodes) || []).map((w) => w.domain && w.domain.host).join(','));
  }
})().catch((e) => console.log('ERR', e && e.message));
