# Resultados reales de GitHub Actions

Publiqué únicamente las ramas autorizadas en el repositorio existente. Conservé main, ramas y etiquetas; no usé force-push ni desplegué servicios. Volví a revisar archivos privados antes del primer envío y antes de publicar estas evidencias.

| Ejecución | ID | Commit | Linux | Windows | Enlace |
|---|---|---|---|---|---|
| Publicación inicial | 46235516728 | 8b66850 | success | success | [Abrir ejecución](https://github.com/JuanTroncoso15/sistema-inventario-javascript/actions/runs/46235516728) |
| Error controlado | 46235599602 | 56dd46f | failure | failure | [Abrir ejecución](https://github.com/JuanTroncoso15/sistema-inventario-javascript/actions/runs/46235599602) |
| Corrección | 46235687787 | 0e3d481 | success | success | [Abrir ejecución](https://github.com/JuanTroncoso15/sistema-inventario-javascript/actions/runs/46235687787) |

## Secuencia y resultados comprobados

Primero esperé el éxito de proyecto-final-u3 en Linux y Windows. Después envié 56dd46f y esperé que ambos jobs terminaran en failure. Revisé los artefactos: publicación y lockfile pasaron; sintaxis devolvió 1 exactamente por `const falloIntegracionControlado = ;` en scripts/smoke.js. Las pruebas no se ejecutaron después de ese fallo, como corresponde. Solo entonces envié 0e3d481. Su ejecución terminó en success en ambos sistemas, con 25 pruebas exitosas por sistema, cero fallos, smoke HTTP y paquete PWA correctos.

Los tres runs utilizaron Node v24.22.3. Los warnings sobre acciones Node 20 corresponden al workflow histórico de la rama de prueba; el runner las ejecutó con Node 24 y no causaron el fallo. La rama final ya usa acciones oficiales Node 24 fijadas por SHA. No cambié los commits controlados solicitados.

## Evidencias guardadas

En resultados/github-actions/inicial/, fallo/ y correccion/ guardé run.json con IDs, commits, estado, pasos y URLs de jobs; artifacts.json con identificadores y caducidad; y validation.json/validation.txt descargados de cada sistema. Los logs completos y las descargas originales están en artifacts/actions/ID/ y quedan fuera de Git. Guardé estas copias porque los artefactos alojados en Actions caducan. No son resultados simulados.

## Capturas exactas que debo tomar en GitHub

Guardaré los PNG en evidencias/. En cada captura mostraré URL, nombre de rama, commit y resultado.

| Archivo | Pantalla y contenido | Enlace directo |
|---|---|---|
| github-inicial-resumen.png | Resumen del run 46235516728, rama y ambos jobs success | [Resumen](https://github.com/JuanTroncoso15/sistema-inventario-javascript/actions/runs/46235516728) |
| github-inicial-ubuntu.png | Job ubuntu: abrir Validar publicación, lockfile, sintaxis, pruebas, HTTP y PWA; mostrar resumen de 25 pruebas y validación exitosa | [Job](https://github.com/JuanTroncoso15/sistema-inventario-javascript/actions/runs/46235516728/job/141260550957) |
| github-inicial-windows.png | Job windows: abrir Validar publicación, lockfile, sintaxis, pruebas, HTTP y PWA; mostrar resumen de 25 pruebas y validación exitosa | [Job](https://github.com/JuanTroncoso15/sistema-inventario-javascript/actions/runs/46235516728/job/141260551201) |
| github-fallo-resumen.png | Resumen del run 46235599602, rama y ambos jobs failure | [Resumen](https://github.com/JuanTroncoso15/sistema-inventario-javascript/actions/runs/46235599602) |
| github-fallo-ubuntu.png | Job ubuntu: abrir Validar publicación, lockfile, sintaxis, pruebas, HTTP y PWA; mostrar SyntaxError y código 1 | [Job](https://github.com/JuanTroncoso15/sistema-inventario-javascript/actions/runs/46235599602/job/141260811431) |
| github-fallo-windows.png | Job windows: abrir Validar publicación, lockfile, sintaxis, pruebas, HTTP y PWA; mostrar SyntaxError y código 1 | [Job](https://github.com/JuanTroncoso15/sistema-inventario-javascript/actions/runs/46235599602/job/141260811639) |
| github-correccion-resumen.png | Resumen del run 46235687787, rama y ambos jobs success | [Resumen](https://github.com/JuanTroncoso15/sistema-inventario-javascript/actions/runs/46235687787) |
| github-correccion-ubuntu.png | Job ubuntu: abrir Validar publicación, lockfile, sintaxis, pruebas, HTTP y PWA; mostrar resumen de 25 pruebas y validación exitosa | [Job](https://github.com/JuanTroncoso15/sistema-inventario-javascript/actions/runs/46235687787/job/141261086044) |
| github-correccion-windows.png | Job windows: abrir Validar publicación, lockfile, sintaxis, pruebas, HTTP y PWA; mostrar resumen de 25 pruebas y validación exitosa | [Job](https://github.com/JuanTroncoso15/sistema-inventario-javascript/actions/runs/46235687787/job/141261085830) |

[CAPTURAS MANUALES: nueve imágenes indicadas arriba; no las sustituyo con imágenes generadas]. También puedo capturar la sección Artifacts del run corregido para mostrar los paquetes y logs conservados.

## Pendientes

Faltan las capturas manuales, validación académica de la distribución de commits y equivalencia de versiones, datos de portada y video. Render, pagos, etiquetas remotas, servicio público, persistencia pública, actualización 2.1.1, UptimeRobot e instalación física de PWA siguen sin autorización o pendientes. Publicar código en GitHub no demuestra despliegue de la aplicación.
