/* 汇总 OCR 两轮结果 -> 品牌图清点 CSV */
const fs = require('fs');
const P1 = [0,1,2,3].map(i=>'stores/tz10ag-fj/data/ocr-up2-part'+i+'.jsonl');
const P2 = [0,1,2,3].map(i=>'stores/tz10ag-fj/data/ocr-up3-part'+i+'.jsonl');
const readJsonl = (paths) => { const out=[]; for (const p of paths) { if (!fs.existsSync(p)) continue; for (const l of fs.readFileSync(p,'utf8').split('\n')) { if (!l.trim()) continue; try { out.push(JSON.parse(l.replace(/^\uFEFF/,''))); } catch(e){} } } return out; };
const recs1 = readJsonl(P1), recs2 = readJsonl(P2);
const txtByFile = new Map();
for (const r of recs1) txtByFile.set(r.file, (txtByFile.get(r.file)||'') + ' ' + (r.text||''));
for (const r of recs2) txtByFile.set(r.file, (txtByFile.get(r.file)||'') + ' ' + (r.text||''));
const norm = (t) => (t||'').toLowerCase().replace(/[^a-z0-9]/g,'');
const KIND = [[/bdzum/, 'bdzum'], [/bozum/, 'bozum'], [/bdsum/, 'bdsum'], [/bdzun/, 'bdzun'], [/bdzu/, 'bdzu']];
function detect(text) { const n = norm(text); for (const [re,k] of KIND) if (re.test(n)) return k; return null; }
function excerpt(text, kind) {
  const raw = (text||'');
  const idx = raw.toLowerCase().indexOf('bdzu');
  const i2 = raw.toLowerCase().indexOf('bozu');
  const at = idx>=0?idx:i2;
  if (at<0) return raw.slice(0,80);
  return raw.slice(Math.max(0,at-40), at+60).replace(/\s+/g,' ').slice(0,120);
}
const current = JSON.parse(fs.readFileSync('stores/tz10ag-fj/data/queries/q-brand-products-current.json','utf8').replace(/^\uFEFF/,''));
const titleByHandle = new Map(current.data.products.nodes.map(p=>[p.handle,p.title]));
const idx = JSON.parse(fs.readFileSync('stores/tz10ag-fj/data/img-index.json','utf8')).map(x=>({...x, productTitle: titleByHandle.get(x.handle) || x.productTitle}));
const byProduct = new Map();
for (const it of idx) { if (!byProduct.has(it.handle)) byProduct.set(it.handle, []); byProduct.get(it.handle).push(it); }
const rows = [];
for (const it of idx) {
  const text = txtByFile.get(it.file) || '';
  const kind = detect(text);
  if (!kind) continue;
  const siblings = byProduct.get(it.handle) || [];
  const cleanSiblings = siblings.filter(s => { const k = detect(txtByFile.get(s.file)||''); return s.file !== it.file && !k; });
  rows.push({
    handle: it.handle,
    product_title: it.productTitle,
    image_position: it.position,
    is_first_image: it.position === 1 ? '是' : '否',
    image_id: it.imageId,
    image_url: it.url,
    ocr_hit: kind,
    ocr_excerpt: excerpt(text, kind),
    same_sku_images: siblings.length,
    same_sku_clean_images: cleanSiblings.length,
    can_replace_with_clean_image: cleanSiblings.length > 0 ? '是' : '否',
    advice: cleanSiblings.length > 0 ? '优先用同 SKU 干净图替换/排序' : '需重做或换原图',
    source_filename: decodeURIComponent(it.url.split('/').pop().split('?')[0]),
  });
}
// 主 CSV
const header = ['handle','product_title','image_position','is_first_image','image_id','image_url','ocr_hit','ocr_excerpt','same_sku_images','same_sku_clean_images','can_replace_with_clean_image','advice','source_filename'];
const esc = (v) => { const s = String(v==null?'':v); return /[",\n]/.test(s) ? '"' + s.replace(/"/g,'""') + '"' : s; };
const csv = [header.join(',')].concat(rows.map(r=>header.map(h=>esc(r[h])).join(','))).join('\n');
fs.mkdirSync('stores/tz10ag-fj/data/brand',{recursive:true});
fs.writeFileSync('stores/tz10ag-fj/data/brand/image-brand-audit-2026-11-10.csv', csv, 'utf8');
// 产品级汇总
const prodRows = [];
for (const [handle, imgs] of byProduct) {
  const hitImgs = imgs.filter(it => detect(txtByFile.get(it.file)||''));
  if (!hitImgs.length) continue;
  prodRows.push({ handle, product_title: imgs[0].productTitle, image_count: imgs.length, branded_images: hitImgs.length, first_image_branded: detect(txtByFile.get(imgs[0].file)||'') ? '是' : '否', clean_images: imgs.length - hitImgs.length, can_replace: (imgs.length - hitImgs.length) > 0 ? '是' : '否' });
}
const pheader = ['handle','product_title','image_count','branded_images','first_image_branded','clean_images','can_replace'];
fs.writeFileSync('stores/tz10ag-fj/data/brand/image-brand-summary-2026-11-10.csv', [pheader.join(',')].concat(prodRows.map(r=>pheader.map(h=>esc(r[h])).join(','))).join('\n'), 'utf8');
// 疑似清单：文件名含 bdzuml 但 OCR 无命中
const suspectRows = [];
for (const it of idx) {
  const fn = decodeURIComponent(it.url.split('/').pop().split('?')[0]);
  if (!/bdzuml/i.test(fn)) continue;
  const text = txtByFile.get(it.file) || '';
  if (detect(text)) continue;
  suspectRows.push({ handle: it.handle, product_title: it.productTitle, image_position: it.position, image_url: it.url, source_filename: fn, note: '文件名含bdzuml但OCR未命中，请人工复核' });
}
const sheader = ['handle','product_title','image_position','image_url','source_filename','note'];
fs.writeFileSync('stores/tz10ag-fj/data/brand/image-brand-suspects-2026-11-10.csv', [sheader.join(',')].concat(suspectRows.map(r=>sheader.map(h=>esc(r[h])).join(','))).join('\n'), 'utf8');
// 统计
const stats = {
  generatedAt: new Date().toISOString(),
  ocrImages: txtByFile.size,
  totalImages: idx.length,
  totalProducts: byProduct.size,
  brandedImages: rows.length,
  brandedProducts: prodRows.length,
  firstImageBrandedProducts: prodRows.filter(r=>r.first_image_branded==='是').length,
  suspectFilenameOnly: suspectRows.length,
  canReplaceProducts: prodRows.filter(r=>r.can_replace==='是').length,
  cannotReplaceProducts: prodRows.filter(r=>r.can_replace==='否').length,
  rows: rows, products: prodRows, suspects: suspectRows,
};
fs.writeFileSync('stores/tz10ag-fj/data/brand/image-brand-audit-2026-11-10.json', JSON.stringify(stats,null,1));
console.log('STATS ' + JSON.stringify({ocrImages:stats.ocrImages,totalImages:stats.totalImages,totalProducts:stats.totalProducts,brandedImages:stats.brandedImages,brandedProducts:stats.brandedProducts,firstImageBrandedProducts:stats.firstImageBrandedProducts,suspectFilenameOnly:stats.suspectFilenameOnly,canReplaceProducts:stats.canReplaceProducts,cannotReplaceProducts:stats.cannotReplaceProducts}));
console.log('TOP PRODUCTS:'); for (const r of prodRows.slice(0,20)) console.log('  ' + r.handle + ' | images='+r.image_count+' branded='+r.branded_images+' first='+r.first_image_branded+' clean='+r.clean_images+' canReplace='+r.can_replace);
