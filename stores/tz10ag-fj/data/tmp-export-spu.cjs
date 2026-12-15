const fs = require('fs');
const path = require('path');
const token = JSON.parse(fs.readFileSync('.tools/secrets/store-token-glomyx.json', 'utf8')).access_token;
const store = 'tz10ag-fj.myshopify.com';
const version = '2025-07';

const q = `
query($cursor: String) {
  products(first: 20, after: $cursor) {
    pageInfo { hasNextPage endCursor }
    nodes {
      id title handle status productType vendor createdAt updatedAt
      featuredImage { url }
      priceRangeV2 { minVariantPrice { amount currencyCode } maxVariantPrice { amount currencyCode } }
      options { name values }
      variants(first: 100) {
        nodes { sku price compareAtPrice inventoryQuantity }
        pageInfo { hasNextPage }
      }
    }
  }
}`;

const INC = /light|lamp|led\b|projector|glow|strip|string|curtain|fairy|neon|bulb/i;
const EXC = /lightweight|shower head|dance mat|air fryer|purifier|diaper|push-up bra|fishing rod|sword|broom|inflatable|car seat|baby|humidifier/i;

function money(a, c) {
  if (a == null) return '-';
  const n = Number(a);
  const sym = c === 'EUR' ? '€' : (c === 'USD' ? '$' : (c || '') + ' ');
  return sym + n.toFixed(2).replace('.', ',');
}

