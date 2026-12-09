# Matriz de permisos

| Capacidad | Android | PWA | Justificación y estado |
|---|---|---|---|
| Internet | INTERNET, normal, sin diálogo | Red del navegador | API HTTPS y sitio remoto |
| Importar JSON | ACTION_OPEN_DOCUMENT | input type=file | Selección explícita; sin acceso general a almacenamiento |
| Exportar JSON | ACTION_CREATE_DOCUMENT | Descarga Blob | Destino elegido por el usuario; sin WRITE_EXTERNAL_STORAGE |
| Cookies/localStorage | WebView de la app | Almacenamiento del origen | Sesión HttpOnly y bloqueo local, sin contraseña en JS |
| Cámara/micrófono | No declarados; solicitudes WebView denegadas | No solicitados | No existe función que los necesite |
| Ubicación | No declarada | No solicitada | No necesaria |
| Notificaciones | No declaradas | No solicitadas | No implementadas |
| Contactos/archivos amplios | No declarados | No solicitados | No necesarios |
| Backup Android automático | allowBackup=false | No aplica | Evitar copia automática de datos de sesión |

El manifiesto compilado del APK Release fue revisado mediante aapt2 y declara únicamente INTERNET; no es solo inspección del archivo fuente. No se solicitan permisos peligrosos en runtime. El selector concede acceso al archivo elegido; no se persiste acceso general. Los diálogos físicos y cancelación de selectores deben documentarse en el acta manual del propietario; no se inventan capturas.
