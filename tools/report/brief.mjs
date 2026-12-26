import fs from 'node:fs';
import path from 'node:path';
import { metrics } from './metrics.mjs';
import { fileURLToPath } from 'node:url';
const root=fileURLToPath(new URL('../../',import.meta.url));
const dir=path.join(root,'.tools','ops');
export const complete = r => Array.isArray(r.errors) && !r.errors.length && Number.isFinite(Date.parse(r.windowEnd)) && r.stores.length===2 && ['wardrobeclear','tz10ag-fj'].every(id=>
  r.stores.some(s=>s.store===id && s.shipping && s.radar && s.mail?.customerThreads));

export function compact(r) {
  // 仅在本机保留本期订单参考与风险标签，不含邮件正文；不把历史信件、邮箱、物流号或全量订单交给模型。
  return {generatedAt:r.generatedAt,windowStart:r.windowStart,windowEnd:r.windowEnd,incomplete:!complete(r),stores:r.stores.map(s=>({
    label:s.label,counts:s.radar?.counts,metrics:s.metrics,
    priorities:s.radar?.items.filter(x=>x.level!=='A').map(x=>({order:x.order,level:x.level,reasons:x.reasons,action:x.actions[0]})),
    letters:s.mail.customerThreads.filter(t=>t.match==='email' && t.orders.length===1).map(t=>({
      order:t.orders[0].name,tags:t.riskTags
    }))
  }))};
}

export async function buildBrief(r,offline=true) {
  const now=Date.parse(r.generatedAt);
  const results=[];
  const lines=['## 经营监控 · 内部月拒付率目标 < 3%（非卡组织指标）'];
  if (!complete(r)) lines.push('⚠ 采集不完整，以下数量仅为已获取部分，请核实错误并补采，勿按零风险处理。');
  for(const s of r.stores) {
    const stats=await metrics(dir,s.store,now,offline?null:undefined);
    results.push({...s,metrics:stats});
    lines.push(`### ${s.label}`,`- DRR：${stats.risk}`,`- 转化：${stats.cro}`);
    if(s.radar) {
      const {C,B,A}=s.radar.counts;
      lines.push(`- 客服：C ${C}（本班优先），B ${B}（24 小时内），A ${A}（观察）。预警不等于实际拒付。`);
      for(const x of s.radar.items.filter(x=>x.level!=='A')) {
        lines.push(`- **${x.level} · ${x.order}**：${x.reasons.join('；')} → ${x.actions[0]||'人工复核'}`);
      }
      const review=s.radar.review||[];
      if(review.length) lines.push(`- 人工核验 ${review.length} 封，先核实身份和订单，勿披露订单详情：`+review.map(x=>`${x.level} / UID ${x.uid}`).join('、'));
    }
  }
  return {text:lines.join('\n')+'\n',packet:compact({...r,stores:results})};
}

// 独立本地副本：不修改模型输入，不调用外部模型，不触碰正式时间窗。
export async function saveLocalPanel(r,base=dir,prepared=null) {
  const {text,packet}=prepared??await buildBrief(r,true);
  const key = new Date(r.generatedAt).toISOString().replace(/[:.]/g,'-');
  const history = path.join(base,'history');
  fs.mkdirSync(history,{recursive:true});
  const atomic=(name,content)=>{
    const tmp=path.join(base,name+'.'+process.pid+'.tmp');
    fs.writeFileSync(tmp,content);
    fs.renameSync(tmp,path.join(base,name));
  };
  const report='# 数据时间 '+r.generatedAt+'\n\n'+text;
  atomic('history/'+key+'.md',report);
  atomic('latest.md',report);
  atomic('review.json',JSON.stringify(packet));
}

if(process.argv[1]===fileURLToPath(import.meta.url)) {
  const [raw,out,input]=process.argv.slice(2);
  const r=JSON.parse(fs.readFileSync(raw,'utf8'));
  const {text,packet}=await buildBrief(r,process.argv.includes('--offline'));
  fs.writeFileSync(out,text);
  fs.writeFileSync(input,JSON.stringify(packet));
  if (!complete(r)) process.exitCode=2;
}
