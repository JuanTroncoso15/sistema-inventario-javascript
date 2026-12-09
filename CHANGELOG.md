# Historial de cambios

## 2.1.2 — Proyecto Integrador Final DMI, revisión final

- Exportación privada del inventario actual desde SQLite; conserva respaldo local heredado.
- Autenticación limitada por cuenta y techo de red separado; confianza de proxy explícita con X-Real-IP validada.
- Logout sin red con limpieza inmediata, bloqueo local persistente y revocación diferida con CSRF.
- Frankfurter valida calendario y rechaza fechas futuras según UTC; conserva fecha visible y errores.
- Caché PWA actualizada a 2.1.2 sin almacenar respuestas privadas.
- Proyecto Android WebView de un origen HTTPS configurable, permisos mínimos, selectores de documentos y firma Release mediante entorno privado.
- Gradle Wrapper 8.13 verificado por SHA-256; Java 17 y SDK disponibles. APK Release 2.1.2/20102 firmado, firma v2 verificada, sin depuración, permiso INTERNET. Instalación y pruebas en Motorola reportadas por el propietario.
- Ocho pruebas añadidas a las 25 existentes: 33 aprobadas en desarrollo y producción simulada; incluye respaldo consistente con WAL. Se registraron 14 comprobaciones HTTPS reales aprobadas en Render.
- Documentación final, procedimientos de firma, distribución interna y evidencias pendientes en docs/proyecto-integrador-final.

Código 897d92d publicado y desplegado manualmente; /health 2.1.2 comprobado. Render Free, DB_PATH=/tmp/inventario.sqlite, sin disco/Shell/SSH y Auto-Deploy Off confirmado por el propietario. Sin respaldo completo remoto; se aceptó posible pérdida de datos ficticios. No se contratan servicios ni se modifica el runtime durante el cierre.

Preparados informe final, distribución privada del APK con SHA-256 y ZIP académico. Commit final de documentación y etiqueta v2.1.2 sobre 897d92d pendientes de autorización; no se crean ni publican en esta revisión. Las evidencias históricas se conservan con su fecha y alcance. Ver docs/proyecto-integrador-final/20-informe-final.md.

## 2.1.1 — Versión base auditada

El historial local registra actualización de versión y renovación de caché PWA en el commit 0a29584. Esta es la base de las correcciones del Proyecto Integrador Final.

## 2.1.0 — Preparación U3 anterior

Continuó la línea 2.0.0 con health, monitoreo, caché de producción, revisión de privacidad, validación CI, evidencias locales y configuración persistente para Render. La documentación U3 conserva los resultados y publicaciones autorizadas de aquel trabajo. La etiqueta local v2.1.0 se conserva; no se mueve ni se publica aquí.

## Hitos académicos anteriores

Los nombres académicos 1.0.0/1.0.1 documentados en U3 no sustituyen la versión de producto 2.x. La etiqueta v1.0.0-u3 se conserva como referencia histórica. Cualquier equivalencia exigida por la rúbrica debe confirmarse con el docente; no se fabrican versiones publicadas ni fechas.
