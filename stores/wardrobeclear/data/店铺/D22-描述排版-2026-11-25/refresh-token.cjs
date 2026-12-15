const fs = require('fs');
const path = require('path');
const root = path.resolve(__dirname, '../../../../..');
const tokPath = path.join(root, '.tools/secrets/store-token.json');
const copyPath = path.join(root, '.tools/secrets/store-token-locales.json');
const CLIENT_ID = '720f7f94dd39a6a7c58aaf6c743184a9';
const SHOP = 'xhj8pg-ir.myshopify.com';
const secret = process.env.DSH_SECRET_SHOPIFY_APP_CLIENT_SECRET_WC;

function mask(t) { return t ? t.slice(0, 8) + '…' + t.slice(-4) + ' (' + t.length + ')' : '(none)'; }

async function post(bodyObj) {
  const body = new URLSearchParams(bodyObj);
  const r = await fetch(`https://${SHOP}/admin/oauth/access_token`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body
  });
  const text = await r.text();
  let j = null;
  try { j = JSON.parse(text); } catch (e) { j = { raw: text.slice(0, 200) }; }
  return { status: r.status, j };
}

async function verify(token) {
  const r = await fetch(`https://${SHOP}/admin/api/2025-10/graphql.json`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'X-Shopify-Access-Token': token },
    body: JSON.stringify({ query: '{ shop { name myshopifyDomain currencyCode } currentAppInstallation { accessScopes { handle } } }' })
  });
  const j = await r.json();
  return { status: r.status, j };
}

(async () => {
  if (!secret) { console.log('NO_SECRET env DSH_SECRET_SHOPIFY_APP_CLIENT_SECRET_WC missing'); process.exit(2); }
  const cur = JSON.parse(fs.readFileSync(tokPath, 'utf8'));
  console.log('current_token=' + mask(cur.access_token) + ' has_refresh=' + !!cur.refresh_token);

  let got = null, how = null;

  if (cur.refresh_token) {
    const { status, j } = await post({
      grant_type: 'refresh_token',
      client_id: CLIENT_ID,
      client_secret: secret,
      refresh_token: cur.refresh_token
    });
    console.log('refresh_http=' + status + ' keys=' + Object.keys(j).join(','));
    if (j.access_token) { got = j; how = 'refresh_token'; }
  }

  if (!got) {
    const { status, j } = await post({ grant_type: 'client_credentials', client_id: CLIENT_ID, client_secret: secret });
    console.log('mint_http=' + status + ' keys=' + Object.keys(j).join(','));
    if (j.access_token) { got = j; how = 'client_credentials'; }
    else { console.log('BOTH_FAILED ' + JSON.stringify(j).slice(0, 200)); process.exit(3); }
  }

  const v = await verify(got.access_token);
  console.log('verify_http=' + v.status);
  if (v.status !== 200) { console.log('VERIFY_FAIL ' + JSON.stringify(v.j).slice(0, 200)); process.exit(4); }
  const shop = v.j.data.shop;
  const scopes = (v.j.data.currentAppInstallation && v.j.data.currentAppInstallation.accessScopes || []).map((s) => s.handle);
  console.log('how=' + how + ' token=' + mask(got.access_token) + ' expires_in=' + (got.expires_in || 'n/a'));
  console.log('shop=' + shop.name + ' domain=' + shop.myshopifyDomain + ' currency=' + shop.currencyCode);
  console.log('scopes_count=' + scopes.length);
  console.log('has=' + ['read_products', 'write_products', 'write_themes', 'read_themes'].map((k) => k + ':' + scopes.includes(k)).join(' '));

  const next = Object.assign({}, cur, got, { obtained_at: new Date().toISOString(), how });
  fs.writeFileSync(tokPath, JSON.stringify(next, null, 2), 'utf8');
  fs.writeFileSync(copyPath, JSON.stringify(next, null, 2), 'utf8');
  console.log('WROTE ' + path.relative(root, tokPath) + ' + ' + path.relative(root, copyPath) + ' (no token printed)');
})().catch((e) => { console.log('EXC ' + e.message); process.exit(5); });
