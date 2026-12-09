# Limitaciones y trabajo futuro

- APK Release firmado 2.1.2/20102 y permiso INTERNET verificados; instalación y pruebas manuales reportadas por el propietario. Faltan capturas y acta por caso; no se acreditan pruebas Android instrumentadas ni una actualización entre dos Releases firmados.
- Servidor HTTPS 2.1.2 y 14 escenarios API remotos verificados. Render Free conserva DB_PATH=/tmp/inventario.sqlite sin disco persistente ni Shell/SSH: puede perder usuarios, productos y sesiones al desplegar, reiniciar o suspenderse. No hay respaldo completo remoto; el propietario aceptó pérdida de datos ficticios. Auto-Deploy Off confirmado por el propietario; no se modifica durante la revisión.
- PWA física y video pendientes. Chrome a tamaño móvil no demuestra instalación.
- CRUD/autenticación requieren servidor. El shell offline no incluye productos privados ni cola de sincronización.
- Logout offline no puede invalidar inmediatamente una cookie HttpOnly en el servidor. El bloqueo depende de conservar almacenamiento local; sin él solo dura en memoria.
- El límite de red continúa compartido si el proxy no está configurado; el límite por cuenta puede utilizarse para denegación temporal. No se implementó protección distribuida de alto volumen.
- Sin MFA, recuperación de contraseña, verificación de correo, invitaciones, administrador, auditoría de cambios ni eliminación de cuenta desde UI.
- SQLite sin cifrado por la aplicación; depende de protección de disco y copias privadas. No hay migraciones versionadas generales, replicación ni alta disponibilidad.
- Exportación completa puede superar los límites de reimportación; dividir respaldos de más de 500 registros/250 KB.
- Montos con IEEE-754; no usar como contabilidad fiscal. SQLite síncrono y consultas de listas completas limitan escalabilidad.
- La fecha pasada del proveedor se muestra, pero no existe una política de máximo envejecimiento. El reloj UTC del servidor debe ser correcto.
- No se garantiza distribución privada del servidor solo por compartir el APK en privado.

Prioridades de cierre: adjuntar evidencias manuales y video si lo exige la rúbrica, autorizar commit y etiqueta preparados y entregar el ZIP por un canal privado. Persistencia remota duradera, recuperación completa, invitaciones, gestión de cuenta, exportación por lotes, migraciones y monitoreo operativo requieren trabajo posterior. No se contrata ningún servicio para resolverlos automáticamente.
