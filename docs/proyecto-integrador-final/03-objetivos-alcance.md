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

Incluye servidor y PWA existentes, cliente Android, documentación, pruebas, despliegue previamente autorizado y APK Release generado por el propietario. Se verificaron servidor 2.1.2, pruebas, firma y metadatos del APK. El propietario reportó instalación física y pruebas manuales. Esta revisión final solo prepara documentación y distribución: no modifica la aplicación, no despliega ni hace commit, push o etiquetas sin nueva autorización.

Criterios acreditados: URL HTTPS 2.1.2, 33 pruebas locales por modo, 14 escenarios remotos y APK firmado 2.1.2/20102. Pendiente documental: capturas y acta de pruebas manuales. Persistencia SQLite local probada; conservación remota tras reinicio/redeploy no garantizada en Render Free y aceptada como limitación para datos ficticios. Ver informe 20 para alcances y pendientes sin extrapolarlos a requisitos no proporcionados.
