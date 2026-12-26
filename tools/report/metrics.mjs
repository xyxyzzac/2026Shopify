import fs from 'node:fs';
import path from 'node:path';
import { storeQuery } from '../store-query.mjs';

const day = 86400000;
const date = ms => new Date(ms).toISOString().slice(0,10);
const count = x => Number.isSafeInteger(x) && x >= 0;
const pct = (a,b) => b ? (100*a/b).toFixed(2)+'%' : '不可计算';
const read = file => JSON.parse(fs.readFileSync(file,'utf8').replace(/^\uFEFF/,''));

// 月累计的两类事件按各自入账月统计，不能用雷达命中或支付订单估算。
export function drr(data, store, now) {
  const at = Date.parse(data?.asOf);
  if (data?.store !== store || !Number.isFinite(at) || !/(Z|[+-]\d\d:\d\d)$/.test(data.asOf) ||
      at > now || now-at > 36*3600000 || data.complete !== true ||
      data.month !== date(now+8*3600000).slice(0,7) || data.month !== date(at+8*3600000).slice(0,7) ||
      !count(data.disputes) || !count(data.success) || !data.success) return '未知：核实店铺、月份、完整性、分母及 36 小时更新时限';
  const {disputes:d,success:n}=data;
  const level = d*100 >= 3*n ? 'P0：暂停扩量建议，优先降拒付' : d*1000 >= 8*n ? '观察（不升级）' : '低于观察线';
  return `${data.month} 截至 ${data.asOf} · ${d}/${n} = ${pct(d,n)} · ${level} · 固定分母下再增加 ${Math.max(0,Math.ceil(3*n/100)-d)} 笔触线`;
}

export function funnel(data,store,today) {
  if (data?.store !== store || data.end !== date(Date.parse(today)-day) || data.days !== 7) throw Error('date');
  const {current:c,previous:p}=data;
  for(const r of [c,p]) {
    if(!r || ![r.sessions,r.cart,r.checkout,r.paid].every(count) || !r.sessions ||
       Math.max(r.cart,r.checkout,r.paid)>r.sessions) throw Error('counts');
  }
  // 各阶段均以会话为分母；快捷支付可能跳过购物车，并非严格嵌套漏斗。
  const rates = ['cart','checkout','paid'].map((k,i)=>({
    label:['加购','到达结账','完成结账'][i],
    test:['核对移动首屏价格、变体与购买按钮','检查购物车运费提示和结账入口','按设备检查支付失败及意外费用'][i],
    delta:100*(c[k]/c.sessions-p[k]/p.sessions),
    text:`${pct(c[k],c.sessions)}（前周 ${pct(p[k],p.sessions)}）`
  }));
  const worst = [...rates].sort((a,b)=>a.delta-b.delta)[0];
  const next = Math.min(c.sessions,p.sessions)<200 || c.paid+p.paid<20 ? '样本少，仅作观察，不判胜负' :
    worst.delta<0 ? `优先排查：${worst.test}；非因果结论` : '未见阶段率下降；每次只测试一个变量';
  return `截至 ${data.end} 的完整 7 天 vs 前 7 天，会话 ${c.sessions}/${p.sessions}；`+
    rates.map(x=>x.label+' '+x.text).join('；')+`。${next}`;
}

async function shopify(store, today, query) {
  const end = date(Date.parse(today)-day);
  async function week(offset) {
    const start = Date.parse(today)-(7+offset)*day;
    const q = `FROM sessions SHOW sessions, sessions_with_cart_additions, sessions_that_reached_checkout, sessions_that_completed_checkout SINCE ${date(start)} UNTIL ${date(start+6*day)}`;
    const {shopifyqlQuery:r} = await query(store,'query($q:String!){shopifyqlQuery(query:$q){parseErrors tableData{rows}}}',{q});
    if(r.parseErrors?.length || r.tableData?.rows?.length!==1) throw Error('schema');
    const row = r.tableData.rows[0];
    const n = k => /^\d+$/.test(String(row[k])) ? Number(row[k]) : NaN;
    return {sessions:n('sessions'),cart:n('sessions_with_cart_additions'),checkout:n('sessions_that_reached_checkout'),paid:n('sessions_that_completed_checkout')};
  }
  return {store,end,days:7,current:await week(0),previous:await week(7)};
}

export async function metrics(dir, store, now, query=storeQuery) {
  const base = path.join(dir,store);
  let risk='未知：缺少钱海月累计 payment.json，不能认定达标';
  try {risk=drr(read(path.join(base,'payment.json')),store,now)} catch(e){if(e.code!=='ENOENT')risk='未知：payment.json 不可读'}
  let cro, note='';
  // 本地汇总按北京时间截止日；在线按店铺时区，使用明确的自然日区间。
  const today=date(now+8*3600000);
  if(query) try {
    const {shop}=await query(store,'{shop{ianaTimezone}}');
    const local = new Intl.DateTimeFormat('sv-SE',{timeZone:shop.ianaTimezone}).format(now);
    cro=`Shopify ${shop.ianaTimezone} · `+funnel(await shopify(store,local,query),store,local);
  } catch(e){note=/read_reports|access denied/i.test(e.message)?'Shopify 报表权限不足；':'在线报表不可用；'}
  if(!cro) try {cro=note+'本地汇总 · '+funnel(read(path.join(base,'funnel.json')),store,today)}
  catch {cro=note+'未知：需有效的 funnel.json 或启用报表查询'}
  return {risk,cro};
}
