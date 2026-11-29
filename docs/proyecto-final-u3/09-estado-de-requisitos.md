# Estado de requisitos

Clasifico completado como evidencia técnica disponible, pendiente como trabajo manual todavía no realizado, bloqueado como herramienta fallida y requiere autorización como acción externa expresamente restringida. No declaro terminada una entrega pública por tener configuración local.

| Requisito | Estado | Evidencia / límite |
|---|---|---|
| Analizar archivos, dependencias, ramas e historial | completado | 00, ocho commits heredados |
| Verificar funcionalidades antes de editar | completado | 23/23 iniciales; pruebas API/interfaz; revisión visual separada |
| Reutilizar código y conservar diseño/datos | completado | diff, sin cambios a src ni datos originales |
| Respaldo y rama independiente | completado | bundle, snapshot privado y proyecto-final-u3 |
| Definición, problemática, objetivos y estructura | completado | 00, 01 y 04 |
| Node 24, SQLite y configuración | completado | diagnóstico y pruebas SQLite |
| Ocho commits significativos U3 | completado | más de ocho desde entrega-2; resultados/git-revision.txt |
| Ocho estrictamente durante primera etapa | pendiente | profesor debe validar distribución real; no fabriqué fechas ni commits |
| Commits nuevos reales | completado | resultados/git-final.txt |
| CI Node24, sintaxis, pruebas, smoke y PWA | completado | workflow restringido y scripts/validate.js; resultados/revision-final/ |
| Ejecución remota CI exitosa | completado | run 46235516728, Linux/Windows exitosos; 12 |
| Error reversible local y corrección | completado | commits 56dd46f y 0e3d481; resultados/ci-control/; códigos 1 y 0 |
| Error/corrección en Actions | completado | runs 46235599602 fallido y 46235687787 exitoso; ambos sistemas |
| Versiones sin retroceso, lockfile y CHANGELOG | completado | producto 2.1.0 continúa 2.0.0; health probado |
| Equivalencia académica 1.0.0/1.0.1 | pendiente | confirmar con profesor mapeo a producto 2.1.0/2.1.1 |
| Etiqueta local de preparación | completado | v2.1.0; sin release externa; etiqueta antigua conservada sin enviar |
| Compatibilidad y configuración Render | completado | render.yaml, .env.example, 02 y 07; sin validación de cuenta remota |
| SQLite persistente, PORT, HTTPS y cookies | completado | preparación local; validación pública pendiente |
| CD condicionado a CI | completado | checksPass y validaciones build; sin ejecución remota |
| Publicar o contratar Render | requiere autorización | sin servicios creados ni costos aceptados |
| URL pública y validación funcional remota | requiere autorización | falta despliegue autorizado |
| Actualización pública real: hito 1.0.1 / producto 2.1.1 | requiere autorización | procedimiento 07; no simulada |
| Health, uptime, HTTP, estados, errores y duración | completado | server.js y dos pruebas de monitoreo |
| Logs sin credenciales | completado | clasificación constante y prueba de redacción |
| Instrucciones UptimeRobot | completado | 03 y 07 |
| Monitor UptimeRobot real | pendiente | cuenta, destinatario e historial del usuario |
| Carga local concurrente y latencias | completado | antes/despues.json; 1500 solicitudes por escenario |
| Chrome real y DevTools/CDP | completado | fuera del sandbox; navegador-exitoso.json y tres capturas |
| Lighthouse local | completado | 13.6.0: 100/100/96/90; pantalla pública local, una ejecución móvil simulada |
| Lighthouse del sitio publicado | requiere autorización | falta despliegue autorizado |
| k6 | bloqueado | no encontrado en PATH; carga alternativa nativa realizada |
| Dos oportunidades, mejora y comparación | completado | caché implementada y consulta individual propuesta; 03 y 08 |
| Documentación editable en español y evidencias | completado | trece documentos; capturas pendientes señaladas |
| PDF | completado | pdf/: A4, márgenes, tablas, encabezados y numeración; originales privados conservados |
| Guion inglés con tiempos y traducción | completado | 05; cámara y pantalla indicadas |
| Capturas, PWA física y grabación | pendiente | listado exacto 06; instalación real no acreditada |
| Restricciones de publicación | completado | solo ramas GitHub autorizadas; sin main, force, etiquetas ni despliegues |
| Revisión de privacidad | completado | archivos/historial sin patrones conocidos de secretos; exclusiones comprobadas |
| Aceptar metadatos históricos | completado | autorización expresa del usuario; sin credenciales detectadas |
| Comandos exactos de publicación y CI | completado | 11-revision-y-publicacion.md; envíos secuenciales sin force |

La entrega final evaluable queda pendiente de evidencias externas, capturas y grabación. Los porcentajes de la rúbrica no representan una calificación obtenida.

## Evidencias remotas confirmadas

La publicación de GitHub y el envío secuencial de fallo/corrección fueron autorizados y ejecutados. No autoricé ni realicé despliegue público, pagos o publicación de etiquetas.

| Ejecución | ID | Commit | Linux | Windows | Enlace |
|---|---|---|---|---|---|
| Publicación inicial | 46235516728 | 8b66850 | success | success | [Abrir ejecución](https://github.com/JuanTroncoso15/sistema-inventario-javascript/actions/runs/46235516728) |
| Error controlado | 46235599602 | 56dd46f | failure | failure | [Abrir ejecución](https://github.com/JuanTroncoso15/sistema-inventario-javascript/actions/runs/46235599602) |
| Corrección | 46235687787 | 0e3d481 | success | success | [Abrir ejecución](https://github.com/JuanTroncoso15/sistema-inventario-javascript/actions/runs/46235687787) |

Ver 12-resultados-github-actions.md para los nueve nombres de capturas, URLs de cada job y ubicación de los artefactos descargados.