async function main() {
  let cursor = null, all = [];
  for (let i = 0; i < 30; i++) {
    const r = await fetch('https://' + store + '/admin/api/' + version + '/graphql.json', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'X-Shopify-Access-Token': token },
      body: JSON.stringify({ query: q, variables: { cursor } }),
    });
    const j = await r.json();
    if (!j.data) { console.error('API_ERR ' + JSON.stringify(j).slice(0, 800)); process.exit(1); }
    all = all.concat(j.data.products.nodes);
    if (!j.data.products.pageInfo.hasNextPage) break;
    cursor = j.data.products.pageInfo.endCursor;
  }

  const hit = all.filter(p => INC.test(p.title) && !EXC.test(p.title));
  hit.sort((a, b) => a.title.localeCompare(b.title) || a.handle.localeCompare(b.handle));

  const outDir = 'stores/tz10ag-fj/data/spu-2026-11-28';
  fs.mkdirSync(outDir, { recursive: true });

  const rows = [];
  for (const p of hit) {
    const vs = p.variants.nodes || [];
    const skus = vs.map(v => v.sku).filter(Boolean);
    const inv = vs.reduce((s, v) => s + (v.inventoryQuantity || 0), 0);
    const prices = [...new Set(vs.map(v => v.price))];
    const comps = [...new Set(vs.map(v => v.compareAtPrice).filter(Boolean))];
    const img = p.featuredImage && p.featuredImage.url ? p.featuredImage.url.split('?')[0] : '';
    rows.push({
      title: p.title,
      handle: p.handle,
      status: p.status,
      price: prices.join(' / '),
      compareAt: comps.join(' / '),
      sku: skus.length ? skus.join(' | ') : '(空)',
      skuCount: skus.length,
      variants: vs.length,
      inv,
      options: p.options.map(o => o.name + ':' + o.values.length).join(' '),
      createdAt: (p.createdAt || '').slice(0, 10),
      imgFile: img.split('/').pop(),
      imgKey: img,
    });
  }

  const csvEsc = s => '"' + String(s == null ? '' : s).replace(/"/g, '""') + '"';
  const csvHead = ['标题', 'Handle', '状态', '售价(EUR)', '划线价(EUR)', 'SKU', 'SKU数', '变体数', '库存合计', '选项', '创建日', '主图文件'];
  const csvLines = [csvHead.map(csvEsc).join(',')];
  for (const r of rows) {
    csvLines.push([r.title, r.handle, r.status, r.price, r.compareAt, r.sku, r.skuCount, r.variants, r.inv, r.options, r.createdAt, r.imgFile].map(csvEsc).join(','));
  }
  fs.writeFileSync(path.join(outDir, 'smartlight-SPU-2026-11-28.csv'), '\ufeff' + csvLines.join('\r\n'), 'utf8');

  const byImg = new Map();
  for (const r of rows) {
    const k = r.imgKey || ('NOIMG_' + r.handle);
    if (!byImg.has(k)) byImg.set(k, []);
    byImg.get(k).push(r);
  }

  let md = [];
  md.push('# Glomyx 智能灯类 SPU 清单（2026-11-28 导出）');
  md.push('');
  md.push('- 数据源：Shopify Admin API（店 tz10ag-fj），导出时间 2026-11-28');
  md.push('- 范围：标题命中灯类关键词的在架商品，剔除误命中（轻量衣物、淋浴头、发光剑、扫地机等）');
  md.push('- 计数口径：**按 listing 行**统计；同一主图的多条 listing 归为一「款」');
  md.push('');
  md.push('## 汇总');
  md.push('');
  md.push('- listing 行数：**' + rows.length + '**');
  md.push('- 按主图去重后的款数：**' + byImg.size + '**');
  const withSku = rows.filter(r => r.skuCount > 0).length;
  const noSku = rows.length - withSku;
  const totalInv = rows.reduce((s, r) => s + r.inv, 0);
  const zeroInv = rows.filter(r => r.inv === 0).length;
  md.push('- SKU 完整（每变体都有 SKU）的 listing：**' + withSku + '**；有变体缺 SKU：**' + noSku + '**');
  md.push('- 库存合计：**' + totalInv + '**；库存为 0 的 listing：**' + zeroInv + '**');
  md.push('');

  md.push('## 按主图分组（同款多 listing）');
  md.push('');
  let gi = 0;
  for (const [k, rs] of byImg) {
    gi++;
    const head = rs[0];
    md.push('### ' + gi + '. ' + head.title + ' — €' + head.price + '（' + rs.length + ' 条 listing）');
    md.push('');
    if (k.startsWith('http')) md.push('主图：' + k);
    else md.push('主图：**缺失**');
    md.push('');
    md.push('| # | 标题 | Handle | 状态 | 售价 | 划线价 | SKU | 变体 | 库存 | 创建日 |');
    md.push('|---|---|---|---|---|---|---|---|---|---|');
    rs.forEach((r, i) => {
      md.push('| ' + (i + 1) + ' | ' + r.title.replace(/\|/g, '\\|') + ' | `' + r.handle + '` | ' + r.status + ' | ' + r.price + ' | ' + r.compareAt + ' | ' + r.sku.replace(/\|/g, '\\|') + ' | ' + r.variants + ' | ' + r.inv + ' | ' + r.createdAt + ' |');
    });
    md.push('');
  }

  md.push('## 全部 listing 平铺表');
  md.push('');
  md.push('| # | 标题 | Handle | 售价 | 划线价 | 变体 | 库存 | 主图 |');
  md.push('|---|---|---|---|---|---|---|---|');
  rows.forEach((r, i) => {
    md.push('| ' + (i + 1) + ' | ' + r.title.replace(/\|/g, '\\|') + ' | `' + r.handle + '` | ' + r.price + ' | ' + r.compareAt + ' | ' + r.variants + ' | ' + r.inv + ' | ' + (r.imgFile || '缺失') + ' |');
  });
  md.push('');

  fs.writeFileSync(path.join(outDir, 'smartlight-SPU-2026-11-28.json'), JSON.stringify(rows, null, 1), 'utf8');
  fs.writeFileSync(path.join(outDir, 'smartlight-SPU-2026-11-28.md'), md.join('\n'), 'utf8');

  console.log('TOTAL_PRODUCTS=' + all.length);
  console.log('LIGHTING_LISTINGS=' + rows.length);
  console.log('DISTINCT_BY_IMAGE=' + byImg.size);
  console.log('NO_SKU_FULL=' + noSku + ' ZERO_INV=' + zeroInv + ' INV_TOTAL=' + totalInv);
  console.log('OUT=' + path.resolve(outDir));
}
main().catch(e => { console.error('ERR ' + e.message); process.exit(1); });
