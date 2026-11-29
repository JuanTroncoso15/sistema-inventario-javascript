# Semana 2: liberación y despliegue

## Estado vigente de la revisión

Continué la revisión sin reescribir historial. Ahora uso producto 2.1.0, CI reproducible, Chrome operativo, Lighthouse real y PDF maquetados. La rama de error contiene commits consecutivos de fallo y corrección. El detalle y los comandos están en 11-revision-y-publicacion.md; los estados actuales están en 09. Conservo a continuación el registro inicial como evidencia histórica.

## Registro inicial conservado

Preparé 1.0.0 en package.json y package-lock.json. Mi base decía 2.0.0: conservo su historia y explico que esta numeración corresponde a la entrega académica; debo acordarla antes de integrar a main. Preparé CHANGELOG.md y una etiqueta local v1.0.0-u3, sin release pública.

Preparé render.yaml con Node 24.21.0, health, HOST=0.0.0.0, PORT asignado por Render y SQLite en /var/data/inventario.sqlite. El disco conserva también WAL/SHM. Uso NODE_ENV=production y COOKIE_SECURE=true porque Render termina HTTPS. No debo exponer directamente el proceso HTTP fuera de ese proxy confiable.

La [configuración de Node](https://render.com/docs/node-version) permite fijar Node 24. Los [discos persistentes](https://render.com/docs/disks) conservan solo archivos bajo el montaje y requieren un servicio compatible de pago; implican una sola instancia e interrupción durante deploy. Render es adecuado para esta entrega pequeña. El plan gratuito sin disco no cumple persistencia SQLite. Antes de confirmar revisaré el costo de cómputo y disco en [precios oficiales](https://render.com/pricing): no tengo una cotización confirmada.

Configuré autoDeployTrigger: checksPass conforme a la [referencia Blueprint](https://render.com/docs/blueprint-spec). Render [espera checks exitosos](https://render.com/docs/deploys) antes de desplegar; el build además repite validaciones. No creé servicios, contraté planes ni publiqué.

La API y la PWA permanecen en el mismo origen HTTPS. La publicación y sus pruebas reales siguen pendientes. El manual 07 detalla publicación, validación y recuperación.

[ENLACE PÚBLICO: pendiente de autorización y creación del servicio].

[CAPTURA S2-01: servicio, commit y despliegue aprobado por CI].

[CAPTURA S2-02: registro/login, CRUD, búsqueda y estadísticas públicas].

[CAPTURA S2-03: producto conservado tras reinicio y actualización real 1.0.1].

[CAPTURA S2-04: PWA instalada en dispositivo].

No publiqué 1.0.1. Después de validar 1.0.0 realizaré un cambio visible real, actualizaré ambas versiones y el caché del service worker, ejecutaré CI y comprobaré despliegue y persistencia. No uso una modificación local como evidencia de publicación.
