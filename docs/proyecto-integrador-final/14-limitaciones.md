# Limitaciones y trabajo futuro

- Android es código preparado sin compilación ni ejecución: verificar Java, SDK, Gradle, manifiesto fusionado, WebView, selectores, canal de descarga y ciclo de vida en Debug/Release.
- URL de Render pendiente. No hay evidencia nueva de despliegue, HTTPS remoto, monitor externo ni persistencia tras redeploy.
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

Prioridades posteriores: aceptación en dispositivo, ensayo HTTPS real y restauración remota; después invitaciones/gestión de cuenta, exportación por lotes, migraciones y monitoreo operativo según necesidades confirmadas.
