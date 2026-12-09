# Render Free: despliegue manual de 2.1.2

**Estado actualizado:** el propietario informó despliegue Live del commit 897d92d y duración de 39.7 segundos (dato del panel reportado por él). Posteriormente se verificó /health 2.1.2 y se ejecutaron 14 comprobaciones HTTPS reales con datos ficticios, todas aprobadas. Ver [informe remoto](resultados/remote-qa-2.1.2.json) y [guía Release vigente](19-verificacion-remota-y-apk-release.md). Las referencias a health 2.1.1 y despliegue pendiente más abajo describen el estado previo, no el resultado final.

## Autorización y configuración confirmadas por el propietario

| Campo | Valor |
|---|---|
| Servicio existente | srv-dc95nbvlk1mc73dsvl6g |
| URL | https://sistema-inventario-javascript.onrender.com |
| Plan / región | Free / Virginia (US East) |
| Base de datos | /tmp/inventario.sqlite |
| Disco persistente | No |
| Shell / SSH | No disponibles |
| Auto-Deploy | Off; mantener Off |
| Rama conectada | proyecto-final-u3 |
| Rama de preparación | release/2.1.2 |
| Commit aprobado para desplegar | 897d92da7f3a4b72508e0aa372fd7c85a0061f36 |
| Versión esperada | 2.1.2 |

El propietario confirmó que usuarios y productos son exclusivamente de prueba y aceptó su posible pérdida por almacenamiento temporal. Autorizó este despliegue sin un respaldo completo remoto, sin contratar servicios y sin eliminar el servicio existente. No se ejecuta SQL para borrar datos ni se afirma que se conservarán a través de un redeploy.

La rama proyecto-final-u3 fue actualizada por fast-forward de 0a29584 a 897d92d y publicada en GitHub. No se usó force. release/2.1.2 conserva el mismo commit. No se incorporan cambios posteriores al artefacto aprobado para desplegar.

## Evidencias verificadas y pendientes

