# Documento técnico — Segunda entrega

Fecha de verificación local: 6 de noviembre de 2026 (America/Mexico_City).

## Alcance e inspección inicial

Se revisaron servidor, interfaz, estilos, lógica de negocio, módulo localStorage, pruebas, package/lockfile, GitHub Actions, README y documento de semana 1. El servidor anterior solo entregaba archivos de `src`; el CRUD se realizaba en memoria y localStorage. No había API, base de datos ni autenticación. Las 8 pruebas originales pasaron antes de los cambios y su archivo se conserva sin modificaciones. Se creó `entrega-2`; `respaldo-entrega-1` permanece disponible. No se instaló Express ni se añadieron dependencias externas.

## Arquitectura

```mermaid
flowchart LR
  UI[Interfaz HTML/CSS y app.js] --> API[api.js: fetch del mismo origen]
  UI --> LEGACY[localStorage: solo respaldo y migración explícita]
  API --> NODE[Node.js 24: HTTP o HTTPS / API REST]
  NODE --> AUTH[Autenticación / CSRF / autorización por propietario]
  AUTH --> DB[(SQLite privado)]
  NODE --> FX[Frankfurter por HTTPS]
  SW[Service worker] --> SHELL[Cache de archivos públicos]
```

La interfaz mantiene el diseño y las operaciones anteriores. `inventario.js` contiene validación y cálculos compartidos por navegador y servidor. `api.js` administra fetch, CSRF en memoria y errores. `app.js` solo modifica su estado después de recibir confirmación del servidor. `storage.js` se conserva para compatibilidad; la interfaz no llama a su método de escritura para el inventario nuevo.

`server.js` exporta `createApp` para pruebas con base temporal. En ejecución normal crea una base privada en `data/`. Las consultas se parametrizan. SQLite usa claves foráneas y WAL. La aplicación es un proceso de servidor; SQLite no se distribuye al teléfono. No existe sincronización entre servidores independientes.

## Servicios remotos

La PWA consume la API del mismo origen mediante `/api/…`; en localhost ese servicio es local al equipo, y desde un teléfono es remoto. No hay CORS abierto. El único proveedor externo es Frankfurter, consultado desde Node por HTTPS. No se envían usuarios, productos, precios ni contraseñas al proveedor; solo el par MXN/USD. La interfaz multiplica el valor total por la tasa retornada.

## Modelos de datos

| Tabla | Campos y relaciones |
| --- | --- |
| `users` | `id` PK, `email` único normalizado, `salt` aleatoria, `hash` scrypt |
| `sessions` | `token` PK (SHA-256 del secreto de cookie), `user_id` FK, `csrf`, `expires` en milisegundos |
| `products` | `id` PK autoincremental, `user_id` FK, `nombre`, `categoria`, `precio`, `cantidad`, `fechaRegistro`, `name_key` |
| `imports` | PK compuesta `user_id,fingerprint`; huella SHA-256 del registro JSON original |
| `attempts` | `key` IP del socket, `count`, `expires`; límite temporal de autenticación |

Los nombres son únicos por propietario mediante `name_key` (trim y minúsculas JavaScript). La base aplica UNIQUE y restricciones de no negatividad. Los nombres originales se conservan para presentación. Los IDs son globales del servidor, sin reutilizar IDs locales. No hay rol administrador: la autorización se basa en propiedad, y cada cuenta solo puede operar sus registros. Un ID ajeno se responde con 404.

El modelo SQLite se inicializa con `CREATE TABLE IF NOT EXISTS`. Para futuras modificaciones incompatibles se requerirán migraciones versionadas; no se ha añadido un sistema general de migraciones.

## Contrato REST

Todas las respuestas API son JSON. Las escrituras con cuerpo requieren `Content-Type: application/json`. Los endpoints privados requieren cookie de sesión válida. Las escrituras privadas también requieren `X-CSRF-Token`, obtenido de autenticación o `/auth/me`.

| Método y endpoint | Resultado |
| --- | --- |
| `POST /api/auth/register` | `{email,password}` → 201, `{user:{id,email},csrf}` y cookie |
| `POST /api/auth/login` | Mismo cuerpo → 200, nueva sesión y CSRF |
| `GET /api/auth/me` | 200, usuario actual y CSRF; 401 sin sesión |
| `POST /api/auth/logout` | 200, elimina sesión y expira cookie |
| `GET /api/products` | 200, lista del propietario (incluye `[]`) |
| `GET /api/products/:id` | 200, producto del propietario |
| `POST /api/products` | Producto → 201, producto con ID del servidor |
| `PUT /api/products/:id` | Todos los campos editables → 200; conserva fecha original |
| `DELETE /api/products/:id` | 200, mensaje de eliminación |
| `POST /api/products/import` | `{products:[…]}` → 200, `{imported,skipped,products}` |
| `GET /api/exchange-rate` | 200, `{base,currency,rate,date,provider}` |

