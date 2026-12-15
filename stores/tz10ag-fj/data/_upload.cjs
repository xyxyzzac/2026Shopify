const fs=require("fs"), path=require("path");
const tok=JSON.parse(fs.readFileSync(".tools/secrets/store-token-glomyx.json","utf8")).access_token;
const SHOP="https://tz10ag-fj.myshopify.com/admin/api/2025-07/graphql.json";
const gql=async(q,v)=>{const r=await fetch(SHOP,{method:"POST",headers:{"Content-Type":"application/json","X-Shopify-Access-Token":tok},body:JSON.stringify({query:q,variables:v||{}})});const j=await r.json();if(j.errors)console.log("GQLERR",JSON.stringify(j.errors).slice(0,400));return j;};
const DIR="stores/tz10ag-fj/data/desc-1to1/assets";
(async()=>{
 const files=fs.readdirSync(DIR).filter(f=>/^desc-img-\d+\.(webp|png|jpg)$/.test(f)).sort();
 const res=[];
 for(const f of files){
  const buf=fs.readFileSync(path.join(DIR,f));
  const mime=f.endsWith(".webp")?"image/webp":"image/png";
  const st=await gql(`mutation($input:[StagedUploadInput!]!){stagedUploadsCreate(input:$input){stagedTargets{url resourceUrl parameters{name value}} userErrors{field message}}}`,
    {input:[{filename:f,mimeType:mime,resource:"IMAGE",httpMethod:"POST"}]});
  const tgt=st.data?.stagedUploadsCreate?.stagedTargets?.[0];
  if(!tgt){ console.log("STAGED FAIL",f,JSON.stringify(st).slice(0,300)); continue; }
  const form=new FormData();
  for(const p of tgt.parameters) form.append(p.name,p.value);
  form.append("file",new Blob([buf],{type:mime}),f);
  const up=await fetch(tgt.url,{method:"POST",body:form});
  if(!up.ok){ console.log("UPLOAD FAIL",f,up.status, (await up.text()).slice(0,200)); continue; }
  const fc=await gql(`mutation($files:[FileCreateInput!]!){fileCreate(files:$files){files{id ... on MediaImage{image{url}}}} userErrors{field message}}`,
    {files:[{originalSource:tgt.resourceUrl,contentType:"IMAGE",alt:"Glomyx balcony lights detail"}]});
  const f0=fc.data?.fileCreate?.files?.[0];
  const errs=fc.data?.fileCreate?.userErrors||[];
  console.log(f, "->", f0? f0.image?.url : "NULL", errs.length?JSON.stringify(errs):"");
  if(f0) res.push({file:f,id:f0.id,cdn:f0.image?.url});
 }
 fs.writeFileSync(DIR+"/files-upload.json",JSON.stringify(res,null,1));
 console.log("uploaded",res.length,"of",files.length);
})();