- [Actions del commit aprobado](https://github.com/JuanTroncoso15/sistema-inventario-javascript/actions/runs/48358007564): éxito en Linux y Windows; 33 pruebas aprobadas en desarrollo y 33 en producción simulada en cada sistema.
- [Actions al actualizar proyecto-final-u3](https://github.com/JuanTroncoso15/sistema-inventario-javascript/actions/runs/48361938462): éxito para el mismo commit 897d92d.
- Revisión de privacidad: sin coincidencias con los patrones comprobados, con archivos privados excluidos. No representa una garantía exhaustiva.
- Respaldo local de SQLite con integridad ok en artifacts/predeploy-2.1.2/. No es una copia del servidor de Render.
- Health previo al despliegue observado: HTTP 200, status ok, version 2.1.1. No equivale al resultado final.
- Despliegue manual: debe ejecutarlo el propietario en su panel autenticado; esta sesión no dispone de control del panel ni credenciales de Render.
- Health final 2.1.2: pendiente hasta consultar después del despliegue. No se declara Live por tener GitHub verde.

Última consulta previa al despliegue manual, 2026-12-09T17:30:18.001Z: HTTP 200, status ok, version 2.1.1. Ver [respuesta obtenida](resultados/prepublicacion/render-free-previo-manual.json). No se ha observado aún la activación de 2.1.2.

## Límites de almacenamiento y respaldo

Render Free usa un sistema de archivos efímero. Un SQLite en /tmp puede perderse al desplegar, reiniciar o cuando la instancia se suspende por inactividad. Render documenta suspensión tras 15 minutos sin tráfico y reactivación con posible espera. Cambiar /tmp por otra carpeta del mismo sistema efímero no vuelve persistente la base.

Free no dispone de disco persistente ni Shell/SSH. En este servicio no se puede acceder al archivo SQLite para ejecutar sqlite.backup, VACUUM INTO o SCP con las herramientas disponibles. No se realizó ni se simuló una copia completa remota; tampoco existe un snapshot de disco persistente de este servicio sin disco. Los procedimientos de Shell del documento 17 no aplican aquí.

La versión 2.1.1 permite GET /api/products para la cuenta autenticada, pero su botón de respaldo descarga únicamente el localStorage heredado. Por tanto, ese botón no acredita un respaldo de los productos actuales de SQLite. Una exportación manual de la respuesta API puede preservar productos por cuenta si siguen disponibles; no incluye otras cuentas, contraseñas/hash, sesiones, huellas de importación o el archivo SQLite completo. No se extrajeron datos de ninguna cuenta en esta sesión.

La versión 2.1.2 incorpora exportación de los productos actuales desde SQLite. Su JSON descargado vive fuera de Render y sirve para reimportar productos, no para restaurar usuarios ni sesiones. En una base vacía se requiere crear una cuenta e importar deliberadamente en ella; los IDs de producto pueden cambiar. La importación sigue limitada a 500 registros por lote, archivo 250 KB y cuerpo 256 KiB.

No se ofrece persistencia de producción ni recuperación garantizada bajo esta arquitectura Free. La demostración puede continuar con datos ficticios y exportaciones manuales; resolver persistencia duradera exige otra arquitectura de almacenamiento, fuera de este despliegue y sin contratar nada automáticamente. El número de versión correcto de health no demuestra conservación de datos.

## Despliegue paso a paso en el servicio existente

1. Abrir Render Dashboard y seleccionar el servicio cuyo ID termina en dsvl6g. No usar New ni crear otro servicio.
2. Confirmar Free, Virginia, Auto-Deploy Off y rama proyecto-final-u3. Conservar DB_PATH=/tmp/inventario.sqlite. No agregar discos ni modificar plan.
3. Revisar Node.js 24, HOST=0.0.0.0, NODE_ENV=production, COOKIE_SECURE=true y health check /health. No compartir otros valores secretos. Si hay discrepancias, resolverlas explícitamente antes de ejecutar el deploy; no copiar rutas /var/data del YAML de referencia.
4. Revisar el build command existente, que debe validar el proyecto y no borrar datos. Comando de referencia del commit: `node scripts/check-package.js && npm run check && npm test && npm run mobile:package`. Start command: `node server.js`. No compilar Android en Render ni instalar claves de firma en el servidor.
5. En Deploys abrir Manual Deploy → Deploy a specific commit.
6. Pegar el SHA completo 897d92da7f3a4b72508e0aa372fd7c85a0061f36, revisar que corresponde a la entrega 2.1.2 y pulsar Deploy Commit. Esta operación solo está autorizada sobre este servicio existente, sin cambio de plan.
7. Esperar Build successful y el estado Live. Un build verde por sí solo no demuestra que la nueva instancia esté atendiendo tráfico. Registrar deploy ID, commit y estado sin copiar secretos.
8. Si falla, conservar logs y estado real; no borrar/recrear el servicio o la base como solución. No afirmar que el deploy anterior conserva su SQLite efímero.
9. Abrir https://sistema-inventario-javascript.onrender.com/health y verificar HTTP 200, status ok y version 2.1.2. El uptime es variable. No copiar un JSON esperado como si fuera una respuesta obtenida.
10. Mantener Auto-Deploy Off. Si la instancia comienza vacía, usar una cuenta ficticia nueva y verificar CRUD, logout, reconexión y exportación; registrar la pérdida de datos de prueba si ocurrió. No afirmar restauración sin haber importado y comparado datos reales de esa prueba.

**No aplicar render.yaml como Blueprint:** el archivo del commit aprobado conserva una referencia Starter con disco /var/data y Auto-Deploy por CI. No describe el servicio Free confirmado y aplicarlo podría solicitar recursos que el propietario no autoriza. El despliegue manual debe conservar la configuración real del panel.

## Comprobación desde PowerShell

```powershell
$health = Invoke-RestMethod -Uri 'https://sistema-inventario-javascript.onrender.com/health'
$health
if ($health.status -ne 'ok' -or $health.version -ne '2.1.2') {
    throw 'El servidor todavía no acredita la entrega 2.1.2.'
}
```

Si aparece 2.1.1, el despliegue nuevo aún no se ha activado o se desplegó otro commit. Contrastar el SHA del deploy y esperar su resultado real. No reiniciar innecesariamente: también puede perder datos temporales.

## Capturas que debe recopilar el propietario

| ID | Momento | Evidencia |
|---|---|---|
| RFREE01 | Antes del deploy | ID de servicio, plan Free, Virginia, rama y Auto-Deploy Off |
| RFREE02 | Configuración | DB_PATH=/tmp/inventario.sqlite y ausencia de disco; ocultar otros secretos |
| RFREE03 | GitHub | proyecto-final-u3 y release/2.1.2 en 897d92d; Actions Linux/Windows exitosos |
| RFREE04 | Selección del deploy | Manual Deploy con SHA 897d92d seleccionado |
| RFREE05 | Resultado real | Deploy ID, SHA y estado Live; build/start sin secretos |
| RFREE06 | Health final | URL HTTPS y respuesta obtenida con status ok y version 2.1.2 |
| RFREE07 | Aplicación | Cuenta ficticia, CRUD y exportación actuales en teléfono |
| RFREE08 | Límites | Declaración académica de almacenamiento temporal y ausencia de respaldo completo remoto; no inventar captura de backup |

Las capturas posteriores al despliegue quedan pendientes hasta ejecutar y comprobar el paso correspondiente.

Fuentes oficiales consultadas: [limitaciones Free](https://render.com/docs/free), [despliegues manuales por SHA](https://render.com/docs/deploys#manual-deploys), [discos persistentes](https://render.com/docs/disks).
