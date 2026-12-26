// 只读 Shopify Admin GraphQL 查询。拒绝 mutation。
// 用法：
//   node tools/store-query.mjs <wardrobeclear|tz10ag-fj> '<GraphQL 查询>' ['<variables JSON>']
//   node tools/store-query.mjs <店> @query.graphql ['<variables JSON>']
// 令牌由 .tools/token-renew.ps1（计划任务 ShopifyTokenRenew）自动续期，本脚本只读取。
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
export const STORES = {
  wardrobeclear: { domain: 'xhj8pg-ir.myshopify.com', tokenFile: 'store-token.json' },
  'tz10ag-fj': { domain: 'tz10ag-fj.myshopify.com', tokenFile: 'store-token-glomyx.json' },
};
STORES.glomyx = STORES['tz10ag-fj'];
const API_VERSION = '2025-07';

export async function storeQuery(store, query, variables = {}) {
  const s = STORES[store];
  if (!s) throw new Error(`未知店铺 ${store}，可选：${Object.keys(STORES).join(' / ')}`);
  if (/^\s*mutation\b/i.test(query) || /\bmutation\s*[({]/i.test(query)) {
    throw new Error('store-query 只读：拒绝 mutation。店铺写入请走 shopify CLI --allow-mutations（需老板批准）');
  }
  const t = JSON.parse(fs.readFileSync(path.join(root, '.tools', 'secrets', s.tokenFile), 'utf8'));
  const token = t.access_token || t.accessToken || t.token;
  if (t.obtained_at && t.expires_in) {
    const exp = new Date(t.obtained_at).getTime() + t.expires_in * 1000;
    if (Date.now() > exp) throw new Error(`${store} 令牌已过期（${new Date(exp).toISOString()}），检查计划任务 ShopifyTokenRenew`);
  }
  const res = await fetch(`https://${s.domain}/admin/api/${API_VERSION}/graphql.json`, {
    method: 'POST', signal: AbortSignal.timeout(30000),
    headers: { 'Content-Type': 'application/json', 'X-Shopify-Access-Token': token },
    body: JSON.stringify({ query, variables }),
  });
  const json = await res.json();
  if (!res.ok || json.errors) throw new Error(`HTTP ${res.status} ${JSON.stringify(json.errors || json).slice(0, 500)}`);
  return json.data;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const [store, q, vars] = process.argv.slice(2);
  if (!store || !q) {
    console.error("用法: node tools/store-query.mjs <wardrobeclear|tz10ag-fj> '<GraphQL>' ['<variables JSON>']");
    process.exit(2);
  }
  const query = q.startsWith('@') ? fs.readFileSync(q.slice(1), 'utf8') : q;
  try {
    const data = await storeQuery(store, query, vars ? JSON.parse(vars) : {});
    console.log(JSON.stringify(data, null, 2));
  } catch (e) {
    console.error(e.message);
    process.exit(1);
  }
}
