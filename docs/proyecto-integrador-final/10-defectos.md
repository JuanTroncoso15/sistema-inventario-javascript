# Registro de defectos y correcciones

| ID | Defecto observado | Corrección / evidencia | Estado |
|---|---|---|---|
| D01 | Respaldo descargaba solo localStorage heredado | Endpoint privado y botón de exportación SQLite; conserva botón anterior; tests/final e interface | Corregido y probado localmente |
| D02 | 15 autenticaciones por IP podían bloquear usuarios del mismo proxy | Límite por cuenta, techo de red separado, proxy explícito; tests/final | Corregido dentro del alcance; validar proxy remoto |
| D03 | Logout sin red mantenía productos visibles | Bloqueo persistente, limpieza inmediata, revocación diferida y login explícito | Probado en VM/DOM; teléfono pendiente |
| D04 | Fecha de tercero solo validaba formato | Calendario real y fecha no futura UTC; reloj inyectado | Pruebas deterministas aprobadas; ver consulta real |
| D05 | Versión/documentación mezclaba 2.1.0 y 2.1.1 | Producto preparado 2.1.2, README y changelog vigentes | Actualizado localmente |
| D06 | Revisión visual detectó un toast de producto todavía visible después del logout | Limpiar toast, temporizador y búsqueda junto con la sesión; aserciones de DOM y Chrome | Corregido; ver ejecuciones finales |
| E01 | npm view falló por caché fuera del área escribible (EPERM) | Repetición con --cache .npm-cache tuvo éxito | Resuelto sin instalación global |
| E02 | Invoke-WebRequest falló al descargar Gradle por recepción TLS | Descarga HTTPS con fetch de Node; wrapper contrastado con hash oficial | Resuelto sin desactivar validación TLS |
| E03 | gradlew --version falló sin Java | Procedimiento de instalación/configuración documentado | Pendiente de intervención manual |
| E04 | Chrome agotó Page.enable dentro del sandbox | Mismo script fuera del aislamiento, perfil temporal y sin --no-sandbox; flujo completo aprobado | Resuelto para QA de escritorio |

Se detectaron diferencias de codificación/BOM al aplicar parches; se verificaron los archivos y se repitió la edición con anclas compatibles. No se atribuyen esos fallos de herramienta a la aplicación.

No se fabricaron fallos remotos, capturas, compilaciones, firmas ni commits para demostrar correcciones. Los registros de pruebas pertenecen al árbol local modificado.
