# Seguridad y privacidad

Contraseñas con salt aleatoria y scrypt; sesión aleatoria cuyo secreto se almacena como SHA-256 en SQLite. Cookie HttpOnly y SameSite=Strict; Secure en HTTPS o proxy configurado. CSRF por sesión, validación de Origin/Sec-Fetch-Site y consultas parametrizadas. Los registros se filtran por user_id. No hay CORS abierto.

El logout sin red borra productos de la vista y CSRF de memoria, y marca `inventario.session-locked` en localStorage. No guarda credenciales allí. Recargar no reabre el inventario. Al volver la red intenta obtener CSRF internamente y revocar la cookie, sin mostrar datos. Antes de otro login también intenta completar la revocación. La sesión remota puede seguir válida hasta revocación o expiración de ocho horas: no se afirma revocación remota instantánea sin red. Si el usuario elimina el almacenamiento del navegador, pierde el bloqueo local; un atacante con acceso al navegador desbloqueado queda fuera de esa garantía. Sin localStorage disponible, el bloqueo solo persiste en memoria.

Límite de autenticación: 15 intentos por correo normalizado/hasheado en 15 minutos; se reserva antes del hash para limitar concurrencia y se limpia al autenticar correctamente. Hay un techo adicional de 300 solicitudes válidas de autenticación por IP en 15 minutos. Detrás de un proxy sin configuración ese techo es compartido; ya no se bloquean todos con solo 15 éxitos. El límite por cuenta también puede producir bloqueo deliberado: documentado, no solución completa contra abuso distribuido.

Por defecto se ignoran X-Forwarded-For y X-Real-IP. `TRUSTED_PROXY_IPS` admite IPs exactas del socket; solo entonces una X-Real-IP única y válida sustituye al peer. El proxy debe sobrescribir esa cabecera y evitar acceso directo al backend. No configurar por suposición ni usar comodines; confirmar garantías de Render antes de habilitarlo. No se permite que una cabecera determine por sí sola HTTPS.

Producción: `NODE_ENV=production`, `COOKIE_SECURE=true`, HOST 0.0.0.0 y DB_PATH persistente tras un proxy HTTPS confiable. Esa variable no crea TLS; el backend HTTP no debe exponerse directamente. Base sin cifrado por la aplicación: proteger disco, permisos y respaldos. Detener servidor antes de copiar SQLite; restaurar primero en otra ruta, comprobar integridad y datos. No mezclar WAL/SHM de instantáneas distintas.

Android solo admite el origen HTTPS configurado, cancela errores TLS, bloquea terceros/contenido mixto y desactiva depuración en Release. CookieManager usa cookies de primera parte. No se cambia SameSite ni se desactiva CSRF. El canal de guardado está dirigido al documento del origen autorizado; el selector requiere acción del usuario. Verificar cookies, importación y exportación en el WebView real sigue pendiente.

Claves `.jks`, `.keystore`, propiedades privadas, certificados, datos y artefactos están excluidos de Git. Las contraseñas de firma se leen de variables de entorno, no de archivos versionados. El wrapper descargado se contrastó con el SHA-256 oficial. No se generó ninguna clave del propietario.

Las pruebas usan cuentas aleatorias @example.test y bases en memoria/temporales. Logs HTTP excluyen correos, cookies, cuerpos e IPs. La búsqueda automatizada de secretos reconoce patrones limitados; no sustituye revisión independiente ni acredita cumplimiento legal.
