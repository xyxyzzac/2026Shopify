(async () => {
  for (const u of ['https://wardrobeclear.com/pages/shipping-policy', 'https://wardrobeclear.com/policies/shipping-policy']) {
    const t = await (await fetch(u + '?cb=' + Date.now(), { headers: { 'User-Agent': 'Mozilla/5.0' } })).text();
    const body = (t.match(/<main[\s\S]*?<\/main>/i) || [t])[0].replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ');
    console.log(u.split('.com')[1], '| 10–17:', /10[–-]17/.test(body), '| 12–20:', /12[–-]20/.test(body), '| 15–30:', /15[–-]30/.test(body), '| 8–20:', /8[–-]20/.test(body));
    const m = body.match(/Orders are delivered within[^.]*\./);
    console.log('   sentence:', m ? m[0] : '(not found)');
  }
})().catch(e => console.log('ERR', e.message));
