const fs = require('fs');
const p = 'stores/wardrobeclear/报告/店铺/2026-11-16-多语译文灌入执行记录.md';
let s = fs.readFileSync(p, 'utf8');
const add = [
  '',
  '## 6. nl 第一批（标题类，2026-11-16 16:15）',
  '',
  '- manifest: `stores/wardrobeclear/data/店铺/翻译-2026-11-16/nl/manifest-titles.json`（53 条：商品 title 35 + 页面 8 + 集合 6 + 菜单 4）',
  '- 命令: `node .tools/wc-translate-register.cjs --locale=nl --manifest=<above> --apply`',
  '- 结果: `{"ok":34,"skip":19}`，0 失败（`register-result-nl-apply.json`）；skip = 库里已是同值（前期 nl 样板 53 条已灌）',
  '- 一处踩坑: manifest 里 All Products 集合 id 写错（514104263497 → 实际 **514509963497**），dry-run 报 `Collection title items | translatableResource 为空`，改正后 dry-run `{dry:34,skip:19}` 零失败',
  '- 覆盖: 商品 35/35、页面 8/8、集合 6/6、菜单 4/4 = **53/53**',
  '- 未翻: 商品/页面 SEO 与正文、`body_html`（等 MT 密钥，选项 A）',
  ''
].join('\n');
if (!s.includes('## 6. nl 第一批')) {
  s = s.replace(/\s*$/, '') + '\n' + add;
  fs.writeFileSync(p, s, 'utf8');
}
console.log('lines=' + fs.readFileSync(p, 'utf8').split('\n').length + ' bytes=' + fs.statSync(p).size);
