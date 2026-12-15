const fs = require('fs');
const base = fs.readFileSync('stores/tz10ag-fj/data/brightmas-description.html', 'utf8');
const css = fs.readFileSync('stores/tz10ag-fj/data/desc-1to1/brightmas-appendix.css', 'utf8');
const app = fs.readFileSync('stores/tz10ag-fj/data/desc-1to1/brightmas-appendix.html', 'utf8');

const iStyle = base.indexOf('</style>');
const iSect = base.lastIndexOf('</section>');
if (iStyle < 0 || iSect < 0) { console.error('missing anchors'); process.exit(1); }

let out = base.slice(0, iStyle) + css + base.slice(iStyle);
// recompute after css insert
const iSect2 = out.lastIndexOf('</section>');
out = out.slice(0, iSect2) + app + out.slice(iSect2);

fs.writeFileSync('stores/tz10ag-fj/data/desc-1to1/brightmas-description-full.html', out, 'utf8');

const counts = {
  bytes: Buffer.byteLength(out, 'utf8'),
  chars: out.length,
  img: (out.match(/<img /g) || []).length,
  sectionOpen: (out.match(/<section/g) || []).length,
  sectionClose: (out.match(/<\/section>/g) || []).length,
  liquidOpen: (out.match(/\{\{|\{%/g) || []).length,
  styleTags: (out.match(/<style>/g) || []).length,
  scriptTags: (out.match(/<script>/g) || []).length,
  bdzuml: (out.match(/bdzuml/gi) || []).length,
  faqQ: (out.match(/class="fb-q"/g) || []).length,
  supportMail: (out.match(/support@glomyx\.com/g) || []).length,
};
console.log(JSON.stringify(counts, null, 1));
