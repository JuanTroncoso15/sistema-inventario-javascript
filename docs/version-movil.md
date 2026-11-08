# Versión móvil: PWA instalable

## Evaluación y elección

La rúbrica acepta PWA instalada, confirmado por el usuario. Se compararon estas opciones:

| Opción | Reutilización | Requisitos adicionales | Decisión |
| --- | --- | --- | --- |
| Web responsiva | Interfaz actual | Navegador | Conservada, pero no acredita instalación |
| PWA instalada | HTML/CSS/JS y API existentes | Manifiesto, iconos, HTTPS y navegador compatible | Elegida |
| Capacitor / Android WebView | Reutiliza interfaz; consume API remota | Dependencias, Android SDK/JDK, proyecto nativo y compilación | No necesaria para la rúbrica; no se genera APK |
| Aplicación nativa nueva | Reescritura importante | SDK y desarrollo independiente | Fuera del alcance de esta entrega |

La PWA contiene manifiesto standalone, iconos PNG de 192 y 512 px, service worker y opción de instalación cuando el navegador la ofrece. No empaqueta Node.js ni SQLite dentro del teléfono: la aplicación instalada consume el servidor. El paquete `artifacts/mobile-pwa/` permite ejecutar ese servidor con Node.js 24 y servir la PWA.

## Preparar el paquete

```powershell
npm.cmd run mobile:package
```

El directorio generado incluye servidor, interfaz, scripts y documentación. No incluye `data/`, `.git`, certificados, secretos ni perfiles de navegador. Se puede copiar a otro equipo con Node 24 y ejecutar `node server.js` desde su carpeta. La primera ejecución crea una base vacía. No reemplaces la base existente del proyecto con una base vacía del paquete.

## Instalar desde HTTPS

Necesitas una dirección accesible desde el teléfono con certificado confiable. No basta con abrir `http://IP-DEL-EQUIPO:8080`: ese origen no suele ser un contexto seguro para service workers e instalación PWA. `localhost` en el teléfono se refiere al propio teléfono, no al equipo de desarrollo.

El servidor soporta HTTPS nativo si ya dispones de certificado y clave PEM válidos para el nombre/IP que utilizarás. Configuración temporal de la terminal (sustituir las rutas por las propias):

```powershell
$env:HOST = '0.0.0.0'
$env:PORT = '8443'
$env:TLS_CERT_PATH = 'C:\ruta-privada\certificado.pem'
$env:TLS_KEY_PATH = 'C:\ruta-privada\clave.pem'
node server.js
```

Estas variables no modifican configuraciones permanentes. La cookie será Secure automáticamente en HTTPS. Un certificado autofirmado sin confianza en el teléfono no cumple este requisito. No se generaron ni instalaron certificados ni reglas del firewall, y no se eligió un proveedor de hosting. Si se usa un proxy HTTPS, debe ser confiable, reenviar Host correctamente y configurar `COOKIE_SECURE=true`; no exponer el backend HTTP directamente.

Antes de cambiar de origen, descarga el respaldo JSON en `http://localhost:8080`. En el origen HTTPS inicia sesión e importa ese archivo a la cuenta correcta. Si ambos servidores usan la misma base, los productos ya estarán disponibles sin necesidad de reimportar.

Android (Chrome compatible):

1. Abrir la URL HTTPS y comprobar que el certificado sea válido.
2. Registrarse o iniciar sesión y comprobar que consulta el inventario.
3. Usar **Instalar aplicación** si aparece, o menú del navegador → Instalar aplicación. La etiqueta exacta depende del navegador.
4. Abrir desde el icono del sistema y comprobar la vista independiente.
5. Registrar, editar y eliminar un producto; cerrar y reabrir la aplicación; confirmar persistencia.
6. Consultar Frankfurter y capturar tasa, fecha y fuente.

iOS (Safari compatible): abrir la URL HTTPS → Compartir → Añadir a pantalla de inicio. Iniciar desde el icono y repetir las verificaciones. No se ha validado iOS desde esta sesión.

## Alternativa local Android por USB

Si ya tienes Android Platform Tools, teléfono Android con depuración USB autorizada y Chrome compatible, se puede usar `adb reverse tcp:8080 tcp:8080` y abrir `http://localhost:8080` desde Chrome del teléfono mientras `node server.js` sigue activo en el equipo. Ese localhost es un contexto de desarrollo, con dependencia del cable/adb. Luego instalar desde el menú y comprobar modo independiente. Para terminar el enlace: `adb reverse --remove tcp:8080`.

No se detectó `adb` disponible en PATH durante esta sesión; no se instaló el SDK. Esta alternativa queda como procedimiento, no como evidencia ejecutada. No convierte el equipo en hosting ni permite uso autónomo después de desconectar el enlace.

## Sin conexión

El service worker almacena exclusivamente archivos públicos. Nunca cachea `/api/`, cookies ni respuestas de productos. Con el shell ya cargado puede abrir la interfaz sin red, pero autenticación y CRUD requieren el servidor. La UI muestra un error y no anuncia cambios como guardados. No hay sincronización offline ni cola de operaciones. Cerrar sesión requiere confirmación del servidor.

## Evidencia requerida

La preparación del código y las pruebas de manifiesto/iconos/service worker no demuestran instalación física. Falta recopilar:

- Nombre/modelo del teléfono, versión del sistema y navegador.
- URL/origen utilizado y forma de conexión al servidor.
- Captura del diálogo de instalación y del icono en el sistema.
- Captura de la app abierta desde ese icono en modo independiente.
- Video de CRUD persistente y tasa real dentro de la aplicación instalada.
- Evidencia de error sin red y recuperación.

No mostrar contraseñas, cookies ni claves en las capturas. La entrega debe marcar esta evidencia como pendiente hasta realizarla. Las capturas de Chrome a 390 px acreditan adaptación de la interfaz, no instalación en teléfono.

Fuente: [instalación PWA en web.dev](https://web.dev/learn/pwa/installation).
