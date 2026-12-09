// Solo ejecutar manualmente con autorización: crea dos cuentas ficticias en Render.
// Nunca registra contraseñas, correos, cookies ni CSRF. No modifica cuentas existentes.
const assert=require('node:assert/strict');
const {randomBytes}=require('node:crypto');
const fs=require('node:fs');
const path=require('node:path');
const base='https://sistema-inventario-javascript.onrender.com';
const report={startedAt:new Date().toISOString(),url:base,scope:'API HTTPS real y recursos PWA; no prueba instalación Android ni persistencia tras reinicio.',checks:[],testAccountsCreated:0,credentialsPersisted:false};
const clients=[],created=[];
function client(){
  let cookie='',csrf='';
  const c=async(route,method='GET',data,extra={})=>{
    const r=await fetch(base+route,{method,signal:AbortSignal.timeout(20000),headers:{'Content-Type':'application/json',Cookie:cookie,'X-CSRF-Token':csrf,...extra},body:data===undefined?undefined:JSON.stringify(data)});
    const value=await r.json();if(r.headers.has('set-cookie'))cookie=r.headers.get('set-cookie').split(';')[0];if(value.csrf)csrf=value.csrf;
    return {status:r.status,value,headers:r.headers};
  };clients.push(c);return c;
}
async function check(name,fn){
  try {await fn();report.checks.push({name,passed:true});console.log(name+': OK');}
  catch {report.checks.push({name,passed:false});throw Error('No se aprobó: '+name);}
}
(async()=>{
  const anonymous=client(),a=client(),b=client();
  const account=()=>({email:'qa-'+randomBytes(10).toString('hex')+'@example.test',password:randomBytes(24).toString('hex')});
  const accountA=account(),accountB=account();
  await check('health 2.1.2 por HTTPS',async()=>{
    const r=await anonymous('/health');assert.equal(r.status,200);assert.equal(r.value.status,'ok');assert.equal(r.value.version,'2.1.2');
    assert.ok(r.headers.get('strict-transport-security'));report.health=r.value;
  });
  await check('acceso anónimo rechazado',async()=>assert.equal((await anonymous('/api/products')).status,401));
  await check('registro ficticio y cookie segura',async()=>{
    for(const [c,data] of [[a,accountA],[b,accountB]]){
      const r=await c('/api/auth/register','POST',data);assert.equal(r.status,201);report.testAccountsCreated++;
      for(const flag of ['HttpOnly','SameSite=Strict','Secure'])assert.ok(r.headers.get('set-cookie').includes(flag));
    }
  });
  await check('login inválido rechazado y login válido',async()=>{
    assert.equal((await a('/api/auth/logout','POST',{})).status,200);
    assert.equal((await a('/api/auth/login','POST',{...accountA,password:randomBytes(24).toString('hex')})).status,401);
    assert.equal((await a('/api/auth/login','POST',accountA)).status,200);
    assert.equal((await a('/api/auth/me')).status,200);
  });
  const product={nombre:'QA ficticio '+randomBytes(5).toString('hex'),categoria:'Pruebas',precio:12.5,cantidad:3};let id,backup;
  await check('CSRF y origen no autorizado rechazados',async()=>{
    assert.equal((await a('/api/products','POST',product,{'X-CSRF-Token':''})).status,403);
    assert.equal((await a('/api/products','POST',product,{Origin:'https://invalid.example'})).status,403);
  });
  await check('validaciones de producto en servidor',async()=>{
    for(const patch of [{nombre:' '},{precio:-1},{cantidad:1.5}])assert.equal((await a('/api/products','POST',{...product,...patch})).status,400);
  });
  await check('alta y consulta de producto ficticio',async()=>{
    const r=await a('/api/products','POST',product);assert.equal(r.status,201);id=r.value.id;assert.ok(Number.isSafeInteger(id));created.push({c:a,id});
    assert.equal((await a('/api/products/'+id)).value.cantidad,3);
  });
  await check('aislamiento entre dos usuarios',async()=>{
    assert.deepEqual((await b('/api/products')).value,[]);
    for(const method of ['GET','PUT','DELETE'])assert.equal((await b('/api/products/'+id,method,method==='PUT'?product:undefined)).status,404);
    assert.equal((await a('/api/products/'+id)).status,200);
  });
  await check('modificación y exportación desde SQLite',async()=>{
    const updated=await a('/api/products/'+id,'PUT',{...product,cantidad:7});assert.equal(updated.status,200);assert.equal(updated.value.cantidad,7);
    const exported=await a('/api/products/export');assert.equal(exported.status,200);assert.equal(exported.headers.get('cache-control'),'no-store');
    assert.match(exported.headers.get('content-disposition'),/attachment/);backup=exported.value;assert.equal(backup.length,1);assert.equal(backup[0].cantidad,7);
  });
  await check('restauración JSON de datos ficticios en otra cuenta',async()=>{
    const r=await b('/api/products/import','POST',{products:backup});assert.equal(r.status,200);assert.equal(r.value.imported,1);assert.equal(r.value.products.length,1);
    const restored=r.value.products[0];created.push({c:b,id:restored.id});
    for(const field of ['nombre','categoria','precio','cantidad','fechaRegistro'])assert.equal(restored[field],backup[0][field]);
    assert.equal((await b('/api/products/import','POST',{products:backup})).value.skipped,1);
  });
  await check('Frankfurter real desde Render',async()=>{
    const r=await a('/api/exchange-rate');assert.equal(r.status,200);assert.equal(r.value.provider,'Frankfurter');assert.ok(r.value.rate>0);report.exchange=r.value;
  });
  await check('manifiesto y shell PWA 2.1.2',async()=>{
    const manifest=await fetch(base+'/manifest.webmanifest',{signal:AbortSignal.timeout(20000)});assert.equal(manifest.status,200);assert.equal((await manifest.json()).display,'standalone');
    const sw=await fetch(base+'/sw.js',{signal:AbortSignal.timeout(20000)});assert.equal(sw.status,200);assert.match(await sw.text(),/inventario-shell-v2\.1\.2/);
  });
  await check('baja únicamente de productos creados por esta prueba',async()=>{
    for(const item of created){assert.equal((await item.c('/api/products/'+item.id,'DELETE')).status,200);item.deleted=true;}
    assert.deepEqual((await a('/api/products')).value,[]);assert.deepEqual((await b('/api/products')).value,[]);
  });
  await check('logout invalida sesión',async()=>{
    for(const c of [a,b]){assert.equal((await c('/api/auth/logout','POST',{})).status,200);assert.equal((await c('/api/products')).status,401);}
  });
})().catch(()=>{report.error='Una comprobación no se completó. Consultar checks; no se muestran respuestas privadas.';process.exitCode=1;}).finally(async()=>{
  report.cleanup={productsNotConfirmedDeleted:0,sessionRevocationFailures:0};
  for(const item of created.filter(v=>!v.deleted)){
    try {const r=await item.c('/api/products/'+item.id,'DELETE');if(![200,404].includes(r.status))report.cleanup.productsNotConfirmedDeleted++;}
    catch {report.cleanup.productsNotConfirmedDeleted++;}
  }
  for(const c of clients){try {const r=await c('/api/auth/logout','POST',{});if(![200,401].includes(r.status))report.cleanup.sessionRevocationFailures++;}catch{report.cleanup.sessionRevocationFailures++;}}
  report.testAccountsRemain=report.testAccountsCreated;report.accountDeletionAvailable=false;
  report.finishedAt=new Date().toISOString();report.success=report.checks.length===14&&report.checks.every(v=>v.passed)&&!report.cleanup.productsNotConfirmedDeleted&&!report.cleanup.sessionRevocationFailures;
  if(!report.success)process.exitCode=1;
  const out=path.resolve('artifacts/proyecto-integrador-final/remote-qa');fs.mkdirSync(out,{recursive:true});
  const file=path.join(out,'remote-'+Date.now()+'.json');fs.writeFileSync(file,JSON.stringify(report,null,2)+'\n');
  console.log(JSON.stringify({success:report.success,checks:report.checks.length,testAccountsRemain:report.testAccountsRemain,cleanup:report.cleanup,report:path.relative(process.cwd(),file)}));
});
