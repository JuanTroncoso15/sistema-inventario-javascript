# Ficha técnica

| Campo | Valor |
|---|---|
| Producto | Sistema de Inventario |
| Materia | Desarrollo Móvil Integral, Proyecto Integrador Final |
| Versión / código desplegado | 2.1.2 / 897d92d |
| Frontend | HTML, CSS, JavaScript; diseño existente conservado |
| Backend | Node.js 24, HTTP/HTTPS nativo, SQLite y scrypt |
| API externa | Frankfurter MXN/USD por HTTPS, desde el servidor |
| PWA | Manifiesto standalone, iconos 192/512, shell sin conexión |
| Android Release | Java WebView; APK firmado verificado, mínimo API 26, target/compile API 35 |
| Build Android | AGP 8.11.1, Gradle Wrapper 8.13, JDK 17 o compatible |
| Identificador Release | mx.edu.dmi.inventario |
| Identificador Debug | mx.edu.dmi.inventario.debug |
| VersionCode Android | 20102 |
| Servidor remoto | https://sistema-inventario-javascript.onrender.com; health 2.1.2 verificado |
| Almacenamiento remoto | Render Free, /tmp/inventario.sqlite efímero; Auto-Deploy Off confirmado |
| Licenciamiento/distribución | Sin publicación de tienda ni contratación |

No hay Node ni SQLite embebidos en el APK. El cliente instalado requiere el servidor para autenticación y operaciones. APK 2.1.2/20102 firmado, no depurable y con INTERNET verificados. Instalación y pruebas manuales en Motorola Edge 50 Fusion reportadas por el propietario; faltan sus capturas y acta. Ver informe final 20.
