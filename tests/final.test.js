const test=require('node:test');
const assert=require('node:assert/strict');
const {once}=require('node:events');
const {randomBytes}=require('node:crypto');
const fs=require('node:fs');
const vm=require('node:vm');
const os=require('node:os');
const path=require('node:path');
const {createApp}=require('../server');
const credentials=()=>({email:randomBytes(8).toString('hex')+'@example.test',password:randomBytes(20).toString('hex')});
async function setup(t,options={}) {
  const app=createApp({dbPath:':memory:',...options});app.server.listen(0,'127.0.0.1');await once(app.server,'listening');
  t.after(()=>new Promise(r=>app.server.close(r)));
  const client=()=>{let cookie='',csrf='';return async(route,method='GET',body,headers={})=>{
    const r=await fetch(`http://127.0.0.1:${app.server.address().port}/api${route}`,{method,headers:{'Content-Type':'application/json',Cookie:cookie,'X-CSRF-Token':csrf,...headers},body:body===undefined?undefined:JSON.stringify(body)});
    const data=await r.json();if(data.csrf)csrf=data.csrf;if(r.headers.has('set-cookie'))cookie=r.headers.get('set-cookie').split(';')[0];return {status:r.status,data,headers:r.headers};
  };};return {...app,client};
}
test('exportación privada refleja SQLite y permite restaurar en otra cuenta ficticia',async t=>{
  const {client}=await setup(t),a=client(),b=client();
  assert.equal((await a('/products/export')).status,401);
  await a('/auth/register','POST',credentials());await b('/auth/register','POST',credentials());
  const p={nombre:'Ficticio',categoria:'Prueba',precio:12.5,cantidad:4};
  const created=await a('/products','POST',p);await a('/products/'+created.data.id,'PUT',{...p,cantidad:8});
  const backup=await a('/products/export');assert.equal(backup.data[0].cantidad,8);
  assert.equal(backup.headers.get('cache-control'),'no-store');assert.match(backup.headers.get('content-disposition'),/attachment/);
  assert.deepEqual((await b('/products/export')).data,[]);
  assert.equal((await b('/products/import','POST',{products:backup.data})).data.imported,1);
  const restored=(await b('/products')).data[0];assert.equal(restored.nombre,p.nombre);assert.equal(restored.cantidad,8);
  await a('/products/'+created.data.id,'DELETE');assert.deepEqual((await a('/products/export')).data,[]);
});
test('éxitos y cuentas distintas no agotan el límite por cuenta; cabeceras de proxy no confiables se ignoran',async t=>{
  const {client,db}=await setup(t),a=client(),valid=credentials(),bad=credentials();
  await a('/auth/register','POST',valid);
  for(let i=0;i<16;i++)assert.equal((await a('/auth/login','POST',valid)).status,200);
  for(let i=0;i<15;i++)assert.equal((await a('/auth/login','POST',bad,{'X-Real-IP':'192.0.2.'+(i+1)})).status,401);
  assert.equal((await a('/auth/login','POST',bad)).status,429);
  assert.equal((await a('/auth/login','POST',valid)).status,200);
  assert.equal(db.prepare("SELECT count(*) n FROM attempts WHERE key LIKE 'network:%'").get().n,1);
  db.prepare("UPDATE attempts SET count=300 WHERE key LIKE 'network:%'").run();
  assert.equal((await a('/auth/login','POST',valid,{'X-Real-IP':'192.0.2.200','X-Forwarded-For':'192.0.2.201'})).status,429);
});
test('solo proxy explícito y X-Real-IP válido separan límites de red',async t=>{
  const {client,db}=await setup(t,{trustedProxyIps:['127.0.0.1']}),a=client();
  await a('/auth/login','POST',credentials(),{'X-Real-IP':'192.0.2.1'});
  await a('/auth/login','POST',credentials(),{'X-Real-IP':'192.0.2.2'});
  await a('/auth/login','POST',credentials(),{'X-Real-IP':'192.0.2.3, 192.0.2.4'});
  assert.equal(db.prepare("SELECT count(*) n FROM attempts WHERE key LIKE 'network:%'").get().n,3);
});
test('Frankfurter rechaza fechas imposibles y futuras; acepta fecha anterior al fin de semana',async t=>{
  for(const [date,status] of [['2026-02-31',502],['2026-12-09',502],['2026-12-04',200]]) {
    const {client}=await setup(t,{now:()=>Date.parse('2026-12-08T12:00:00Z'),fetchImpl:async()=>({ok:true,json:async()=>({base:'MXN',quote:'USD',date,rate:0.05})})});
    const a=client();await a('/auth/register','POST',credentials());assert.equal((await a('/exchange-rate')).status,status);
  }
});
test('bloqueo offline persiste tras recarga, revoca antes de login y conserva CSRF',async()=>{
  const values=new Map(),storage={getItem:k=>values.get(k)??null,setItem:(k,v)=>values.set(k,v),removeItem:k=>values.delete(k)};
  function context(){const c=vm.createContext({localStorage:storage,AbortSignal,Event,dispatchEvent(){}});c.window=c;vm.runInContext(fs.readFileSync('src/js/api.js','utf8'),c);return c;}
  const first=context();first.InventoryApi.lockSession();first.fetch=async()=>{throw Error('offline');};
  await assert.rejects(first.InventoryApi.revokeLockedSession(),/conectar/);
  const next=context();assert.equal(next.InventoryApi.isLocked(),true);
  await assert.rejects(next.InventoryApi.request('/products'),/bloqueada/);
  const calls=[];next.fetch=async(url,options)=>{calls.push(url);if(url.endsWith('/logout'))assert.equal(options.headers['X-CSRF-Token'],'revocation-token');return {ok:true,json:async()=>({csrf:url.endsWith('/me')?'revocation-token':'login-token'})};};
  await next.InventoryApi.request('/auth/login','POST',{email:'ficticio@example.test',password:'ficticio-no-real'});
  assert.deepEqual(calls,['/api/auth/me','/api/auth/logout','/api/auth/login']);assert.equal(next.InventoryApi.isLocked(),false);
});
test('producción exige transporte seguro y emite cookie Secure con configuración de proxy HTTPS',async t=>{
  const oldNode=process.env.NODE_ENV,oldCookie=process.env.COOKIE_SECURE;
  t.after(()=>{if(oldNode===undefined)delete process.env.NODE_ENV;else process.env.NODE_ENV=oldNode;if(oldCookie===undefined)delete process.env.COOKIE_SECURE;else process.env.COOKIE_SECURE=oldCookie;});
  process.env.NODE_ENV='production';delete process.env.COOKIE_SECURE;
  assert.throws(()=>createApp({dbPath:':memory:'}),/HTTPS/);
  process.env.COOKIE_SECURE='true';const {client}=await setup(t,{logger:()=>{}});
  const r=await client()('/auth/register','POST',credentials());assert.equal(r.status,201);assert.match(r.headers.get('set-cookie'),/; Secure/);
  assert.equal(r.headers.get('strict-transport-security'),'max-age=31536000');
});
test('respaldo SQLite detenido restaura cuenta y productos ficticios sin tocar data real',async()=>{
  const dir=fs.mkdtempSync(path.join(os.tmpdir(),'inventory-restore-'));
  let source,restored;
  try {
    source=createApp({dbPath:path.join(dir,'source.sqlite'),logger:()=>{}});
    source.server.listen(0,'127.0.0.1');await once(source.server,'listening');
    const base=`http://127.0.0.1:${source.server.address().port}`,account=credentials();
    const auth=await fetch(base+'/api/auth/register',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(account)});
    const session=await auth.json(),cookie=auth.headers.get('set-cookie').split(';')[0];
    const p=await fetch(base+'/api/products',{method:'POST',headers:{'Content-Type':'application/json',Cookie:cookie,'X-CSRF-Token':session.csrf},body:JSON.stringify({nombre:'Respaldo ficticio',precio:5,cantidad:7})});assert.equal(p.status,201);await p.json();
    await new Promise(r=>source.server.close(r));source=null;
    fs.copyFileSync(path.join(dir,'source.sqlite'),path.join(dir,'restored.sqlite'));
    restored=createApp({dbPath:path.join(dir,'restored.sqlite'),logger:()=>{}});restored.server.listen(0,'127.0.0.1');await once(restored.server,'listening');
    const result=await fetch(`http://127.0.0.1:${restored.server.address().port}/api/products`,{headers:{Cookie:cookie}});
    assert.equal(result.status,200);assert.equal((await result.json())[0].nombre,'Respaldo ficticio');
    assert.equal(restored.db.prepare('PRAGMA integrity_check').get().integrity_check,'ok');
  } finally {
    for(const app of [source,restored])if(app)await new Promise(r=>app.server.close(r));
    fs.rmSync(dir,{recursive:true,force:true});
  }
});
