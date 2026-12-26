import fs from 'node:fs';
import path from 'node:path';
import {spawnSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {complete,saveLocalPanel} from './brief.mjs';
import {buildRadar,matchOrders,loadLocalSent} from '../risk/radar.mjs';

const root=fileURLToPath(new URL('../../',import.meta.url));
process.chdir(root);
const [mode,source,desktop]=process.argv.slice(2);
const replay=mode==='--replay';
if(!replay && (mode!=='--local-report' || !/^\d+$/.test(source) || !desktop)) throw Error('参数无效');
const dir=path.resolve('.tools/ops',replay?'preview':'runs');
fs.mkdirSync(dir,{recursive:true});
const id=new Date().toISOString().replace(/[:.]/g,'-');
const run=path.join(dir,id);
fs.mkdirSync(run);
const file=name=>path.join(run,name);
const read=p=>fs.readFileSync(p,'utf8').replace(/^\uFEFF/,'');
const log=msg=>fs.appendFileSync(file('status.log'),`${new Date().toISOString()} ${msg}\n`);
function atomic(p,text){
  const tmp=p+'.'+id+'.tmp';
  fs.writeFileSync(tmp,text,{flag:'wx'});
  fs.renameSync(tmp,p);
}
function script(name,args,timeout=30000){
  const res=spawnSync(process.execPath,['tools/report/'+name+'.mjs',...args],{encoding:'utf8',timeout,windowsHide:true});
  log(`${name} ${res.status ?? res.error?.code}`);
  return res;
}
async function main(){
  let raw=source;
  if(!replay){
    raw=path.resolve('.tools/reports-raw',id+'.json');
    const res=script('collect',['--out',raw,...(+source?['--hours',source]:[])],510000);
    if(![0,1].includes(res.status)|| !fs.existsSync(raw))throw Error('采集失败，未推进水位');
  }
  const r=JSON.parse(read(raw));
  if(!r.stores.every(s=>['wardrobeclear','tz10ag-fj'].includes(s.store)))throw Error('未知店铺');
  if(replay){
    for(const s of r.stores){
      for(const t of s.mail.customerThreads){const hits=matchOrders(t);if(hits.length)t.orders=hits;else t.match='manual-review'}
      s.radar=buildRadar(s,new Date(r.generatedAt),[...(s.mail.sentIndex||[]),...loadLocalSent(root,s.store)].filter(x=>Date.parse(x.date)<=Date.parse(r.generatedAt)));
    }
    raw=file('replay.json');fs.writeFileSync(raw,JSON.stringify(r));
  }
  const basic=file('basic.md'),panel=file('metrics.md'),input=file('input.json');
  if(script('render-basic',[raw,basic]).status!==0)throw Error('基础报告失败');
  const ok=complete(r);
  const status=script('brief',[raw,panel,input,...(replay?['--offline']:[])],200000).status;
  const ready=status===(ok?0:2) && fs.existsSync(panel) && fs.existsSync(input);
  const base=read(basic).replace('## 一、',()=> (ready?read(panel):'⚠ 经营监控生成失败，请检查运行日志。')+'\n## 一、');
  const md=file('report.md');atomic(md,base);
  if (ready) {
    const packet=JSON.parse(read(input));
    const summary=packet.stores.map(s=>({label:s.label,counts:s.counts,metrics:s.metrics}));
    fs.writeFileSync(file('review.md'),'请按店列出一项最需复核的风险、一项单变量实验及停止条件。不要推测缺失指标，不执行任何操作。以下仅为本地汇总：\n'+JSON.stringify(summary,null,2));
  }
  if(replay){console.log(md);return ready?0:1}
  const target=path.join(desktop,'邮件情况.txt');
  const sep='\r\n\r\n'+'='.repeat(60)+'\r\n\r\n';
  const previous=fs.existsSync(target)?read(target).split(sep).filter(x=>x.trim()).slice(0,13):[];
  fs.mkdirSync('docs/每日汇报',{recursive:true});
  const archive=path.resolve('docs/每日汇报',id+'.md');
  function publish(text){
    atomic(archive,text);
    atomic(target,'\uFEFF'+[text.replace(/\r?\n/g,'\r\n'),...previous].join(sep));
  }
  if (+source===0 && ready) await saveLocalPanel(r,undefined,{text:read(panel).trimEnd(),packet:JSON.parse(read(input))});
  publish(base);
  const engine='local';
  if(!ok||!ready){log('PARTIAL');return 2}
  if(+source===0)atomic('.tools/report-state.json',JSON.stringify({lastSuccessAt:r.windowEnd,lastReport:archive,engine},null,2));
  log('DONE '+engine);return 0;
}
try{process.exitCode=await main()}catch(e){log('FAIL '+(e.code||e.name));process.exitCode=1}