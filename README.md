# Sistema de Inventario — Segunda entrega

Aplicación de Desarrollo Móvil Integral con HTML5, CSS3, JavaScript y **Node.js 24**. Usa HTTP/HTTPS nativo, API REST real, SQLite (`node:sqlite`) y sesiones de servidor. No requiere instalar Express ni otros paquetes.

## Ejecutar

```powershell
node --version
node server.js
```

Abrir **http://localhost:8080**. Registrar una cuenta con correo válido y contraseña de 12 a 128 caracteres. No hay usuarios ni contraseñas predeterminadas. El servidor escucha únicamente en el equipo local de forma predeterminada.

También puedes usar `npm.cmd start` en PowerShell. `npm.cmd` evita el bloqueo de `npm.ps1` sin modificar la política de ejecución. No es necesario ejecutar `npm install`.

## Funcionalidades

- Registro, inicio y cierre de sesión; inventario privado por cuenta.
- CRUD persistente en SQLite, búsqueda por nombre/categoría, estadísticas y alertas de pocas existencias.
- Validaciones compartidas en cliente y servidor; contraseñas con scrypt, cookies HttpOnly y CSRF.
- Importación explícita de localStorage y archivos JSON, con transacción y detección de reintentos. La copia local original permanece intacta.
- Respaldo descargable de los datos locales del navegador.
- Valor del inventario en USD mediante consulta real a Frankfurter; tasa y fecha visibles.
- Estados de carga, éxito, inventario vacío, error y desconexión.
- PWA con manifiesto, iconos y service worker. Se prepara como aplicación instalable; la instalación física debe verificarse en el teléfono.

## Conservar los datos de la primera entrega

1. Abre el mismo navegador y origen que usabas antes: normalmente `http://localhost:8080`. Cambiar a `127.0.0.1`, HTTPS u otro puerto cambia el almacenamiento local.
2. Inicia sesión y descarga **Respaldo local JSON**.
3. Pulsa **Importar copia local a esta cuenta**. Se asignan nuevos IDs de servidor; se mantienen nombre, categoría, precio, cantidad y fecha válida.
4. Comprueba los registros. Repetir el mismo respaldo no duplica registros importados.
5. Para otro origen/dispositivo, usa **Importar respaldo JSON a esta cuenta** con el archivo descargado.

Un conflicto de nombres o dato inválido cancela todo el lote, sin sobrescribir ni borrar. Revisa una copia del JSON y vuelve a intentar. Máximo 500 productos por lote y 250 KB en el selector de archivos. Las nuevas operaciones se guardan en el servidor, no en localStorage.

## Verificación

```powershell
npm.cmd run check
npm.cmd test
node scripts/check-package.js
npm.cmd run test:external
npm.cmd run mobile:package
```

`test` no necesita Internet: conserva las 8 pruebas originales y añade 15 (23 en total). Los dobles del proveedor solo se usan en pruebas y están identificados. `test:external` sí consulta Frankfurter mediante la API local con una cuenta temporal en memoria. No imprime credenciales. La disponibilidad de un tercero puede causar fallos en esa comprobación.

Verificación opcional en Chrome instalado: `node scripts/browser-check.js` (configura `CHROME_PATH` si no está en la ubicación predeterminada de Windows). Usa Chrome sin ventana visible con una cuenta temporal y SQLite en memoria; genera capturas y resultados en `artifacts/browser-qa/`. Los perfiles temporales quedan en esa carpeta ignorada por Git. La prueba consulta Frankfurter real y requiere Internet; no forma parte de la suite determinista de CI.

## Base de datos y configuración

La primera ejecución crea `data/inventario.sqlite`; queda excluida de Git junto a sesiones, respaldos SQLite y certificados. No la borres para reiniciar la aplicación. Para respaldar, detén el servidor con Ctrl+C y copia la carpeta `data` a una ubicación privada. No subas ese respaldo a GitHub.

Variables opcionales de entorno (Node no carga archivos `.env` automáticamente):

| Variable | Uso |
| --- | --- |
| `PORT` | Puerto; predeterminado 8080 |
| `HOST` | Interfaz de escucha; predeterminada `127.0.0.1` |
| `DB_PATH` | Ruta privada del archivo SQLite |
| `TLS_CERT_PATH`, `TLS_KEY_PATH` | Certificado y clave PEM para HTTPS nativo; se requieren ambos |
| `COOKIE_SECURE=true` | Cookies Secure cuando HTTPS termina en un proxy confiable |
| `NODE_ENV=production` | Exige TLS nativo o configuración de cookie Secure para proxy HTTPS |

No incluyas valores de claves, contraseñas o cookies en capturas o comandos compartidos.

## Versión móvil

La rúbrica acepta una **PWA instalada**. Se eligió esta opción para reutilizar el proyecto sin instalar dependencias. `npm.cmd run mobile:package` prepara `artifacts/mobile-pwa/`, ejecutable con Node.js 24. Es un paquete de servidor y PWA, no un APK. El teléfono necesita HTTPS confiable y acceso al servidor, o conexión local por USB con herramientas Android ya disponibles. Ver [procedimiento móvil](docs/version-movil.md).

No se ha realizado ni se afirma una instalación física desde esta sesión. La web responsiva por sí sola no demuestra una aplicación instalada.

## Documentación de entrega

- [Documento técnico y API REST](docs/segunda-entrega.md)
- [Versión móvil y evidencias de instalación](docs/version-movil.md)
- [Diagnóstico de npm ECONNRESET](docs/diagnostico-npm.md)
- [Guion en inglés, 5 a 8 minutos](docs/demo-script-en.md)
- [Matriz de validación y evidencias pendientes](docs/resultados-y-evidencias.md)
- [Documento de la primera entrega, conservado](docs/entregable-semana-1.md)

## Integración continua y Git

GitHub Actions configura Node.js 24 en Linux y Windows, verifica sintaxis y lockfile, ejecuta pruebas sin instalar dependencias y genera un artefacto PWA sin datos privados. La ejecución remota del workflow actualizado está pendiente de un push autorizado.

Rama de trabajo: `entrega-2`. Respaldo anterior: `respaldo-entrega-1`. No se ha hecho push ni publicación.

Repositorio: https://github.com/JuanTroncoso15/sistema-inventario-javascript

## Proyecto final U3

La rama `proyecto-final-u3` prepara la versión de producto 2.1.0 con 25 pruebas,
health, monitoreo, caché de producción y configuración persistente para Render.
La información anterior describe la segunda entrega y se conserva como historial.
Consulta el [documento final](docs/proyecto-final-u3/04-documento-final.md),
la [matriz de requisitos](docs/proyecto-final-u3/09-estado-de-requisitos.md),
el [manual de despliegue](docs/proyecto-final-u3/07-manual-de-despliegue.md)
y el [informe de trabajo](docs/proyecto-final-u3/10-informe-codex.md).
Publiqué las ramas autorizadas en GitHub y validé CI en Linux/Windows; no desplegué
servicios ni publiqué etiquetas. Continúo 2.0.0 con mejoras compatibles y documento
los hitos académicos 1.0.0/1.0.1 en CHANGELOG.
La [revisión vigente](docs/proyecto-final-u3/11-revision-y-publicacion.md) incluye
comandos exactos de publicación, límites de privacidad y resultados Lighthouse reales.
Ejecuta `npm.cmd run validate` para la misma secuencia usada por CI.
Consulta los [resultados remotos y enlaces de capturas](docs/proyecto-final-u3/12-resultados-github-actions.md).
