# Manual de ejecución y publicación

## Windows local

Uso Node 24 y PowerShell en la raíz:

```powershell
node --version
node scripts/check-package.js
npm.cmd run check
npm.cmd test
node scripts/smoke.js
npm.cmd start
```

Abro http://localhost:8080 y registro una cuenta con contraseña de 12 a 128 caracteres. No hay credenciales predeterminadas. Detengo con Ctrl+C. No necesito npm install. Opcional: copio .env.example a .env y ejecuto `node --env-file=.env server.js`. No publico .env ni data.

## Respaldo y recuperación

Detengo los procesos que usen la base y copio data completa a una carpeta privada. Con WAL activo una copia aislada del archivo principal no garantiza consistencia: para respaldo online uso backup de SQLite o VACUUM INTO. Para restaurar detengo el servicio, conservo otro respaldo del estado actual y restauro en una carpeta nueva indicada por DB_PATH. No mezclo la base con WAL/SHM de otra instantánea. Compruebo login y productos. No borro datos para reparar un despliegue.

## Publicación: requiere autorización

1. Reviso diff, documentos y resultados. Acuerdo numeración porque la base anterior decía 2.0.0. Autorizo push de proyecto-final-u3 y etiqueta v2.1.0; no se han enviado.
2. Compruebo Actions en Windows/Linux. Para la prueba negativa autorizo una rama separada, commit con error temporal y commit corrector. No integro ese fallo a producción.
3. Conecto GitHub en mi cuenta Render y creo un Blueprint usando render.yaml. Reviso y autorizo costo de starter y disco 1 GiB antes de confirmar; crear el servicio ya puede desplegarlo.
4. Verifico Node 24.21.0, HOST=0.0.0.0, NODE_ENV=production, COOKIE_SECURE=true, DB_PATH=/var/data/inventario.sqlite. Render asigna PORT y termina HTTPS; no configuro certificados locales.
5. Compruebo una sola instancia, disco /var/data, healthCheckPath /health y Auto-Deploy = After CI Checks Pass. No fuerzo deploy si falla CI. El build repite validaciones.
6. Abro la URL HTTPS y /health; pruebo registro/login, CRUD, búsqueda, estadísticas, cookies HttpOnly/Secure/SameSite y logout con datos ficticios.
7. Creo un producto testigo y verifico que sobreviva al reinicio y siguiente despliegue. Otra cuenta no debe verlo. Instalo PWA, pruebo shell offline y mensaje de API desconectada.
8. Guardo URL y capturas de 06 sin secretos.

Render permite Node 24 y despliegue condicionado a CI. SQLite requiere [disco persistente](https://render.com/docs/disks) de pago y tiene interrupciones en deploy. El plan gratuito sin disco no conserva la base. Consulto [Node](https://render.com/docs/node-version), [Blueprint](https://render.com/docs/blueprint-spec), [deploy](https://render.com/docs/deploys) y [precios](https://render.com/pricing) antes de activar.

## Actualización real 2.1.1 (hito académico 1.0.1)

Después de validar producto 2.1.0 hago un cambio visible útil, actualizo package y lock a 2.1.1, agrego CHANGELOG y cambio CACHE en src/sw.js para renovar JS/CSS instalados. Ejecuto las validaciones y respaldo la base. Registro un commit significativo, publico con autorización y compruebo CI, deploy, versión en /health, cambio visible y producto testigo. La preparación local no demuestra esa actualización pública.

## UptimeRobot y recuperación

Creo un monitor HTTPS GET de /health, reviso frecuencia/costo del plan, configuro mi destinatario y espero historial real. Una prueba de caída solo se realiza en entorno autorizado. Reviso logs de Render por 5xx, 401/403 repetidos y duración elevada. Los contadores internos reinician; uso logs e historial externo para tendencias.

Si falla CI corrijo con un nuevo commit. Si falla producción reviso health/logs y vuelvo al commit estable mediante el proveedor, verificando compatibilidad de datos. Esta entrega no incluye migraciones. No restauro indiscriminadamente snapshots de disco ni elimino la base.

## Revisión vigente

Uso producto 2.1.0 para continuar 2.0.0. Los hitos académicos 1.0.0/1.0.1 corresponden a producto 2.1.0/2.1.1; confirmaré la equivalencia con mi profesor. No enviaré la antigua etiqueta v1.0.0-u3. Los comandos exactos de push y espera de Actions están en 11-revision-y-publicacion.md. Ya ejecuté los envíos GitHub autorizados; conservé resultados reales en el documento 12. Render, pagos y etiquetas siguen sin autorización.

## Evidencias remotas confirmadas

La publicación de GitHub y el envío secuencial de fallo/corrección fueron autorizados y ejecutados. No autoricé ni realicé despliegue público, pagos o publicación de etiquetas.

| Ejecución | ID | Commit | Linux | Windows | Enlace |
|---|---|---|---|---|---|
| Publicación inicial | 46235516728 | 8b66850 | success | success | [Abrir ejecución](https://github.com/JuanTroncoso15/sistema-inventario-javascript/actions/runs/46235516728) |
| Error controlado | 46235599602 | 56dd46f | failure | failure | [Abrir ejecución](https://github.com/JuanTroncoso15/sistema-inventario-javascript/actions/runs/46235599602) |
| Corrección | 46235687787 | 0e3d481 | success | success | [Abrir ejecución](https://github.com/JuanTroncoso15/sistema-inventario-javascript/actions/runs/46235687787) |

Ver 12-resultados-github-actions.md para los nueve nombres de capturas, URLs de cada job y ubicación de los artefactos descargados.
