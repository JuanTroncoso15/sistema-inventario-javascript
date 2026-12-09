// Copia consistente, incluida WAL. Nunca crea la fuente ni sobrescribe un respaldo.
const fs=require('node:fs');
const path=require('node:path');
const {DatabaseSync,backup}=require('node:sqlite');
const {createHash}=require('node:crypto');
async function backupDatabase(sourcePath,destinationPath) {
  if(!sourcePath||!destinationPath)throw Error('Se requieren rutas explícitas de fuente y respaldo.');
  const source=fs.realpathSync(sourcePath),destination=path.resolve(destinationPath);
  if(source===destination)throw Error('El respaldo debe usar otra ruta.');
  fs.mkdirSync(path.dirname(destination),{recursive:true,mode:0o700});
  // Reserva exclusiva: backup() por sí mismo sobrescribiría un destino existente.
  fs.closeSync(fs.openSync(destination,'wx',0o600));
  const db=new DatabaseSync(source,{readOnly:true});
  try {await backup(db,destination);} finally {db.close();}
  const copy=new DatabaseSync(destination,{readOnly:true});
  let integrity;
  try {integrity=copy.prepare('PRAGMA integrity_check').all();} finally {copy.close();}
  if(integrity.length!==1||integrity[0].integrity_check!=='ok')throw Error('Respaldo creado, pero falló la integridad. Conservar para revisión privada.');
  const bytes=fs.readFileSync(destination);
  return {createdAt:new Date().toISOString(),file:path.basename(destination),bytes:bytes.length,sha256:createHash('sha256').update(bytes).digest('hex'),integrity:'ok'};
}
if(require.main===module)backupDatabase(process.argv[2],process.argv[3]).then(report=>{
  fs.writeFileSync(process.argv[3]+'.manifest.json',JSON.stringify(report,null,2)+'\n',{flag:'wx',mode:0o600});
  console.log(JSON.stringify(report,null,2));
}).catch(()=>{console.error('No se completó el respaldo. Verifica existencia de fuente, destino nuevo, permisos e integridad; no se sobrescriben archivos.');process.exitCode=1;});
module.exports={backupDatabase};
