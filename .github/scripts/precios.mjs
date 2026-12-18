// Guarda precios, gráficas y noticias de las empresas de Mi centro en centro/precios.json (respaldo por si el móvil no puede leerlos en directo)
import fs from 'node:fs';
const OUT='centro/precios.json';
eval(fs.readFileSync('centro/cnbc.js','utf8'));eval(fs.readFileSync('centro/cripto.js','utf8'));
const SYMS={'VWCE.DE':'Vanguard FTSE All-World'};
try{const E=JSON.parse(fs.readFileSync('centro/empresas.json','utf8'));for(const w of E.seguir||[])SYMS[w.s]=w.n}catch(e){console.log('empresas.json',e.message)}
for(const [s,n] of [['SXR8.DE','iShares Core S&P 500'],['EUNL.DE','iShares Core MSCI World'],['SXRV.DE','iShares Nasdaq 100'],['IS3N.DE','iShares Core MSCI EM IMI']])SYMS[s]=n;
const NQ=s=>s==='VWCE.DE'?'Vanguard FTSE All-World ETF':SYMS[s]+' bolsa';
const RANGES=[['5m','1d'],['15m','1d'],['30m','5d'],['1d','5d'],['1d','1mo'],['1d','6mo'],['1d','1y'],['1wk','5y']];
const UA={'User-Agent':'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Safari/605.1.15'};
const fet=(u,o={})=>fetch(u,{...o,headers:UA});
let old={};try{old=JSON.parse(fs.readFileSync(OUT,'utf8'))}catch{}
const ent=s=>s.replace(/<!\[CDATA\[|\]\]>/g,'').replace(/&amp;/g,'&').replace(/&quot;/g,'"').replace(/&#39;/g,"'").replace(/&lt;/g,'<').replace(/&gt;/g,'>').trim();
async function noticias(q){try{const r=await fetch('https://news.google.com/rss/search?q='+encodeURIComponent(q+' when:7d')+'&hl=es&gl=ES&ceid=ES:es',{headers:UA});if(!r.ok){console.log('news',q,r.status);return null}
  const x=await r.text();return [...x.matchAll(/<item>([\s\S]*?)<\/item>/g)].slice(0,6).map(([,it])=>{const g=t=>{const m=it.match(new RegExp('<'+t+'[^>]*>([\\s\\S]*?)</'+t+'>'));return m?ent(m[1]):''};
    let ti=g('title'),src=g('source');if(src&&ti.endsWith(' - '+src))ti=ti.slice(0,-(src.length+3));return {titulo:ti,fuente:src,url:g('link'),fecha:new Date(g('pubDate')).toISOString()}}).filter(n=>/^https:\/\//.test(n.url))}catch(e){console.log('news',q,e.message);return null}}
const out={t:new Date().toISOString(),c:{},news:{},nombres:SYMS};let ok=0;
for(const s of Object.keys(SYMS)){for(const [iv,rg] of [...RANGES,...(s==='VWCE.DE'?[['1d','2y']]:[])]){const k=`${s}|${iv}|${rg}`;const r=await globalThis.cnbcChart(s,iv,rg,fet);
    if(r&&r.timestamp.length){out.c[k]=r;ok++}else{console.log('fallo',k);if(old.c?.[k])out.c[k]=old.c[k]}}
  const n=await noticias(NQ(s));out.news[s]=n&&n.length?n:(old.news?.[s]||[])}
for(const s of Object.keys(globalThis.CRI)){for(const [iv,rg] of [['5m','1d'],['15m','1d'],['1d','1mo'],['1d','1y']]){const k=`${s}|${iv}|${rg}`;const r=await globalThis.criChart(s,iv,rg,fet);if(r&&r.timestamp.length){out.c[k]=r;ok++}else{console.log('fallo',k);if(old.c?.[k])out.c[k]=old.c[k]}await new Promise(r=>setTimeout(r,2500))}}
{const t=await globalThis.criTop(fet);out.top=t&&t.length?t:(old.top||[]);console.log('top',out.top.length)}
try{const r=await fetch('https://api.alternative.me/fng/?limit=365');const j=await r.json();const v=(j.data||[]).map(d=>({t:+d.timestamp*1000,v:+d.value})).filter(x=>x.t>0).sort((a,b)=>a.t-b.t);out.fng=v.length>10?v:(old.fng||[]);console.log('fng',out.fng.length)}catch(e){out.fng=old.fng||[];console.log('fng error',e.message)}
console.log('series ok',ok);if(!ok&&old.t)out.t=old.t;
fs.writeFileSync(OUT,JSON.stringify(out));
