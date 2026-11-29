const test=require('node:test');
const assert=require('node:assert/strict');
const {once}=require('node:events');
const {createApp}=require('../server');
test('health consulta SQLite; métricas y logs no revelan secretos',async t=>{
  const entries=[];
  const app=createApp({dbPath:':memory:',logger:e=>entries.push(e)});
  app.server.listen(0,'127.0.0.1'); await once(app.server,'listening');
  t.after(()=>new Promise(r=>app.server.close(r)));
  const base=`http://127.0.0.1:${app.server.address().port}`;
  const r=await fetch(base+'/health?token=secreto',{headers:{Cookie:'secreto'}});
  assert.equal(r.status,200);assert.equal(r.headers.get('cache-control'),'no-store');
  const health=await r.json();assert.equal(health.status,'ok');
  assert.equal(health.version,require('../package.json').version);
  assert.equal((await fetch(base+'/health',{method:'POST'})).status,405);
  assert.equal((await fetch(base+'/api/products?email=secreto')).status,401);
  assert.equal(app.metrics.requests,3);assert.equal(app.metrics.statuses[401],1);
  assert.ok(!JSON.stringify(entries).includes('secreto'));
  app.db.close(); assert.equal((await fetch(base+'/health')).status,503);
  // Evita cerrar SQLite por segunda vez en este caso de fallo deliberado.
  app.server.removeAllListeners('close');
});
test('caché estática conserva el contenido y no almacena rutas privadas',async t=>{
  const app=createApp({dbPath:':memory:',cacheStatic:true});
  app.server.listen(0,'127.0.0.1');await once(app.server,'listening');
  t.after(()=>new Promise(r=>app.server.close(r)));
  const base=`http://127.0.0.1:${app.server.address().port}`;
  const first=await (await fetch(base+'/')).text();
  assert.equal(await (await fetch(base+'/')).text(),first);
  assert.equal((await fetch(base+'/server.js')).status,404);
  assert.equal((await fetch(base+'/api/products')).status,401);
});
