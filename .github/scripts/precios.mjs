// Guarda precios, gráficas y noticias de las empresas de Mi centro en centro/precios.json
import fs from 'node:fs';
const OUT='centro/precios.json';
const SYMS={'VWCE.DE':'Vanguard FTSE All-World','BBVA.MC':'BBVA','IBE.MC':'Iberdrola','ITX.MC':'Inditex','FER.MC':'Ferrovial'};
const NQ={'VWCE.DE':'Vanguard FTSE All-World ETF','BBVA.MC':'BBVA bolsa','IBE.MC':'Iberdrola bolsa','ITX.MC':'Inditex bolsa','FER.MC':'Ferrovial bolsa'};
const RANGES=[['5m','1d'],['15m','1d'],['30m','5d'],['1d','5d'],['1d','1mo'],['1d','6mo'],['1d','1y'],['1wk','5y']];
const UA={'User-Agent':'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Safari/605.1.15','Accept':'application/json,text/plain,*/*'};
let old={};try{old=JSON.parse(fs.readFileSync(OUT,'utf8'))}catch{}
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
let CK='',CR='',yMal=0;
async function sesion(){try{const r=await fetch('https://fc.yahoo.com/',{headers:UA,redirect:'manual'});const sc=r.headers.getSetCookie?r.headers.getSetCookie():[];CK=sc.map(c=>c.split(';')[0]).join('; ');
  const c=await fetch('https://query2.finance.yahoo.com/v1/test/getcrumb',{headers:{...UA,Cookie:CK}});CR=c.ok?(await c.text()).trim():'';console.log('sesion yahoo',!!CK,c.status,CR?'crumb ok':'sin crumb')}catch(e){console.log('sesion',e.message)}}
// Stooq (respaldo): CSV diario o 5 min
const STQ={'VWCE.DE':'vwce.de','BBVA.MC':'bbva.es','IBE.MC':'ibe.es','ITX.MC':'itx.es','FER.MC':'fer.es'};
const stqCache={};
async function stooq(sym,i){const k=sym+i;if(k in stqCache)return stqCache[k];stqCache[k]=null;const q=STQ[sym];if(!q)return null;
  try{const r=await fetch(`https://stooq.com/q/d/l/?s=${q}&i=${i}`,{headers:UA});const t=await r.text();const L=t.trim().split(/\r?\n/);
    if(!r.ok||!/^Date/i.test(L[0])){console.log('stooq',q,i,r.status,t.slice(0,60));return null}
    const h=L[0].split(','),iT=h.indexOf('Time'),iC=h.indexOf('Close');
    const rows=L.slice(1).map(l=>l.split(',')).map(c=>({t:Date.parse(c[0]+'T'+(iT>=0?c[iT]:'17:30:00')+'Z')/1000,c:+c[iC]})).filter(x=>x.c>0&&x.t>0);
    return stqCache[k]=rows}catch(e){console.log('stooq',q,e.message);return null}}
function forma(rows,prev,meta){return {meta:{regularMarketPrice:rows[rows.length-1].c,chartPreviousClose:prev,previousClose:prev,regularMarketTime:rows[rows.length-1].t,currency:meta.currency||'EUR',exchangeName:meta.ex||'',shortName:meta.n},timestamp:rows.map(x=>x.t),indicators:{quote:[{close:rows.map(x=>Math.round(x.c*10000)/10000)}]}}}
async function deStooq(sym,iv,rg){const d=await stooq(sym,'d');if(!d||d.length<3)return null;const DAY=86400;const now=d[d.length-1].t;
  const lastDay=new Date(now*1000).toISOString().slice(0,10);const prevClose=(d.filter(x=>new Date(x.t*1000).toISOString().slice(0,10)<lastDay).pop()||d[d.length-2]).c;
  const meta={n:SYMS[sym],ex:sym.endsWith('.DE')?'GER':'MCE'};
  if(iv==='1d'||iv==='1wk'){const dias={'5d':7,'1mo':31,'6mo':183,'1y':366,'2y':731,'5y':1827}[rg]||366;let rows=d.filter(x=>x.t>=now-dias*DAY);
    if(iv==='1wk')rows=rows.filter((x,j)=>j%5===rows.length%5||j===rows.length-1);const pr=d[d.indexOf(rows[0])-1];return forma(rows,iv==='1d'&&rg==='5d'?prevClose:(pr?pr.c:rows[0].c),meta)}
  const m=await stooq(sym,'5');if(!m||m.length<2)return null;const ult=new Date(m[m.length-1].t*1000).toISOString().slice(0,10);
  let rows=rg==='1d'?m.filter(x=>new Date(x.t*1000).toISOString().slice(0,10)===ult):m.filter(x=>x.t>=m[m.length-1].t-7*DAY);
  if(iv==='15m')rows=rows.filter((x,j)=>j%3===0||j===rows.length-1);if(iv==='30m')rows=rows.filter((x,j)=>j%6===0||j===rows.length-1);
  return forma(rows,prevClose,meta)}
