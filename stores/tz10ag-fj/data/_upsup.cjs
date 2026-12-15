const fs=require("fs"), path=require("path");
const tok=JSON.parse(fs.readFileSync(".tools/secrets/store-token-glomyx.json","utf8")).access_token;
const gql=async(q,v)=>{const r=await fetch("https://tz10ag-fj.myshopify.com/admin/api/2025-07/graphql.json",{method:"POST",headers:{"Content-Type":"application/json","X-Shopify-Access-Token":tok},body:JSON.stringify({query:q,variables:v||{}})});const j=await r.json();if(j.errors)console.log("GQLERR",JSON.stringify(j.errors).slice(0,300));return j;};
const dir="stores/tz10ag-fj/素材/产出/support-team-2026-11-28/out";
(async()=>{
 const out={};
 for(const [f,alt] of [["emma-720.jpg","Emma, Glomyx customer support"],["lucas-720.jpg","Lucas, Glomyx customer support"]]){
  const p=path.join(dir,f);
  const buf=fs.readFileSync(p);
  const st=await gql(`mutation($input:[StagedUploadInput!]!){stagedUploadsCreate(input:$input){stagedTargets{url resourceUrl parameters{name value}}}}`,{input:[{filename:f,mimeType:"image/jpeg",resource:"IMAGE",httpMethod:"POST"}]});
  const tgt=st.data.stagedUploadsCreate.stagedTargets[0];
  const form=new FormData();
  for(const x of tgt.parameters) form.append(x.name,x.value);
  form.append("file",new Blob([buf],{type:"image/jpeg"}),f);
  const up=await fetch(tgt.url,{method:"POST",body:form});
  if(!up.ok){ console.log("UPLOAD FAIL",f,up.status); continue; }
  const fc=await gql(`mutation($files:[FileCreateInput!]!){fileCreate(files:$files){files{id} userErrors{field message}}}`,{files:[{originalSource:tgt.resourceUrl,contentType:"IMAGE",alt}]});
  const id=fc.data.fileCreate.files[0].id;
  console.log("created",f,id,JSON.stringify(fc.data.fileCreate.userErrors));
  out[f]={id,bytes:buf.length};
 }
 fs.writeFileSync("stores/tz10ag-fj/data/desc-1to1/assets/support-upload.json",JSON.stringify(out,null,1));
 // resolve urls (poll a bit)
 for(let i=0;i<10;i++){
  const ids=Object.values(out).map(x=>x.id);
  if(!ids.length) break;
  const q=await gql(`query($ids:[ID!]!){nodes(ids:$ids){id ... on MediaImage{fileStatus image{url width height}}}}`,{ids});
  const nodes=q.data.nodes;
  if(nodes.every(n=>n&&n.image&&n.image.url)){
    for(const [f,v] of Object.entries(out)){ const n=nodes.find(x=>x.id===v.id); v.cdn=n.image.url; v.w=n.image.width; v.h=n.image.height; }
    fs.writeFileSync("stores/tz10ag-fj/data/desc-1to1/assets/support-upload.json",JSON.stringify(out,null,1));
    console.log(JSON.stringify(out,null,1)); return;
  }
  await new Promise(r=>setTimeout(r,1500));
 }
 console.log("timeout resolving urls", JSON.stringify(out));
})();
