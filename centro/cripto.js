// Precios de cripto (Bitcoin, Ethereum) desde CoinGecko, que deja leerlos desde el navegador. Devuelve datos con la forma de Yahoo.
(function(G){
const CRI={'BTC-EUR':{id:'bitcoin',n:'Bitcoin',c:'#f7931a'},'ETH-EUR':{id:'ethereum',n:'Ethereum',c:'#627eea'},'SOL-EUR':{id:'solana',n:'Solana',c:'#9945ff'},'XRP-EUR':{id:'ripple',n:'XRP',c:'#23292f'}};
const cache={};
async function cg(id,days,fet){const k=id+'|'+days,c=cache[k];if(c&&Date.now()-c.t<60e3)return c.p;
  const p=(async()=>{const ctl=typeof AbortController!=='undefined'?new AbortController():null;const to=ctl&&setTimeout(()=>ctl.abort(),9000);
    try{const r=await fet('https://api.coingecko.com/api/v3/coins/'+id+'/market_chart?vs_currency=eur&days='+days,ctl?{signal:ctl.signal}:{});if(!r.ok)return null;const j=await r.json();
      const b=(j&&j.prices||[]).map(([t,v])=>({t:+t,c:+v})).filter(x=>x.c>0);return b.length?b:null}catch(e){return null}finally{to&&clearTimeout(to)}})();
  cache[k]={t:Date.now(),p};const v=await p;if(!v)delete cache[k];return v}
function cada(arr,ms){const out=[];let last=-1e15;for(const x of arr){if(x.t-last>=ms){out.push(x);last=x.t}else out[out.length-1]=x}return out}
function forma(rows,meta){return{meta,timestamp:rows.map(x=>Math.round(x.t/1000)),indicators:{quote:[{close:rows.map(x=>x.c)}]}}}
async function criChart(sym,iv,rg,fet){const C=CRI[sym];if(!C)return null;fet=fet||fetch.bind(G);
  const D=await cg(C.id,1,fet);if(!D)return null;const ult=D[D.length-1],prev=D[0].c;
  const meta={regularMarketPrice:ult.c,regularMarketTime:Math.round(ult.t/1000),chartPreviousClose:prev,previousClose:prev,currency:'EUR',exchangeName:'Cripto',shortName:C.n};
  if(rg==='1d')return forma(cada(D,iv==='15m'?15*60e3:5*60e3),meta);
  const days={'5d':5,'1mo':30,'6mo':180,'1y':365,'2y':730,'5y':1825}[rg]||365;const X=days<=90?await cg(C.id,days,fet):await cg(C.id,days>365?'max':365,fet);if(!X)return null;
  const desde=ult.t-days*864e5;let rows=X.filter(x=>x.t>=desde);if(days>90)rows=cada(rows,iv==='1wk'?7*864e5:864e5);else if(days<=5)rows=cada(rows,30*60e3);rows.push({t:ult.t,c:ult.c});return forma(rows,meta)}
// Las criptos con más volumen hoy (precio y cambio en 24 h)
async function criTop(fet){fet=fet||fetch.bind(G);try{const r=await fet('https://api.coingecko.com/api/v3/coins/markets?vs_currency=eur&order=volume_desc&per_page=15&page=1&price_change_percentage=24h');if(!r.ok)return null;
  const j=await r.json();return j.filter(x=>!/^(usdt|usdc|dai|fdusd|usde|tusd|busd|pyusd|eurc|usds|usd1|steth|wbtc|weth)$/i.test(x.symbol)).map(x=>({id:x.id,n:x.name,sym:String(x.symbol).toUpperCase(),p:x.current_price,ch:x.price_change_percentage_24h,vol:x.total_volume}))}catch(e){return null}}
G.criTop=criTop;G.CRI=CRI;G.criChart=criChart;
})(typeof window!=='undefined'?window:globalThis);
