# Semana 3: monitoreo y rendimiento

Agregué /health sin autenticación y con Cache-Control no-store. Consulta SQLite y responde 200 con estado, versión y uptime, o 503 si falla la consulta. No publica cuentas ni rutas de disco.

En producción registro JSON por solicitud finalizada con categoría de ruta, método, estado y duración. No registro URL cruda, query, IP, cuerpos, correos, cookies, tokens ni contraseñas. Los contadores internos acumulan solicitudes, estados, tiempo total y errores 5xx; reinician con el proceso y no son un endpoint público. Con los logs puedo revisar 401/403 repetidos, 5xx y duraciones inesperadas. No es una auditoría de usuarios.

Preparé UptimeRobot mediante instrucciones: crearé un monitor HTTPS GET de https://DOMINIO/health, verificaré respuesta 200, elegiré el intervalo disponible en mi plan y configuraré alertas a mi correo. Revisaré costo y frecuencia en el panel antes de contratar. No hay un monitor ni historial remoto creado desde esta sesión.

## Mediciones reales y oportunidades

Usé scripts/load-local.js, basado en Node: diez solicitudes concurrentes, 30 de calentamiento y cinco rondas de 300. Utiliza una instancia propia en loopback y SQLite en memoria, sin datos reales. Conservo JSON antes/después y la comparación en 08. Mido HTTP con consumo completo de respuesta, no carga visual ni LCP.

Identifiqué dos oportunidades reales:

1. Cada petición estática volvía a leer el archivo. Implementé caché de producción limitada a 2 MiB por proceso; se renueva al reiniciar/desplegar. En desarrollo sigo leyendo cambios. No almaceno health ni API.
2. Consultar un producto individual carga todos los productos del usuario y busca en memoria. Propongo SQL parametrizado por user_id e id y reutilización de sentencias; falta medir inventarios grandes antes de implementar esta segunda mejora.

Las mediciones finales incluyen monitoreo y caché. Los resultados dependen de JIT, antivirus y actividad del equipo: no prueban un SLA ni aíslan causalidad rigurosamente.

No encontré k6 ni pandoc en PATH. Chrome falló dos veces con CDP timeout: Page.enable; probé además Edge y conservé su salida actual en resultados/navegador.txt. No inventé puntuación Lighthouse, capturas ni validación visual. El documento 08 explica cómo completar esas mediciones.

[CAPTURA S3-01: health y logs sanitizados].

[CAPTURA S3-02: UptimeRobot con historial real].

[CAPTURA S3-03: Lighthouse y DevTools con fecha y entorno].
