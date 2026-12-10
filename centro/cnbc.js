// Precios desde CNBC (permite leerlos directamente desde el navegador). Devuelve datos con la forma de Yahoo.
(function(G){
const cache={};
function cSym(s){s=String(s).toUpperCase();if(s.endsWith('.MC'))return s.slice(0,-3)+'-ES';if(s.endsWith('.DE'))return s.slice(0,-3)+'-DE';if(s.endsWith('.AS'))return s.slice(0,-3)+'-NL';if(s.endsWith('.PA'))return s.slice(0,-3)+'-FR';if(s.endsWith('.L'))return s.slice(0,-2)+'-GB';return s}
async function cget(sym,R,fet){const k=sym+'|'+R,c=cache[k];if(c&&Date.now()-c.t<50e3)return c.p;
  const p=(async()=>{const ctl=typeof AbortController!=='undefined'?new AbortController():null;const to=ctl&&setTimeout(()=>ctl.abort(),8000);
    try{const r=await fet('https://ts-api.cnbc.com/harmony/app/charts/'+R+'.json?symbol='+encodeURIComponent(cSym(sym)),ctl?{signal:ctl.signal}:{});if(!r.ok)return null;const j=await r.json();
      const b=(j&&j.barData&&j.barData.priceBars||[]).map(x=>({t:+x.tradeTimeinMills,c:+x.close})).filter(x=>x.c>0&&x.t>0);return b.length?{b,d:j.barData}:null}catch(e){return null}finally{to&&clearTimeout(to)}})();
  cache[k]={t:Date.now(),p};const v=await p;if(!v)delete cache[k];return v}
const dia=t=>new Date(t).toLocaleDateString('en-CA',{timeZone:'Europe/Madrid'});
function cada(arr,ms){const out=[];let last=-1e15;for(const x of arr){if(x.t-last>=ms){out.push(x);last=x.t}else out[out.length-1]=x}return out}
function forma(rows,meta){return{meta,timestamp:rows.map(x=>Math.round(x.t/1000)),indicators:{quote:[{close:rows.map(x=>x.c)}]}}}
async function cnbcChart(sym,iv,rg,fet){fet=fet||fetch.bind(G);const D=await cget(sym,'1D',fet);if(!D)return null;const b=D.b,ult=b[b.length-1],hoyD=dia(ult.t);
  const ant=b.filter(x=>dia(x.t)<hoyD),prev=ant.length?ant[ant.length-1].c:b[0].c;
  const meta={regularMarketPrice:ult.c,regularMarketTime:Math.round(ult.t/1000),chartPreviousClose:prev,previousClose:prev,currency:'',exchangeName:'',shortName:''};
  const rd=D.d&&D.d.requestDetails;if(rd){meta.shortName=rd.companyName||'';meta.exchangeName=rd.exchange&&rd.exchange.display||''}
  meta.currency=/-ES$|-DE$|-NL$|-FR$/.test(cSym(sym))?'EUR':(/-GB$/.test(cSym(sym))?'GBp':'USD');
  if(rg==='1d')return forma(cada(b.filter(x=>dia(x.t)===hoyD),iv==='15m'?15*60e3:5*60e3),meta);
  if(rg==='5d'&&iv!=='1d'){const F=await cget(sym,'5D',fet);if(!F)return null;const ds=[...new Set(F.b.map(x=>dia(x.t)))].slice(-5);return forma(cada(F.b.filter(x=>ds.includes(dia(x.t))),30*60e3),meta)}
  const dias={'5d':8,'1mo':31,'6mo':183,'1y':366,'2y':731,'5y':1827}[rg]||366,R=rg==='5y'?'5Y':rg==='2y'?'1Y':'1M';
  const X=await cget(sym,R,fet);if(!X)return null;const desde=ult.t-dias*864e5;let rows=X.b.filter(x=>x.t>=desde&&dia(x.t)<hoyD);rows.push({t:ult.t,c:ult.c});return forma(rows,meta)}
G.cnbcChart=cnbcChart;
})(typeof window!=='undefined'?window:globalThis);
