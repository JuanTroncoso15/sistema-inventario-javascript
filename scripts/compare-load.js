const fs=require('node:fs');
const root='docs/proyecto-final-u3/';
const before=JSON.parse(fs.readFileSync(root+'resultados/antes.json','utf8'));
const after=JSON.parse(fs.readFileSync(root+'resultados/despues.json','utf8'));
const avg=(v,key)=>v.runs.reduce((n,r)=>n+r[key],0)/v.runs.length;
let text='# Resultados y comparación\n\nMedí HTTP local con Node '+before.node+' en '+before.platform+'. Usé diez solicitudes concurrentes, 30 de calentamiento y cinco rondas de 300 por escenario. Las rutas fueron /, /css/styles.css y /js/app.js. Consumí el cuerpo completo de cada respuesta. SQLite fue en memoria y no usé datos personales.\n\n';
text+='El escenario inicial corresponde a server.js de bbf289d; el final incorpora caché de producción y monitoreo. Los archivos JSON contienen fechas UTC de captura; mi fecha de entrega en México es 29 de noviembre de 2026.\n\n';
text+='| Métrica (promedio de cinco rondas) | Antes | Después | Reducción |\n|---|---:|---:|---:|\n';
for(const [key,label] of [['meanMs','Latencia media (ms)'],['p95Ms','p95 por ronda (ms)'],['elapsedMs','Tiempo de ronda (ms)']]){
  const a=avg(before,key),b=avg(after,key);text+=`| ${label} | ${a.toFixed(3)} | ${b.toFixed(3)} | ${((a-b)/a*100).toFixed(2)}% |\n`;
}
const failures=v=>v.runs.reduce((n,r)=>n+r.failed,0);
text+=`| Solicitudes medidas | 1500 | 1500 | No aplica |\n| Exitosas | ${1500-failures(before)} | ${1500-failures(after)} | No aplica |\n| Fallidas | ${failures(before)} | ${failures(after)} | No aplica |\n\n`;
text+='Uso (antes - después) / antes × 100. El promedio de cinco p95 no es el p95 global: no conservé las muestras individuales. No calculo mejora porcentual de cero fallos.\n\n';
text+='## Detalle por ronda\n\n| Ronda | Media antes | Media después | p95 antes | p95 después |\n|---|---:|---:|---:|---:|\n';
before.runs.forEach((r,i)=>{const s=after.runs[i];text+=`| ${i+1} | ${r.meanMs.toFixed(3)} | ${s.meanMs.toFixed(3)} | ${r.p95Ms.toFixed(3)} | ${s.p95Ms.toFixed(3)} |\n`;});
text+='\n## Interpretación y límites\n\nObservé menor latencia tras la caché. Son rondas cortas exploratorias: el JIT, antivirus y otros procesos pueden influir. No controlé toda la actividad del equipo ni alterné escenarios al azar. No atribuyo todo el porcentaje exclusivamente a la caché ni extrapolo a Render. No son tiempos de renderizado, LCP o puntuaciones Lighthouse.\n\n';
text+='## Repetir y completar\n\nEjecuté `node scripts/load-local.js RUTA_JSON`. Para comparar de nuevo con la base debo usar una copia aislada del commit bbf289d y el mismo script; no sobrescribir la rama final ni data. El parámetro cacheStatic:true del script se ignora en la implementación inicial que no tenía caché. La configuración final activa la caché de producción sin habilitar cookies HTTPS para esta instancia HTTP en loopback.\n\n';
text+='Para medir carga visual, inicio `node server.js`, abro Chrome DevTools y guardo Network y Lighthouse en modo móvil, con la misma ventana, perfil, caché y condiciones antes/después. Registro fecha, URL, modo de red, dispositivo, caché fría/caliente y tres ejecuciones; guardo informes HTML/JSON. No afirmo que esas mediciones ya existan. El intento automatizado terminó en CDP timeout: Page.enable en Chrome y Edge.\n\n';
text+='Para carga autenticada futura usaré una cuenta ficticia, límites razonables y un servicio local o de pruebas autorizado. Esta medición actual cubre recursos públicos, no concurrencia de scrypt ni CRUD bajo carga.\n';
fs.writeFileSync(root+'08-resultados-y-comparaciones.md',text);
if(fs.existsSync(root+'resultados/lighthouse-resumen.json')){
  const r=JSON.parse(fs.readFileSync(root+'resultados/lighthouse-resumen.json','utf8'));
  const scores=Object.entries(r.categories).map(([k,v])=>`${k}: ${Math.round(v*100)}`).join(', ');
  fs.appendFileSync(root+'08-resultados-y-comparaciones.md','\n## Revisión posterior del navegador\n\nResolví CDP fuera del sandbox de la sesión sin cambiar políticas ni desactivar seguridad. Lighthouse '+r.lighthouseVersion+' produjo resultados locales reales: '+scores+'. Alcance: '+r.scope+'. Esta medición es distinta de la comparación HTTP anterior. Informes completos en artifacts/lighthouse/.\n');
}
console.log(text);
