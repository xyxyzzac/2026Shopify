const urls=[
"https://img-va.myshopline.com/image/store/1789023882548/sasdfsafddf.png?w=2048&h=2048",
"https://img-va.myshopline.com/image/store/1789023882548/Codex-2026-9-15-16-05-59.png?w=1254&h=1254",
"https://img-va.myshopline.com/image/store/1789023882548/blobid0.webp?w=352&h=332"];
(async()=>{for(const u of urls){try{const r=await fetch(u,{method:"GET"});console.log(r.status,(r.headers.get("content-type")||""),u.slice(-40));}catch(e){console.log("ERR",e.message,u.slice(-40));}}})();
