# Informe final — Sistema de Inventario DMI 2.1.2

Revisión de cierre del 9 de diciembre de 2026. Código desplegado: **897d92da7f3a4b72508e0aa372fd7c85a0061f36**. No se cambia la aplicación, no se despliega ni se modifica el plan o Auto-Deploy en esta revisión. Los cambios preparados son documentación, exclusiones y la herramienta QA remota previamente ejecutada.

## Resultados y evidencia

| Área | Resultado | Evidencia y límite |
|---|---|---|
| Código de aplicación | Sin diferencias con 897d92d en servidor, src, Android y package/lock | Comparación Git; el cierre documental se mantiene separado |
| Pruebas automáticas locales | 33/33 desarrollo y 33/33 producción simulada, sin fallos | resultados/revision-final/validation.json y validation.txt; SQLite en memoria/temporal |
| CI | Linux y Windows exitosos para 897d92d | Runs 48358007564 y 48361938462; desarrollo/producción simulada |
| API HTTPS remota | 14 escenarios aprobados | resultados/remote-qa-2.1.2.json; no se repiten para crear más cuentas en el cierre |
| Servidor actual | HTTP 200, status ok, version 2.1.2 | resultados/revision-final/health.json; uptime variable |
| Despliegue | Live, SHA 897d92d, duración 39.7 s | Datos del panel reportados por el propietario; no duración medida por el asistente |
| APK Release | Firma válida, esquema v2 | resultados/revision-final/apk-verificacion.json y apksigner-publico.txt |
| Identidad | mx.edu.dmi.inventario, 2.1.2, versionCode 20102 | Manifiesto compilado y output-metadata.json |
| Seguridad Android | No depurable; únicamente INTERNET | Manifiesto del APK real; sin permisos peligrosos adicionales |
| Instalación/manual | Release y Debug instalados y probados en Motorola Edge 50 Fusion | Reportado por el propietario; no se simulan capturas ni pruebas instrumentadas |
| PWA | Código y shell offline probados; Chrome real registrado | No demuestra instalación física PWA |
| Documentación | Consolidada con estados actuales y resultados históricos identificados | README, CHANGELOG y documentos 01–21 |
| Git/etiqueta | Commit documental y v2.1.2 preparados, no ejecutados | Documento 21; etiqueta debe señalar 897d92d |
| Distribución | APK, checksum, instrucciones y ZIP académico preparados | artifacts/entrega-final-2.1.2/; distribución privada, sin publicación |

## Identificación del APK entregable

- Archivo original revisado: android/app/build/outputs/apk/release/app-release.apk.
- Tamaño comprobado: 12856 bytes.
- SHA-256 del APK: `A039EED448B88A4ECB81AC202799040DCBBE1B82FB6FDCFA117C29814DF3CB2F`.
- SHA-256 del certificado público: `4cc6deca1e72ebae9f140d4bf372bd910315d755633d654ed90351d4a92f7285`.
- El hash del archivo y la huella del certificado son valores diferentes. No se distribuye ni se accede al keystore para esta revisión.
- apksigner verificó firma v2. Los otros esquemas false no significan firma inválida: el verificador terminó con salida 0 para este APK/API compatibles.

Los campos y la firma del APK son verificables; no se presenta una compilación reproducible o atestación criptográfica del commit embebida en el binario. El commit 897d92d identifica el código desplegado y la copia fuente de la entrega.

## Datos y privacidad

Las pruebas usan datos ficticios. La comprobación remota previa eliminó sus productos y cerró sesiones; quedaron dos cuentas ficticias porque no hay endpoint de eliminación. No se guardaron correos, contraseñas, cookies ni CSRF en el reporte.

Se revisan archivos Git, historial y contenido del paquete seleccionado mediante reglas de rutas sensibles y patrones conocidos. Keystores, claves, .env privados, SQLite, perfiles, credenciales y respaldos no forman parte del commit propuesto ni del ZIP. .env.example es una plantilla pública permitida. El certificado público de un APK firmado es público; no contiene la clave privada. Los patrones no garantizan detectar cualquier secreto desconocido.

La distribución sale de una selección explícita: fuente archivada desde 897d92d, documentación final y APK verificado. No se copia todo el workspace ni data/, artifacts/ privados, .git, .gradle-home, cachés, keystores o android/local.properties. La auditoría del ZIP, inventario y checksums se guardan junto a la entrega.

## Render Free: limitación aceptada

Servicio existente srv-dc95nbvlk1mc73dsvl6g, Virginia, plan Free y Auto-Deploy Off según confirmación del propietario. DB_PATH=/tmp/inventario.sqlite, sin disco persistente ni Shell/SSH. El almacenamiento puede perder usuarios, productos y sesiones al reiniciar, redesplegar o suspenderse. No existe respaldo completo remoto en esta entrega; la copia SQLite local no lo sustituye. El propietario aceptó pérdida de datos exclusivamente ficticios para la demostración.

La exportación JSON preserva productos por cuenta, no contraseñas, sesiones ni una base completa. El APK firmado no vuelve persistente al servidor. No se contrata nada ni se altera esa configuración. render.yaml conserva una referencia Starter con disco que no representa este servicio Free: no aplicarlo como Blueprint.

## Pendientes reales

1. Adjuntar capturas del teléfono Release, build, instalación y panel Live/Auto-Deploy Off. Hay logs y verificaciones; no se aportaron esas imágenes en el proyecto.
2. Completar un acta manual por caso con fecha, SO, versión WebView, resultado y evidencia. El reporte general del propietario no permite inventar resultados individuales.
3. Adjuntar video si lo exige la rúbrica. No se encontró uno entre la documentación disponible.
4. Acreditar instalación física PWA solo si se exige adicionalmente al APK; no equiparar el APK o Chrome móvil simulado con esa instalación.
5. Actualización entre dos Releases de la misma firma y pruebas Android instrumentadas: no acreditadas. No se inventan ni se agregan como requisitos obligatorios sin rúbrica.
6. Persistencia remota duradera y recuperación completa: no resueltas en Render Free con SQLite efímero; limitación expresa, no prueba aprobada.
7. Autorizar commit documental, creación/publicación de etiqueta y cualquier release externo. La revisión no los ejecuta.
8. Revisar el ZIP y su SHA-256 y entregarlo al profesor por el canal elegido; no se envió ni publicó.

No se proporcionó la rúbrica final completa ni el formato académico exigido; no se asigna calificación ni se asegura cumplimiento de requisitos no visibles. PDFs antiguos U3 son históricos y no se presentan como documento final actualizado.

## Conclusión

La aplicación desplegada y el APK Release cuentan con verificaciones técnicas positivas dentro de sus alcances. La entrega se prepara para revisión con fuente exacta, documentación, distribución y checksums. La aceptación manual depende del reporte del propietario y faltan sus evidencias adjuntas. La persistencia efímera y la ausencia de respaldo remoto completo quedan declaradas.
