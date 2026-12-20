// 只读：列 MAIN 主题全部文件名，再按正则挑出文本文件拉正文，落到 outdir（每文件一个，路径中的 / 换成 __）。
// 用法：node theme-files.mjs <store> <themeNumericId> <outdir> <filenameRegex>
import fs from 'node:fs'; import path from 'node:path'; import { pathToFileURL, fileURLToPath } from 'node:url';
const [store, tid, outdir, reSrc] = process.argv.slice(2);
const { storeQuery } = await import(pathToFileURL(path.join(process.cwd(), 'tools', 'store-query.mjs')).href);
const S = path.dirname(fileURLToPath(import.meta.url));
const qList = fs.readFileSync(path.join(S, 'q-themefilelist.graphql'), 'utf8');
const qBody = fs.readFileSync(path.join(S, 'q-themefiles.graphql'), 'utf8');
const themeId = `gid://shopify/OnlineStoreTheme/${tid}`;
let cursor = null, list = [];
do { const d = await storeQuery(store, qList, { themeId, cursor }); const c = d.theme.files; list.push(...c.nodes); cursor = c.pageInfo.hasNextPage ? c.pageInfo.endCursor : null; } while (cursor);
fs.mkdirSync(outdir, { recursive: true });
fs.writeFileSync(path.join(outdir, '_filelist.json'), JSON.stringify(list, null, 1));
const re = new RegExp(reSrc);
const want = list.filter(f => re.test(f.filename)).map(f => f.filename);
console.log(`${store} theme ${tid}: ${list.length} files; fetching ${want.length} matching /${reSrc}/`);
for (let i = 0; i < want.length; i += 25) {
  const d = await storeQuery(store, qBody, { themeId, filenames: want.slice(i, i + 25) });
  for (const n of d.theme.files.nodes) {
    const content = n.body?.content ?? (n.body?.url ? `@@URL ${n.body.url}` : '');
    fs.writeFileSync(path.join(outdir, n.filename.replace(/\//g, '__')), content, 'utf8');
  }
  if (d.theme.files.userErrors?.length) console.log('userErrors', JSON.stringify(d.theme.files.userErrors));
}
console.log('done ->', outdir);
