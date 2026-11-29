# Revisión final y comandos de publicación (ejecutados con autorización)

## Estado comprobado

Retomé proyecto-final-u3 desde fb1c50f sin cambios locales. Revisé los cuatro commits originales y conservé todo el historial. Repetí la suite: 25 pruebas exitosas. El mismo ejecutor local y de CI valida publicación, lockfile, sintaxis, pruebas, servidor HTTP y paquete PWA. Sus resultados están en resultados/revision-final/.

El servidor arranca en una instancia temporal propia con SQLite en memoria. Las pruebas comprueban autenticación, CSRF, aislamiento, CRUD, búsquedas, estadísticas, persistencia tras reinicio y PWA. Chrome ejecutó además la demostración real y generó tres capturas actuales en evidencias/. La consulta externa a Frankfurter también funcionó. No utilicé datos de usuarios reales.

## Commits y requisito del profesor

Los cuatro commits anteriores son b450904 (health, monitoreo y caché), 44ebacf (smoke CI), 33fcd74 (documentación/evidencias) y fb1c50f (integridad de PDF). Ninguno se reescribió. Agregué mejoras concretas: revisión de publicación, CI reproducible y restringido, numeración coherente, herramientas de navegador y maquetación PDF. El historial U3 ya supera ocho commits significativos; el listado actualizado está en resultados/git-revision.txt.

No puedo convertir retrospectivamente estos cambios en ocho commits realizados durante una primera semana calendario. Además, algunos corresponden a liberación y monitoreo. Si el profesor exige ocho commits estrictamente de la primera etapa de CI, debo presentar el mapeo real y pedir que valide su alcance. No fabricar cambios, fechas o commits vacíos es parte de la evidencia. El número de commits U3 y la aceptación académica de su distribución son dos comprobaciones diferentes.

## Protección de información

Revisé archivos versionados, blobs históricos y reglas ignore con scripts/check-publication.js. No detecté bases privadas, respaldos, .env real, claves privadas ni patrones conocidos de tokens en lo versionado. .env.example contiene únicamente configuración de ejemplo. Los perfiles de navegador, dependencias de Lighthouse, bases y respaldos quedan en artifacts/data ignorados. Las capturas actuales usan una cuenta ficticia.

Normalicé los logs públicos actuales a UTF-8 y sustituí rutas del equipo por <PROYECTO>. Conservé los originales en artifacts/evidencias-originales-*. Los commits antiguos mantienen rutas locales en algunas evidencias y los metadatos normales de autor de Git. No los reescribí. Antes de publicar debo aceptar expresamente esos metadatos históricos o autorizar por separado una revisión de historial; limpiar el archivo actual no elimina sus versiones anteriores. El escáner de patrones conocidos no garantiza detectar todos los secretos posibles.

## Versiones sin retroceso

Adopté versión de producto 2.1.0 porque continúa 2.0.0 con mejoras compatibles. Package, lockfile y health coinciden. Preparé una etiqueta local v2.1.0 al finalizar, sin publicar. Consulté las referencias públicas del repositorio: en esa consulta no existían etiquetas ni ramas U3 remotas.

Mantengo 1.0.0 y 1.0.1 como nombres de hitos académicos: liberación inicial y actualización. Corresponden al producto 2.1.0 y a una futura actualización real 2.1.1. Debo confirmar con el profesor esta equivalencia si exige esas cifras literalmente en la app. La antigua etiqueta local v1.0.0-u3 se conserva como referencia histórica y no debe enviarse. No usaré git push --tags.

## GitHub Actions revisado

El workflow responde a push, pull_request y workflow_dispatch; usa Node 24 en Linux y Windows, lectura mínima del repositorio, checkout con historial completo y sin credenciales persistentes, límite de diez minutos y cancelación de ejecuciones anteriores de la misma referencia. Conserva los logs incluso ante fallo y el paquete PWA solo cuando la validación pasa. No usa secretos ni llama a plataformas de despliegue.

