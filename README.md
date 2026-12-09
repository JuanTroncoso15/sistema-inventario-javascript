# Sistema de Inventario — Proyecto Integrador Final DMI

Versión **2.1.2**, código desplegado **897d92d**, APK Release **20102** firmado y verificado. Aplicación HTML/CSS/JavaScript con Node.js 24, SQLite, API REST, autenticación por sesión y PWA. Android WebView reutiliza el servidor HTTPS; no duplica la API ni la base de datos. Instalación y pruebas manuales en Motorola Edge 50 Fusion reportadas por el propietario.

## Ejecutar y verificar

```powershell
node --version
node server.js
```

Abrir http://localhost:8080. Registrar una cuenta ficticia con contraseña de 12 a 128 caracteres. No hay usuarios predeterminados ni dependencias npm que instalar para el servidor.

```powershell
npm.cmd test
npm.cmd run check
node scripts/check-package.js
node scripts/validate.js
```

La suite tiene **33 pruebas**: las 25 existentes, siete de correcciones y una de respaldo consistente con WAL. `validate.js` ejecuta desarrollo/producción con bases ficticias, sintaxis, lockfile, privacidad, smoke y empaquetado PWA. Los resultados finales están en `docs/proyecto-integrador-final/resultados/revision-final/`. Las pruebas de producción locales simulan un proxy HTTPS; las **14 comprobaciones HTTPS remotas** se registraron aparte en `resultados/remote-qa-2.1.2.json`. No ejecutar scripts/remote-smoke.js sin autorización: crea cuentas ficticias en el servicio real.

## Funcionalidades

- Registro, login, logout, sesión expirable e inventario privado por cuenta.
- Alta, consulta, edición y baja; búsqueda, totales y alertas de existencias bajas.
- Validación compartida, consultas SQL parametrizadas, scrypt, cookies HttpOnly y CSRF.
- Importación de JSON/localStorage con transacción y detección de reintentos.
- Descarga del **inventario actual desde SQLite**, más un botón separado para conservar la copia local anterior.
- Tasa MXN/USD de Frankfurter, con fecha, proveedor, timeout y errores explícitos; rechaza fechas imposibles o futuras en UTC.
- Estados de carga, éxito, vacío, error y desconexión.
- Logout sin red limpia la vista y bloquea restauración local; revoca la sesión del servidor al recuperar conexión o antes de otro login. La revocación remota no es instantánea sin red.
- PWA con shell público offline; autenticación y CRUD requieren servidor.

## Datos y configuración

La ejecución normal crea `data/inventario.sqlite`, excluida de Git. Las pruebas usan memoria o carpetas temporales. No borrar data para reiniciar el sistema.

| Variable | Uso |
|---|---|
| HOST / PORT | Escucha; por defecto 127.0.0.1:8080 |
| DB_PATH | SQLite privado; Render Free usa /tmp/inventario.sqlite, almacenamiento temporal sin garantía de conservación |
| NODE_ENV=production | Activa configuración de producción |
| COOKIE_SECURE=true | Cookie Secure detrás de proxy HTTPS confiable; no crea TLS |
| TLS_CERT_PATH / TLS_KEY_PATH | HTTPS nativo con certificado y clave válidos |
| TRUSTED_PROXY_IPS | IPs exactas autorizadas a suministrar X-Real-IP; vacío por defecto |

Node no carga .env automáticamente: usar `node --env-file=.env server.js` si se prepara uno local a partir de .env.example. No versionar secretos. El límite de autenticación usa 15 intentos por cuenta con reinicio tras éxito y un techo adicional de 300 solicitudes por IP en 15 minutos. Detrás de un proxy, el techo puede compartirse: revisar [seguridad](docs/proyecto-integrador-final/07-seguridad-privacidad.md) antes de confiar en cabeceras.

Para respaldo completo, detener el servidor y copiar data completa a una ubicación privada. Restaurar primero en otra ruta y verificar integridad/login/productos. La exportación JSON contiene productos, no cuentas, hashes ni sesiones. Máximo de importación: 500 productos, cuerpo 256 KiB y selector 250 KB; dividir respaldos mayores. La copia local heredada nunca se elimina automáticamente.

