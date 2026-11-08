# Resultados y evidencias — Segunda entrega

Verificación local: 6 de noviembre de 2026, America/Mexico_City. Node.js v24.21.0 en Windows. Rama `entrega-2`; respaldo `respaldo-entrega-1`. Sin push ni publicación.

## Pruebas automatizadas

Recomprobación posterior: sintaxis correcta, 23/23 pruebas exitosas y consulta real a Frankfurter satisfactoria. El ping al registro npm respondió PONG en 415 ms sin cambios de configuración. Se mantiene el diagnóstico anterior como evidencia del fallo intermitente; no se afirma haber identificado o corregido permanentemente su causa.

| Etapa | Comprobación | Resultado |
| --- | --- | --- |
| Línea base | `node --test` antes de cambios | 8/8 originales |
| Backend | API, SQLite y autenticación con suite original | 17/17 |
| Interfaz/PWA | Scripts conectados a API real con DOM mínimo | 4/4 del archivo de interfaz |
| Suite ampliada final | `npm.cmd test` | 23/23: 8 originales + 15 nuevas |
| Sintaxis | `npm.cmd run check` | Todos los JS de servidor, src, scripts y tests |
| Coherencia de paquetes | `node scripts/check-package.js` | Lockfile coherente; sin dependencias externas |
| Proveedor real | `npm.cmd run test:external` | API local → Frankfurter, HTTP 200, MXN/USD 0.053591 con fecha 2026-11-06 |
| Paquete móvil | `npm.cmd run mobile:package` | Carpeta ejecutable PWA generada sin base ni secretos |
| Arranque principal | `node server.js` con base temporal y puerto 8080 | `/` y manifiesto: 200; `/api/auth/me` sin sesión: 401 |

Las 11 pruebas de API cubren: registro/hash/cookies/login/logout/CSRF; CRUD y aislamiento entre cuentas; validaciones y consultas SQL parametrizadas; importación atómica e idempotencia; caducidad y límite de intentos; contrato y caché de Frankfurter con doble explícito; fallo de red externo; persistencia en archivo SQLite al reiniciar; archivos estáticos y contención de rutas; JSON malformado/tamaño/formato; respuestas externas no exitosas o inválidas.

Las 4 pruebas de interfaz/PWA cubren: flujo de acceso, importación local y de archivo, CRUD, búsqueda, escape HTML, conservación de datos ante error y salida usando API real con DOM mínimo; errores del cliente API; exclusión de API privada de caché y shell offline; manifiesto e integridad/dimensiones de iconos PNG. El DOM mínimo no acredita apariencia ni instalación.

Los dobles de Frankfurter no se inyectan en la aplicación normal. La prueba externa separada y el navegador real sí usaron el proveedor por Internet. No se fija una tasa en el producto.

## Navegador real

`node scripts/browser-check.js` se ejecutó correctamente con Chrome headless instalado, sin paquetes adicionales. Se usaron cuentas temporales y SQLite en memoria, no datos del usuario. La comprobación valida:

- Registro mediante el formulario real.
- Importación y conservación de la copia local original.
- Alta, edición, búsqueda sin coincidencias y eliminación.
- Tasa numérica real obtenida por la API local desde Frankfurter.
- Presentación a 390 px sin desbordamiento horizontal del documento; la tabla tiene desplazamiento propio.
- Manifiesto standalone cargado sin errores, iconos y service worker activo.
- Criterios de instalación reportados por Chrome sin errores (`Page.getInstallabilityErrors`).
- Error real al emular desconexión, reapertura del shell sin conexión y recuperación de sesión al reconectar.
- Cierre de sesión mediante la interfaz.

Evidencias generadas localmente, excluidas de Git:

- [Resultado JSON](../artifacts/browser-qa/resultados.json)
- [Captura escritorio](../artifacts/browser-qa/inventario-desktop.png)
- [Captura ancho móvil](../artifacts/browser-qa/inventario-mobile.png)
- [Captura de error de conexión](../artifacts/browser-qa/error-conexion.png)

Las capturas muestran datos de prueba. No muestran contraseñas, cookies ni claves. Chrome se cerró al finalizar cada comprobación. Los perfiles temporales se conservan dentro de `artifacts/browser-qa/`, ignorados por Git. No se publica la carpeta completa de perfiles como evidencia: compartir solo las capturas y el JSON revisados.