La revisión es local; la aceptación por GitHub y ejecución Linux siguen pendientes de push. Me basé en la [sintaxis oficial](https://docs.github.com/en/actions/reference/workflows-and-actions/workflow-syntax) y en [permisos mínimos](https://docs.github.com/en/actions/tutorials/authenticate-with-github_token).

Fijé acciones oficiales por SHA completo: checkout v7.0.1, setup-node v7.1.0 y upload-artifact v7.0.2, comprobados contra sus etiquetas públicas. Sus archivos action.yml declaran Node 24: [checkout](https://raw.githubusercontent.com/actions/checkout/v7.0.1/action.yml), [setup-node](https://raw.githubusercontent.com/actions/setup-node/v7.1.0/action.yml), [artefactos](https://raw.githubusercontent.com/actions/upload-artifact/v7.0.2/action.yml). Desactivé caché de paquetes porque el producto no tiene dependencias. La rama de prueba conserva el workflow de su instantánea anterior; ambos commits controlados usan la misma configuración entre sí y el mismo ejecutor de validación.

## Rama de error lista para dos ejecuciones

Actualicé prueba-error-u3 por fast-forward, sin alterar sus commits anteriores. Preparé estos dos commits locales consecutivos:

| Estado | SHA | Resultado local del ejecutor CI |
|---|---|---|
| Error deliberado en scripts/smoke.js | 56dd46f0b4647246cc59d007fcef4eae1fdf1434 | Código 1 en sintaxis |
| Corrección exacta del archivo | 0e3d481edb1b2927038ee807d4ba3ccf15067e77 | Código 0; 25 pruebas y paquete correctos |

La punta de prueba-error-u3 está corregida. No integré esos commits a proyecto-final-u3. Los logs locales están en resultados/ci-control/. Para obtener dos runs remotos debo enviar primero el commit fallido, esperar su resultado y después enviar la corrección. Enviar solo la punta corregida no genera una ejecución del commit fallido.

## Comandos exactos — ejecutar solo después de autorizar

Desde PowerShell, en la raíz, verifico que el árbol esté limpio y ejecuto:

```powershell
git switch proyecto-final-u3
git status --short
node scripts/validate.js
gh auth status
git push --set-upstream origin proyecto-final-u3
```

Si GitHub CLI no tiene sesión debo autenticarme mediante `gh auth login` en mi equipo; no compartiré el token en este chat. El push dispara CI automáticamente. Para localizar cada run sin confundir un resultado anterior, uso esta función de espera acotada:

```powershell
function Get-CiRunId([string]$Branch, [string]$Sha) {
  for ($attempt = 0; $attempt -lt 12; $attempt++) {
    $runId = gh run list --repo JuanTroncoso15/sistema-inventario-javascript --workflow ci.yml --branch $Branch --commit $Sha --limit 1 --json databaseId --jq '.[0].databaseId'
    if ($LASTEXITCODE -ne 0) { throw 'No pude consultar Actions.' }
    if ($runId -and $runId -ne 'null') { return $runId }
    Start-Sleep -Seconds 5
  }
  throw 'Run no encontrado todavía; revisar Actions y volver a consultar.'
}
$shaFinal = (git rev-parse proyecto-final-u3).Trim()
$runFinal = Get-CiRunId 'proyecto-final-u3' $shaFinal
gh run watch $runFinal --exit-status --repo JuanTroncoso15/sistema-inventario-javascript
if ($LASTEXITCODE -ne 0) { throw 'CI final no pasó; no publicar servicios.' }
```

Para la prueba negativa autorizada:

```powershell
$shaError = '56dd46f0b4647246cc59d007fcef4eae1fdf1434'
git push origin "${shaError}:refs/heads/prueba-error-u3"
if ($LASTEXITCODE -ne 0) { throw 'Push rechazado; no usar force.' }
$runError = Get-CiRunId 'prueba-error-u3' $shaError
gh run watch $runError --exit-status --repo JuanTroncoso15/sistema-inventario-javascript
# Aquí espero código 1. Reviso que el motivo sea el SyntaxError controlado.
gh run view $runError --log-failed --repo JuanTroncoso15/sistema-inventario-javascript
```

Solo después de comprobar y capturar ese fallo envío la corrección:

```powershell
$shaCorregido = '0e3d481edb1b2927038ee807d4ba3ccf15067e77'
git push origin "${shaCorregido}:refs/heads/prueba-error-u3"
if ($LASTEXITCODE -ne 0) { throw 'Push rechazado; revisar sin force.' }
$runCorregido = Get-CiRunId 'prueba-error-u3' $shaCorregido
gh run watch $runCorregido --exit-status --repo JuanTroncoso15/sistema-inventario-javascript
if ($LASTEXITCODE -ne 0) { throw 'La corrección no pasó CI.' }
gh run download $runCorregido --repo JuanTroncoso15/sistema-inventario-javascript --dir artifacts/actions-corregido
```

No hay force-push, fusión con main, publicación Render ni cobros en estos pasos. La etiqueta v2.1.0 se enviaría únicamente si también se autoriza expresamente: `git push origin refs/tags/v2.1.0`.

## Chrome, DevTools y Lighthouse

El mismo script que agotaba Page.enable pasó al ejecutarlo fuera del sandbox de la sesión. Esto es evidencia de que el aislamiento del proceso intervenía; no cambié políticas de ejecución, firewall, antivirus ni opciones de seguridad de Chrome. No utilicé --no-sandbox.

Instalé Lighthouse 13.6.0 exclusivamente en artifacts/qa-tools, con scripts de instalación deshabilitados. La aplicación sigue sin dependencias externas. Para repetir:

```powershell
npm.cmd install --prefix artifacts/qa-tools --no-save --package-lock=false --ignore-scripts lighthouse@13.6.0
node scripts/browser-check.js
node scripts/run-lighthouse.js
node scripts/export-u3-pdf.js
```

En esta sesión los procesos Chrome necesitan ejecución fuera del aislamiento de la herramienta; en una terminal normal del usuario no debo desactivar seguridad. Los scripts usan perfiles temporales y datos ficticios. Lighthouse auditó una vez la pantalla pública local con móvil simulado: rendimiento 100, accesibilidad 100, buenas prácticas 96, SEO 90; FCP/LCP 1251.511 ms, TBT 0 y CLS 0.000949. No es una certificación ni una prueba de CRUD autenticado o de servidor público.

Los informes completos están en artifacts/lighthouse/inventario.report.html y .json; el resumen publicable en resultados/lighthouse-resumen.json. Las oportunidades observadas son ausencia de meta description, favicon 404 y el 401 esperado de consulta de sesión sin autenticar que afecta la auditoría de consola. No cambié la semántica de autenticación para mejorar artificialmente una puntuación.

Los PDF ahora tienen A4, márgenes, encabezados, tablas, tipografía proporcional y páginas numeradas. Los Markdown siguen editables; los anteriores se guardaron en artifacts/pdf-anteriores-*. Revisé visualmente la vista HTML de la tabla y comprobé la generación/páginas con Chrome. Falta completar datos de portada propios.

## Pendientes reales

Los pushes descritos y metadatos históricos ya fueron autorizados; conservé URLs y artefactos reales de Actions. Los comandos anteriores se conservan como procedimiento y registro, sin repetir envíos innecesariamente. Render, costos, HTTPS público, persistencia pública, actualización real 2.1.1, UptimeRobot, PWA física y grabación siguen pendientes y requieren sus propias autorizaciones o acciones manuales. No ejecuté ninguno de esos pasos externos.

## Evidencias remotas confirmadas

La publicación de GitHub y el envío secuencial de fallo/corrección fueron autorizados y ejecutados. No autoricé ni realicé despliegue público, pagos o publicación de etiquetas.

| Ejecución | ID | Commit | Linux | Windows | Enlace |
|---|---|---|---|---|---|
| Publicación inicial | 46235516728 | 8b66850 | success | success | [Abrir ejecución](https://github.com/JuanTroncoso15/sistema-inventario-javascript/actions/runs/46235516728) |
| Error controlado | 46235599602 | 56dd46f | failure | failure | [Abrir ejecución](https://github.com/JuanTroncoso15/sistema-inventario-javascript/actions/runs/46235599602) |
| Corrección | 46235687787 | 0e3d481 | success | success | [Abrir ejecución](https://github.com/JuanTroncoso15/sistema-inventario-javascript/actions/runs/46235687787) |

Ver 12-resultados-github-actions.md para los nueve nombres de capturas, URLs de cada job y ubicación de los artefactos descargados.
