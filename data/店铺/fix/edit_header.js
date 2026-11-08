const fs = require('fs');
const path = process.argv[2];
const raw = fs.readFileSync(path, 'utf8');

// Shopify 在 pull 下来的主题 JSON 里加了一段 C 风格注释头，先切出来
const m = raw.match(/^(\s*\/\*[\s\S]*?\*\/\r?\n?)/);
const header = m ? m[1] : '';
const body = raw.slice(header.length);
const obj = JSON.parse(body);

const headerSection = obj.sections && obj.sections.header;
if (!headerSection) throw new Error('sections.header not found');

const linkStyle = 'color: rgb(var(--color-foreground));border-bottom: solid 1px rgb(var(--color-foreground));margin-bottom: 11px;';
const note = [
  '<span class="hdt-inline-flex hdt-text-base hdt-font-medium" style="' + linkStyle + '">',
  '<a href="/pages/contact">Need help?</a></span>',
  '<span class="hdt-flex hdt-flex-col hdt-text-base hdt-font-normal" style="line-height: 24px;">',
  '<span>Email: <b>support@wardrobeclear.com</b></span>',
  '</span>'
].join('');

const before = headerSection.settings.note_mobile;
headerSection.settings.note_mobile = note;

const newBody = JSON.stringify(obj, null, 2) + '\n';

// 自检：除 note_mobile 外不应有其它行变化
const a = body.split(/\r?\n/);
const b = newBody.split(/\r?\n/);
let diff = 0;
for (let i = 0; i < Math.max(a.length, b.length); i++) if (a[i] !== b[i]) diff++;

fs.writeFileSync(path, header + newBody, 'utf8');

console.log('header comment kept :', header ? 'yes' : 'none');
console.log('BEFORE:', before);
console.log('AFTER :', note);
console.log('lines  :', a.length, '->', b.length, '| differing lines:', diff);
console.log('junk   :', /fashionshop|1234 Fashion|555-1234|demo-ecomus/i.test(header + newBody) ? 'STILL PRESENT' : 'clean');