Ejemplo de producto:

```json
{"nombre":"Teclado","categoria":"Oficina","precio":150.50,"cantidad":3}
```

Las respuestas incluyen `id` y `fechaRegistro` con formato YYYY-MM-DD. En creación la fecha es la del servidor en UTC, salvo fecha histórica válida para importación. La categoría vacía se normaliza a General. El precio se redondea a dos decimales.

Errores: `{ "error": "Mensaje legible" }`. Códigos: 400 datos/JSON inválidos o duplicado de producto, 401 sesión ausente/caducada o credenciales incorrectas, 403 CSRF/origen/ruta prohibida, 404 recurso inexistente o ajeno, 409 correo no registrable, 413 cuerpo mayor de 256 KiB, 415 formato incorrecto, 429 exceso de intentos, 502 fallo del proveedor, 500 error interno sin exponer detalles. Las rutas API no reconocidas responden 404. Los métodos de archivos estáticos distintos de GET/HEAD responden 405.

## Validación y seguridad

- Correo con formato válido, normalizado a minúsculas, máximo 254 caracteres. No se verifica propiedad del correo.
- Contraseña de 12 a 128 caracteres. Hash scrypt con `N=32768, r=8, p=3`, límite de memoria de 64 MiB, salida de 64 bytes y salt aleatoria de 16 bytes por usuario. Comparación con `timingSafeEqual`. No se almacena texto plano.
- Sesión con secreto aleatorio de 32 bytes. Solo su SHA-256 se almacena en `sessions`. Rotación al autenticar; expiración absoluta de 8 horas. Caducadas eliminadas al atender solicitudes API. Logout invalida la sesión actual en el servidor.
- Cookie `HttpOnly; SameSite=Strict; Path=/`, con `Secure` en HTTPS nativo o configuración de proxy. En HTTP local no usa Secure para permitir desarrollo. Producción exige configurar HTTPS/cookie segura.
- CSRF aleatorio por sesión, validado en toda escritura privada; validación adicional de Origin y Sec-Fetch-Site. No se permite un origen cruzado. Registro/login verifican origen sin exigir CSRF previo.
- Límite persistente de 15 solicitudes de autenticación con formato válido por IP cada 15 minutos; cuenta tanto éxitos como fallos. No se confía en X-Forwarded-For. Tras un proxy se comparte el límite de su IP; es una limitación documentada.
- Nombre: texto requerido, máximo 80 caracteres. Categoría: texto opcional, máximo 50. Precio: número finito de 0 a 1 000 000 000. Cantidad: entero de 0 a 1 000 000 000. No acepta nulos, booleanos ni cadenas vacías como números.
- Fecha estricta de calendario. Duplicados por nombre normalizado dentro de la cuenta. Validación HTML y JavaScript, repetida en el servidor compartiendo el módulo de negocio.
- Consultas SQL parametrizadas, autorización por `user_id`. Nombre, categoría y fecha se escapan antes de insertarse en el HTML de la tabla.
- CSP del mismo origen, frame-ancestors none, nosniff, Referrer-Policy same-origin y HSTS en HTTPS. Respuestas API con Cache-Control no-store.
- Cuerpo máximo 256 KiB y timeout de recepción de 15 segundos. Claves y bases fuera de src y excluidas de Git. No se registran cuerpos, cookies ni contraseñas en consola.

La base no está cifrada: se debe proteger con permisos y respaldo privado del sistema operativo. Las sesiones y CSRF almacenados son información sensible. No hay recuperación de contraseña, MFA, verificación por correo, administración de cuentas ni auditoría de cambios. No se ha realizado una auditoría de seguridad independiente. Las sumas usan números IEEE-754 y no son contabilidad fiscal. SQLite síncrono es adecuado para el volumen académico, no para alta concurrencia.

## Migración sin pérdida de datos

La importación requiere una acción explícita en la cuenta visible. El cliente lee `inventario.productos` y nunca elimina ni sobrescribe esa clave. También permite descargar el JSON original, incluso si no puede interpretarlo, e importar archivos desde otro origen/dispositivo. Un JSON malformado no se transforma silenciosamente en inventario vacío durante migración.