## PWA y Android

```powershell
npm.cmd run mobile:package
```

Genera `artifacts/mobile-pwa/`: servidor y PWA ejecutables con Node 24, sin datos ni claves. **No es un APK**. Instalar la PWA en teléfono requiere origen HTTPS confiable y acceso al servidor; ver [instalación](docs/proyecto-integrador-final/13-instalacion-actualizacion.md).

El proyecto nativo está en `android/`. Usa únicamente INTERNET y selectores de documentos, mantiene cookies del mismo origen y no desactiva CSRF. Capacitor se evaluó; se eligió WebView directo para conservar el origen HTTPS sin introducir cookies entre orígenes ni usar server.url de desarrollo como Release. Ver [arquitectura](docs/proyecto-integrador-final/05-arquitectura.md).

URL: https://sistema-inventario-javascript.onrender.com; health 2.1.2 comprobado. Se verificaron Java 17, SDK y APK Release: paquete mx.edu.dmi.inventario, versión 2.1.2, versionCode 20102, firma v2 válida, sin depuración y únicamente INTERNET. [Verificación del APK](docs/proyecto-integrador-final/resultados/revision-final/apk-verificacion.json). Las claves y contraseñas permanecen fuera del repositorio y de la distribución.

## Entrega y evidencia

- [Documentación final completa](docs/proyecto-integrador-final/README.md).
- [Informe consolidado final](docs/proyecto-integrador-final/20-informe-final.md).
- [Matriz de pruebas](docs/proyecto-integrador-final/09-pruebas.md) y [validación final](docs/proyecto-integrador-final/resultados/revision-final/validation.json).
- [Distribución interna propuesta](docs/proyecto-integrador-final/12-distribucion-interna.md).
- [Limitaciones](docs/proyecto-integrador-final/14-limitaciones.md) y [capturas pendientes](docs/proyecto-integrador-final/16-capturas-pendientes.md).

Render se mantiene **Free**, DB_PATH=/tmp/inventario.sqlite, sin disco persistente ni Shell/SSH; Auto-Deploy **Off**, según configuración confirmada por el propietario. Los datos ficticios pueden perderse al desplegar, reiniciar o suspenderse. No se realizó un respaldo completo remoto; el propietario aceptó expresamente ese límite. El respaldo local no representa al servidor. Ver [limitaciones y procedimiento Free](docs/proyecto-integrador-final/18-render-free-despliegue-manual.md).

GitHub Actions validó 897d92d en Linux/Windows, con desarrollo/producción simulada. proyecto-final-u3 y release/2.1.2 señalan ese código. El cierre documental se prepara aparte; **v2.1.2 debe apuntar a 897d92d**, no al futuro commit documental. No se crea commit ni etiqueta en esta revisión sin autorización. render.yaml es una referencia Starter con disco: **no aplicarlo** al servicio Free ni contratar recursos.

Distribución y ZIP preparados bajo `artifacts/entrega-final-2.1.2/`, excluidos de Git: APK firmado, hash, instrucciones, código exacto 897d92d, documentación consolidada y evidencias disponibles. La distribución para el profesor no se publicó. Ver [cierre de Git y distribución](docs/proyecto-integrador-final/21-cierre-git-y-distribucion.md). Las capturas del teléfono, la instalación física PWA y el video permanecen sin archivos aportados en el proyecto.

## Historial conservado

Los documentos de [segunda entrega](docs/segunda-entrega.md), [versión móvil anterior](docs/version-movil.md), [diagnóstico npm](docs/diagnostico-npm.md), [primera entrega](docs/entregable-semana-1.md) y [U3](docs/proyecto-final-u3/04-documento-final.md) se conservan como antecedentes. Sus versiones, fechas, conteos y estados de publicación son históricos. Los resultados vigentes se identifican en la carpeta del Proyecto Integrador Final.
