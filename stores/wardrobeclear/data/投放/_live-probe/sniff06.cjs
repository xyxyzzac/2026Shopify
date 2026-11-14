
const fs=require("node:fs");
const p="stores/wardrobeclear/data/店铺/pixel-check/2026-11-15-browser-evidence/06-tiktok-events-purchase-value-0.png";
const b=fs.readFileSync(p);
function sniff(b){
 if(b[0]===0x89&&b[1]===0x50) return "png";
 if(b[0]===0xff&&b[1]===0xd8) return "jpeg";
 if(b.slice(0,4).toString()==="RIFF"&&b.slice(8,12).toString()==="WEBP") return "webp";
 if(b.slice(4,8).toString()==="ftyp") return "ftyp:"+b.slice(8,12).toString();
 return "unknown";
}
const ext={png:".png",jpeg:".jpg",webp:".webp"}[sniff(b)]||".bin";
const out="stores/wardrobeclear/data/投放/_live-probe/06-events-purchase-value-0"+ext;
fs.writeFileSync(out,b);
console.log(JSON.stringify({bytes:b.length,format:sniff(b),copiedTo:out}));
