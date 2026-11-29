# Diagnóstico inicial — 29 de noviembre de 2026

## Estado vigente de la revisión

Continué la revisión sin reescribir historial. Ahora uso producto 2.1.0, CI reproducible, Chrome operativo, Lighthouse real y PDF maquetados. La rama de error contiene commits consecutivos de fallo y corrección. El detalle y los comandos están en 11-revision-y-publicacion.md; los estados actuales están en 09. Conservo a continuación el registro inicial como evidencia histórica.

## Registro inicial conservado

Analicé el Sistema de Inventario de [JuanTroncoso15/sistema-inventario-javascript](https://github.com/JuanTroncoso15/sistema-inventario-javascript). Partí de entrega-2, commit bbf289d, sin cambios locales. Encontré también main, respaldo-entrega-1 y referencias locales origin. No hice fetch ni afirmo que estas referencias representen el estado remoto actual.

Mi entorno tiene Node v24.21.0 y SQLite integrado mediante node:sqlite. No hay dependencias npm externas. PowerShell bloquea npm.ps1; usé npm.cmd sin modificar su política. Antes de editar ejecuté 23 pruebas: 23 exitosas, cero fallos; pasó también la validación de sintaxis.

## Estructura revisada

| Ruta | Responsabilidad |
|---|---|
| server.js | HTTP/HTTPS, autenticación, sesiones, CSRF, API y SQLite |
| src/index.html, src/css/ | Interfaz existente, conservada |
| src/js/ | Validaciones, API, inventario, almacenamiento y móvil |
| src/sw.js, manifest.webmanifest, icons/ | PWA y shell offline |
| tests/ | Inventario, API e interfaz con DOM mínimo |
| scripts/ | Sintaxis, lockfile, proveedor externo, navegador y empaquetado |
| .github/workflows/ci.yml | CI en Windows/Linux, Node 24 |
| data/ | Datos privados ignorados por Git |
| docs/, artifacts/ | Documentos y artefactos locales |

Ya funcionaban según las pruebas: registro/login/logout, CRUD privado por cuenta, búsqueda, estadísticas, alertas, importación atómica, persistencia y shell offline. Las pruebas no sustituyen una inspección visual ni instalación física de la PWA.

## Historial real heredado

| Commit | Cambio |
|---|---|
| 75b85c7 | Inicializar proyecto y carpetas |
| 2e2ce70 | Registro y almacenamiento de productos |
| ef73ec8 | Edición, eliminación y búsqueda |
| cd950bd | Pruebas automatizadas |
| 21f8382 | GitHub Actions y documentación |
| fdd4a65 | Corrección de lockfile |
| eb7a3fa | Documentación final |
| bbf289d | Segunda entrega |

Existen ocho commits, pero no atribuyo todos a esta etapa de CI. No fabriqué commits para alcanzar una cantidad.

## Respaldo y faltantes

Antes de editar creé artifacts/respaldo-antes-u3.bundle y una copia privada de data en artifacts/respaldo-data-u3/data/. Además generé una instantánea SQLite consistente con VACUUM INTO en artifacts/respaldo-data-u3/snapshot-consistente.sqlite. No borré ni modifiqué registros originales; estos respaldos no deben publicarse.

Creé proyecto-final-u3. Escribir en .git requirió la elevación del sandbox y se autorizó para las operaciones locales solicitadas. Faltaban health, monitoreo HTTP, preparación de despliegue persistente, medición comparada y documentos U3. Encontré versión 2.0.0: la rama académica usa 1.0.0 por solicitud expresa y conserva el historial; explico la discrepancia en CHANGELOG.md.