async function chart(sym,iv,rg){if(yMal<4)for(const h of ['query2','query1']){for(let k=0;k<1;k++){try{
  const r=await fetch(`https://${h}.finance.yahoo.com/v8/finance/chart/${encodeURIComponent(sym)}?interval=${iv}&range=${rg}&includePrePost=false${CR?'&crumb='+encodeURIComponent(CR):''}`,{headers:CK?{...UA,Cookie:CK}:UA});
  if(r.ok){const j=await r.json();const x=j?.chart?.result?.[0];if(x&&x.meta){const m=x.meta;
    return {meta:{regularMarketPrice:m.regularMarketPrice,chartPreviousClose:m.chartPreviousClose,previousClose:m.previousClose,regularMarketTime:m.regularMarketTime,currency:m.currency,exchangeName:m.exchangeName,shortName:m.shortName},
      timestamp:x.timestamp||[],indicators:{quote:[{close:(x.indicators?.quote?.[0]?.close||[]).map(v=>v==null?null:Math.round(v*10000)/10000)}]}}}}
  else{console.log(sym,iv,rg,h,r.status);if(r.status===429)yMal++}}catch(e){console.log(sym,iv,rg,h,e.message)}await sleep(500)}}
  const st=await deStooq(sym,iv,rg);if(st)console.log('stooq ok',sym,iv,rg);return st}
const ent=s=>s.replace(/<!\[CDATA\[|\]\]>/g,'').replace(/&amp;/g,'&').replace(/&quot;/g,'"').replace(/&#39;/g,"'").replace(/&lt;/g,'<').replace(/&gt;/g,'>').trim();
async function noticias(q){try{const r=await fetch('https://news.google.com/rss/search?q='+encodeURIComponent(q+' when:7d')+'&hl=es&gl=ES&ceid=ES:es',{headers:UA});if(!r.ok){console.log('news',q,r.status);return null}
  const x=await r.text();return [...x.matchAll(/<item>([\s\S]*?)<\/item>/g)].slice(0,6).map(([,it])=>{const g=t=>{const m=it.match(new RegExp('<'+t+'[^>]*>([\\s\\S]*?)</'+t+'>'));return m?ent(m[1]):''};
    let ti=g('title'),src=g('source');if(src&&ti.endsWith(' - '+src))ti=ti.slice(0,-(src.length+3));return {titulo:ti,fuente:src,url:g('link'),fecha:new Date(g('pubDate')).toISOString()}}).filter(n=>/^https:\/\//.test(n.url))}catch(e){console.log('news',q,e.message);return null}}
const out={t:new Date().toISOString(),c:{},news:{},nombres:SYMS};
let ok=0;await sesion();
for(const s of Object.keys(SYMS)){for(const [iv,rg] of RANGES){const k=`${s}|${iv}|${rg}`;const r=await chart(s,iv,rg);if(r){out.c[k]=r;ok++}else if(old.c?.[k])out.c[k]=old.c[k];await sleep(250)}
  if(s==='VWCE.DE'){const r=await chart(s,'1d','2y');const k='VWCE.DE|1d|2y';if(r)out.c[k]=r;else if(old.c?.[k])out.c[k]=old.c[k]}
  const n=await noticias(NQ[s]);out.news[s]=n&&n.length?n:(old.news?.[s]||[])}
console.log('series ok',ok);
if(!ok&&old.t)out.t=old.t;
fs.writeFileSync(OUT,JSON.stringify(out));
