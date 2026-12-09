# Verificación remota y APK Release 2.1.2 / 20102

**Actualización de cierre:** el APK Release ya existe y se verificó su firma, identidad, versión, permisos y ausencia de depuración. El propietario reportó instalación y pruebas manuales exitosas. Los pasos de generación siguientes son una guía reproducible histórica; no regenerar ni reemplazar la clave existente. Ver [reporte de verificación](resultados/revision-final/apk-verificacion.json) y [estado final](20-informe-final.md).

## Resultados reales del servidor

URL: https://sistema-inventario-javascript.onrender.com. El propietario reportó despliegue Live del commit 897d92d, duración 39.7 segundos. Esa duración procede de su reporte; no fue medida por el script de pruebas.

Se verificaron mediante HTTPS real 14 escenarios: health 2.1.2, rechazo anónimo, registro y cookies HttpOnly/Secure/SameSite, login válido/incorrecto, CSRF/origen, validaciones, alta/consulta, aislamiento entre dos cuentas, modificación/exportación privada, restauración JSON e idempotencia, Frankfurter real, recursos PWA, eliminación de los productos de prueba y logout con rechazo posterior.

Ver [informe obtenido](resultados/remote-qa-2.1.2.json). El script reproducible es scripts/remote-smoke.js; ejecutarlo solo con autorización porque crea cuentas en el servicio real. No forma parte de CI. No guarda ni imprime contraseñas, correos, cookies o CSRF.

Se eliminaron únicamente los productos creados por la prueba y se revocaron sus sesiones. Permanecen dos cuentas ficticias @example.test: no hay endpoint de eliminación de cuentas. Sus contraseñas aleatorias no se conservaron. No se modificaron cuentas ni productos de otros usuarios. No se ensayó un reinicio remoto ni se afirma persistencia en Render Free.

## Configuración Release comprobada en código

| Campo | Valor |
|---|---|
| applicationId | mx.edu.dmi.inventario |
| versionName | 2.1.2 |
| versionCode | 20102 |
| Gradle Wrapper | 8.13 |
| Java | Microsoft JDK 17 instalado |
| SDK / Build Tools | API 35 / 35.0.0 |
| Origen | https://sistema-inventario-javascript.onrender.com |
| Release depurable | No |
| Firma | Cuatro variables de entorno; sin claves versionadas |

Los archivos Android relevantes coinciden con 897d92d. La rama documental no cambia código de la app. En la revisión inicial aún no existía el Release; ahora el APK fue firmado por el propietario y verificado, como consta en el informe 20. Los comandos siguientes se conservan para reproducibilidad, no para regenerar una clave ya existente. Nunca compartir contraseñas con el agente.

## 1. Preparar la terminal

PowerShell, desde la carpeta del proyecto:

```powershell
$env:JAVA_HOME = 'C:\Program Files\Microsoft\jdk-17.0.21.103-hotspot'
$env:ANDROID_HOME = Join-Path $env:LOCALAPPDATA 'Android\Sdk'
$env:GRADLE_USER_HOME = Join-Path (Get-Location).Path '.gradle-home'
$env:INVENTORY_URL = 'https://sistema-inventario-javascript.onrender.com'
$env:Path = "$env:JAVA_HOME\bin;$env:Path"
java -version
```

Debe indicar Java 17. El JBR encontrado dentro de Android Studio es Java 25; no usarlo para ejecutar este wrapper 8.13. Estos cambios de entorno son temporales de la terminal.

## 2. Crear la clave privada sin sobrescribir otra

```powershell
$signingDir = Join-Path $env:USERPROFILE 'ClavesInventario'
New-Item -ItemType Directory -Force -Path $signingDir | Out-Null
$env:INVENTORY_KEYSTORE = Join-Path $signingDir 'inventario-release.jks'
$env:INVENTORY_KEY_ALIAS = 'inventario-release'

if (Test-Path -LiteralPath $env:INVENTORY_KEYSTORE) {
    throw 'Ya existe un keystore: conservarlo y reutilizarlo; no generar otro encima.'
}

keytool -genkeypair -v `
  -keystore "$env:INVENTORY_KEYSTORE" `
  -storetype JKS `
  -alias "$env:INVENTORY_KEY_ALIAS" `
  -keyalg RSA -keysize 3072 -validity 10000 `
  -dname 'CN=Inventario DMI, OU=DMI, O=Proyecto Academico, C=MX'

if ($LASTEXITCODE -ne 0) { throw 'No se completó la generación de la clave.' }
```

Escribir las contraseñas solo cuando keytool las solicite. No usar contraseñas literales en -storepass o -keypass. Si se elige la misma contraseña para almacén y clave, introducirla en ambos campos del siguiente paso. Los datos del certificado del ejemplo son identificadores académicos, no datos personales.

Guardar respaldo privado del keystore, alias y contraseñas fuera del repositorio. No fotografiar contraseñas, exportar la clave privada, adjuntar el .jks ni publicarlo. La misma clave y applicationId son necesarios para actualizar futuras instalaciones Release. .gitignore excluye .jks y .keystore.

## 3. Compilar con contraseñas ocultas y limpieza posterior

```powershell
function Read-SecretText([string]$Prompt) {
    $secret = Read-Host $Prompt -AsSecureString
    try { ([System.Net.NetworkCredential]::new('', $secret)).Password }
    finally { $secret.Dispose() }
}

