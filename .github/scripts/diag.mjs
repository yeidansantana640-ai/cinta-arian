import fs from 'node:fs';eval(fs.readFileSync('centro/cnbc.js','utf8'));
const j=JSON.parse(fs.readFileSync('centro/empresas.json','utf8'));const fet=(u,o={})=>fetch(u,{...o,headers:{'User-Agent':'Mozilla/5.0'}});
for(const [s,n] of j.catalogo){const r=await globalThis.cnbcChart(s,'15m','1d',fet);console.log('DIAG',s,n,r?r.meta.regularMarketPrice+' '+r.meta.shortName:'FALLA')}
for(const q of ['santander','apple']){try{const r=await fetch('https://symlookup.cnbc.com/symservice/symlookup.do?prefix='+q+'&partnerid=20064&pgok=1&pgsize=5');console.log('DIAG search',q,r.status,r.headers.get('access-control-allow-origin'),(await r.text()).slice(0,200))}catch(e){console.log('DIAG search ERR',e.message)}}
