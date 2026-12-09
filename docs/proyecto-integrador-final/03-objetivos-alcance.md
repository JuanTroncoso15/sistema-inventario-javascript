# Objetivos y alcance

Objetivo general: preparar una entrega verificable de inventario móvil con persistencia, aislamiento por usuario y comunicación segura.

Objetivos específicos:

- Conservar CRUD, búsqueda, estadísticas, importación y diseño.
- Exportar desde SQLite los productos actuales de la cuenta autenticada.
- Bloquear el acceso local inmediatamente al cerrar sesión sin red y revocar en el servidor al recuperar conexión.
- Controlar autenticación sin confiar automáticamente en cabeceras de proxy.
- Validar la fecha real de calendario y rechazar fechas futuras del proveedor en UTC.
- Preparar cliente Android y procedimientos Debug/Release firmado sin exponer claves.
- Registrar pruebas reales, límites y evidencias pendientes.

Incluye preparación local del servidor, PWA, proyecto Android y documentación. No incluye despliegue, push, publicación, pagos, firma con claves reales del propietario, instalación física ni aceptación de licencias de SDK en su nombre. La compilación conectada espera la URL HTTPS confirmada.

Criterios de cierre externo: URL HTTPS funcional, persistencia tras reinicio/redeploy, APK compilado y verificado, pruebas en teléfono y capturas propias de la versión final.
