# Estrategia de distribución interna

Propuesta sin contratar servicios: compartir el APK Release firmado y su SHA-256 por un canal privado ya disponible, únicamente con docente/evaluadores autorizados. No se creó ningún canal ni se envió ningún archivo. No se configura Play Console ni Firebase sin una cuenta/canal autorizados.

El paquete compartido debe contener APK, instrucciones, versión/versionCode, checksum, certificado público de firma y limitaciones. Excluir claves, contraseñas, SQLite, cookies, perfiles y datos personales. Mantener una lista privada de evaluadores y resultados, sin incluirla en Git.

El evaluador habilita temporalmente instalación desde la fuente concreta que usa para recibir el APK, verifica checksum y certificado, instala y deshabilita de nuevo esa autorización cuando termine. No requiere root ni habilitar USB para instalación manual.

La privacidad del canal no vuelve privado el servidor: el sistema permite registro de cuentas y protege inventarios por propietario. Si se exige restringir el acceso solo a invitados, falta implementar esa política con el proveedor o en el backend. `private: true` en package.json no cumple ese requisito.

PWA alternativa: compartir origen HTTPS validado y guía de instalación por el mismo canal privado. No afirmar distribución operativa hasta confirmar URL y pruebas. El contenedor Android no permite instalar ni actualizar APK de forma automática.

Cada actualización nativa aumenta versionCode y conserva applicationId/clave. Cambios web se sirven desde el backend y deben ser compatibles con clientes existentes. Plan de reversión: conservar APK previo y respaldo SQLite consistente; ensayar restauración en otra ruta antes de afectar datos reales.
