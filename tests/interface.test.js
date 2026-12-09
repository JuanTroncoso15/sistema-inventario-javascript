// Ejecución del JavaScript de interfaz con DOM mínimo y API HTTP real.
// Esto no sustituye una prueba visual en navegador o teléfono.
const test = require('node:test');
const assert = require('node:assert/strict');
const vm = require('node:vm');
const fs = require('node:fs');
const { once } = require('node:events');
const { randomBytes } = require('node:crypto');
const { createApp } = require('../server');
function dom() {
  const elements = new Map();
  function element() {
    const listeners = new Map(), attributes = new Map();
    return { value:'', textContent:'', innerHTML:'', hidden:false, disabled:false, data:{}, className:'',
      classList:{add(){},remove(){}}, focus(){}, reset(){this.data={};},
      setAttribute:(k,v)=>attributes.set(k,v), removeAttribute:k=>attributes.delete(k), hasAttribute:k=>attributes.has(k),
      addEventListener:(name,fn)=>listeners.set(name,fn), fire(name,event={}){listeners.get(name)?.({preventDefault(){},currentTarget:this,...event});}
    };
  }
  const html = fs.readFileSync('src/index.html','utf8');
  for (const match of html.matchAll(/id="([^"]+)"/g)) elements.set('#'+match[1],element());
  return { elements, document:{body:element(),querySelector:s=>{assert.ok(elements.has(s),`Selector real: ${s}`);return elements.get(s);},querySelectorAll:()=>[...elements.values()]} };
}
async function idle(document) {
  const end = Date.now()+10000;
  while(document.body.hasAttribute('aria-busy')) { if(Date.now()>end) throw Error('Interfaz bloqueada'); await new Promise(resolve=>setTimeout(resolve,10)); }
}
test('interfaz → API → SQLite: acceso, migración, CRUD, búsqueda y salida sin pérdida local',async t=>{
  const {server}=createApp({dbPath:':memory:'});server.listen(0,'127.0.0.1');await once(server,'listening');
  t.after(()=>new Promise(resolve=>server.close(resolve)));
  const base=`http://127.0.0.1:${server.address().port}`, {elements,document}=dom();
  const $=id=>elements.get('#'+id);
  const original=JSON.stringify([{id:1,nombre:'Copia local',precio:40,cantidad:2,categoria:'General',fechaRegistro:'2026-10-01'}]);
  const local=new Map([['inventario.productos',original]]),events=new Map(),downloads=[];let cookie='',online=true;
  const context=vm.createContext({document,console,Intl,Event,AbortSignal,InventoryNativeDownload:{postMessage:raw=>downloads.push(JSON.parse(raw))},localStorage:{getItem:k=>local.get(k)??null,setItem:(k,v)=>local.set(k,v),removeItem:k=>local.delete(k)},
    FormData:class {constructor(form){this.data=form.data;} [Symbol.iterator](){return Object.entries(this.data)[Symbol.iterator]();}},
    fetch:async(url,options={})=>{if(!online) throw Error('offline');const r=await fetch(base+url,{...options,headers:{...options.headers,Cookie:cookie}});if(r.headers.get('set-cookie'))cookie=r.headers.get('set-cookie').split(';')[0];return r;},
    setTimeout:()=>0,clearTimeout(){},addEventListener:(name,fn)=>events.set(name,fn),dispatchEvent:e=>events.get(e.type)?.(e)
  });context.window=context;
  for(const file of ['inventario','storage','api','app']) vm.runInContext(fs.readFileSync(`src/js/${file}.js`,'utf8'),context);
  await idle(document);assert.match($('connection-status').textContent,/Inicia sesión/);
  const account={email:randomBytes(8).toString('hex')+'@example.test',password:randomBytes(20).toString('hex')};
  $('auth-form').data=account;
  $('auth-form').fire('submit',{submitter:{value:'register'}});await idle(document);
  assert.equal($('inventory-panel').hidden,false);assert.match($('product-table-body').innerHTML,/vacío/);
  $('import-local').fire('click');await idle(document);assert.match($('product-table-body').innerHTML,/Copia local/);
  $('import-local').fire('click');await idle(document);assert.match($('migration-status').textContent,/Ya importados: 1/);
  $('product-form').data={nombre:'<img src=x onerror=alert(1)>',categoria:'Oficina',precio:'100',cantidad:'3'};
  $('product-form').fire('submit');assert.equal(document.body.hasAttribute('aria-busy'),true);await idle(document);
  assert.match($('product-table-body').innerHTML,/&lt;img/);assert.doesNotMatch($('product-table-body').innerHTML,/<img/);
  assert.equal($('total-products').textContent,2);
  $('search-input').value='inexistente';$('search-input').fire('input');assert.match($('product-table-body').innerHTML,/coincidan/);
  $('search-input').value='';$('search-input').fire('input');
  $('product-table-body').fire('click',{target:{closest:()=>({dataset:{action:'edit',id:'2'}})}});
  $('product-form').data={nombre:'Actualizado',categoria:'Oficina',precio:'150',cantidad:'8'};$('product-form').fire('submit');await idle(document);
  assert.match($('product-table-body').innerHTML,/Actualizado/);
  online=false;$('reload-products').fire('click');await idle(document);assert.match($('connection-status').textContent,/conectar/);assert.match($('product-table-body').innerHTML,/Actualizado/);
  online=true;$('reload-products').fire('click');await idle(document);assert.match($('connection-status').textContent,/actualizado/);
  $('product-table-body').fire('click',{target:{closest:()=>({dataset:{action:'delete',id:'2'}})}});await idle(document);
  assert.equal($('total-products').textContent,1);assert.equal(local.get('inventario.productos'),original);
  const backup=JSON.stringify([{id:99,nombre:'Desde archivo',categoria:'General',precio:25,cantidad:1}]);
  $('import-file').files=[{size:backup.length,text:async()=>backup}];
  $('import-file').fire('change',{target:$('import-file')});await idle(document);
  assert.equal($('total-products').textContent,2);assert.match($('product-table-body').innerHTML,/Desde archivo/);
  $('import-file').files=[{size:3,text:async()=>'{x'}];$('import-file').fire('change',{target:$('import-file')});await idle(document);
  assert.match($('connection-status').textContent,/JSON válido/);assert.equal($('total-products').textContent,2);
  $('export-products').fire('click');await idle(document);
  assert.equal(downloads.length,1);assert.equal(downloads[0].filename,'inventario-respaldo.json');
  assert.equal(JSON.parse(downloads[0].raw).length,2);
  $('logout').fire('click');await idle(document);assert.equal($('inventory-panel').hidden,true);assert.equal($('auth-panel').hidden,false);
  assert.doesNotMatch($('product-table-body').innerHTML,/Copia local/);
  $('auth-form').data=account;$('auth-form').fire('submit',{submitter:{value:'login'}});await idle(document);
  online=false;$('logout').fire('click');await idle(document);
  assert.equal($('inventory-panel').hidden,true);assert.equal(local.get('inventario.session-locked'),'true');
  assert.equal($('toast').textContent,'');assert.equal($('search-input').value,'');
  assert.doesNotMatch($('product-table-body').innerHTML,/Desde archivo/);
  assert.match($('connection-status').textContent,/pendiente/);
  online=true;events.get('online')();await idle(document);
  assert.equal((await fetch(base+'/api/products',{headers:{Cookie:cookie}})).status,401);
});
test('cliente API informa errores HTTP, JSON inválido y fallo de conexión',async()=>{
  const context=vm.createContext({AbortSignal,Event,dispatchEvent(){}});context.window=context;
  vm.runInContext(fs.readFileSync('src/js/api.js','utf8'),context);
  context.fetch=async()=>({ok:false,status:400,json:async()=>({error:'Datos inválidos'})});
  await assert.rejects(context.InventoryApi.request('/products'),/Datos inválidos/);
  context.fetch=async()=>({json:async()=>{throw Error();}});
  await assert.rejects(context.InventoryApi.request('/products'),/respuesta inválida/);
  context.fetch=async()=>{throw Error();};await assert.rejects(context.InventoryApi.request('/products'),/conectar/);
});
test('service worker excluye API privada y ofrece shell sin conexión',async()=>{
  const listeners=new Map(),cached={shell:true};
  const context=vm.createContext({URL,self:{location:{origin:'https://example.test'},addEventListener:(name,fn)=>listeners.set(name,fn)},fetch:async()=>{throw Error('offline');},caches:{match:async key=>{assert.equal(key,'/index.html');return cached;}}});
  vm.runInContext(fs.readFileSync('src/sw.js','utf8'),context);
  let intercepted=false;
  listeners.get('fetch')({request:{method:'GET',url:'https://example.test/api/products'},respondWith(){intercepted=true;}});assert.equal(intercepted,false);
  let result;listeners.get('fetch')({request:{method:'GET',mode:'navigate',url:'https://example.test/'},respondWith:p=>{result=p;}});assert.equal(await result,cached);
});
test('manifest móvil e iconos PNG corresponden a sus dimensiones',()=>{
  const manifest=JSON.parse(fs.readFileSync('src/manifest.webmanifest','utf8'));assert.equal(manifest.display,'standalone');assert.equal(manifest.start_url,'/');
  for(const icon of manifest.icons) {const bytes=fs.readFileSync('src'+icon.src);assert.equal(bytes.subarray(1,4).toString(),'PNG');const size=Number(icon.sizes.split('x')[0]);assert.equal(bytes.readUInt32BE(16),size);assert.equal(bytes.readUInt32BE(20),size);}
});
