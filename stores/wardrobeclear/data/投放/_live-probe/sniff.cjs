
const fs=require("node:fs");
const p="stores/wardrobeclear/data/店铺/pixel-check/2026-11-15-browser-evidence/05-tiktok-events-missing-value.png";
const b=fs.readFileSync(p);
console.log("bytes="+b.length);
console.log("magic hex="+b.slice(0,16).toString("hex"));
console.log("ascii="+b.slice(0,16).toString("latin1").replace(/[^ -~]/g,"."));
// sniff
function sniff(b){
 if(b[0]===0x89&&b[1]===0x50) return "png";
 if(b[0]===0xff&&b[1]===0xd8) return "jpeg";
 if(b.slice(0,4).toString()==="RIFF" && b.slice(8,12).toString()==="WEBP") return "webp";
 if(b.slice(4,8).toString()==="ftyp") return "ftyp:"+b.slice(8,12).toString();
 if(b[0]===0x47&&b[1]===0x49&&b[2]===0x46) return "gif";
 return "unknown";
}
console.log("sniff="+sniff(b));
