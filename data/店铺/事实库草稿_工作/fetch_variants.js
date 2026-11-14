const { execFileSync } = require('child_process');
const fs = require('fs');
const path = require('path');
process.chdir(__dirname);
let after = null, page = 0, all = [];
while (true) {
  page++;
  const vf = path.join(__dirname, 'vars_tmp.json');
  fs.writeFileSync(vf, JSON.stringify(after ? { after } : {}));
  const out = execFileSync('shopify', ['store', 'execute', '--store', 'xhj8pg-ir.myshopify.com', '--json', '--query-file', 'q_variants_page.graphql', '--variable-file', vf], { encoding: 'utf8', shell: true, stdio: ['ignore', 'pipe', 'ignore'], maxBuffer: 1 << 28 });
  const j = JSON.parse(out.slice(out.indexOf('{')));
  if (j.errors) { console.error(JSON.stringify(j.errors)); process.exit(1); }
  const c = j.data.productVariants;
  all.push(...c.nodes);
  console.log('page', page, c.nodes.length, c.pageInfo.hasNextPage);
  if (!c.pageInfo.hasNextPage) break;
  after = c.pageInfo.endCursor;
}
fs.unlinkSync('vars_tmp.json');
fs.writeFileSync('variants_all.json', JSON.stringify(all, null, 1));
console.log('total', all.length);
