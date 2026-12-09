# Historial de cambios

## 2.1.2 — Proyecto Integrador Final DMI, preparación local

- Exportación privada del inventario actual desde SQLite; conserva respaldo local heredado.
- Autenticación limitada por cuenta y techo de red separado; confianza de proxy explícita con X-Real-IP validada.
- Logout sin red con limpieza inmediata, bloqueo local persistente y revocación diferida con CSRF.
- Frankfurter valida calendario y rechaza fechas futuras según UTC; conserva fecha visible y errores.
- Caché PWA actualizada a 2.1.2 sin almacenar respuestas privadas.
- Proyecto Android WebView de un origen HTTPS configurable, permisos mínimos, selectores de documentos y firma Release mediante entorno privado.
- Gradle Wrapper 8.13 verificado por SHA-256; APK todavía no generado por falta de Java/SDK y URL definitiva.
- Siete pruebas nuevas y ampliación de interfaz; 32 pruebas en desarrollo y producción, según resultados registrados.
- Documentación final, procedimientos de firma, distribución interna y evidencias pendientes en docs/proyecto-integrador-final.

Publicación de repositorio y despliegue 2.1.2 autorizados posteriormente. Se añade respaldo SQLite consistente con WAL, prueba de no sobrescritura y CI en desarrollo/producción (33 pruebas). El estado verificable de publicación se registra en docs/proyecto-integrador-final/17-publicacion-2.1.2.md; no se declara despliegue ni Release firmado exitosos antes de comprobarlos.

## 2.1.1 — Versión base auditada

El historial local registra actualización de versión y renovación de caché PWA en el commit 0a29584. Esta es la base de las correcciones del Proyecto Integrador Final.

## 2.1.0 — Preparación U3 anterior

Continuó la línea 2.0.0 con health, monitoreo, caché de producción, revisión de privacidad, validación CI, evidencias locales y configuración persistente para Render. La documentación U3 conserva los resultados y publicaciones autorizadas de aquel trabajo. La etiqueta local v2.1.0 se conserva; no se mueve ni se publica aquí.

## Hitos académicos anteriores

Los nombres académicos 1.0.0/1.0.1 documentados en U3 no sustituyen la versión de producto 2.x. La etiqueta v1.0.0-u3 se conserva como referencia histórica. Cualquier equivalencia exigida por la rúbrica debe confirmarse con el docente; no se fabrican versiones publicadas ni fechas.