La prueba del puerto 8080 necesitó ejecución autorizada fuera del entorno restringido: dentro del aislamiento recibió EACCES. Fuera respondió correctamente y el proceso de prueba se cerró al terminar. No se ocuparon datos existentes ni se dejó un servidor de prueba ejecutándose.

## Matriz de requisitos

| Requisito | Implementación / comprobación | Estado |
| --- | --- | --- |
| API REST real | HTTP nativo, CRUD autenticado, pruebas HTTP | Verificado localmente |
| SQLite con node:sqlite | Archivo persistente, prueba de reinicio | Verificado |
| Interfaz/API y migración | Sin escrituras nuevas en localStorage; importación explícita y JSON | Verificado con datos de prueba; datos reales del navegador no importados automáticamente |
| Registro/login/logout/sesiones | Cookies, hash, caducidad y rotación | Verificado |
| Autorización | Propietario por cuenta, IDs ajenos con 404 | Verificado |
| Validación y seguridad | Cliente/servidor, CSRF, XSS, SQL parametrizado | Pruebas funcionales; no auditoría independiente |
| API externa | Frankfurter v2, tasa real/fecha, errores documentados | Verificado en script y Chrome |
| Estados de UI | Carga, éxito, vacío, error, recuperación | Verificado |
| Aplicación móvil | PWA, paquete, manifiesto, iconos, instalación preparada | Código y criterios de Chrome verificados; instalación física pendiente |
| Pruebas nuevas y anteriores | 23 exitosas; originales sin cambios | Verificado |
| CI/README/gitignore | Actualizados, sin dependencias ni secretos | Configurado; CI remoto pendiente de push autorizado |
| Documento técnico español | Arquitectura, servicios, modelos, seguridad, límites | Generado |
| Guion inglés | Aproximadamente 874 palabras narradas más pausas | Generado; duración final debe medirse al grabar |
| Diagnóstico ECONNRESET | Reproducción npm/HTTPS directo e IPv4 | Investigado; causa exacta de red no identificada |

## Pendientes externos y límites

1. Instalar físicamente la PWA en el teléfono y completar las capturas de [versión móvil](version-movil.md). No hay dispositivo Android/iOS conectado verificado ni herramientas adb disponibles. Se necesita origen HTTPS confiable o preparar la conexión USB de desarrollo. No se ha elegido hosting ni solicitado certificados.
2. Grabar el video en inglés, medir duración real de 5–8 minutos e incluir funcionalidades ejecutadas, sin secretos. Si todavía falta instalación, indicarlo sin presentar una vista responsiva como app instalada.
3. Autorizar push cuando se desee ejecutar el workflow actualizado en GitHub; registrar luego URL, fecha y resultado reales. El workflow anterior no acredita el actual.
4. Para resolver npm definitivamente, probar otra red confiable o consultar al administrador. No se cambió la configuración del sistema y no es necesario instalar Express para esta entrega.
5. HTTPS nativo está soportado mediante certificados proporcionados por el operador; no se ha hecho una prueba TLS con un certificado real desde esta sesión.

No se ha medido carga masiva, cobertura porcentual, accesibilidad exhaustiva, navegadores alternativos ni seguridad por un tercero. No hay APK/IPA, recuperación de contraseñas, verificación de correo ni sincronización offline. El uso del inventario requiere el servidor disponible.

## Archivos de la entrega

- Backend y negocio: `server.js`, `src/js/inventario.js`.
- Interfaz: `src/index.html`, `src/css/styles.css`, `src/js/app.js`, nuevo `src/js/api.js`.
- PWA: `src/manifest.webmanifest`, `src/sw.js`, `src/js/mobile.js`, `src/icons/icon-192.png`, `src/icons/icon-512.png`.
- Pruebas: nuevos `tests/api.test.js`, `tests/interface.test.js`; `tests/inventario.test.js` intacto.
- Herramientas: `scripts/check.js`, `scripts/check-package.js`, `scripts/check-external.js`, `scripts/package-mobile.js`, `scripts/browser-check.js`.
- Configuración: `package.json`, `package-lock.json`, `.gitignore`, `.github/workflows/ci.yml`.
- Documentos: `README.md`, `docs/segunda-entrega.md`, `docs/version-movil.md`, `docs/diagnostico-npm.md`, `docs/demo-script-en.md`, este archivo.
- Conservados: `src/js/storage.js`, documento semana 1, pruebas originales y rama de respaldo.
