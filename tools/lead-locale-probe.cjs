
const fs=require('fs');
const UA='Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36';
(async()=>{
  const r = await fetch('https://wardrobeclear.com/', {headers:{'User-Agent':UA,'Accept-Language':'de-DE,de;q=0.9,en;q=0.8'}, redirect:'manual'});
  const t = await r.text();
  fs.writeFileSync('.tools/wc-home.html', t);
  console.log('STATUS', r.status, 'len', t.length);
  console.log('html_lang', (t.match(/<html[^>]*lang="([^"]*)"/i)||[])[1]);
  console.log('hreflang', JSON.stringify((t.match(/<link[^>]+hreflang="[^"]*"[^>]*>/gi)||[]).slice(0,8)));
  console.log('Shopify.locale', (t.match(/Shopify\.locale\s*=\s*["']([^"']+)/)||[])[1], 'Shopify.currency', (t.match(/Shopify\.currency\s*=\s*\{[^}]*\}/)||[''])[0].slice(0,160));
  console.log('localization_form', /localization-form|localization__|disclosure--country|country-selector|currency-selector|language-selector/i.test(t), count=(t.match(/localization-form/gi)||[]).length);
  console.log('forms', JSON.stringify((t.match(/<form[^>]*localization[^>]*>/gi)||[]).slice(0,3)));
  console.log('option_values', JSON.stringify((t.match(/<option[^>]*value="(?:USD|EUR|GBP|CAD|DE|FR|ES|en|de)"/gi)||[]).slice(0,10)));
  console.log('has_currency_word', /currency|Currency|国家|国家\/地区/.test(t));
})();
