# Informe de trabajo local actualizado

Retomé proyecto-final-u3 sin cambios locales y conservé los cuatro commits anteriores. La revisión anterior se realizó sin push. En esta continuación publiqué las dos ramas autorizadas y validé CI remoto; no publiqué servicios, contraté plataformas ni borré información.

## Cambios realizados

Conservé servidor, autenticación, CRUD, búsquedas, estadísticas, SQLite y diseño. Agregué scripts/check-publication.js para revisar archivos e historia Git y scripts/validate.js para ejecutar la misma validación local y remota, con salida fallida ante errores y logs saneados. Reforcé ignore de respaldos y GitHub Actions: permisos mínimos, checkout sin credenciales persistentes, historial completo, límite de tiempo y conservación de evidencia ante fallos.

Actualicé package/lock a producto 2.1.0, continuación compatible de 2.0.0. Los hitos académicos 1.0.0/1.0.1 se documentan como equivalentes a producto 2.1.0/futuro 2.1.1. Debo confirmar ese mapeo con el profesor; no publico etiquetas antiguas ni altero su historia.

Creé scripts/chrome-session.js y run-lighthouse.js, y sustituí el exportador PDF por impresión Chrome de HTML maquetado. Lighthouse está instalado solo en artifacts/qa-tools, fuera de las dependencias del producto. Los PDF tienen A4, márgenes, encabezados, tablas y numeración. Conservo los anteriores en artifacts/pdf-anteriores-*. Los documentos editables, el guion y los estados están actualizados; 11-revision-y-publicacion.md contiene todos los comandos pendientes de autorización.

## Resultados reales

- Suite repetida: 25 pruebas, 25 exitosas, cero fallos.
- Publicación privada, lockfile, sintaxis, arranque HTTP, recursos PWA y paquete: correctos en resultados/revision-final/.
- Chrome real: registro, migración, CRUD, búsqueda, Frankfurter, manifiesto, service worker, shell offline y recuperación: exitosos; resultados/navegador-exitoso.json y tres capturas ficticias en evidencias/.
- Lighthouse 13.6.0: rendimiento 100, accesibilidad 100, buenas prácticas 96 y SEO 90. FCP/LCP 1251.511 ms, TBT 0 y CLS 0.000949. Una ejecución móvil simulada de la pantalla pública local; sin garantía de rendimiento remoto.
- Conservo la comparación HTTP anterior: 1500 solicitudes por escenario sin fallos; latencia media 21.862 a 9.891 ms. No mezclo esos tiempos con Lighthouse.
- Prueba CI local: commit 56dd46f falla en sintaxis con código 1; 0e3d481 corrige y pasa toda la validación con código 0. Rama final sin error deliberado.
- Revisión Git sin bases privadas, respaldos, .env real ni patrones conocidos de tokens. No es una garantía exhaustiva de ausencia de secretos.

## Commits y alcance académico

Los cuatro originales fueron b450904, 44ebacf, 33fcd74 y fb1c50f. La continuación agregó 0a49569 (protección de publicación), 25822c9 (CI reproducible), 43b8809 (versiones), d523643 (navegador/Lighthouse), 3c9656d (PDF) y 87e0861 (acciones oficiales fijadas por SHA), además del commit final de documentación/evidencias. El listado actualizado está en resultados/git-revision.txt.

U3 supera ocho commits significativos. Algunos pertenecen a liberación o monitoreo; no afirmo ocho retrospectivos durante una primera semana calendario. Debo pedir al profesor validar la distribución real, sin fabricar cambios ni alterar fechas.

## Ejecutar y publicar

Para verificar uso node scripts/validate.js. Para arrancar uso npm.cmd start y abro http://localhost:8080 con Node 24. No necesito npm install para ejecutar el producto. Para navegador/PDF uso una terminal normal que permita crear procesos Chrome sin desactivar su seguridad.

Antes de publicar debo autorizar los comandos de 11: push de proyecto-final-u3, envío del commit fallido de prueba-error-u3, espera y captura del run, y después envío de la corrección. No usaré force-push ni push --tags. La etiqueta v2.1.0 solo se enviaría con autorización expresa adicional.

Saneé las rutas locales en los logs actuales y conservé originales privados en artifacts/evidencias-originales-*. El historial previo conserva rutas locales y autoría Git. Publicarlo implica exponer esos metadatos; debo aceptarlo expresamente o autorizar una revisión de historia separada. No reescribí commits para ocultarlos.

## Pendientes

Ya completé publicación GitHub, runs remotos y sus URLs. Faltan aceptación académica de versiones/distribución de commits, datos propios de portada, despliegue Render y costos aprobados, HTTPS/persistencia públicos, actualización real 2.1.1, UptimeRobot, PWA instalada en teléfono y grabación. La lista exacta de capturas está en 06, el manual en 07 y los estados en 09. No he presentado preparación local como publicación exitosa.

## Evidencias remotas confirmadas

La publicación de GitHub y el envío secuencial de fallo/corrección fueron autorizados y ejecutados. No autoricé ni realicé despliegue público, pagos o publicación de etiquetas.

| Ejecución | ID | Commit | Linux | Windows | Enlace |
|---|---|---|---|---|---|
| Publicación inicial | 46235516728 | 8b66850 | success | success | [Abrir ejecución](https://github.com/JuanTroncoso15/sistema-inventario-javascript/actions/runs/46235516728) |
| Error controlado | 46235599602 | 56dd46f | failure | failure | [Abrir ejecución](https://github.com/JuanTroncoso15/sistema-inventario-javascript/actions/runs/46235599602) |
| Corrección | 46235687787 | 0e3d481 | success | success | [Abrir ejecución](https://github.com/JuanTroncoso15/sistema-inventario-javascript/actions/runs/46235687787) |

Ver 12-resultados-github-actions.md para los nueve nombres de capturas, URLs de cada job y ubicación de los artefactos descargados.
