const fs = require('fs');
const path = require('path');
const token = JSON.parse(fs.readFileSync('.tools/secrets/store-token.json', 'utf8')).access_token;
const store = 'xhj8pg-ir.myshopify.com';
const qFile = process.argv[2];
const vFile = process.argv[3];
const oFile = process.argv[4];
const ver = process.argv[5] || '2025-07';
const query = fs.readFileSync(qFile, 'utf8');
const useVars = vFile && vFile !== 'NONE' && fs.existsSync(vFile);
const variables = useVars ? JSON.parse(fs.readFileSync(vFile, 'utf8')) : undefined;
fetch('https://' + store + '/admin/api/' + ver + '/graphql.json', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json', 'X-Shopify-Access-Token': token },
  body: JSON.stringify({ query, variables }),
}).then(r => r.text()).then(t => {
  if (oFile) { fs.mkdirSync(path.dirname(oFile), { recursive: true }); fs.writeFileSync(oFile, t, 'utf8'); }
  console.log(t.length > 3000 ? t.slice(0, 3000) + '...[truncated]' : t);
}).catch(e => { console.error('ERR', e.message); process.exit(1); });
