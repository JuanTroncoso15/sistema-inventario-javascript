# Sistema de Inventario — Proyecto Integrador Final DMI

Versión preparada **2.1.2**, sobre la base 2.1.1. Aplicación HTML/CSS/JavaScript con Node.js 24, SQLite, API REST, autenticación por sesión y PWA. Incluye un proyecto Android WebView que reutiliza el servidor HTTPS; no duplica la API ni la base de datos.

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
node scripts/validate-final.js
```

La suite tiene **33 pruebas**: las 25 existentes, siete de correcciones y una de respaldo consistente con WAL. La validación final ejecuta desarrollo/producción con bases ficticias, sintaxis, lockfile, privacidad, smoke, Frankfurter real y empaquetado PWA. Produce logs en `artifacts/proyecto-integrador-final/` y copias en `docs/proyecto-integrador-final/resultados/`. La consulta externa depende de Internet. Las pruebas de producción representan el backend detrás de un proxy HTTPS; no certifican TLS remoto.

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
| DB_PATH | SQLite privado; en Render debe usar disco persistente |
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

URL confirmada: https://sistema-inventario-javascript.onrender.com, configurable mediante `INVENTORY_URL`. Su health previo a esta publicación declara 2.1.1; falta verificar 2.1.2 después de un despliegue con respaldo. Se verificaron Java 17 y SDK instalados y metadata del APK Debug 2.1.2-debug/20102. El usuario informó instalación y pruebas en Motorola Edge 50 Fusion. Release firmado aún no acreditado. Seguir [procedimiento Debug y Release](docs/proyecto-integrador-final/11-apk-release.md); las claves permanecen fuera del repositorio.

## Entrega y evidencia

- [Documentación final completa](docs/proyecto-integrador-final/README.md).
- [Matriz de pruebas](docs/proyecto-integrador-final/09-pruebas.md) y [resultados prepublicación](docs/proyecto-integrador-final/resultados/prepublicacion/validation.json).
- [Distribución interna propuesta](docs/proyecto-integrador-final/12-distribucion-interna.md).
- [Limitaciones](docs/proyecto-integrador-final/14-limitaciones.md) y [capturas pendientes](docs/proyecto-integrador-final/16-capturas-pendientes.md).

Publicación y despliegue del servicio existente autorizados, sin contratar servicios. Falta acreditar respaldo remoto, configuración real del disco/DB_PATH y despliegue final; no actualizar la rama desplegada antes del respaldo. Ver [procedimiento y capturas de publicación](docs/proyecto-integrador-final/17-publicacion-2.1.2.md). También faltan Release firmado y evidencia física de PWA.

GitHub Actions valida Linux/Windows en `.github/workflows/ci.yml`, con pruebas en desarrollo y producción simulada. La preparación se publica en release/2.1.2 para CI; proyecto-final-u3 permanece como rama de despliegue prevista hasta confirmar respaldo y configuración real. render.yaml es una referencia: no aplicarlo como Blueprint para crear servicios o planes.

## Historial conservado

Los documentos de [segunda entrega](docs/segunda-entrega.md), [versión móvil anterior](docs/version-movil.md), [diagnóstico npm](docs/diagnostico-npm.md), [primera entrega](docs/entregable-semana-1.md) y [U3](docs/proyecto-final-u3/04-documento-final.md) se conservan como antecedentes. Sus versiones, fechas, conteos y estados de publicación son históricos. Los resultados vigentes se identifican en la carpeta del Proyecto Integrador Final.
