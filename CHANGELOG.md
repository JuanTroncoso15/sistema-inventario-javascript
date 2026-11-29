# Historial de cambios

## 2.1.0 — Preparación vigente U3 (sin publicar)

Continúo la línea de producto 2.0.0: health, monitoreo y caché son mejoras
compatibles. Uso 2.1.0 en package, lockfile, /health y futura etiqueta v2.1.0.
La rúbrica académica «liberación inicial 1.0.0 / actualización 1.0.1» se documenta
como hitos de entrega, asociados al producto 2.1.0 / futura 2.1.1. No reduzco
la versión del producto al integrar con main. Debo validar esta equivalencia con
el profesor si exige literalmente otra numeración en la aplicación.

- Agrego revisión de archivos privados y blobs históricos antes de empaquetar.
- Unifico validaciones locales/CI con evidencia y salida no exitosa ante fallos.
- Limito permisos, duración y concurrencia de GitHub Actions.
- Resuelvo la ejecución de Chrome al separar el sandbox de la sesión.
- Preparo auditoría Lighthouse aislada y PDF universitarios mediante Chrome.

Conservo la etiqueta local v1.0.0-u3 como referencia histórica; no debe publicarse.
No publico ni reutilizo etiquetas de versiones anteriores.

## 1.0.0 — Preparación académica anterior (sustituida por 2.1.0)

Esta rama utiliza la versión inicial solicitada por la materia. Su base ya se
identificaba como 2.0.0; conservo ese historial y no presento este cambio como
una actualización semántica de 2.0.0. Antes de integrar con otras ramas debo
acordar la numeración definitiva.

- Conservo autenticación, CRUD, búsqueda, estadísticas, SQLite y PWA.
- Agrego disponibilidad con SQLite, registros HTTP sanitizados y métricas internas.
- Agrego caché estática de producción limitada a 2 MiB; se renueva al reiniciar.
- Preparo Render con disco persistente y despliegue condicionado a CI.
- Incorporo pruebas de monitoreo, carga local y documentación U3.

## 1.0.1 — Pendiente de publicación y validación

No liberada. Después de autorizar y validar 1.0.0, realizaré un cambio real,
actualizaré ambos archivos de versión, ejecutaré CI y comprobaré persistencia.
