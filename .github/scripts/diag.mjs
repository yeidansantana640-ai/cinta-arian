const UA={'User-Agent':'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Safari/605.1.15'};
const T=[
['cnbc1y','https://ts-api.cnbc.com/harmony/app/charts/1Y.json?symbol=IBE-ES'],
['cnbc1d','https://ts-api.cnbc.com/harmony/app/charts/1D.json?symbol=IBE-ES'],
['cnbcq','https://quote.cnbc.com/quote-html-webservice/restQuote/symbolType/symbol?symbols=IBE-ES|BBVA-ES|ITX-ES|FER-ES|VWCE-DE&requestMethod=itv&noform=1&partnerId=2&fund=1&exthrs=1&output=json'],
['gfin','https://www.google.com/finance/quote/IBE:BME'],
['tv','POST https://scanner.tradingview.com/global/scan'],
['ftsearch','https://markets.ft.com/data/searchapi/searchsecurities?query=iberdrola'],
['yahooq','https://query1.finance.yahoo.com/v7/finance/spark?symbols=IBE.MC&range=1d&interval=5m'],
];
for(const [n,u] of T){try{let r;
 if(u.startsWith('POST'))r=await fetch(u.slice(5),{method:'POST',headers:{...UA,'Content-Type':'application/json'},body:JSON.stringify({symbols:{tickers:['BME:IBE','XETR:VWCE','BME:BBVA'],query:{types:[]}},columns:['close','change','Perf.W','Perf.1M','Perf.Y','price_52_week_high','name']})});
 else r=await fetch(u,{headers:UA});const t=await r.text();
 let extra='';if(n==='gfin'){const m=t.match(/data-last-price="([^"]+)"/);extra=' price='+(m&&m[1])}
 console.log('DIAG',n,r.status,r.headers.get('access-control-allow-origin'),extra,t.slice(0,300).replace(/\s+/g,' '))}catch(e){console.log('DIAG',n,'ERR',e.message)}}
