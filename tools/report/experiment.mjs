// 仅构建本地候选，不触碰原主题。要求目标购买区块唯一且启用。
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
export function priceFirst(template) {
  const copy=structuredClone(template);
  const candidates=[];
  function visit(group){
    if(!group || group.disabled)return;
    const order=group.block_order||[];
    const keys=type=>order.filter(k=>group.blocks[k]?.type===type && !group.blocks[k].disabled);
    const titles=keys('_product-title'),prices=keys('_product-price');
    if(titles.length===1 && prices.length===1 && keys('_product-buy-button').length===1)
      candidates.push({order,title:titles[0],price:prices[0]});
    for(const k of order)visit(group.blocks[k]);
  }
  for(const k of copy.order)visit(copy.sections[k]);
  if(candidates.length!==1)throw Error('主购买区不唯一或不存在，拒绝生成');
  const {order,title,price}=candidates[0];
  if(order.indexOf(price)<=order.indexOf(title)+1)throw Error('价格已前置，不重复调整');
  order.splice(order.indexOf(price),1);
  order.splice(order.indexOf(title)+1,0,price);
  return copy;
}
if(process.argv[1]===fileURLToPath(import.meta.url)){
  process.chdir(fileURLToPath(new URL('../../',import.meta.url)));
  const src=process.argv[2]||'theme-live-check/templates/product.json';
  const template=JSON.parse(fs.readFileSync(src,'utf8').replace(/^\s*\/\*[\s\S]*?\*\//,''));
  const candidate=priceFirst(template);
  const out=path.resolve('.tools/ops/experiments',String(Date.now()),'templates/product.price-first.json');
  fs.mkdirSync(path.dirname(out),{recursive:true});
  fs.writeFileSync(out,JSON.stringify(candidate,null,2)+'\n',{flag:'wx'});
  console.log(out);
}