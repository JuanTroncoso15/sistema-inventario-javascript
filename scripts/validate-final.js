// Evidencia repetible con datos ficticios. No usa la base data/ ni publica servicios.
const fs=require('node:fs');
const path=require('node:path');
const {spawnSync,execFileSync}=require('node:child_process');
const {createHash}=require('node:crypto');
const root=path.resolve(__dirname,'..'),out=path.join(root,'artifacts/proyecto-integrador-final');
fs.mkdirSync(out,{recursive:true});
const report={date:new Date().toISOString(),version:require('../package.json').version,node:process.version,baseCommit:execFileSync('git',['rev-parse','HEAD'],{encoding:'utf8'}).trim(),scope:'Árbol local modificado, sin commit final; pruebas con SQLite en memoria/temporal. Producción simula proxy HTTPS: no valida TLS remoto.',steps:[]};
function run(name,args,env={}){
  const r=spawnSync(process.execPath,args,{cwd:root,env:{...process.env,NODE_ENV:'development',COOKIE_SECURE:'false',TLS_CERT_PATH:'',TLS_KEY_PATH:'',...env},encoding:'utf8',timeout:180000,windowsHide:true});
  const output=((r.stdout||'')+(r.stderr||'')+(r.error?r.error.message:'')).split(root).join('<PROYECTO>');
  fs.writeFileSync(path.join(out,name+'.txt'),output);
  report.steps.push({name,exitCode:r.status,passed:r.status===0});console.log(name+': '+(r.status===0?'OK':'FALLO'));
}
run('sintaxis',['scripts/check.js']);run('lockfile',['scripts/check-package.js']);run('privacidad',['scripts/check-publication.js']);
run('pruebas-desarrollo',['--test','tests/*.test.js']);
run('pruebas-produccion',['--test','tests/*.test.js'],{NODE_ENV:'production',COOKIE_SECURE:'true'});
run('smoke',['scripts/smoke.js']);run('frankfurter-real',['scripts/check-external.js']);
run('paquete-pwa',['scripts/package-mobile.js']);
run('android-preflight',['scripts/android-doctor.js']);
report.wrapperSha256=createHash('sha256').update(fs.readFileSync(path.join(root,'android/gradle/wrapper/gradle-wrapper.jar'))).digest('hex');
report.android={status:'pendiente',reason:'Consultar android-tools.json y android-wrapper.txt. Este ejecutor no compila, firma ni prueba APK; URL HTTPS pendiente de confirmación.'};
report.success=report.steps.every(s=>s.passed);
fs.writeFileSync(path.join(out,'validation.json'),JSON.stringify(report,null,2)+'\n');
const docs=path.join(root,'docs/proyecto-integrador-final/resultados');fs.mkdirSync(docs,{recursive:true});
for(const file of fs.readdirSync(out))if(/\.(json|txt)$/.test(file))fs.copyFileSync(path.join(out,file),path.join(docs,file));
if(!report.success)process.exitCode=1;
