# Generación de APK Debug y Release firmado

Actualización final: Java 17 y SDK disponibles, servidor 2.1.2 y APK Release firmado generado por el propietario. Se verificaron firma v2, paquete, versión 2.1.2/20102, no depurable y permiso INTERNET. El texto de herramientas faltantes es histórico. Ver [verificación del APK](resultados/revision-final/apk-verificacion.json), [guía reproducible](19-verificacion-remota-y-apk-release.md) e [informe final](20-informe-final.md).

Estado: proyecto preparado, sin APK generado. No se detectaron java, javac, adb ni gradle en PATH, ni Android Studio/SDK en sus rutas habituales. `android/gradlew.bat --version` falló por ausencia de JAVA_HOME/java. La búsqueda no demuestra que no existan instalaciones en rutas personalizadas.

## Preparar herramientas personalmente

1. Instalar Android Studio desde https://developer.android.com/studio y completar su asistente.
2. En SDK Manager instalar Android SDK Platform 35, Build-Tools 35.0.0 y Platform-Tools. Aceptar personalmente las licencias necesarias.
3. En Settings → Build Tools → Gradle seleccionar el JDK de Android Studio compatible con AGP 8.11 (mínimo JDK 17). Para terminal configurar JAVA_HOME con la ruta real del JDK; no usar una ruta supuesta.
4. Configurar ANDROID_HOME con la ruta real del SDK y añadir su platform-tools al PATH. Alternativamente Android Studio genera android/local.properties, excluido de Git.
5. Abrir la carpeta android como proyecto y sincronizar Gradle. El wrapper fija 8.13 y verifica el ZIP por SHA-256. No aceptar cambios automáticos de versiones sin revisarlos.
6. Tras confirmar el origen HTTPS de Render, definirlo sin rutas, credenciales ni parámetros. Es configuración pública del cliente; jamás poner tokens en la URL. No compilar conectado hasta esa confirmación.

```powershell
$env:INVENTORY_URL = 'https://NOMBRE-REAL.onrender.com'
$env:GRADLE_USER_HOME = Join-Path (Get-Location) '.gradle-home'
Push-Location android
.\gradlew.bat --version
.\gradlew.bat :app:assembleDebug
Pop-Location
```

Debug esperado: `android/app/build/outputs/apk/debug/app-debug.apk`. Utiliza firma Debug del entorno y otro applicationId; no actualiza la instalación Release.

## Crear y proteger la firma

1. En Android Studio usar Build → Generate Signed Bundle / APK → APK → Create new.
2. Elegir una ubicación privada fuera del repositorio para el keystore, alias estable y contraseñas robustas. Introducirlas solo en la interfaz local. No compartirlas en chat ni ponerlas en comandos guardados.
3. Guardar respaldo privado de clave/alias/contraseñas. La misma clave y applicationId son necesarios para actualizar instalaciones internas.
4. Para CLI, proporcionar mediante un gestor de secretos o variables temporales los valores INVENTORY_KEYSTORE (ruta absoluta), INVENTORY_STORE_PASSWORD, INVENTORY_KEY_ALIAS e INVENTORY_KEY_PASSWORD. No escribir valores literales en scripts o historial. No activar --debug ni publicar diagnósticos Gradle que puedan revelar el entorno.

```powershell
Push-Location android
.\gradlew.bat :app:assembleRelease
Pop-Location
```

Release esperado: `android/app/build/outputs/apk/release/app-release.apk`. El build rechaza tareas Release sin las cuatro variables. No hay clave ni contraseñas incluidas en el proyecto. Si se usa el asistente de firma, proporcionar también las variables a su proceso Gradle o completar la configuración de firma local privada, sin versionarla.

## Verificar antes de distribuir

1. Ejecutar apksigner del SDK con `verify --verbose --print-certs` sobre el APK. Conservar resultado sin rutas privadas.
2. Calcular SHA-256 del APK: `Get-FileHash -Algorithm SHA256` y registrar versión, versionCode, applicationId y certificado público.
3. Instalar con adb install; para actualizar la misma variante usar adb install -r. No desinstalar una instalación con datos sin respaldarla.
4. Repetir matriz manual con Release: depuración deshabilitada, HTTPS válido, cookie HttpOnly/Secure, CSRF, aislamiento, archivos, logout sin red y reapertura.
5. Limpiar las variables privadas de firma al terminar. No publicar keystore, contraseñas, local.properties, data ni perfiles.

Referencias: [AGP 8.11](https://developer.android.com/build/releases/agp-8-11-0-release-notes), [firma Android](https://developer.android.com/studio/publish/app-signing). Las rutas de APK son salidas esperadas, no artefactos existentes.
