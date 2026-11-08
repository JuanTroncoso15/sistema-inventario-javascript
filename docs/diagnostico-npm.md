# Diagnóstico de npm: ECONNRESET

Fecha: 6 de noviembre de 2026, America/Mexico_City. No se modificaron ajustes globales de npm, DNS, proxy, firewall, certificados ni política de ejecución.

## Hallazgos observados

**Recomprobación posterior:** al retomar el diagnóstico, `npm.cmd ping --fetch-retries=0 --fetch-timeout=10000`, ejecutado con autorización fuera del aislamiento, devolvió **PONG en 415 ms**. No se modificaron configuraciones para conseguirlo. El registro vuelve a ser accesible en esta comprobación; el fallo anterior fue intermitente y su causa exacta sigue sin determinarse. Un ping correcto no acredita por sí solo una instalación completa. No se instaló Express porque la implementación HTTP nativa ya cumple el proyecto sin dependencias externas.

La tabla siguiente conserva los resultados del diagnóstico inicial, cuando el fallo sí se reproducía.

| Comprobación | Resultado |
| --- | --- |
| Node.js | v24.21.0 |
| npm mediante `npm.cmd` | 11.19.0 |
| `npm` en PowerShell | `npm.ps1` bloqueado por ExecutionPolicy; problema separado de la red |
| `npm.cmd config get registry` | `https://registry.npmjs.org/` |
| `proxy` / `https-proxy` | null / null |
| `strict-ssl` / `cafile` | true / null |
| Resolución DNS del registro | Resuelve direcciones IPv4 y respuestas DNS IPv6 |
| `npm.cmd ping --fetch-retries=0 --fetch-timeout=15000` | ECONNRESET |
| Mismo ping fuera del entorno restringido, autorizado | ECONNRESET |
| HTTPS nativo de Node al ping del registro | ECONNRESET |
| HTTPS forzando IPv4 para el registro | ECONNRESET |
| Intento de resolución IPv6 a través de Node | ENOENT en este entorno |
| HTTPS de Node a Frankfurter | 200, JSON real |

El error se reproduce sin Express y sin npm, mediante HTTPS nativo. Por tanto, no lo causa el código del inventario, una dependencia de Express ni el caché de npm. Ejecutar fuera del entorno restringido no lo resolvió y forzar IPv4 tampoco. La resolución DNS funciona para IPv4; el fallo ocurre al comunicarse con el destino del registro.

**No se ha determinado la causa exacta del reinicio de conexión.** La evidencia es compatible con un filtro/proxy de red, antivirus con inspección HTTPS, ruta o bloqueo específico del registro; no permite atribuirlo a uno de ellos. Que otro servicio HTTPS responda descarta una caída total de Internet, pero no descarta problemas selectivos de TLS o red.

## Acciones realizadas

Se revisaron valores puntuales de configuración evitando imprimir archivos con tokens. Se hicieron pings con tiempo máximo y sin reintentos infinitos, se repitió con permiso fuera del aislamiento, se comprobó DNS y se probó HTTPS directo y familia IPv4. Se utilizó `npm.cmd` para evitar el problema independiente de PowerShell sin cambiar ExecutionPolicy.

No se desactivó strict-ssl, no se usó HTTP sin TLS ni un mirror no autorizado, no se limpiaron cachés ni se borraron archivos. No se insistió en instalar Express cuando el registro no respondía: la alternativa HTTP nativa ya cumple la API REST y todas las pruebas funcionan sin paquetes.

## Continuación sugerida para resolver la red

1. Ejecutar `npm.cmd ping --fetch-retries=0 --fetch-timeout=15000` en otra red confiable (por ejemplo, un hotspot autorizado). Si allí funciona, el problema queda localizado a la red original.
2. Consultar al administrador de la red si `registry.npmjs.org:443` está filtrado o requiere proxy corporativo. No introducir credenciales de proxy en un repositorio.
3. Si existe inspección TLS institucional, solicitar su certificado y configuración oficial; no desactivar la validación de certificados.
4. Cambiar proxy, DNS, certificados, antivirus o firewall solamente con autorización explícita y evidencia de necesidad.

La instalación de Express no es requisito técnico para esta solución. El proyecto evita el registro tanto al arrancar como al ejecutar pruebas y preparar el paquete. CI también usa únicamente módulos nativos y no requiere `npm ci`.

## Comandos seguros de reproducción

```powershell
npm.cmd --version
npm.cmd config get registry
npm.cmd config get proxy
npm.cmd config get https-proxy
npm.cmd config get strict-ssl
npm.cmd config get cafile
npm.cmd ping --fetch-retries=0 --fetch-timeout=15000
```

No compartir `npm config list`, `.npmrc` completos o logs sin revisar: pueden contener información privada. El archivo de log generado por npm quedó en su caché de usuario; no se incorporó al proyecto.
