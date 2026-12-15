(async()=>{
 const u="https://glomyx.com/?cb="+Date.now();
 const r=await fetch("https://r.jina.ai/"+u,{headers:{"X-No-Cache":"true"}});
 const t=await r.text();
 console.log(JSON.stringify({homeLen:t.length,wishlist:(t.match(/wishlist/gi)||[]).length,compare:(t.match(/compare/gi)||[]).length,addToWishlist:t.split("Add to Wishlist").length-1}));
})();
