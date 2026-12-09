# Descripción del problema

Un inventario mantenido únicamente en listas locales dificulta consultar existencias, actualizar productos y conservar información entre sesiones o dispositivos. También puede mezclar datos de usuarios si no existe autenticación ni autorización.

El sistema centraliza productos en SQLite y separa los registros por propietario. Facilita altas, consultas, modificaciones, bajas, búsqueda, totales y detección de existencias bajas. La exportación de la cuenta permite obtener un respaldo portable; la copia local anterior se conserva para migración explícita.

La interfaz móvil y la PWA permiten acceso desde el navegador. El proyecto Android preparado reutiliza el mismo sitio HTTPS y evita mantener otra implementación de reglas, autenticación o base de datos. Su uso remoto depende de confirmar y validar el servidor.

No se afirma una evaluación con usuarios reales ni una mejora cuantificada de productividad: esas mediciones no se realizaron.
