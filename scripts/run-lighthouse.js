// Auditoría de la pantalla pública local; no usa base ni cuenta del usuario.
const fs=require('node:fs');
const path=require('node:path');
const {spawn}=require('node:child_process');
const {once}=require('node:events');
const {createApp}=require('../server');
(async()=>{
  const cli=path.resolve('artifacts/qa-tools/node_modules/lighthouse/cli/index.js');
  if(!fs.existsSync(cli))throw Error('Instala Lighthouse aislado según el manual 11; no es dependencia de la aplicación.');
  const out=path.resolve('artifacts/lighthouse');fs.mkdirSync(out,{recursive:true});
  const {server}=createApp({dbPath:':memory:',cacheStatic:true,logger:()=>{}});
  server.listen(0,'127.0.0.1');await once(server,'listening');
  const url=`http://127.0.0.1:${server.address().port}/`;
  try {
    const args=[cli,url,'--quiet','--chrome-flags=--headless=new','--only-categories=performance,accessibility,best-practices,seo','--output=json','--output=html','--output-path='+path.join(out,'inventario')];
    const child=spawn(process.execPath,args,{windowsHide:true,stdio:['ignore','pipe','pipe']});
    let log='';child.stdout.on('data',v=>{log+=v;});child.stderr.on('data',v=>{log+=v;});
    const timer=setTimeout(()=>child.kill(),120000);
    let code;try{[code]=await once(child,'exit');}finally{clearTimeout(timer);}
    fs.writeFileSync(path.join(out,'ejecucion.txt'),log);
    if(code!==0)throw Error('Lighthouse terminó con código '+code+'; revisar artifacts/lighthouse/ejecucion.txt.');
    const r=JSON.parse(fs.readFileSync(path.join(out,'inventario.report.json'),'utf8'));
    const summary={date:r.fetchTime,lighthouseVersion:r.lighthouseVersion,url:r.finalDisplayedUrl||r.finalUrl,scope:'Pantalla pública local sin sesión; una ejecución móvil simulada, no evaluación de CRUD autenticado',categories:Object.fromEntries(Object.entries(r.categories).map(([k,v])=>[k,v.score])),metrics:Object.fromEntries(['first-contentful-paint','largest-contentful-paint','speed-index','total-blocking-time','cumulative-layout-shift'].map(k=>[k,{value:r.audits[k]?.numericValue,unit:r.audits[k]?.numericUnit}])),warnings:r.runWarnings,runtimeError:r.runtimeError||null};
    fs.writeFileSync('docs/proyecto-final-u3/resultados/lighthouse-resumen.json',JSON.stringify(summary,null,2)+'\n');console.log(JSON.stringify(summary,null,2));
  } finally {await new Promise(r=>server.close(r));}
})().catch(e=>{console.error(e.message);process.exitCode=1;});
