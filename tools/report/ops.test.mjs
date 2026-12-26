import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {drr,funnel,metrics} from './metrics.mjs';
import {compact,complete,buildBrief} from './brief.mjs';
import {priceFirst} from './experiment.mjs';
import {matchOrders,buildRadar,tagMail} from '../risk/radar.mjs';
const store='wardrobeclear', now=Date.parse('2026-12-21T02:00:00Z');
const data={store,success:1000,disputes:30,complete:true,month:'2026-12',asOf:'2026-12-21T01:00:00Z'};
const row={sessions:500,cart:100,checkout:50,paid:20};
const week={store,days:7,current:row,previous:row,end:'2026-12-20'};
const o={name:'#1234',financial:'PAID',ageBizDays:1};
const mail={from:'sample@example.invalid',date:'2026-12-20T01:00:00Z',orders:[o],match:'email',uid:11,riskTags:[]};
const radar=(threads,sent=[])=>buildRadar({store,mail:{radarThreads:threads}},new Date(now),sent);
test('3% 达线；0.8% 只观察；不足一笔也不能记作安全余量',()=>{
  assert.match(drr(data,store,now),/P0/);
  assert.match(drr({...data,disputes:8},store,now),/观察（不升级）/);
  assert.match(drr({...data,disputes:2,success:99},store,now),/增加 1 笔/);
});
test('缺失、跨店、过期、未来、零分母、负值、非完整月累计均未知',()=>{
  for(const patch of [{success:0},{month:'2026-11'},{store:'tz10ag-fj'},{disputes:-1},{complete:false},{disputes:null},{asOf:'2026-12-15T00:00:00Z'},{asOf:'2026-12-22T00:00:00Z'}])assert.match(drr({...data,...patch},store,now),/^未知/);
});
test('转化以会话为分母；不要求快捷结账经过加购；拒绝旧数据',()=>{
  assert.match(funnel({...week,current:{...row,cart:1}},store,'2026-12-21'),/完成结账 4.00%/);
  assert.throws(()=>funnel(week,store,'2026-12-22'));
  assert.throws(()=>funnel({...week,current:{...row,paid:501}},store,'2026-12-21'));
});
test('在线两周窗口连续、不含当天；权限拒绝不伪报零',async()=>{
  const dates=[];
  const mock=async(s,q,v)=>{if(!v)return {shop:{ianaTimezone:'Asia/Shanghai'}};dates.push(v.q.split('SINCE ')[1]);return {shopifyqlQuery:{tableData:{rows:[{sessions:'500',sessions_with_cart_additions:'100',sessions_that_reached_checkout:'50',sessions_that_completed_checkout:'20'}]}}}};
  assert.match((await metrics('unused',store,now,mock)).cro,/4.00%/);
  assert.deepEqual(dates,['2026-12-14 UNTIL 2026-12-20','2026-12-07 UNTIL 2026-12-13']);
  assert.match((await metrics('unused',store,now,async()=>{throw Error('read_reports')})).cro,/权限不足.*未知/);
});
test('显式订单号优先，多订单不盲猜，邮箱不符单列',()=>{
  const orders=[{name:'#4321'},o];assert.deepEqual(matchOrders({orders,refs:['#1234']}),[o]);
  assert.deepEqual(matchOrders({orders}),[]);
  assert.equal(radar([{...mail,match:'order-number-email-mismatch'}]).review.length,1);
  assert.equal(radar([{...mail,orders,refs:['#1234']},{...mail,orders,refs:['#4321']}]).items.length,2);
});
test('已有回复打断连续催件；满24小时升级；退款后争议仍标红',()=>{
  assert.equal(radar([mail]).counts.C,1);
  const later={...mail,date:'2026-12-21T01:00:00Z'};
  assert.equal(radar([mail,later],[{to:[mail.from],date:'2026-12-20T12:00:00Z'}]).counts.C,0);
  assert.equal(radar([{...later,orders:[{...o,financial:'REFUNDED'}],riskTags:['dispute']}]).counts.C,1);
});
test('不完整采集不可推进，精简包不含原始邮箱、物流、历史通信',()=>{
  const r={windowEnd:data.asOf,errors:[],stores:[store,'tz10ag-fj'].map(store=>({store,mail:{radarThreads:[mail],customerThreads:[{...mail,excerpt:mail.from}]},shipping:{orders:[{tracking:'secret-tracking'}]},radar:{items:[]}}))};
  assert.ok(complete(r));assert.equal(complete({...r,errors:['timeout']}),false);assert.equal(complete({...r,stores:r.stores.slice(1)}),false);
  assert.doesNotMatch(JSON.stringify(compact(r)),/example.invalid|secret-tracking|radarThreads/);
});
test('实验只改价格位置；原快照、区块配置与其他顺序不变',()=>{
  const a=JSON.parse(fs.readFileSync(new URL('../../theme-live-check/templates/product.json',import.meta.url),'utf8').replace(/^\s*\/\*[\s\S]*?\*\//,''));
  const before=structuredClone(a),b=priceFirst(a);assert.deepEqual(a,before);
  const group=t=>t.sections['main-product'].blocks.group_product_rjwCiM;
  assert.equal(group(b).blocks[group(b).block_order[1]].type,'_product-price');assert.throws(()=>priceFirst(b));
  group(b).block_order=group(a).block_order;assert.deepEqual(a,b);
});
test('本地旁路汇总不修改原有日报模型输入，缺失店铺标记不完整',async()=>{
  const r={generatedAt:data.asOf,errors:[],windowEnd:data.asOf,stores:[{store,label:'Demo',mail:{customerThreads:[]},shipping:{},radar:{items:[],counts:{C:0,B:0,A:0}}}]};
  const before=structuredClone(r);
  const {text}=await buildBrief(r,true);
  assert.match(text,/不完整/);assert.deepEqual(r,before);
});

test('漏单提醒：Lost Order、清关凭证、未匹配来信进入核验队列',()=>{
  for(const phrase of ['Lost Order','tracking that shows it is stuck in customs','please provide a delivery photo'])assert.ok(tagMail(phrase).includes('notReceived'));
  assert.equal(radar([{...mail,orders:[],match:'manual-review',riskTags:tagMail('Lost Order')}]).review.length,1);
});
