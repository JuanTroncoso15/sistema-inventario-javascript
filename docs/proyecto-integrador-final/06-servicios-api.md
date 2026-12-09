# Servicios y API

Todas las rutas siguientes son del mismo origen HTTPS. Las respuestas privadas usan JSON y `Cache-Control: no-store`. Las escrituras privadas exigen cookie válida y `X-CSRF-Token`; el cliente lo obtiene de auth/me o login/registro.

| Método | Ruta | Resultado |
|---|---|---|
| POST | /api/auth/register | Crear cuenta y sesión (201) |
| POST | /api/auth/login | Autenticar y rotar sesión (200) |
| GET | /api/auth/me | Usuario actual y CSRF (200/401) |
| POST | /api/auth/logout | Revocar sesión actual (200) |
| GET / POST | /api/products | Listar / crear (200/201) |
| GET / PUT / DELETE | /api/products/:id | Consultar / editar / eliminar; ajeno da 404 |
| GET | /api/products/export | Array de productos actuales del propietario; attachment JSON |
| POST | /api/products/import | {products:[...]} → imported, skipped, products |
| GET | /api/exchange-rate | base, currency, rate, date, provider |
| GET | /health | Disponibilidad SQLite, versión y uptime; sin credenciales |

Producto: `id, nombre, categoria, precio, cantidad, fechaRegistro`. Precio no negativo con dos decimales, cantidad entera no negativa; máximo 1 000 000 000. Nombre máximo 80; categoría máximo 50. El servidor valida todos los datos. Fecha ISO de calendario; no se acepta una fecha inexistente.

Importación: máximo 500 productos y cuerpo de 256 KiB; selector web limita a 250 KB. Conflictos cancelan el lote completo, sin sobrescribir. Exportaciones mayores requieren dividirse antes de reimportar bajo esos límites.

Errores relevantes: 400 validación, 401 acceso, 403 CSRF/origen, 404 recurso, 409 registro no disponible, 413 tamaño, 415 formato, 429 límite, 502 proveedor y 500 genérico. El cliente tiene timeout de 12 segundos; una operación cuyo resultado se desconoce debe verificarse antes de repetirse.

Frankfurter se consulta en `https://api.frankfurter.dev/v2/rate/mxn/usd`, desde Node, sin enviar usuarios ni productos. Timeout 6 segundos, caché 1 hora, validación base/par/tasa positiva y fecha no futura respecto al día UTC del servidor. Se aceptan fechas pasadas por fines de semana y feriados; se muestra la fecha, no se garantiza actualidad intradía. No hay tasa inventada ni fallback silencioso.
