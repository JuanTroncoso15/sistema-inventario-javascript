// QA opcional en Chrome local mediante CDP; sin paquetes npm ni datos reales.
const { spawn } = require('node:child_process');
const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const { once } = require('node:events');
const { randomBytes } = require('node:crypto');
const { createApp } = require('../server');
const sleep = ms => new Promise(resolve => setTimeout(resolve,ms));
(async () => {
  const executable = process.env.CHROME_PATH || 'C:/Program Files/Google/Chrome/Application/chrome.exe';
  if (!fs.existsSync(executable)) throw Error('Configura CHROME_PATH con un Chrome instalado. No se instalará automáticamente.');
  const out = path.resolve('artifacts/browser-qa'); fs.mkdirSync(out,{recursive:true});
  const profile = fs.mkdtempSync(path.join(out,'profile-'));
  const { server } = createApp({dbPath:':memory:'});server.listen(0,'127.0.0.1');await once(server,'listening');
  const base = `http://127.0.0.1:${server.address().port}`;
  const browser = spawn(executable,['--headless=new','--no-first-run','--no-default-browser-check','--disable-background-networking','--disable-sync','--disable-component-update','--remote-debugging-port=0',`--user-data-dir=${profile}`,'about:blank'],{windowsHide:true,stdio:['ignore','ignore','pipe']});
  let socket;
  try {
    const endpoint = await new Promise((resolve,reject) => {
      let log='';const timer=setTimeout(()=>reject(Error('Chrome no abrió CDP en 20 segundos.')),20000);
      browser.on('error',reject);browser.on('exit',()=>reject(Error('Chrome terminó antes de completar QA.')));
      browser.stderr.on('data',chunk=>{log+=chunk.toString();const match=log.match(/DevTools listening on (ws:\/\/[^\s]+)/);if(match){clearTimeout(timer);resolve(match[1]);}});
    });
    socket = new WebSocket(endpoint);await once(socket,'open');
    let sequence=0;const pending=new Map();
    socket.addEventListener('message',event=>{const msg=JSON.parse(event.data);if(msg.id){const p=pending.get(msg.id);if(p){pending.delete(msg.id);clearTimeout(p.timer);msg.error?p.reject(Error(msg.error.message)):p.resolve(msg.result);}}});
    function command(method,params={},sessionId) {
      return new Promise((resolve,reject)=>{const id=++sequence;const timer=setTimeout(()=>{pending.delete(id);reject(Error('CDP timeout: '+method));},15000);pending.set(id,{resolve,reject,timer});socket.send(JSON.stringify({id,method,params,...(sessionId?{sessionId}:{})}));});
    }
    const target = await command('Target.createTarget',{url:'about:blank'});
    const {sessionId} = await command('Target.attachToTarget',{targetId:target.targetId,flatten:true});
    const send=(method,params)=>command(method,params,sessionId);
    const evaluate=async expression=>{const result=await send('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true});if(result.exceptionDetails)throw Error(result.exceptionDetails.text);return result.result.value;};
    const wait=async expression=>{for(let i=0;i<150;i++){if(await evaluate(expression))return;await sleep(100);}throw Error('Condición de navegador no alcanzada: '+expression+'; estado: '+await evaluate("document.querySelector('#connection-status')?.textContent"));};
    const screenshot=async name=>{const r=await send('Page.captureScreenshot',{format:'png',captureBeyondViewport:true});fs.writeFileSync(path.join(out,name),Buffer.from(r.data,'base64'));};
    await send('Page.enable');await send('Runtime.enable');await send('Network.enable');
    await send('Emulation.setDeviceMetricsOverride',{width:1280,height:1000,deviceScaleFactor:1,mobile:false});
    await send('Page.navigate',{url:base});
    await wait("window.InventoryApi && document.querySelector('#connection-status').textContent.includes('Inicia sesión') && !document.body.hasAttribute('aria-busy')");
    const legacy=JSON.stringify([{id:4,nombre:'Cable USB',categoria:'Accesorios',precio:50,cantidad:3,fechaRegistro:'2026-10-01'}]);
    await evaluate(`localStorage.setItem('inventario.productos',${JSON.stringify(legacy)});document.querySelector('[name=email]').value=${JSON.stringify(randomBytes(6).toString('hex')+'@example.test')};document.querySelector('[name=password]').value=${JSON.stringify(randomBytes(20).toString('hex'))};document.querySelector('#auth-form').requestSubmit(document.querySelector('button[value=register]'));`);
    await wait("!document.querySelector('#inventory-panel').hidden && !document.body.hasAttribute('aria-busy')");
    await evaluate("document.querySelector('#import-local').click()");await wait("document.querySelector('#total-products').textContent==='1' && !document.body.hasAttribute('aria-busy')");
    assert.equal(await evaluate("localStorage.getItem('inventario.productos')"),legacy);
    await evaluate("document.querySelector('#product-name').value='Teclado demo';document.querySelector('#product-category').value='Oficina';document.querySelector('#product-price').value='150';document.querySelector('#product-quantity').value='2';document.querySelector('#product-form').requestSubmit();");
    await wait("document.querySelector('#total-products').textContent==='2' && !document.body.hasAttribute('aria-busy')");
    await evaluate("[...document.querySelectorAll('tbody tr')].find(r=>r.textContent.includes('Teclado demo')).querySelector('.edit-btn').click();document.querySelector('#product-quantity').value='8';document.querySelector('#product-form').requestSubmit();");
    await wait("document.querySelector('#connection-status').textContent==='Producto guardado en SQLite.' && !document.body.hasAttribute('aria-busy')");
    await evaluate("document.querySelector('#search-input').value='sin coincidencias';document.querySelector('#search-input').dispatchEvent(new Event('input'));");
    assert.match(await evaluate("document.querySelector('tbody').textContent"),/coincidan/);
    await evaluate("document.querySelector('#search-input').value='';document.querySelector('#search-input').dispatchEvent(new Event('input'));document.querySelector('#exchange-refresh').click()");
    await wait("!document.body.hasAttribute('aria-busy')");
    assert.match(await evaluate("document.querySelector('#exchange-status').textContent"),/USD · 1 MXN = [0-9.]+ USD/);
    await screenshot('inventario-desktop.png');
    await send('Emulation.setDeviceMetricsOverride',{width:390,height:844,deviceScaleFactor:1,mobile:true});
    await screenshot('inventario-mobile.png');
    assert.equal(await evaluate('document.documentElement.scrollWidth <= window.innerWidth'),true);
    const manifest = await send('Page.getAppManifest');assert.equal(manifest.errors?.length || 0,0);assert.ok(manifest.url.endsWith('/manifest.webmanifest'));assert.equal(JSON.parse(manifest.data).display,'standalone');
    const installability = await send('Page.getInstallabilityErrors');assert.deepEqual(installability.installabilityErrors,[]);
    await wait("navigator.serviceWorker.controller !== null");
    await send('Network.emulateNetworkConditions',{offline:true,latency:0,downloadThroughput:0,uploadThroughput:0});
    await evaluate("document.querySelector('#reload-products').click()");await wait("!document.body.hasAttribute('aria-busy')");
    assert.match(await evaluate("document.querySelector('#connection-status').textContent"),/conectar/);await screenshot('error-conexion.png');
    await send('Page.reload');
    await wait("document.querySelector('#connection-status')?.textContent.includes('conectar') && !document.body.hasAttribute('aria-busy')");
    await send('Network.emulateNetworkConditions',{offline:false,latency:0,downloadThroughput:-1,uploadThroughput:-1});
    await send('Page.reload');
    await wait("document.querySelector('#total-products')?.textContent==='2' && !document.querySelector('#inventory-panel').hidden && !document.body.hasAttribute('aria-busy')");
    await evaluate("[...document.querySelectorAll('tbody tr')].find(r=>r.textContent.includes('Teclado demo')).querySelector('.delete-btn').click()");
    await wait("document.querySelector('#total-products').textContent==='1' && !document.body.hasAttribute('aria-busy')");
    await evaluate("document.querySelector('#logout').click()");await wait("!document.querySelector('#auth-panel').hidden && !document.body.hasAttribute('aria-busy')");
    const result={date:new Date().toISOString(),browser:'Chrome headless real',checks:['registro','migración conserva copia local','alta','edición','búsqueda vacía','Frankfurter real','sin desbordamiento a 390px','manifest sin errores','service worker activo','error de conexión','shell abre sin conexión','recuperación y restauración de sesión','eliminación','logout'],screenshots:['inventario-desktop.png','inventario-mobile.png','error-conexion.png'],physicalMobileInstall:'pendiente'};
    fs.writeFileSync(path.join(out,'resultados.json'),JSON.stringify(result,null,2)+'\n');console.log(JSON.stringify(result,null,2));
  } finally {socket?.close();browser.kill();await new Promise(resolve=>server.close(resolve));}
})().catch(error=>{console.error(error.message);process.exitCode=1;});
