# Requerimientos funcionales

| ID | Requerimiento | Implementación / aceptación |
|---|---|---|
| RF01 | Registro y login válidos; rechazo de inválidos | server.js, api.test.js |
| RF02 | Inventario privado por cuenta | user_id en consultas; pruebas cruzadas |
| RF03 | CRUD persistente | API y formularios; pruebas de reinicio |
| RF04 | Búsqueda, totales y existencias bajas | inventario.js y app.js |
| RF05 | Importación de JSON/localStorage | Transacción, validación e idempotencia |
| RF06 | Exportación actual de cuenta | GET /api/products/export, no-store |
| RF07 | Conservar respaldo local anterior | Botón separado; no elimina la clave heredada |
| RF08 | Tasa MXN/USD con fecha y fuente | Proveedor real, timeout y error visible |
| RF09 | Carga, éxito, vacío y error | Mensajes, aria-busy y botones bloqueados |
| RF10 | Logout seguro sin conexión | Limpieza de vista, bloqueo persistente y revocación diferida |
| RF11 | PWA instalable | Código preparado; instalación física pendiente |
| RF12 | Android HTTPS | Proyecto preparado; compilación y dispositivo pendientes |
| RF13 | Respaldo y restauración | Exportación/importación y respaldo SQLite detenido probados con datos ficticios |

La matriz de pruebas separa implementación y ejecución local de aceptación física/remota. No se registra como completo el APK por tener archivos Gradle.
