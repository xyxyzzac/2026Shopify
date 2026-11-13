
const fs=require('fs'),path=require('path'),crypto=require('crypto');
const base='stores/wardrobeclear/data/fix/v3/';
const outDir=base+'selector-only-after/';fs.mkdirSync(outDir,{recursive:true});
// ---- header-group: string-level insert ----
let h=fs.readFileSync(base+'main-header-group.json','utf8');
const sectionText=[
'    "top_bar_localization": {',
'      "type": "top-bar",',
'      "blocks": {',
'        "topbar_cur_localization": {',
'          "type": "cur",',
'          "settings": {',
'            "html": "<style>.hdt-top-bar__cur{text-align:right!important}</style>",',
'            "show_currency": true,',
'            "show_language": true,',
'            "hide": false',
'          }',
'        }',
'      },',
'      "block_order": [',
'        "topbar_cur_localization"',
'      ],',
'      "settings": {',
'        "color_scheme": "scheme-1",',
'        "show_line_separator": false,',
'        "fullwidth": false',
'      }',
'    },',
''].join('\n');
const anchor='    "header": {';
const idx=h.indexOf(anchor);
if(idx<0) throw new Error('header anchor not found');
h=h.slice(0,idx)+sectionText+h.slice(idx);
const orderOld='  "order": [\n    "announcement_bar_eyVba7",\n    "header"\n  ]';
const orderNew='  "order": [\n    "announcement_bar_eyVba7",\n    "top_bar_localization",\n    "header"\n  ]';
if(h.indexOf(orderOld)<0) throw new Error('order block not found');
h=h.replace(orderOld,orderNew);
fs.writeFileSync(outDir+'sections__header-group.json',h,'utf8');
// ---- footer-group: flags false ----
let f=fs.readFileSync(base+'main-footer-group.json','utf8');
const c1='"show_currency": true,',c2='"show_language": true,';
if(f.indexOf(c1)<0||f.indexOf(c2)<0) throw new Error('footer flags not found');
f=f.replace(c1,'"show_currency": false,').replace(c2,'"show_language": false,');
fs.writeFileSync(outDir+'sections__footer-group.json',f,'utf8');
// ---- validate JSON parse ----
function parseFn(t){const i=t.indexOf('*/');return JSON.parse(t.slice(t.indexOf('{',i)));}
const hj=parseFn(h);const fj=parseFn(f);
console.log('header sections:',Object.keys(hj.sections).join(','),'| order:',JSON.stringify(hj.order));
console.log('footer flags:',fj.sections[Object.keys(fj.sections)[0]].settings.show_currency,fj.sections[Object.keys(fj.sections)[0]].settings.show_language);
console.log('header chars',h.length,'footer chars',f.length);
console.log('sha header',crypto.createHash('sha256').update(h).digest('hex').slice(0,16),'| footer',crypto.createHash('sha256').update(f).digest('hex').slice(0,16));
