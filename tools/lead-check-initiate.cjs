
const fs=require('fs');
const j=JSON.parse(fs.readFileSync('stores/wardrobeclear/data/投放/pixel-event-test/event-test-summary.json','utf8'));
for (const e of j.events) {
  if (/InitiateCheckout|CompletePayment/.test(e.event)) console.log(JSON.stringify(e, null, 1));
}
console.log('total events:', j.events.length);
