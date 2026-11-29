# Lista exacta de evidencias

Conservo resultados/antes.json y despues.json, error-controlado.txt, error-corregido.txt, verificacion-final.txt, navegador.txt y git-final.txt. No reutilizo capturas antiguas de artifacts como evidencia actual. Guardaré las siguientes capturas manuales en evidencias/:

| ID | Archivo sugerido | Qué debo mostrar |
|---|---|---|
| S1-01 | 01-git-pruebas.png | Rama, historial y resumen de 25 pruebas |
| S1-02 | 02-ci-exitoso.png | URL Actions, commit y ambos jobs verdes |
| S1-03a | 03-ci-error.png | Actions fallido y error de sintaxis |
| S1-03b | 04-ci-corregido.png | Nuevo commit y Actions corregido |
| S2-01 | 05-render.png | Servicio, commit y health aprobado |
| S2-02a | 06-acceso.png | Acceso y sesión ficticia iniciada |
| S2-02b | 07-crud.png | Producto ficticio creado y editado |
| S2-02c | 08-busqueda-estadisticas.png | Búsqueda, totales y alertas |
| S2-02d | 09-eliminacion.png | Eliminación de otro producto ficticio |
| S2-03a | 10-persistencia.png | Mismo producto antes/después de reinicio y deploy |
| S2-03b | 11-version-101.png | Commit, deploy y health de 1.0.1 |
| S2-04 | 12-pwa.png | Icono en teléfono y ventana independiente |
| S3-01 | 13-health-logs.png | Health y líneas JSON sin secretos |
| S3-02 | 14-uptimerobot.png | URL, historial y tiempos reales |
| S3-03a | 15-lighthouse.png | Informe con fecha, URL y modo |
| S3-03b | 16-devtools.png | Network con carga, solicitudes y caché |
| S3-04 | 17-comparacion.png | Tabla 08 y JSON originales |
| VIDEO | 18-video.png | Grabación propia con cámara y pantalla |

Necesito autorización previa para push, prueba remota y publicación. Ocultaré datos reales, cookies, contraseñas, claves y facturación. Usaré cuentas ficticias. Las salidas locales de sintaxis no equivalen a Actions remoto.

## Evidencia nueva de revisión

Ya generé inventario-desktop.png, inventario-mobile.png y error-conexion.png con Chrome real y datos ficticios. No equivalen a servicio público ni instalación física. Conservo navegador-exitoso.json y lighthouse-resumen.json en resultados/. Las salidas CI locales están en resultados/ci-control/. Las capturas remotas, del teléfono y del video siguen pendientes.

## Evidencias remotas confirmadas

La publicación de GitHub y el envío secuencial de fallo/corrección fueron autorizados y ejecutados. No autoricé ni realicé despliegue público, pagos o publicación de etiquetas.

| Ejecución | ID | Commit | Linux | Windows | Enlace |
|---|---|---|---|---|---|
| Publicación inicial | 46235516728 | 8b66850 | success | success | [Abrir ejecución](https://github.com/JuanTroncoso15/sistema-inventario-javascript/actions/runs/46235516728) |
| Error controlado | 46235599602 | 56dd46f | failure | failure | [Abrir ejecución](https://github.com/JuanTroncoso15/sistema-inventario-javascript/actions/runs/46235599602) |
| Corrección | 46235687787 | 0e3d481 | success | success | [Abrir ejecución](https://github.com/JuanTroncoso15/sistema-inventario-javascript/actions/runs/46235687787) |

Ver 12-resultados-github-actions.md para los nueve nombres de capturas, URLs de cada job y ubicación de los artefactos descargados.
