# Publicación y despliegue 2.1.2

**Actualización de autorización:** el propietario confirmó Render Free, DB_PATH=/tmp/inventario.sqlite, sin disco/Shell/SSH y Auto-Deploy Off. Aceptó la posible pérdida de usuarios/productos exclusivamente ficticios y autorizó desplegar exactamente 897d92d sin respaldo remoto completo. Esta decisión sustituye la condición previa de respaldo para esta demostración. Ver [procedimiento Free vigente](18-render-free-despliegue-manual.md). Las instrucciones Shell de abajo son históricas y no pueden ejecutarse en este servicio Free.

El propietario autorizó commits, actualización de GitHub y despliegue del servicio existente, con respaldo previo, conservación de datos y sin contratar servicios. No se crean ni amplían planes/discos. Este documento registra preparación y condiciones; no declara un despliegue exitoso sin evidencia.

## Estado al iniciar

- URL confirmada: https://sistema-inventario-javascript.onrender.com.
- Comprobación previa: HTTP 200; /health declara 2.1.1. La versión local es 2.1.2.
- Rama configurada en render.yaml: proyecto-final-u3. Hay que contrastarla con Settings del servicio real.
- GitHub autenticado en el almacén de credenciales del sistema; el sandbox no puede usar esa credencial. No se copiaron tokens al repositorio.
- Respaldo **local** creado en artifacts/predeploy-2.1.2/inventario-local.sqlite, con integridad ok y manifiesto privado. No representa la base remota.
- Esquema de tablas compatible con 2.1.1: sin DROP, borrado de registros ni reconstrucción de la base para actualizar.
- Validación prepublicación: 33/33 pruebas en desarrollo y 33/33 en producción simulada; sintaxis, privacidad, lockfile, smoke y empaquetado aprobados. Evidencia en resultados/prepublicacion/. Una consulta externa falló y se conservó el resultado; la repetición real fue exitosa. Esto no es un fallo de la suite determinista.
- El usuario informó APK Debug instalado y pruebas manuales en Motorola Edge 50 Fusion; metadata local confirma 2.1.2-debug, versionCode 20102. No equivale a verificar un Release firmado.

## Orden de publicación

1. Revisar cambios, exclusiones, claves y pruebas. CI ejecuta suite en desarrollo y producción (proxy HTTPS simulado), además de sintaxis, lockfile, smoke y empaquetado PWA.
2. Publicar una rama nueva release/2.1.2 para obtener Actions sin actualizar proyecto-final-u3. No conectar esta rama a Render.
3. Confirmar en Render servicio, rama, plan actual, disco, DB_PATH, Node 24, HOST 0.0.0.0, NODE_ENV production y COOKIE_SECURE true. No mostrar valores de otros secretos.
4. Desactivar temporalmente Auto-Deploy y completar un respaldo remoto consistente, verificado y descargado fuera del servicio. No basta con copiar el SQLite principal mientras WAL tiene escrituras.
5. Solo después del respaldo y CI exitoso, actualizar proyecto-final-u3 sin force y desplegar el commit exacto en el servicio existente. No recrear disco ni cambiar DB_PATH.
6. Comprobar estado live, commit, /health 2.1.2, cookies/CSRF y acceso a datos existentes. No borrar datos para probar. Las pruebas de escritura remotas deben usar una cuenta ficticia separada y no afectar otras cuentas.
7. Registrar resultado, enlace Actions, deploy/commit y verificación de persistencia. Rehabilitar Auto-Deploy únicamente cuando corresponda y después de revisar su configuración anterior.

## Respaldo remoto previo

No se ha demostrado acceso a Shell/SSH ni a un disco persistente. El responsable debe confirmar ambos antes de usar estas instrucciones. Si el servicio usa almacenamiento efímero, detener la publicación de la rama desplegada: un redeploy puede perder SQLite. No contratar un disco para resolverlo sin autorización de costos.

Con acceso Shell del **servicio en ejecución**, el respaldo puede realizarse con Node 24 y su API sqlite.backup. No ejecutar el respaldo en build/pre-deploy, que no acceden al disco del servicio.

```bash
node <<'NODE'
const fs=require('node:fs'),path=require('node:path');
const {DatabaseSync,backup}=require('node:sqlite');
const {createHash}=require('node:crypto');
(async()=>{
  if(!process.env.DB_PATH)throw Error('Confirmar DB_PATH real antes de respaldar');
  const source=fs.realpathSync(process.env.DB_PATH);
  const dir=path.join(path.dirname(source),'backups');
  fs.mkdirSync(dir,{recursive:true,mode:0o700});
  const target=path.join(dir,'predeploy-2.1.2-'+Date.now()+'.sqlite');
  fs.closeSync(fs.openSync(target,'wx',0o600));
  const db=new DatabaseSync(source,{readOnly:true});
  try{await backup(db,target);}finally{db.close();}
  const copy=new DatabaseSync(target,{readOnly:true});
  const checks=copy.prepare('PRAGMA integrity_check').all();copy.close();
  if(checks.length!==1||checks[0].integrity_check!=='ok')throw Error('Integridad no aprobada');
  const sha256=createHash('sha256').update(fs.readFileSync(target)).digest('hex');
  console.log(JSON.stringify({backup:target,integrity:'ok',sha256}));
})().catch(()=>{console.error('No se completó el respaldo. No desplegar.');process.exitCode=1;});
NODE
```

Descargar esa copia mediante SSH/SCP a una carpeta privada local, no al repositorio. Usar la dirección SSH exacta proporcionada por Render; no desactivar comprobación de host. Verificar SHA-256 e integrity_check sobre la copia descargada. Conservar registro privado del respaldo. El archivo contiene cuentas, hashes y sesiones: no adjuntarlo como evidencia pública. La exportación de productos de una cuenta no sustituye el respaldo de todas las cuentas.

Referencia de procedimiento local: `node scripts/backup-db.js RUTA_ORIGEN RUTA_NUEVA_RESPALDO`. La herramienta abre fuente de solo lectura, usa copia consistente con WAL y rechaza sobrescribir destinos existentes. Está probada con datos ficticios.

## Capturas para la entrega

| ID | Momento | Contenido permitido |
|---|---|---|
| PUB01 | Antes de publicar | 33 pruebas, desarrollo/producción y comprobación de privacidad aprobadas |
| PUB02 | Antes del despliegue | Commit local y rama release/2.1.2; sin rutas privadas |
| PUB03 | Actions | URL del run, SHA y jobs Linux/Windows verdes |
| PUB04 | Configuración Render | Servicio existente, rama y disco persistente; solo variables no secretas |
| PUB05 | Respaldo remoto | Integridad ok, fecha y checksum; no contenido de la base ni usuarios |
| PUB06 | Despliegue | Commit exacto y estado live/succeeded; ocultar información privada de logs |
| PUB07 | Health final | URL HTTPS y JSON con status ok, version 2.1.2 |
| PUB08 | Persistencia | Registros preexistentes confirmados antes/después, usando datos ficticios o censurando información real |
| PUB09 | Teléfono | Aplicación conectada al servidor final, CRUD y logout/reconexión con cuenta ficticia |

No simular capturas de pasos pendientes. Las instantáneas automáticas de disco no sustituyen por sí solas un respaldo consistente de SQLite.

Fuentes oficiales: [discos persistentes](https://render.com/docs/disks), [despliegues](https://render.com/docs/deploys), [Shell/SSH](https://render.com/docs/ssh), [API de backup Node 24](https://nodejs.org/download/release/v24.20.0/docs/api/sqlite.html).
