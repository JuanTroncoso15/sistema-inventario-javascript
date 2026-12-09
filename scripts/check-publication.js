// Revisa archivos versionados y blobs históricos; nunca imprime valores sensibles.
const fs=require('node:fs');
const {execFileSync}=require('node:child_process');
const git=(...args)=>execFileSync('git',args,{maxBuffer:64*1024*1024});
const files=git('ls-files','--cached','--others','--exclude-standard','-z').toString().split('\0').filter(Boolean);
const privatePath=/(^|\/)(data|artifacts|certs|node_modules|\.aws|sessions|\.sessions)\/|(^|\/)(\.env(?:\..*)?|\.npmrc|\.netrc|credentials\.json|secrets\.json|cookies[^/]*\.(?:json|txt)|storage-?state[^/]*\.json)$|\.(?:sqlite(?:3)?(?:[-.].*)?|db(?:[-.].*)?|pem|key|pfx|p12|bundle)$/i;
const allowed=p=>p==='.env.example';
const secretPatterns=[/-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY-----/,/\b(?:ghp|gho|ghu|ghs|ghr)_[A-Za-z0-9]{30,}\b/,/\bgithub_pat_[A-Za-z0-9_]{50,}\b/,/\bAKIA[A-Z0-9]{16}\b/];
const signingPath=/(?:\.(?:jks|keystore)$|(?:^|\/)(?:keystore|local)\.properties$)/i;
function check(buffer,label){
  if(buffer.includes(0) && !(buffer[0]===255&&buffer[1]===254))return;
  const text=buffer.toString(buffer[0]===255&&buffer[1]===254?'utf16le':'utf8');
  if(secretPatterns.some(pattern=>pattern.test(text)))throw Error('Posible secreto en '+label+'; revisar sin compartir el contenido.');
}
for(const file of files){
  if((privatePath.test(file)||signingPath.test(file))&&!allowed(file))throw Error('Archivo privado versionado: '+file);
  check(fs.readFileSync(file),file);
}
// Los nombres históricos pueden contener archivos eliminados del árbol actual.
const objects=git('rev-list','--objects','--all').toString().trim().split('\n');
let scanned=0;
const candidates=[];
for(const line of objects){
  const space=line.indexOf(' ');if(space<0)continue;
  const id=line.slice(0,space),name=line.slice(space+1);
  if((privatePath.test(name)||signingPath.test(name))&&!allowed(name))throw Error('Ruta privada en historial: '+name);
  candidates.push(id);
}
const batch=execFileSync('git',['cat-file','--batch'],{input:candidates.join('\n')+'\n',maxBuffer:128*1024*1024});
let cursor=0;
while(cursor<batch.length){
  const end=batch.indexOf(10,cursor);if(end<0)break;
  const [id,type,size]=batch.subarray(cursor,end).toString().split(' ');
  const length=Number(size);cursor=end+1;
  if(!Number.isFinite(length))throw Error('No pude leer un objeto histórico.');
  if(type==='blob'){check(batch.subarray(cursor,cursor+length),'blob histórico '+id.slice(0,12));scanned++;}
  cursor+=length+1;
}
for(const probe of ['.env','data/privado.sqlite','artifacts/respaldo.bundle','certs/privada.pem','cookies-local.json','inventario-local-respaldo-prueba.json','firma.jks','firma.keystore','android/local.properties']){
  const ignored=(()=>{try{return git('check-ignore',probe).length>0;}catch{return false;}})();
  if(!ignored)throw Error('Falta regla ignore para '+probe);
}
console.log(JSON.stringify({status:'ok',workingTreeFiles:files.length,historicalBlobs:scanned,ignoredProbes:9,scope:'archivos Git y nuevos no ignorados e historial local; patrones conocidos, sin garantía exhaustiva'},null,2));
