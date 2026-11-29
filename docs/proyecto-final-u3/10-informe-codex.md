# Informe de trabajo local

Completé la implementación local y preparé las tres semanas. No he publicado, hecho push ni contratado servicios. La entrega pública sigue pendiente de autorización, validación remota, capturas y grabación.

## Cambios y archivos

Modifiqué server.js para health, uptime, métricas internas, logs sanitizados y caché estática de producción limitada. Modifiqué package.json y package-lock.json a la versión académica 1.0.0; agregué comandos de carga/navegador. Actualicé CI con smoke HTTP y README con enlaces U3.

Creé .env.example, render.yaml, CHANGELOG.md, tests/monitoring.test.js y scripts/load-local.js, smoke.js, compare-load.js y export-u3-pdf.js. No cambié el diseño ni archivos de src. No migré ni eliminé datos originales.

Creé los documentos 00 a 10 de docs/proyecto-final-u3, resultados reales en resultados/, espacio para capturas en evidencias/ y PDF textuales en pdf/. El documento 05 contiene guion inglés, tiempos, instrucciones de pantalla/cámara y traducción independiente. Los PDF conservan texto Markdown visible y paginación sencilla; los editables mantienen el formato completo.

## Resultados reales

- Inicial: 23 pruebas exitosas y sintaxis válida, antes de modificar la aplicación.
- Final: 25 pruebas exitosas, cero fallos; lockfile, sintaxis, smoke HTTP y paquete PWA correctos.
- Error controlado local: código 1; corrección: código 0, sin error intencional en rama final.
- Carga: 1500 solicitudes medidas por escenario, cero fallos en ambos; media 21.862 a 9.891 ms y promedio de p95 por ronda 34.027 a 14.723 ms.
- Son mediciones locales exploratorias, no garantía de rendimiento público ni medición visual.
- Chrome y Edge: CDP timeout: Page.enable. Sin puntuación Lighthouse inventada ni instalación física acreditada.

Conservo salidas en resultados/. El detalle de métricas y limitaciones está en 08; los estados por requisito están en 09. El historial real se consulta en resultados/git-final.txt, sin simular ocho commits nuevos de esta etapa.

## Ejecutar

```powershell
npm.cmd run check
npm.cmd test
node scripts/smoke.js
npm.cmd start
```

Abro http://localhost:8080 con Node 24. No necesito instalar dependencias. Para medir otra vez uso `node scripts/load-local.js artifacts/nueva-medicion.json`; no sobrescribo los JSON de evidencia. Para regenerar comparación uso `node scripts/compare-load.js`; para PDF `node scripts/export-u3-pdf.js`.

## Acciones manuales y autorización necesaria

Debo completar nombre, universidad, docente y grupo; revisar el documento y ensayar el video. La lista exacta de 18 grupos de capturas está en 06. Debo autorizar push de rama/etiqueta, prueba remota de fallo y corrección y publicación Render con costo de servicio/disco revisado. No presupongo esa autorización.

Después de publicar debo verificar URL, cookies, registro/login, CRUD, búsquedas, estadísticas, aislamiento, persistencia tras reinicio y PWA instalada. Solo entonces realizaré un cambio real a 1.0.1 y comprobaré el nuevo despliegue. Debo crear UptimeRobot en mi cuenta, esperar historial y completar DevTools/Lighthouse manuales. El manual 07 explica cada paso y recuperación sin borrar datos.

## Respaldos locales privados

artifacts/respaldo-antes-u3.bundle, artifacts/respaldo-data-u3/data/ y snapshot-consistente.sqlite dentro de esa misma carpeta. Están ignorados por Git. Conservaré estos archivos en privado: contienen historia o datos reales, no son material para publicar.

## Commits

El primer commit nuevo es b450904: preparación de liberación, health, monitoreo y caché. Los commits posteriores de CI y documentación figuran en resultados/git-final.txt. La etiqueta local v1.0.0-u3 corresponde a la preparación final, sin release pública.
