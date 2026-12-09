// La misma secuencia y códigos de salida en CI, Windows y Linux.
const fs=require('node:fs');
const path=require('node:path');
const {spawnSync,execFileSync}=require('node:child_process');
const root=path.resolve(__dirname,'..');
const out=path.resolve(root,process.argv[2]||'artifacts/validation');
fs.mkdirSync(out,{recursive:true});
const commands=[['publicación',['scripts/check-publication.js']],['lockfile',['scripts/check-package.js']],['sintaxis',['scripts/check.js']],['pruebas',['--test','tests/*.test.js']],['pruebas producción',['--test','tests/*.test.js'],{NODE_ENV:'production',COOKIE_SECURE:'true',TLS_CERT_PATH:'',TLS_KEY_PATH:''}],['smoke HTTP/PWA',['scripts/smoke.js']],['paquete PWA',['scripts/package-mobile.js']]];
const report={date:new Date().toISOString(),node:process.version,platform:process.platform,commit:execFileSync('git',['rev-parse','HEAD'],{cwd:root,encoding:'utf8'}).trim(),workingTreeDirty:Boolean(execFileSync('git',['status','--porcelain'],{cwd:root,encoding:'utf8'}).trim()),steps:[]};
let log='';
for(const [name,args,environment={}] of commands){
  const start=performance.now();
  const r=spawnSync(process.execPath,args,{cwd:root,encoding:'utf8',timeout:120000,windowsHide:true,env:{...process.env,NO_COLOR:'1',...environment}});
  const output=(r.stdout||'')+(r.stderr||'')+(r.error?'\n'+r.error.message:'');
  const publicOutput=output.split(root).join('<PROYECTO>').split(root.replace(/\\/g,'/')).join('<PROYECTO>');
  log+=`\n=== ${name}: salida ${r.status} ===\n${publicOutput}`;process.stdout.write(output);
  report.steps.push({name,exitCode:r.status,durationMs:Number((performance.now()-start).toFixed(3))});
  if(r.status!==0){process.exitCode=1;break;}
}
report.success=report.steps.length===commands.length&&report.steps.every(s=>s.exitCode===0);
fs.writeFileSync(path.join(out,'validation.json'),JSON.stringify(report,null,2)+'\n');
fs.writeFileSync(path.join(out,'validation.txt'),log);
console.log(`Validación ${report.success?'correcta':'fallida'}; evidencias en ${path.relative(root,out)}.`);
