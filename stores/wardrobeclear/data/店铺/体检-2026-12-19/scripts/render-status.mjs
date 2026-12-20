// 只读：解析 JSON 模板（去掉 Shopify 自动注释头），对含风险串的 setting 报告 section/block 是否启用、是否在 order 中。
// 用法：node render-status.mjs <dir> <file1,file2,...> <regex>
import fs from 'node:fs'; import path from 'node:path';
const [dir, files, reSrc] = process.argv.slice(2); const re = new RegExp(reSrc, 'i');
const strip = s => s.replace(/^\uFEFF/, '').replace(/^\s*(\/\*[\s\S]*?\*\/\s*)+/, '');
for (const f of files.split(',')) {
  const p = path.join(dir, f.replace(/\//g, '__')); if (!fs.existsSync(p)) { console.log(`MISSING ${f}`); continue; }
  let j; try { j = JSON.parse(strip(fs.readFileSync(p, 'utf8'))); } catch (e) { console.log(`PARSE-FAIL ${f}: ${e.message}`); continue; }
  const order = j.order || Object.keys(j.sections || {});
  for (const [sid, s] of Object.entries(j.sections || {})) {
    const sOn = !s.disabled && order.includes(sid);
    const scan = (obj, where, on) => { for (const [k, v] of Object.entries(obj || {})) if (typeof v === 'string' && re.test(v)) { const m = v.match(re); const i = v.search(re); console.log(`${on ? 'RENDERED' : 'hidden  '} ${f} :: ${where} :: ${k} :: …${v.slice(Math.max(0, i - 60), i + 90).replace(/\s+/g, ' ')}…`); } };
    scan(s.settings, `section ${sid}(${s.type})${s.disabled ? ' [section disabled]' : ''}`, sOn);
    for (const [bid, b] of Object.entries(s.blocks || {})) {
      const bOn = sOn && !b.disabled && (!s.block_order || s.block_order.includes(bid));
      scan(b.settings, `section ${sid}(${s.type}) > block ${bid}(${b.type})${b.disabled ? ' [block disabled]' : ''}`, bOn);
      for (const [cid, c] of Object.entries(b.blocks || {})) { const cOn = bOn && !c.disabled && (!b.block_order || b.block_order.includes(cid)); scan(c.settings, `section ${sid} > block ${bid} > ${cid}(${c.type})${c.disabled ? ' [disabled]' : ''}`, cOn); }
    }
  }
}
