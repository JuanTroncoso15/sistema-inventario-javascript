// Conserva respuestas reales de GitHub y artefactos de validación, sin credenciales.
const fs=require('node:fs');
const path=require('node:path');
const {execFileSync}=require('node:child_process');
const [id,phase]=process.argv.slice(2);
if(!/^\d+$/.test(id||'')||!/^[-a-z]+$/.test(phase||''))throw Error('Uso: node scripts/collect-actions.js ID fase');
const repo='JuanTroncoso15/sistema-inventario-javascript';
const gh=(...args)=>execFileSync('gh',args,{encoding:'utf8',maxBuffer:32*1024*1024,windowsHide:true});
const result=JSON.parse(gh('run','view',id,'--repo',repo,'--json','databaseId,url,status,conclusion,headSha,createdAt,updatedAt,event,jobs'));
if(result.status!=='completed')throw Error('La ejecución todavía no termina; no se registra como resultado final.');
const privateOut=path.resolve('artifacts/actions',id);
const out=process.argv.includes('--private')?path.join(privateOut,'evidence'):path.resolve('docs/proyecto-final-u3/resultados/github-actions',phase);
fs.mkdirSync(privateOut,{recursive:true});fs.mkdirSync(out,{recursive:true});
fs.writeFileSync(path.join(out,'run.json'),JSON.stringify(result,null,2)+'\n');
fs.writeFileSync(path.join(privateOut,'log-completo.txt'),gh('run','view',id,'--repo',repo,'--log'));
const artifacts=JSON.parse(gh('api',`repos/${repo}/actions/runs/${id}/artifacts`));
fs.writeFileSync(path.join(out,'artifacts.json'),JSON.stringify(artifacts,null,2)+'\n');
for(const artifact of artifacts.artifacts.filter(a=>a.name.startsWith('validacion-')&&!a.expired)){
  const target=path.join(privateOut,artifact.name);fs.mkdirSync(target,{recursive:true});
  gh('run','download',id,'--repo',repo,'--name',artifact.name,'--dir',target);
  for(const file of ['validation.json','validation.txt']){
    const source=path.join(target,file);if(!fs.existsSync(source))throw Error('Falta artefacto esperado: '+file);
    fs.copyFileSync(source,path.join(out,artifact.name+'-'+file));
  }
}
console.log(JSON.stringify({id:result.databaseId,url:result.url,conclusion:result.conclusion,jobs:result.jobs.map(j=>({name:j.name,conclusion:j.conclusion,url:j.url})),evidence:path.relative(process.cwd(),out)},null,2));
