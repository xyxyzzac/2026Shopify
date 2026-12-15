// P3 执行后：前台 PDP 只读核验（选项顺序 + Size 下拉值是否 S–XXL）
// 单次 GET，429 直接如实报告，不重试轰炸前台
const fs = require('fs'), path = require('path');
const OUT = __dirname;
const URL_PDP = 'https://wardrobeclear.com/products/5-packoversized-unisex-vintage-heavyweight-cotton-t-shirts-2196492748344';
const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36';

(async () => {
  const r = await fetch(URL_PDP, { headers: { 'User-Agent': UA, 'Accept': 'text/html' } });
  const body = await r.text();
  console.log('HTTP ' + r.status + '  bytes=' + body.length);
  if (r.status !== 200) {
    fs.writeFileSync(path.join(OUT, 'p3-frontend.json'), JSON.stringify({ at: new Date().toISOString(), url: URL_PDP, status: r.status, bodyHead: body.slice(0, 200) }, null, 2), 'utf8');
    console.log('读不到前台：HTTP ' + r.status + '，body 前 200 字：' + JSON.stringify(body.slice(0, 200)));
    process.exit(0);
  }
  fs.writeFileSync(path.join(OUT, 'p3-pdp.html'), body, 'utf8');
  const pick = re => { const m = body.match(re); return m ? m[1] : null; };
  // 选项名在页面里的出现顺序（第一个出现更早者即 position 1）
  const iColor = body.indexOf('>Color<');
  const iSize = body.indexOf('>Size<');
  const sizeSelect = pick(/<select[^>]*name="id"[\s\S]{0,20000}?<\/select>/);
  const mSizes = sizeSelect ? [...sizeSelect.matchAll(/<option[^>]*value="(\d+)"[^>]*>([^<]+)<\/option>/g)].map(m => m[2].trim()).filter(Boolean) : [];
  const mCombo = sizeSelect ? [...sizeSelect.matchAll(/<option[^>]*>([^<]*\+[^<]*)<\/option>/g)].map(m => m[1].trim()) : [];
  const res = {
    at: new Date().toISOString(), url: URL_PDP, status: r.status, bytes: body.length,
    orderColorIdx: iColor, orderSizeIdx: iSize, colorFirst: iColor >= 0 && iColor < (iSize < 0 ? Infinity : iSize),
    selectOptionsCount: mSizes.length + mCombo.length, sizeLike: mSizes.slice(0, 10), comboSample: mCombo.slice(0, 3),
    hasComparePrice: body.includes('45.99'), has19_99: body.includes('19.99'),
  };
  fs.writeFileSync(path.join(OUT, 'p3-frontend.json'), JSON.stringify(res, null, 2), 'utf8');
  console.log(JSON.stringify(res, null, 2));
})().catch(e => { console.error('ERR', e.message); process.exit(1); });