try {
    $env:INVENTORY_STORE_PASSWORD = Read-SecretText 'Contraseña del almacén'
    $env:INVENTORY_KEY_PASSWORD = Read-SecretText 'Contraseña de la clave'
    Push-Location android
    try {
        .\gradlew.bat --version
        if ($LASTEXITCODE -ne 0) { throw 'No se pudo ejecutar Gradle.' }
        .\gradlew.bat :app:assembleRelease --no-daemon "-PinventoryUrl=$env:INVENTORY_URL"
        if ($LASTEXITCODE -ne 0) { throw 'Falló la compilación Release; conservar el error sin secretos.' }
    }
    finally { Pop-Location }
}
finally {
    Remove-Item Env:INVENTORY_STORE_PASSWORD -ErrorAction SilentlyContinue
    Remove-Item Env:INVENTORY_KEY_PASSWORD -ErrorAction SilentlyContinue
}
```

La URL por propiedad Gradle asegura que este build use el origen confirmado aunque existiera otra propiedad local. No pasar contraseñas como argumentos -P ni activar --debug o --scan. Las variables privadas se requieren en memoria del proceso para firmar, pero no se escriben en el proyecto y se eliminan de la terminal al terminar.

Esperar BUILD SUCCESSFUL. Salida esperada: android/app/build/outputs/apk/release/app-release.apk. La ubicación es una salida prevista hasta que el usuario ejecute el comando; no se declara aquí un APK ya generado.

## 4. Verificar firma, identidad y versión

Desde la raíz del proyecto, en la misma terminal:

```powershell
$apk = (Resolve-Path 'android/app/build/outputs/apk/release/app-release.apk').Path
$buildTools = Join-Path $env:ANDROID_HOME 'build-tools\35.0.0'

& "$buildTools\apksigner.bat" verify --verbose --print-certs "$apk"
if ($LASTEXITCODE -ne 0) { throw 'La firma del APK no se verificó.' }

$badging = & "$buildTools\aapt2.exe" dump badging "$apk"
if ($LASTEXITCODE -ne 0) { throw 'No se pudo analizar el APK.' }
$packageInfo = $badging | Select-String '^package:'
$packageInfo
if ($packageInfo -notmatch "name='mx\.edu\.dmi\.inventario'" -or
    $packageInfo -notmatch "versionCode='20102'" -or
    $packageInfo -notmatch "versionName='2\.1\.2'") {
    throw 'La identidad o versión del APK no corresponde a la entrega.'
}
if ($badging -match '^application-debuggable') { throw 'El APK es depurable.' }

Get-FileHash -LiteralPath "$apk" -Algorithm SHA256
keytool -list -v -keystore "$env:INVENTORY_KEYSTORE" -alias "$env:INVENTORY_KEY_ALIAS"
```

keytool solicitará la contraseña del almacén de forma interactiva. Comparar su SHA-256 del certificado con el certificado firmante que informa apksigner: deben coincidir. El hash SHA-256 del archivo APK es otra cosa; permite verificar que se distribuyó el mismo archivo. No exigir que todas las versiones de esquema de firma aparezcan true: lo decisivo es que apksigner verify termine exitosamente para el APK y sus versiones Android compatibles.

## 5. Instalar y probar el Release

Con el teléfono conectado y depuración USB autorizada:

```powershell
& "$env:ANDROID_HOME\platform-tools\adb.exe" install -r "$apk"
```

Esperar Success. El Release se instala separado del Debug, que tiene sufijo .debug. No desinstalar Debug para instalar Release. Las cookies de ambos contenedores son independientes: puede requerirse iniciar sesión nuevamente.

Usar una cuenta ficticia y comprobar login válido/incorrecto, CRUD, búsqueda, exportar/importar por selectores, consulta Frankfurter, cierre/reapertura, logout sin red y recuperación. Las pruebas API remotas no sustituyen esta aceptación del APK firmado. No reiniciar Render para ensayar persistencia: la base efímera puede perderse.

## Capturas del documento final

| ID | Evidencia | Precaución |
|---|---|---|
| REL01 | Render Live, commit 897d92d, duración del panel | Sin secretos de logs |
| REL02 | URL health y respuesta real 2.1.2 | Uptime variable |
| REL03 | Resumen de 14 comprobaciones remotas | No credenciales ni cuerpos privados |
| REL04 | Código versionName 2.1.2 / versionCode 20102 / applicationId | Configuración pública |
| REL05 | Gradle 8.13 / Java 17 y BUILD SUCCESSFUL | No capturar entrada de contraseñas ni rutas privadas de firma |
| REL06 | apksigner verify, huella pública del certificado | Nunca mostrar/exportar clave privada |
| REL07 | aapt2 con paquete, versión, versionCode y sin depuración | Resultado del APK real |
| REL08 | Hash SHA-256 del archivo APK | Diferenciarlo del certificado |
| REL09 | adb Success y app Release en Motorola | Ocultar identificadores personales del dispositivo |
| REL10 | CRUD/exportación/logout offline del Release | Datos ficticios |
| REL11 | Plan Free, Auto-Deploy Off y nota de base efímera | Sin claves ni factura |

## Límite operativo que permanece

El servicio sigue Free con DB_PATH=/tmp/inventario.sqlite, sin disco, Shell ni SSH. No se efectuó un respaldo completo remoto. El propietario aceptó posible pérdida de datos de prueba. Un redeploy, reinicio o suspensión puede perder usuarios, productos y sesiones; firmar el APK no cambia ese almacenamiento. Exportar productos a JSON permite conservar una copia fuera de Render, pero no restaura la base completa ni credenciales. No se contrató ni modificó ningún plan.

Fuentes oficiales: [firma Android](https://developer.android.com/studio/publish/app-signing), [apksigner](https://developer.android.com/tools/apksigner), [Render Free](https://render.com/docs/free).
