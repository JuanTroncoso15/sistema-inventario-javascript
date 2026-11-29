// Carga acotada: solo una instancia propia en loopback y SQLite en memoria.
const { createApp } = require('../server');
const { once } = require('node:events');
const fs = require('node:fs');
const { performance } = require('node:perf_hooks');
(async () => {
  const { server } = createApp({ dbPath: ':memory:', cacheStatic: true, logger: () => {} });
  server.listen(0, '127.0.0.1'); await once(server, 'listening');
  const base = `http://127.0.0.1:${server.address().port}`;
  const routes = ['/', '/css/styles.css', '/js/app.js'];
  try {
    for (let i=0;i<30;i++) await (await fetch(base+routes[i%3])).arrayBuffer();
    const runs=[];
    for(let round=0;round<5;round++) {
      let next=0, failed=0; const times=[],start=performance.now();
      await Promise.all(Array.from({length:10},async()=>{
        while(next<300) { const i=next++,t=performance.now();
          try { const r=await fetch(base+routes[i%3]); await r.arrayBuffer(); if(r.status!==200) failed++; } catch { failed++; }
          times.push(performance.now()-t);
        }
      }));
      times.sort((a,b)=>a-b);
      runs.push({requests:300,failed,meanMs:times.reduce((a,b)=>a+b,0)/times.length,p95Ms:times[Math.ceil(times.length*.95)-1],elapsedMs:performance.now()-start});
    }
    const result={date:new Date().toISOString(),node:process.version,platform:process.platform,concurrency:10,warmup:30,routes,runs};
    fs.writeFileSync(process.argv[2] || 'artifacts/load.json',JSON.stringify(result,null,2)); console.log(JSON.stringify(result));
  } finally { await new Promise(resolve=>server.close(resolve)); }
})().catch(e=>{console.error(e);process.exitCode=1;});
