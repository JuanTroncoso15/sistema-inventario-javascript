const fs = require('node:fs');
const path = require('node:path');
const dir = path.resolve('artifacts/mobile-pwa');
const allowed = new Set(['server.js','package.json','package-lock.json','README.md','src','scripts','docs','tests','INICIAR.txt']);
if (fs.existsSync(dir) && fs.readdirSync(dir).some(name => !allowed.has(name))) {
  throw new Error('El paquete de salida contiene archivos ajenos o datos de ejecución. Consérvalo como respaldo y usa una carpeta de salida limpia; no se borrará automáticamente.');
}
fs.mkdirSync(dir,{recursive:true});
for (const file of ['server.js','package.json','package-lock.json','README.md']) fs.copyFileSync(file,path.join(dir,file));
for (const folder of ['src','scripts','docs','tests']) fs.cpSync(folder,path.join(dir,folder),{recursive:true});
fs.writeFileSync(path.join(dir,'INICIAR.txt'),'Paquete PWA para Node.js 24. Ejecutar node server.js. Para instalar en un teléfono se requiere un origen HTTPS confiable y acceso al servidor. Ver docs/version-movil.md. No incluye datos, cuentas, sesiones ni certificados.\n');
console.log('Paquete PWA ejecutable preparado en artifacts/mobile-pwa. No es un APK ni prueba de instalación en un dispositivo.');
