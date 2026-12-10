// Guarda precios, gráficas y noticias de las empresas de Mi centro en centro/precios.json
import fs from 'node:fs';
const OUT='centro/precios.json';
const SYMS={'VWCE.DE':'Vanguard FTSE All-World','BBVA.MC':'BBVA','IBE.MC':'Iberdrola','ITX.MC':'Inditex','FER.MC':'Ferrovial'};
const NQ={'VWCE.DE':'Vanguard FTSE All-World ETF','BBVA.MC':'BBVA bolsa','IBE.MC':'Iberdrola bolsa','ITX.MC':'Inditex bolsa','FER.MC':'Ferrovial bolsa'};
const RANGES=[['5m','1d'],['15m','1d'],['30m','5d'],['1d','5d'],['1d','1mo'],['1d','6mo'],['1d','1y'],['1wk','5y']];
const UA={'User-Agent':'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Safari/605.1.15','Accept':'application/json,text/plain,*/*'};
let old={};try{old=JSON.parse(fs.readFileSync(OUT,'utf8'))}catch{}
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
async function chart(sym,iv,rg){for(const h of ['query1','query2']){for(let k=0;k<2;k++){try{
  const r=await fetch(`https://${h}.finance.yahoo.com/v8/finance/chart/${encodeURIComponent(sym)}?interval=${iv}&range=${rg}&includePrePost=false`,{headers:UA});
  if(r.ok){const j=await r.json();const x=j?.chart?.result?.[0];if(x&&x.meta){const m=x.meta;
    return {meta:{regularMarketPrice:m.regularMarketPrice,chartPreviousClose:m.chartPreviousClose,previousClose:m.previousClose,regularMarketTime:m.regularMarketTime,currency:m.currency,exchangeName:m.exchangeName,shortName:m.shortName},
      timestamp:x.timestamp||[],indicators:{quote:[{close:(x.indicators?.quote?.[0]?.close||[]).map(v=>v==null?null:Math.round(v*10000)/10000)}]}}}}
  else console.log(sym,iv,rg,h,r.status)}catch(e){console.log(sym,iv,rg,h,e.message)}await sleep(800)}}return null}
const ent=s=>s.replace(/<!\[CDATA\[|\]\]>/g,'').replace(/&amp;/g,'&').replace(/&quot;/g,'"').replace(/&#39;/g,"'").replace(/&lt;/g,'<').replace(/&gt;/g,'>').trim();
async function noticias(q){try{const r=await fetch('https://news.google.com/rss/search?q='+encodeURIComponent(q+' when:7d')+'&hl=es&gl=ES&ceid=ES:es',{headers:UA});if(!r.ok){console.log('news',q,r.status);return null}
  const x=await r.text();return [...x.matchAll(/<item>([\s\S]*?)<\/item>/g)].slice(0,6).map(([,it])=>{const g=t=>{const m=it.match(new RegExp('<'+t+'[^>]*>([\\s\\S]*?)</'+t+'>'));return m?ent(m[1]):''};
    let ti=g('title'),src=g('source');if(src&&ti.endsWith(' - '+src))ti=ti.slice(0,-(src.length+3));return {titulo:ti,fuente:src,url:g('link'),fecha:new Date(g('pubDate')).toISOString()}}).filter(n=>/^https:\/\//.test(n.url))}catch(e){console.log('news',q,e.message);return null}}
const out={t:new Date().toISOString(),c:{},news:{},nombres:SYMS};
let ok=0;
for(const s of Object.keys(SYMS)){for(const [iv,rg] of RANGES){const k=`${s}|${iv}|${rg}`;const r=await chart(s,iv,rg);if(r){out.c[k]=r;ok++}else if(old.c?.[k])out.c[k]=old.c[k];await sleep(250)}
  if(s==='VWCE.DE'){const r=await chart(s,'1d','2y');const k='VWCE.DE|1d|2y';if(r)out.c[k]=r;else if(old.c?.[k])out.c[k]=old.c[k]}
  const n=await noticias(NQ[s]);out.news[s]=n&&n.length?n:(old.news?.[s]||[])}
console.log('series ok',ok);
if(!ok&&old.t)out.t=old.t;
fs.writeFileSync(OUT,JSON.stringify(out));
