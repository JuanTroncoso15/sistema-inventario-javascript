const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const os=require('node:os');
const path=require('node:path');
const {DatabaseSync}=require('node:sqlite');
const {backupDatabase}=require('../scripts/backup-db');
test('respaldo online incluye WAL y restaura datos ficticios sin modificar fuente ni sobrescribir destino',async()=>{
  const dir=fs.mkdtempSync(path.join(os.tmpdir(),'inventory-backup-'));
  let source,copy;
  try {
    const sourcePath=path.join(dir,'source.sqlite'),target=path.join(dir,'copy.sqlite');
    source=new DatabaseSync(sourcePath);source.exec("PRAGMA journal_mode=WAL; CREATE TABLE ficticios(id INTEGER PRIMARY KEY,valor TEXT); INSERT INTO ficticios VALUES(1,'dato ficticio');");
    const report=await backupDatabase(sourcePath,target);assert.equal(report.integrity,'ok');assert.match(report.sha256,/^[a-f0-9]{64}$/);
    copy=new DatabaseSync(target,{readOnly:true});assert.equal(copy.prepare('SELECT valor FROM ficticios').get().valor,'dato ficticio');
    assert.equal(source.prepare('SELECT count(*) n FROM ficticios').get().n,1);
    await assert.rejects(backupDatabase(sourcePath,target));
    await assert.rejects(backupDatabase(sourcePath,sourcePath));
    await assert.rejects(backupDatabase(path.join(dir,'missing.sqlite'),path.join(dir,'unused.sqlite')));
    assert.equal(fs.existsSync(path.join(dir,'missing.sqlite')),false);
    assert.equal(copy.prepare('SELECT count(*) n FROM ficticios').get().n,1);
  } finally {if(copy)copy.close();if(source)source.close();fs.rmSync(dir,{recursive:true,force:true});}
});
