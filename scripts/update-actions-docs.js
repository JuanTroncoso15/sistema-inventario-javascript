const fs=require('node:fs');
const path=require('node:path');
const root=path.resolve('docs/proyecto-final-u3');
const phases=[['inicial','Publicación inicial','success'],['fallo','Error controlado','failure'],['correccion','Corrección','success']];
const runs=phases.map(([phase,label,expected])=>{
  const dir=path.join(root,'resultados/github-actions',phase),run=JSON.parse(fs.readFileSync(path.join(dir,'run.json'),'utf8'));
  if(run.status!=='completed'||run.conclusion!==expected||run.jobs.length!==2||run.jobs.some(j=>j.conclusion!==expected))throw Error('Resultado inesperado: '+phase);
  const validation=['ubuntu-latest','windows-latest'].map(os=>{
    const p=path.join(dir,'validacion-'+os+'-validation.json'),v=JSON.parse(fs.readFileSync(p,'utf8'));
    const log=fs.readFileSync(p.replace(/\.json$/,'.txt'),'utf8');
    if(phase==='fallo'){
      if(!v.steps.some(s=>s.name==='sintaxis'&&s.exitCode===1)||!log.includes('falloIntegracionControlado')||!log.includes('SyntaxError'))throw Error('El fallo no corresponde al error deliberado.');
    }else if(!v.success||!/(?:tests|test[s]?)\s+25\b/.test(log)||!/(?:pass|passed)\s+25\b/.test(log))throw Error('No confirmé las 25 pruebas: '+phase+'/'+os);
    return {os,node:v.node,success:v.success};
  });
  return {...run,phase,label,validation};
});
const table='| Ejecución | ID | Commit | Linux | Windows | Enlace |\n|---|---|---|---|---|---|\n'+runs.map(r=>`| ${r.label} | ${r.databaseId} | ${r.headSha.slice(0,7)} | ${r.jobs.find(j=>j.name.includes('ubuntu')).conclusion} | ${r.jobs.find(j=>j.name.includes('windows')).conclusion} | [Abrir ejecución](${r.url}) |`).join('\n')+'\n';
let text='# Resultados reales de GitHub Actions\n\nPubliqué únicamente las ramas autorizadas en el repositorio existente. Conservé main, ramas y etiquetas; no usé force-push ni desplegué servicios. Volví a revisar archivos privados antes del primer envío y antes de publicar estas evidencias.\n\n'+table;
text+='\n## Secuencia y resultados comprobados\n\nPrimero esperé el éxito de proyecto-final-u3 en Linux y Windows. Después envié 56dd46f y esperé que ambos jobs terminaran en failure. Revisé los artefactos: publicación y lockfile pasaron; sintaxis devolvió 1 exactamente por `const falloIntegracionControlado = ;` en scripts/smoke.js. Las pruebas no se ejecutaron después de ese fallo, como corresponde. Solo entonces envié 0e3d481. Su ejecución terminó en success en ambos sistemas, con 25 pruebas exitosas por sistema, cero fallos, smoke HTTP y paquete PWA correctos.\n\n';
text+='Los tres runs utilizaron Node '+runs[0].validation[0].node+'. Los warnings sobre acciones Node 20 corresponden al workflow histórico de la rama de prueba; el runner las ejecutó con Node 24 y no causaron el fallo. La rama final ya usa acciones oficiales Node 24 fijadas por SHA. No cambié los commits controlados solicitados.\n\n';
text+='## Evidencias guardadas\n\nEn resultados/github-actions/inicial/, fallo/ y correccion/ guardé run.json con IDs, commits, estado, pasos y URLs de jobs; artifacts.json con identificadores y caducidad; y validation.json/validation.txt descargados de cada sistema. Los logs completos y las descargas originales están en artifacts/actions/ID/ y quedan fuera de Git. Guardé estas copias porque los artefactos alojados en Actions caducan. No son resultados simulados.\n\n';
text+='## Capturas exactas que debo tomar en GitHub\n\nGuardaré los PNG en evidencias/. En cada captura mostraré URL, nombre de rama, commit y resultado.\n\n| Archivo | Pantalla y contenido | Enlace directo |\n|---|---|---|\n';
for(const r of runs){
  text+=`| github-${r.phase}-resumen.png | Resumen del run ${r.databaseId}, rama y ambos jobs ${r.conclusion} | [Resumen](${r.url}) |\n`;
  for(const os of ['ubuntu','windows']){
    const j=r.jobs.find(j=>j.name.includes(os));
    text+=`| github-${r.phase}-${os}.png | Job ${os}: abrir Validar publicación, lockfile, sintaxis, pruebas, HTTP y PWA; mostrar ${r.phase==='fallo'?'SyntaxError y código 1':'resumen de 25 pruebas y validación exitosa'} | [Job](${j.url}) |\n`;
  }
}
text+='\n[CAPTURAS MANUALES: nueve imágenes indicadas arriba; no las sustituyo con imágenes generadas]. También puedo capturar la sección Artifacts del run corregido para mostrar los paquetes y logs conservados.\n\n';
text+='## Pendientes\n\nFaltan las capturas manuales, validación académica de la distribución de commits y equivalencia de versiones, datos de portada y video. Render, pagos, etiquetas remotas, servicio público, persistencia pública, actualización 2.1.1, UptimeRobot e instalación física de PWA siguen sin autorización o pendientes. Publicar código en GitHub no demuestra despliegue de la aplicación.\n';
fs.writeFileSync(path.join(root,'12-resultados-github-actions.md'),text);
const section='\n## Evidencias remotas confirmadas\n\nLa publicación de GitHub y el envío secuencial de fallo/corrección fueron autorizados y ejecutados. No autoricé ni realicé despliegue público, pagos o publicación de etiquetas.\n\n'+table+'\nVer 12-resultados-github-actions.md para los nueve nombres de capturas, URLs de cada job y ubicación de los artefactos descargados.\n';
for(const file of ['01-entrega-semana-1.md','04-documento-final.md','06-lista-de-evidencias.md','07-manual-de-despliegue.md','09-estado-de-requisitos.md','10-informe-codex.md','11-revision-y-publicacion.md']){
  const p=path.join(root,file);let s=fs.readFileSync(p,'utf8').split('\n## Evidencias remotas confirmadas')[0];
  if(file.startsWith('01-'))s=s.replace('Los estados actuales están en 09.','Los estados actuales están en 09.').replace('Necesito autorizar push de una rama de prueba y sus commits para demostrar fallo/corrección remotos.','La prueba remota posterior ya está completada y se detalla en la sección final de este documento.');
  if(file.startsWith('07-'))s=s.replace('No se han ejecutado.','Ya ejecuté los envíos GitHub autorizados; conservé resultados reales en el documento 12. Render, pagos y etiquetas siguen sin autorización.');
  if(file.startsWith('04-')){
    s=s.replace('**Estado:** implementación local y preparación; publicación pendiente.','**Estado:** código publicado y CI remoto validado; despliegue de la aplicación pendiente.').replace('La ejecución remota del workflow requiere push autorizado.','Publiqué la rama con autorización y ambos jobs remotos pasaron. Los enlaces reales están al final de este documento.').replace('[CAPTURAS: S1-02 y S1-03, CI remoto pendiente].','[CAPTURAS: S1-02 y S1-03; runs reales disponibles, imágenes manuales pendientes].').replace('Mi límite actual es la evidencia externa: debo autorizar publicación, verificarla y grabar mi demostración antes de considerar completa la entrega universitaria.','Completé la evidencia remota de CI y su prueba de error/corrección. Aún debo autorizar el despliegue de la aplicación, validarlo y grabar mi demostración antes de considerar completa la entrega universitaria.');
  }
  if(file.startsWith('09-'))s=s.replace('| Ejecución remota CI exitosa | requiere autorización | push no realizado |','| Ejecución remota CI exitosa | completado | run 46235516728, Linux/Windows exitosos; 12 |').replace('| Error/corrección en Actions | requiere autorización | rama y commits remotos separados |','| Error/corrección en Actions | completado | runs 46235599602 fallido y 46235687787 exitoso; ambos sistemas |').replace('| Push/publicación no autorizados | completado | no ejecutados |','| Restricciones de publicación | completado | solo ramas GitHub autorizadas; sin main, force, etiquetas ni despliegues |').replace('| Aceptar metadatos históricos | requiere autorización | rutas locales y autoría Git antiguas; logs actuales saneados; sin reescribir historia |','| Aceptar metadatos históricos | completado | autorización expresa del usuario; sin credenciales detectadas |').replace('doce documentos','trece documentos');
  if(file.startsWith('10-'))s=s.replace('Completé esta revisión sin hacer push, publicar servicios, contratar plataformas ni borrar información del usuario.','La revisión anterior se realizó sin push. En esta continuación publiqué las dos ramas autorizadas y validé CI remoto; no publiqué servicios, contraté plataformas ni borré información.').replace('Faltan autorización para GitHub, runs remotos y sus URLs, aceptación académica','Ya completé publicación GitHub, runs remotos y sus URLs. Faltan aceptación académica');
  if(file.startsWith('11-'))s=s.replace('# Revisión final y publicación pendiente','# Revisión final y comandos de publicación (ejecutados con autorización)').replace('Necesito autorizar los pushes descritos, incluida la exposición de metadatos históricos. Después guardaré URLs y artefactos reales de Actions.','Los pushes descritos y metadatos históricos ya fueron autorizados; conservé URLs y artefactos reales de Actions. Los comandos anteriores se conservan como procedimiento y registro, sin repetir envíos innecesariamente.');
  fs.writeFileSync(p,s.trimEnd()+'\n'+section);
}
fs.writeFileSync(path.join(root,'resultados/github-actions/resumen.json'),JSON.stringify({runs:runs.map(r=>({id:r.databaseId,phase:r.phase,url:r.url,headSha:r.headSha,conclusion:r.conclusion,jobs:r.jobs.map(j=>({id:j.databaseId,name:j.name,url:j.url,conclusion:j.conclusion})),validation:r.validation}))},null,2)+'\n');
console.log('Documentos actualizados desde tres runs remotos terminados y sus artefactos reales.');
