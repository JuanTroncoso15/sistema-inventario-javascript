# Resultados y conclusiones

**Cierre vigente:** ver [informe final](20-informe-final.md) y resultados/revision-final/. Servidor 2.1.2, APK Release firmado 2.1.2/20102, validación automática final y QA remoto acreditados dentro de sus alcances. La instalación y las pruebas manuales del teléfono son reportadas por el propietario. Los párrafos siguientes conservan cronología y resultados previos; las menciones de herramientas faltantes o APK pendiente son históricas.

Actualización de publicación: los párrafos de preparación siguientes conservan resultados históricos. El propietario confirmó URL y herramientas y reportó Debug probado en Motorola; se verificó su metadata. Autorizó publicación/despliegue posteriormente. Se agregó una prueba de respaldo online, total 33; las evidencias prepublicación se guardan en resultados/prepublicacion/. Consultar 17-publicacion-2.1.2.md para el estado vigente. No extrapolar resultados históricos a un despliegue pendiente.

La ejecución vigente está registrada en [resultados/validation.json](resultados/validation.json). Cada etapa conserva salida y código de retorno; no se reemplazan errores de un proveedor por tasas ficticias. Los archivos de U3 son históricos.

Se verificaron primero las 25 pruebas heredadas después de las correcciones iniciales. Después se incorporaron siete pruebas y se amplió el escenario de interfaz para exportación, logout offline y revocación al recuperar red. La validación final ejecuta la suite completa en desarrollo y producción, sintaxis, coherencia de versión, privacidad, smoke, proveedor real y paquete PWA.

La prueba de producción usa un servidor local HTTP que representa el backend detrás de un proxy HTTPS, con cookies Secure enviadas explícitamente por los clientes de prueba. No certifica TLS remoto ni comportamiento de cookies de un navegador sobre HTTPS. La prueba específica comprueba que producción sin configuración segura es rechazada.

El proyecto Android prepara HTTPS del mismo origen, firma por variables privadas y permisos mínimos. Se descargó el Gradle Wrapper oficial 8.13; SHA-256 del JAR: `81a82aaea5abcc8ff68b3dfcb58b3c3c429378efd98e7433460610fecd7ae45f`. La distribución ZIP también tiene checksum fijado. `gradlew --version` falló por falta de Java. No se generó APK Debug, Release ni firma; no se afirma compatibilidad probada en teléfono.

El resultado es una versión local corregida y documentada, con preparación Android y evidencia automática reproducible. Para cerrar la entrega faltan herramientas, URL confirmada, pruebas remotas/físicas, firma del propietario y capturas. No hay commits, push, despliegues, publicación ni contratación en este trabajo.

Resultado registrado: 32/32 pruebas en desarrollo y 32/32 en producción, sin omisiones ni fallos. Frankfurter real respondió con fecha 2026-12-09 y tasa 0.050382 USD/MXN; es una observación de esa ejecución, no un valor fijo del producto.

Chrome headless real pasó el flujo, incluida descarga del JSON actual y verificación de contenido, logout offline, recarga bloqueada y revocación tras recuperar red (auth/me respondió 401). La primera ejecución agotó Page.enable dentro del sandbox; pasó fuera del aislamiento con perfil temporal sin cambiar opciones de seguridad. Ver resultados/navegador.json y evidencias/. Son capturas de escritorio/móvil simulado, no de teléfono instalado.
