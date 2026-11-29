# Proyecto final: Sistema de Inventario

**Materia:** Desarrollo, integración, liberación y monitoreo de software.  
**Estudiante:** [MI NOMBRE COMPLETO]. **Carrera:** Tecnologías de la Información.  
**Universidad, docente, grupo:** [COMPLETAR]. **Fecha:** 29 de noviembre de 2026.  
**Estado:** implementación local y preparación; publicación pendiente.

## 1. Descripción general, problemática y objetivos

Mi proyecto es un inventario web que permite administrar productos mediante una cuenta personal. Busco evitar listas dispersas, pérdidas de registros y errores al calcular existencias. Mi objetivo general es integrar, liberar y supervisar una aplicación existente mediante validaciones reproducibles. Mis objetivos específicos son conservar sus funciones, automatizar comprobaciones, preparar una publicación persistente y medir una mejora real.

## 2. Funcionalidades y tecnologías

Conservo registro, inicio/cierre de sesión, CRUD privado, búsqueda, estadísticas, alertas de pocas existencias, importación y API REST. Uso HTML5, CSS3, JavaScript, Node 24, SQLite, Git y GitHub Actions. La PWA conserva el shell sin conexión; sus datos privados requieren servidor y sesión. No afirmo instalación física realizada.

## 3. Entorno y estructura

Trabajé en Windows/VS Code con Node v24.21.0, SQLite integrado y cero dependencias externas. Uso npm.cmd para evitar el bloqueo de npm.ps1 sin cambiar políticas. server.js contiene API y persistencia; src contiene interfaz/PWA; tests contiene pruebas; scripts contiene verificaciones; .github contiene CI; data es privada; docs contiene documentación. Detallo el análisis en 00.

## 4. Repositorio y commits

Mi repositorio es [sistema-inventario-javascript](https://github.com/JuanTroncoso15/sistema-inventario-javascript). Partí de bbf289d en entrega-2 y trabajé en proyecto-final-u3. Creé un bundle Git, copia privada de data e instantánea SQLite consistente antes de terminar los cambios. Hay ocho commits heredados; no los atribuyo todos a esta etapa. Registré cambios reales sin inventar historial. Véase resultados/git-final.txt.

[CAPTURA: S1-01, historial y pruebas].

## 5. Integración continua y prueba de error

CI usa Node 24 en Linux/Windows, valida sintaxis y lockfile, ejecuta 25 pruebas, smoke HTTP y empaqueta PWA ante push/PR. Antes de editar pasaron las 23 pruebas existentes. Al final pasaron 25 con cero fallos. La ejecución remota del workflow requiere push autorizado.

En prueba-error-u3 agregué un archivo JavaScript temporal inválido. El validador detectó el error con código 1; después de eliminarlo pasó con 0. Guardé ambas salidas y regresé a la rama final limpia de errores intencionales. No presento esta prueba local como Actions remoto.

[CAPTURAS: S1-02 y S1-03, CI remoto pendiente].

## 6. Liberación y despliegue continuo

Preparé versión académica 1.0.0, lockfile, CHANGELOG y etiqueta local v1.0.0-u3. Mi base ya se llamaba 2.0.0: explico el cambio y debo acordar la numeración antes de integrar con main. render.yaml prepara un servicio Node con disco persistente, HTTPS en el proxy, cookies Secure y /health. checksPass condiciona despliegues a CI, con nuevas validaciones durante build. El disco requiere pago y evita pérdida de SQLite entre despliegues; una sola instancia implica interrupciones breves. Fuentes y procedimiento en 02 y 07.

**Enlace público:** [PENDIENTE DE AUTORIZACIÓN Y DESPLIEGUE]. No publiqué ni contraté servicios. La prueba pública de registro, login, CRUD, búsquedas, estadísticas, persistencia y PWA sigue pendiente. Tampoco publiqué 1.0.1: dejé un procedimiento para un cambio real posterior con versión, CI y verificación del producto testigo.

[CAPTURAS: S2-01 a S2-04, publicación y actualización pendientes].

## 7. Monitoreo

Implementé health con consulta SQLite, versión y uptime; devuelve 503 ante fallo de base. En producción emito logs JSON con categoría de ruta, método, estado y tiempo, excluyendo credenciales y datos privados. Los contadores internos reinician por proceso. Preparé las instrucciones para UptimeRobot; el monitor y su historial todavía requieren intervención del usuario.

[CAPTURAS: S3-01 y S3-02].

## 8. Rendimiento y comparación

Realicé cinco rondas de 300 solicitudes por escenario, diez concurrentes y 30 de calentamiento, en loopback y SQLite en memoria. Conservo todas las métricas reales. Identifiqué lecturas repetidas de archivos estáticos e implementé caché de producción limitada a 2 MiB. También identifiqué la carga de todos los productos al consultar uno individual; propongo una consulta SQL específica como mejora futura. La tabla con medias, p95, éxitos, fallos y porcentajes está en 08 y forma parte de esta entrega.

Estas mediciones son exploratorias del transporte HTTP; no equivalen a tiempo visual de carga, Lighthouse o comportamiento público. Chrome y Edge fallaron por timeout de CDP. No inventé capturas ni puntuaciones.

## 9. Problemas encontrados y soluciones

Usé npm.cmd ante la restricción de PowerShell; elevé solo las operaciones Git locales necesarias por protección de .git; documenté la discrepancia de versión; separé pruebas locales y remotas; usé carga nativa al no encontrar k6 y dejé validación visual pendiente ante el fallo de navegador. Conservo salidas y no modifico políticas del equipo ni borro datos para ocultar errores.

## 10. Conclusión personal

Aprendí que una aplicación funcional necesita también verificaciones reproducibles, almacenamiento duradero y monitoreo. Logré ampliar la validación local y medir una mejora conservando el sistema existente. Mi límite actual es la evidencia externa: debo autorizar publicación, verificarla y grabar mi demostración antes de considerar completa la entrega universitaria. La matriz 09 distingue lo completado de lo pendiente sin convertir preparación en resultados públicos.
