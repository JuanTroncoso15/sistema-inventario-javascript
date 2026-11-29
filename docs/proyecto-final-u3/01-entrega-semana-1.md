# Semana 1: entorno e integración continua

## Estado vigente de la revisión

Continué la revisión sin reescribir historial. Ahora uso producto 2.1.0, CI reproducible, Chrome operativo, Lighthouse real y PDF maquetados. La rama de error contiene commits consecutivos de fallo y corrección. El detalle y los comandos están en 11-revision-y-publicacion.md; los estados actuales están en 09. Conservo a continuación el registro inicial como evidencia histórica.

## Registro inicial conservado

Mi Sistema de Inventario resuelve la dificultad de llevar existencias en listas dispersas. Mi objetivo general es administrar productos privados con datos persistentes, validaciones y un proceso reproducible de integración. Uso HTML5, CSS3, JavaScript, Node 24, SQLite, Git, GitHub Actions y VS Code en Windows. Conservo la estructura, funcionalidades y diseño iniciales.

Validé el entorno y las 23 pruebas originales antes de editar. El workflow existente se ejecuta ante push y pull_request en Linux y Windows con Node 24. Valida lockfile, sintaxis, pruebas, prepara PWA y conserva el artefacto. Añadí una comprobación HTTP de health, HTML, service worker, manifiesto e iconos. No necesita npm install porque no hay dependencias externas.

Las pruebas también verifican dimensiones de iconos, manifiesto y exclusión de API privada del service worker. La instalación en un teléfono continúa pendiente.

## Error reversible real

En la rama local prueba-error-u3 agregué temporalmente scripts/error-controlado-u3.js con `const errorControlado = ;`. Ejecuté `node scripts/check.js`, el mismo validador de CI: salió con código 1. Eliminé solo ese archivo temporal, repetí y salió con 0. Volví a proyecto-final-u3 sin errores intencionales ni un commit roto.

Conservo las salidas en resultados/error-controlado.txt y error-corregido.txt. Es evidencia local, no una ejecución de GitHub Actions. La prueba remota posterior ya está completada y se detalla en la sección final de este documento.

Tengo ocho commits heredados, sin afirmar que todos pertenezcan a esta semana. Los nuevos cambios son reales; su historial está en resultados/git-final.txt.

[CAPTURA S1-01: terminal con rama, historial y 25 pruebas finales].

[CAPTURA S1-02: Actions exitoso en ambos sistemas después de push autorizado].

[CAPTURA S1-03: Actions fallido y corregido en rama de prueba autorizada].

## Evidencias remotas confirmadas

La publicación de GitHub y el envío secuencial de fallo/corrección fueron autorizados y ejecutados. No autoricé ni realicé despliegue público, pagos o publicación de etiquetas.

| Ejecución | ID | Commit | Linux | Windows | Enlace |
|---|---|---|---|---|---|
| Publicación inicial | 46235516728 | 8b66850 | success | success | [Abrir ejecución](https://github.com/JuanTroncoso15/sistema-inventario-javascript/actions/runs/46235516728) |
| Error controlado | 46235599602 | 56dd46f | failure | failure | [Abrir ejecución](https://github.com/JuanTroncoso15/sistema-inventario-javascript/actions/runs/46235599602) |
| Corrección | 46235687787 | 0e3d481 | success | success | [Abrir ejecución](https://github.com/JuanTroncoso15/sistema-inventario-javascript/actions/runs/46235687787) |

Ver 12-resultados-github-actions.md para los nueve nombres de capturas, URLs de cada job y ubicación de los artefactos descargados.
