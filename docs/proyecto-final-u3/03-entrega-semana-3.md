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

No encontré k6 ni pandoc en PATH; la carga nativa sigue siendo válida. El fallo inicial de Chrome/Edge está registrado en resultados/navegador.txt. En la revisión lo resolví ejecutando Chrome fuera del sandbox de esta sesión, sin cambiar políticas ni desactivar seguridad. La prueba real del navegador pasó y generó tres capturas. Lighthouse 13.6.0 auditó la pantalla pública local: rendimiento 100, accesibilidad 100, buenas prácticas 96 y SEO 90. Conservo alcance e informes en 11. Los PDF se generan ahora con Chrome.

[CAPTURA S3-01: health y logs sanitizados].

[CAPTURA S3-02: UptimeRobot con historial real].

[CAPTURA S3-03: Lighthouse y DevTools con fecha y entorno].
