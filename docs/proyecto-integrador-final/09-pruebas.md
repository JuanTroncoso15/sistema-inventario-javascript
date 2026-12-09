# Matriz de pruebas

Validación final: `node scripts/validate.js artifacts/revision-final-2.1.2/validation`. Usa bases ficticias en memoria/temporales; nunca abre data/inventario.sqlite. Ver [validation.json final](resultados/revision-final/validation.json), sus logs y el [informe consolidado](20-informe-final.md). Los resultados anteriores permanecen como evidencia histórica, incluidos fallos reales del proveedor externo.

| Caso | Cobertura / archivo | Tipo y límite |
|---|---|---|
| Login válido/incorrecto, hash, cookie, CSRF, logout | tests/api.test.js | API HTTP real y SQLite |
| Aislamiento entre propietarios, CRUD | tests/api.test.js | Dos cuentas ficticias; IDs ajenos |
| Formularios y datos inválidos | tests/inventario.test.js, api.test.js | Cliente/servidor; no todas las combinaciones visuales |
| Importación atómica y repetible | tests/api.test.js | Rollback y reintentos |
| Reinicio y persistencia | tests/api.test.js | Archivo SQLite temporal |
| Interfaz, búsqueda, carga, vacío, red y recuperación | tests/interface.test.js | DOM mínimo + API real, no navegador físico |
| Logout offline, recarga y revocación | tests/final.test.js, interface.test.js | API en VM y flujo de interfaz sin red |
| Exportación actual y restauración JSON | tests/final.test.js, interface.test.js | Cuenta aislada; estado actualizado y eliminado |
| Backup SQLite detenido y restauración | tests/final.test.js | Otra ruta, cuenta/sesión/productos, PRAGMA integrity_check |
| Límites por cuenta y proxy explícito | tests/final.test.js | Cabecera no confiable ignorada; IP inválida ignorada |
| Fechas Frankfurter | tests/final.test.js | Reloj inyectado; imposible/futura rechazada y pasada aceptada |
| Errores/caché de tercero | tests/api.test.js | Dobles identificados, sin Internet |
| Consumo real Frankfurter | scripts/check-external.js | Proveedor real; depende de red y fecha del servidor |
| PWA, iconos y shell offline | tests/interface.test.js, scripts/smoke.js | Recursos y comportamiento JS, sin instalar |
| Monitoreo y logs sanitizados | tests/monitoring.test.js | Health, contadores y exclusión de secretos |
| Modo desarrollo/producción | Suite completa en ambos modos | Producción con COOKIE_SECURE; proxy HTTPS simulado, no TLS extremo a extremo |
| Android Debug/Release | Debug: metadata verificada; Release: firma, identidad, versión, permisos y no depurable verificados | Instalación y pruebas manuales reportadas por el propietario; faltan capturas/acta |
| Chrome real, descarga JSON y logout offline | scripts/browser-check.js; resultados/navegador.json | Aprobado fuera del sandbox con perfil temporal; no teléfono |
| API remota, HTTPS real | 14 escenarios aprobados | resultados/remote-qa-2.1.2.json; datos ficticios, sin reiniciar servicio |
| PWA instalada en teléfono | No acreditada | No confundir con APK Release ni Chrome a 390 px |

Se conservaron las 25 pruebas existentes y se añadieron siete de correcciones más una de respaldo online con WAL: 33 en total. La nueva prueba tests/backup.test.js verifica restauración de datos ficticios, fuente intacta y rechazo de sobrescritura o fuente inexistente. La prueba antigua de rate limit se ajustó a fallos repetidos de una misma cuenta: ya no espera bloquear cuentas distintas después de éxitos. No se declara porcentaje de cobertura, auditoría de penetración ni prueba Android instrumentada.

El propietario reportó pruebas manuales de Debug y Release instalados en Motorola Edge 50 Fusion. Falta adjuntar un acta por caso con fecha, SO, WebView, resultado y capturas: el reporte general no acredita individualmente todos los casos. PWA física, actualización entre dos Releases con la misma firma y pruebas Android instrumentadas no se han acreditado. No probar persistencia mediante reinicios de Render Free: puede perderse la base temporal.
