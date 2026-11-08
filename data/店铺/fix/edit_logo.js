const fs = require('fs');
const P = 'D:/tiktok-dtc/data/店铺/fix/theme-copy/sections/header-group.json';
const raw = fs.readFileSync(P, 'utf8');
const m = raw.match(/^(\s*\/\*[\s\S]*?\*\/\r?\n?)/);
const header = m ? m[1] : '';
const obj = JSON.parse(raw.slice(header.length));

const s = obj.sections.header.settings;
const before = { logo: s.logo, w: s.logo_width, wm: s.logo_width_mb };
s.logo = 'shopify://shop_images/wardrobeclear-logo.png';
s.logo_width = 234;
s.logo_width_mb = 150;

const out = header + JSON.stringify(obj, null, 2) + '\n';
fs.writeFileSync(P, out, 'utf8');
console.log('before:', JSON.stringify(before));
console.log('after :', JSON.stringify({ logo: s.logo, w: s.logo_width, wm: s.logo_width_mb }));
console.log('字节:', raw.length, '->', out.length);


