
const fs=require('fs');
const dir='stores/wardrobeclear/data/fix/v3/theme-neutral-after/';
const files=['sections__header-group.json','templates__index.json','templates__product.json','templates__cart.json','templates__product.only_config.json'];
const patterns=[
 ['Math.random',/Math\.random/g],
 ['Live view',/Live view/gi],
 ['people are viewing',/people are viewing/gi],
 ['adding to cart now',/adding to cart now/gi],
 ['items sold this month',/items sold this month/gi],
 ['HURRY',/HURRY/gi],
 ['Buy 4 Get 1',/Buy 4 Get 1/gi],
 ['NEW10',/NEW10/g],
 ['paypal',/paypal/gi],
 ['use_countdown_cart true',/"use_countdown_cart":\s*true/g],
 ['dollar shipping numbers',/\$\s?(4\.99|25\.00|9\.99|6\.99|30(\.00)?)/g],
 ['\\$4.99',/4\.99/g],
 ['25.00',/25\.00/g],
 ['9.99',/9\.99/g],
 ['6.99',/6\.99/g],
 ['Standard',/\bStandard\b/g],
 ['12-26',/12[-–]26/g],
 ['3-6 days',/3[-–]6\s*days/gi],
 ['any dollar amount',/\$\s?\d[\d,]*\.?\d*/g],
];
for(const fn of files){
  const t=fs.readFileSync(dir+fn,'utf8');
  const lines=t.split('\n');
  for(const [label,re] of patterns){
    const hits=[];
    lines.forEach(function(l,i){re.lastIndex=0;if(re.test(l))hits.push(i+1+': '+l.trim().slice(0,140));});
    if(hits.length) console.log('['+fn+'] '+label+' x'+hits.length+'\n   '+hits.slice(0,4).join('\n   '));
  }
}
console.log('\n--- key checks ---');
const h=fs.readFileSync(dir+'sections__header-group.json','utf8');
console.log('selector present:',h.indexOf('top_bar_localization')!==-1,'| announcement neutral:',h.indexOf('Free shipping on qualifying orders')!==-1);
const c=fs.readFileSync(dir+'templates__cart.json','utf8');
console.log('cart countdown false:',/"use_countdown_cart":\s*false/.test(c),'| testimonials gone:',c.indexOf('testimonials_8JzFUn')===-1);
const p=fs.readFileSync(dir+'templates__product.json','utf8');
console.log('product 8-20:',p.indexOf('8–20 business days')!==-1,'| trust svg:',(p.match(/"svg": "visa[^"]*"/)||[''])[0],'| page shipping-policy:',p.indexOf('"page_delivery": "shipping-policy"')!==-1);
