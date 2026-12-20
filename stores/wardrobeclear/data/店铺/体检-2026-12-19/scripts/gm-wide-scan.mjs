// 只读：Glomyx 全量（标题+描述）扫「假促销 / 假发货地 / 无据保障」类话术，输出计数与 handle 清单。
import fs from 'node:fs';
const [inp, outF] = process.argv.slice(2);
const d = JSON.parse(fs.readFileSync(inp, 'utf8'));
const t = h => (h || '').replace(/<[^>]+>/g, ' ').replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/\s+/g, ' ');
const R = {
  bogo_or_buyXgetY: /buy\s?\d\s?get\s?\d|BOGO|2nd (one|item) free|second (one|item) free/i,
  ship_from_us_or_local: /ship(ped|s)? from (the )?(USA|US|U\.S\.|America|EU|Europe|Germany|UK|local)|(US|USA|EU|local) warehouse/i,
  fake_urgency: /last day|today'?s special|clearance|ends (today|tonight|soon)|limited time|only \d+ left|selling fast|almost sold out/i,
  risk_free: /risk[\s-]?free|no[\s-]risk/i,
  insurance: /insur(ed|ance)|lost or stolen|package protection/i,
  warranty: /\b\d+[\s-]?(year|month)s?[\s-]warranty|warranty/i,
  support_24_7: /24\/7|24 ?hours?,? ?7 days|7 days a week/i,
  free_returns: /free returns?|free return shipping|no[\s-]questions?[\s-]asked/i,
  free_shipping_any: /free (worldwide |standard |express )?shipping/i,
  ship_hours: /(24|48|72)\s?hours?/i,
  old_ranges: /\b(9\s?[-–]\s?13|9\s?[-–]\s?14|10\s?[-–]\s?18|7\s?[-–]\s?15|5\s?[-–]\s?10|7\s?[-–]\s?20)\s?(business |working )?days\b/i,
};
const res = {};
for (const p of d.nodes.filter(n => n.status === 'ACTIVE')) {
  const T = (p.title || '') + ' || ' + t(p.descriptionHtml);
  for (const [k, re] of Object.entries(R)) if (re.test(T)) { (res[k] = res[k] || []).push(p.handle + (re.test(p.title) ? ' [IN TITLE]' : '')); }
}
for (const [k, v] of Object.entries(res)) console.log(`${k}: ${v.length}`);
fs.writeFileSync(outF, JSON.stringify(res, null, 1), 'utf8');
console.log('-> ' + outF);
