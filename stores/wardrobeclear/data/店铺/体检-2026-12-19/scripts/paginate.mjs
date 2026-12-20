// 只读分页抓取：node paginate.mjs <store> <query.graphql> <topField> <out.json>
// 复用 tools/store-query.mjs 的 storeQuery（拒绝 mutation）。
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
const [store, qFile, top, out] = process.argv.slice(2);
const root = process.cwd();
const { storeQuery } = await import(pathToFileURL(path.join(root, 'tools', 'store-query.mjs')).href);
const q = fs.readFileSync(qFile, 'utf8');
let cursor = null, all = [], pages = 0;
do {
  const data = await storeQuery(store, q, { cursor });
  const conn = data[top];
  all.push(...conn.nodes); pages++;
  cursor = conn.pageInfo.hasNextPage ? conn.pageInfo.endCursor : null;
  if (cursor) await new Promise(r => setTimeout(r, 600));
} while (cursor && pages < 30);
fs.writeFileSync(out, JSON.stringify({ fetchedAt: new Date().toISOString(), store, count: all.length, nodes: all }, null, 1), 'utf8');
console.log(`${store} ${top}: ${all.length} nodes in ${pages} page(s) -> ${out}`);
