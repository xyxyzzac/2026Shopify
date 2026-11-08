const fs = require('fs');
const D = 'D:/tiktok-dtc/data/店铺/fix/';
const nodes = JSON.parse(fs.readFileSync(D + 'products_list.out.json', 'utf8').replace(/^\uFEFF/, '')).data.products.nodes;

// 截图里的 8 个商品，按显示顺序
const handles = [
  'fall-winter-ultra-soft-wide-leg-breathable-pocket-gym-running-athletic-sweatpants',
  '4-pack-men-s-casual-sweat-shorts-stretchable-breathable-knee-length-shorts-with-elastic-waist-219080791335-1',
  'oversized-thermal-fleece-drawstring-winter-daily-mens-sweatpants',
  '5-packoversized-unisex-vintage-heavyweight-cotton-t-shirts-2196492748344',
  '4-packmens-solid-pocket-lightweight-breathable-casual-workout-shorts-2196492761918',
  'cotton-2-piece-all-over-leopard-print-streetwear-set',
  '4-pack-oversized-cotton-t-shirts-unisex-1731708399597753084',
  'unisex-acid-wash-tank-top-vintage-cotton-tee-219197557818'
];

const moves = [];
handles.forEach((h, i) => {
  const p = nodes.find(n => n.handle === h);
  if (!p) throw new Error('找不到 handle: ' + h);
  console.log(String(i) + '. ' + p.id.replace('gid://shopify/Product/', '') + '  ' + p.title.slice(0, 60));
  moves.push(`{id: ${JSON.stringify(p.id)}, newPosition: "${i}"}`);
});

fs.writeFileSync(D + 'm_coll_reorder.graphql', `mutation {
  collectionUpdate(input: { id: "gid://shopify/Collection/514509963497", sortOrder: MANUAL }) {
    collection { id title sortOrder }
    userErrors { field message }
  }
  collectionReorderProducts(id: "gid://shopify/Collection/514509963497", moves: [
    ${moves.join('\n    ')}
  ]) {
    job { id done }
    userErrors { field message }
  }
}
`, 'utf8');
console.log('moves:', moves.length);
