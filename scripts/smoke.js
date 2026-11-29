const assert=require('node:assert/strict');
const {once}=require('node:events');
const {createApp}=require('../server');
(async()=>{
  const {server}=createApp({dbPath:':memory:',cacheStatic:true});
  server.listen(0,'127.0.0.1');await once(server,'listening');
  const base=`http://127.0.0.1:${server.address().port}`;
  try {
    assert.equal((await (await fetch(base+'/health')).json()).status,'ok');
    for(const route of ['/','/sw.js','/manifest.webmanifest','/icons/icon-192.png','/icons/icon-512.png']) {
      const r=await fetch(base+route);assert.equal(r.status,200);await r.arrayBuffer();
    }
    console.log('Smoke HTTP: health, interfaz y recursos PWA disponibles.');
  } finally {await new Promise(r=>server.close(r));}
})().catch(e=>{console.error(e);process.exitCode=1;});

const falloIntegracionControlado = ;
