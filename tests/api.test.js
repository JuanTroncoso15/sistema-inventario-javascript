const test = require('node:test');
const assert = require('node:assert/strict');
const { once } = require('node:events');
const { createApp } = require('../server');
const { randomBytes } = require('node:crypto');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
async function fixture(t, options = {}) {
  const app = createApp({ dbPath: ':memory:', ...options });
  app.server.listen(0,'127.0.0.1'); await once(app.server,'listening');
  t.after(() => app.server.listening ? new Promise(resolve => app.server.close(resolve)) : undefined);
  const base = `http://127.0.0.1:${app.server.address().port}`;
  function client() {
    let cookie='',csrf='';
    return async (route, method='GET', data, extra={}) => {
      const r=await fetch(base+route,{method,headers:{'Content-Type':'application/json',Cookie:cookie,'X-CSRF-Token':csrf,...extra},body:data===undefined?undefined:JSON.stringify(data)});
      const value=await r.json();
      if(r.headers.get('set-cookie')) cookie=r.headers.get('set-cookie').split(';')[0];
      if(value.csrf) csrf=value.csrf;
      return {status:r.status,value,headers:r.headers};
    };
  }
  return {...app,client,base};
}
const product={nombre:'Teclado',categoria:'Oficina',precio:100,cantidad:3};
const credentials=()=>({email:`${randomBytes(6).toString('hex')}@example.test`,password:randomBytes(16).toString('hex')});
test('registro, hash, login, cookie, CSRF y cierre de sesión',async t=>{
  const {client,db}=await fixture(t);const c=client(),credentials1=credentials();
  assert.equal((await c('/api/products')).status,401);
  const r=await c('/api/auth/register','POST',credentials1);assert.equal(r.status,201);
  assert.match(r.headers.get('set-cookie'),/HttpOnly; SameSite=Strict/);
  const u=db.prepare('SELECT * FROM users').get();assert.notEqual(u.hash,credentials1.password);assert.equal(u.hash.length,128);
  assert.equal((await c('/api/products','POST',product,{'X-CSRF-Token':''})).status,403);
  assert.equal((await c('/api/products','POST',product,{Origin:'https://evil.example'})).status,403);
  assert.equal((await c('/api/auth/me')).value.user.email,credentials1.email);
  assert.equal((await c('/api/auth/logout','POST',{})).status,200);
  assert.equal((await c('/api/products')).status,401);
  assert.equal((await c('/api/auth/login','POST',{...credentials1,password:'invalid-password'})).status,401);
  assert.equal((await c('/api/auth/login','POST',credentials1)).status,200);
  assert.equal((await c('/api/auth/register','POST',credentials1)).status,409);
});
test('CRUD real y aislamiento entre propietarios',async t=>{
  const {client}=await fixture(t);const a=client(),b=client();
  await a('/api/auth/register','POST',credentials());await b('/api/auth/register','POST',credentials());
  const r=await a('/api/products','POST',product);assert.equal(r.status,201);const id=r.value.id;
  assert.equal((await a(`/api/products/${id}`)).value.nombre,product.nombre);
  assert.deepEqual((await b('/api/products')).value,[]);
  for(const method of ['GET','PUT','DELETE']) assert.equal((await b(`/api/products/${id}`,method,method==='PUT'?product:undefined)).status,404);
  assert.equal((await a(`/api/products/${id}`,'PUT',{...product,cantidad:8})).value.cantidad,8);
  assert.equal((await a(`/api/products/${id}`,'DELETE')).status,200);
  assert.deepEqual((await a('/api/products')).value,[]);
});
test('validaciones, duplicados y consultas parametrizadas',async t=>{
  const {client}=await fixture(t);const c=client();await c('/api/auth/register','POST',credentials());
  for(const patch of [{precio:-1},{precio:null},{precio:''},{cantidad:1.2},{cantidad:true},{nombre:' '},{nombre:'x'.repeat(81)},{fechaRegistro:'2026-02-31'}]) assert.equal((await c('/api/products','POST',{...product,...patch})).status,400);
  assert.equal((await c('/api/products','POST',product)).status,201);
  assert.equal((await c('/api/products','POST',{...product,nombre:' TECLADO '})).status,400);
  assert.equal((await c('/api/products','POST',{...product,nombre:"'; DROP TABLE products;--"})).status,201);
  assert.equal((await c('/api/products')).value.length,2);
});
test('importación atómica, repetible y sin sobreescrituras',async t=>{
  const {client}=await fixture(t);const c=client();await c('/api/auth/register','POST',credentials());
  const data={products:[{id:4,...product,fechaRegistro:'2026-10-01'}]};
  assert.equal((await c('/api/products/import','POST',data)).value.imported,1);
  assert.equal((await c('/api/products/import','POST',data)).value.skipped,1);
  assert.equal((await c('/api/products/import','POST',{products:[{...product,nombre:'Nuevo'},product]})).status,400);
  assert.equal((await c('/api/products')).value.length,1);
});
test('sesiones caducadas y límite de intentos',async t=>{
  const {client,db}=await fixture(t);const c=client();await c('/api/auth/register','POST',credentials());
  db.prepare('UPDATE sessions SET expires=0').run();assert.equal((await c('/api/products')).status,401);
  const invalid=credentials();
  for(let i=0;i<15;i++) assert.equal((await c('/api/auth/login','POST',invalid)).status,401);
  assert.equal((await c('/api/auth/login','POST',invalid)).status,429);
});
test('contrato externo y caché con doble explícito de pruebas',async t=>{
  let calls=0;const {client}=await fixture(t,{fetchImpl:async(url)=>{assert.equal(url,'https://api.frankfurter.dev/v2/rate/mxn/usd');calls++;return {ok:true,json:async()=>({base:'MXN',quote:'USD',date:'2026-11-05',rate:0.05})};}});
  const c=client();await c('/api/auth/register','POST',credentials());
  assert.equal((await c('/api/exchange-rate')).value.rate,0.05);
  assert.equal((await c('/api/exchange-rate')).status,200);assert.equal(calls,1);
});
test('fallo externo no se presenta como tasa real',async t=>{
  const {client}=await fixture(t,{fetchImpl:async()=>{throw Error('offline');}});const c=client();await c('/api/auth/register','POST',credentials());
  assert.equal((await c('/api/exchange-rate')).status,502);
});
test('SQLite conserva productos y sesiones al reiniciar',async t=>{
  const dir=fs.mkdtempSync(path.join(os.tmpdir(),'inventory-test-'));
  const dbPath=path.join(dir,'test.sqlite');const a=await fixture(t,{dbPath});const c=a.client();await c('/api/auth/register','POST',credentials());await c('/api/products','POST',product);
  await new Promise(resolve=>a.server.close(resolve));const b=await fixture(t,{dbPath});assert.equal(b.db.prepare('SELECT count(*) AS n FROM products').get().n,1);assert.equal(b.db.prepare('SELECT count(*) AS n FROM sessions').get().n,1);
  t.after(()=>fs.rmSync(dir,{recursive:true,force:true}));
});
test('archivos públicos y bloqueo de lectura fuera de src',async t=>{
  const {base}=await fixture(t);
  for(const p of ['/','/js/app.js','/css/styles.css','/sw.js','/manifest.webmanifest','/icons/icon-192.png','/icons/icon-512.png']) assert.equal((await fetch(base+p)).status,200);
  assert.equal((await fetch(base+'/..%2fserver.js')).status,403);
  assert.equal((await fetch(base+'/server.js')).status,404);
});
test('rechazo de JSON inválido, cuerpos grandes y formato incorrecto',async t=>{
  const {client,base}=await fixture(t);const c=client();const auth=await c('/api/auth/register','POST',credentials());
  const headers={'Content-Type':'application/json',Cookie:auth.headers.get('set-cookie').split(';')[0],'X-CSRF-Token':auth.value.csrf};
  assert.equal((await fetch(base+'/api/products',{method:'POST',headers,body:'{broken'})).status,400);
  assert.equal((await fetch(base+'/api/products',{method:'POST',headers:{...headers,'Content-Type':'text/plain'},body:'{}'})).status,415);
  assert.equal((await fetch(base+'/api/products',{method:'POST',headers,body:JSON.stringify({nombre:'x'.repeat(270000)})})).status,413);
});
test('respuesta externa inválida o no exitosa produce 502',async t=>{
  for(const upstream of [{ok:false},{ok:true,json:async()=>({base:'MXN',quote:'USD',date:'2026-11-06',rate:-1})}]) {
    const {client}=await fixture(t,{fetchImpl:async()=>upstream});const c=client();await c('/api/auth/register','POST',credentials());assert.equal((await c('/api/exchange-rate')).status,502);
  }
});
