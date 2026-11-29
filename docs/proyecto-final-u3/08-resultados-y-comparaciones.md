# Resultados y comparación

Medí HTTP local con Node v24.21.0 en win32. Usé diez solicitudes concurrentes, 30 de calentamiento y cinco rondas de 300 por escenario. Las rutas fueron /, /css/styles.css y /js/app.js. Consumí el cuerpo completo de cada respuesta. SQLite fue en memoria y no usé datos personales.

El escenario inicial corresponde a server.js de bbf289d; el final incorpora caché de producción y monitoreo. Los archivos JSON contienen fechas UTC de captura; mi fecha de entrega en México es 29 de noviembre de 2026.

| Métrica (promedio de cinco rondas) | Antes | Después | Reducción |
|---|---:|---:|---:|
| Latencia media (ms) | 21.862 | 9.891 | 54.75% |
| p95 por ronda (ms) | 34.027 | 14.723 | 56.73% |
| Tiempo de ronda (ms) | 661.496 | 299.336 | 54.75% |
| Solicitudes medidas | 1500 | 1500 | No aplica |
| Exitosas | 1500 | 1500 | No aplica |
| Fallidas | 0 | 0 | No aplica |

Uso (antes - después) / antes × 100. El promedio de cinco p95 no es el p95 global: no conservé las muestras individuales. No calculo mejora porcentual de cero fallos.

## Detalle por ronda

| Ronda | Media antes | Media después | p95 antes | p95 después |
|---|---:|---:|---:|---:|
| 1 | 23.245 | 14.524 | 35.244 | 24.125 |
| 2 | 27.782 | 11.144 | 58.668 | 15.792 |
| 3 | 24.780 | 9.322 | 29.983 | 12.785 |
| 4 | 17.800 | 7.412 | 22.982 | 8.905 |
| 5 | 15.700 | 7.055 | 23.256 | 12.008 |

## Interpretación y límites

Observé menor latencia tras la caché. Son rondas cortas exploratorias: el JIT, antivirus y otros procesos pueden influir. No controlé toda la actividad del equipo ni alterné escenarios al azar. No atribuyo todo el porcentaje exclusivamente a la caché ni extrapolo a Render. No son tiempos de renderizado, LCP o puntuaciones Lighthouse.

## Repetir y completar

Ejecuté `node scripts/load-local.js RUTA_JSON`. Para comparar de nuevo con la base debo usar una copia aislada del commit bbf289d y el mismo script; no sobrescribir la rama final ni data. El parámetro cacheStatic:true del script se ignora en la implementación inicial que no tenía caché. La configuración final activa la caché de producción sin habilitar cookies HTTPS para esta instancia HTTP en loopback.

Para medir carga visual, inicio `node server.js`, abro Chrome DevTools y guardo Network y Lighthouse en modo móvil, con la misma ventana, perfil, caché y condiciones antes/después. Registro fecha, URL, modo de red, dispositivo, caché fría/caliente y tres ejecuciones; guardo informes HTML/JSON. No afirmo que esas mediciones ya existan. El intento automatizado terminó en CDP timeout: Page.enable en Chrome y Edge.

Para carga autenticada futura usaré una cuenta ficticia, límites razonables y un servicio local o de pruebas autorizado. Esta medición actual cubre recursos públicos, no concurrencia de scrypt ni CRUD bajo carga.

## Revisión posterior del navegador

Resolví CDP fuera del sandbox de la sesión sin cambiar políticas ni desactivar seguridad. Lighthouse 13.6.0 produjo resultados locales reales: performance: 100, accessibility: 100, best-practices: 96, seo: 90. Alcance: Pantalla pública local sin sesión; una ejecución móvil simulada, no evaluación de CRUD autenticado. Esta medición es distinta de la comparación HTTP anterior. Informes completos en artifacts/lighthouse/.
