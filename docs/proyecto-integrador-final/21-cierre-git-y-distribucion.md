# Cierre de Git y distribución — preparado, sin ejecutar

## Referencias que se conservan

- Rama de código proyecto-final-u3: 897d92da7f3a4b72508e0aa372fd7c85a0061f36.
- Rama release/2.1.2: el mismo código.
- Rama documental de trabajo: docs/render-free-2.1.2, base 22b61d3.
- Commit final documental: todavía no existe. Su mensaje y lista de archivos se preparan bajo artifacts/entrega-final-2.1.2/preparacion/.
- Etiqueta v2.1.2: todavía no creada. Debe apuntar explícitamente a 897d92d, no a HEAD documental.

No se ejecutan git add, commit, tag, push, merge, publicación de release ni despliegue durante esta preparación. Los cambios quedan revisables en el working tree; se conserva la aplicación existente.

## Contenido propuesto del commit

README y CHANGELOG consolidados, .gitignore reforzado para APK/AAB, documentación final, resultados públicos sanitizados y scripts/remote-smoke.js como herramienta QA ya usada en la fase previa. No cambia servidor, src, Android, package ni dependencias. El script QA no se ejecuta automáticamente en CI ni en el servidor; requiere autorización porque crea cuentas ficticias.

Los registros históricos no se convierten en éxitos nuevos. Las comprobaciones finales se guardan aparte en resultados/revision-final/. No se incluyen binarios de distribución ni archivos privados en el commit.

## Material listo para aprobación

En artifacts/entrega-final-2.1.2/preparacion/ se preparan:

- MENSAJE-COMMIT.txt: título y cuerpo propuestos.
- ARCHIVOS-COMMIT.txt: lista exacta de cambios candidatos, incluidos archivos nuevos.
- CAMBIOS-RASTREADOS.patch: diff de archivos ya rastreados; los nuevos se enumeran y copian aparte para revisión.
- archivos-nuevos/: copia revisable de los archivos nuevos propuestos, sin datos privados.
- MENSAJE-ETIQUETA.txt: anotación propuesta para v2.1.2.
- REFERENCIAS-GIT.json: SHA aprobado, base documental y estado de etiqueta.
- INSTRUCCIONES-APROBACION.md: comandos que solo deben ejecutarse después de autorización.

Después de aprobar, se debe volver a revisar diff y privacidad, crear el commit documental y crear una etiqueta anotada con SHA explícito:

```powershell
# NO ejecutar antes de la autorización del propietario.
git tag -a v2.1.2 897d92da7f3a4b72508e0aa372fd7c85a0061f36 -F artifacts/entrega-final-2.1.2/preparacion/MENSAJE-ETIQUETA.txt
```

Publicar rama, etiqueta o release requiere autorización separada o explícita que cubra esas acciones. No mover etiquetas existentes ni usar force. El SHA de un futuro commit documental no sustituye al commit de código desplegado.

## Carpeta de entrega

Salida preparada bajo artifacts/entrega-final-2.1.2/:

```text
Sistema-Inventario-DMI-2.1.2/
  LEEME-ENTREGA.md
  distribucion/
    Sistema-Inventario-2.1.2-20102-release.apk
    SHA256SUMS.txt
    CERTIFICADO-PUBLICO.txt
    VERIFICACION-APK.json
    INSTALACION.md
  documentacion/
    README.md
    CHANGELOG.md
    proyecto-integrador-final/
  codigo-897d92d/
    ... snapshot exacto de los archivos versionados en 897d92d ...
  herramientas-qa/
    remote-smoke.js
  REFERENCIAS-GIT.json
  MANIFIESTO-SHA256.txt
Sistema-Inventario-DMI-2.1.2.zip
Sistema-Inventario-DMI-2.1.2.zip.sha256
AUDITORIA-ENTREGA.json
preparacion/
```

La documentación dentro del snapshot de código es histórica, tal como estaba en 897d92d; la documentación consolidada vigente está separada en documentacion/. No confundirla con el código fuente desplegado ni reemplazar el contenido del snapshot con archivos nuevos.

El ZIP incluye el APK firmado para instalación privada, checksums y fuentes, sin keystores, contraseñas, bases ni .git. El manifiesto interno enumera hashes de todos los archivos de la entrega excepto el propio manifiesto. El hash del ZIP se guarda fuera del ZIP para evitar una referencia circular.

La firma del APK se verificó antes de copiarlo y su hash se compara entre original, distribución y contenido del ZIP. La auditoría comprueba rutas sensibles, patrones conocidos, entradas del archivo y consistencia de hashes. El resultado no equivale a un escaneo antivirus ni a garantía exhaustiva de ausencia de secretos desconocidos.