Cada lote se procesa con BEGIN IMMEDIATE/COMMIT. Un registro inválido o un conflicto de nombre ejecuta ROLLBACK de todo el lote. Las huellas por usuario evitan duplicar la misma representación JSON al reintentar. Las huellas distinguen orden de claves y contenido: si se cambia la representación, el nombre existente vuelve a detectar el conflicto y no se sobrescribe. Los registros ya importados no se recrean aunque después se borren desde el servidor; importa una copia editada deliberadamente si necesitas restaurarlos.

Máximo 500 registros/lote, cuerpo de 256 KiB y archivo seleccionado de 250 KB. Para más productos deben dividirse copias del respaldo; el original se conserva. No hay importación automática que asigne datos a una cuenta equivocada. Al cambiar protocolo/host/puerto cambia localStorage: descargar en el origen antiguo antes de instalar la PWA en otro origen.

## API externa: Frankfurter v2

Proveedor autorizado por el usuario. Propósito: consultar una tasa de referencia para presentar el valor total del inventario en USD, conservando los precios en MXN. Endpoint real: `GET https://api.frankfurter.dev/v2/rate/mxn/usd`. Sin claves ni registro. Retorna `date`, `base`, `quote` y `rate`.

La API actualiza tasas diariamente; no representa una cotización de venta ni tiempo real. La UI muestra la fecha de la fuente. Frankfurter declara ausencia de cuotas diarias/mensuales y limita tráfico abusivo sin publicar un umbral fijo. Nuestra aplicación cachea durante una hora y comparte solicitudes concurrentes; reiniciar el proceso elimina la caché. No se presenta una tasa inventada si falla el proveedor.

Node aplica timeout de 6 segundos; un error de red, timeout, JSON inválido, base/par/tasa inesperados o estado HTTP no exitoso se convierte en 502 local con mensaje de reintento. El proveedor documenta 400 para parámetros inválidos, 404 para recurso/tasa ausentes y 422 para solicitudes no procesables. El frontend comunica el error y mantiene disponible el CRUD. No hay reintentos automáticos ni uso silencioso de tasas vencidas. El endpoint es fijo, no recibe URLs arbitrarias.

Fuentes primarias consultadas el 6 de noviembre de 2026: [documentación Frankfurter v2](https://frankfurter.dev/), [SQLite en Node.js 24](https://nodejs.org/docs/latest-v24.x/api/sqlite.html), [instalación PWA](https://web.dev/learn/pwa/installation). Se usa v2 porque la documentación declara v1 deprecada.

## Pruebas, resultados y límites de verificación

Ver [matriz de resultados](resultados-y-evidencias.md). La suite local tiene 23 pruebas exitosas: 8 originales, 11 de API y 4 de interfaz/PWA. El conjunto prueba HTTP real y SQLite real, incluidos reinicio, aislamiento, hash, sesiones, CSRF, validación e importación atómica. La prueba de interfaz ejecuta scripts en un DOM mínimo con API real; no sustituye pruebas visuales.

La suite determinista identifica sus dobles de Frankfurter. Separadamente, `npm.cmd run test:external` verificó el recorrido API local → Frankfurter real el 6 de noviembre de 2026 y obtuvo tasa 0.053591 USD por MXN, con fecha de fuente 2026-11-06. Es una observación histórica de prueba, no una constante dentro de la aplicación.

GitHub Actions usa Node 24 en Ubuntu/Windows, sin instalación de dependencias. Se valida package-lock, sintaxis, pruebas y paquete móvil. No se ejecutó remotamente el workflow nuevo porque no se ha autorizado push. No se afirma cobertura porcentual ni ejecución en otro sistema operativo desde esta sesión.

## Operación y tareas pendientes

Cerrar con Ctrl+C antes de copiar `data/` para respaldo. Mantener base, cookies y certificados privados. No desplegar el paquete con una base de pruebas o credenciales incrustadas. El paquete móvil excluye la base y las claves.

Chrome headless real verificó la interfaz, el flujo completo, la consulta numérica externa, los criterios de instalación sin errores, la apertura del shell sin conexión y la recuperación de sesión. Se generaron y revisaron capturas locales; ver la matriz de resultados. Pendiente: revisión manual interactiva, instalación física PWA y capturas del teléfono, HTTPS confiable o conexión USB disponible, grabación del video y ejecución remota de CI tras autorización. El diagnóstico de npm permanece abierto a investigación de la red, sin bloquear el proyecto nativo. Ver [diagnóstico](diagnostico-npm.md) y [versión móvil](version-movil.md).
