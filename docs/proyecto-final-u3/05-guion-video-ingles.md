# Guion individual: aproximadamente 10 minutos y 30 segundos

Mantendré mi cámara visible junto a la pantalla compartida. Ensayaré a unas 105–115 palabras por minuto y usaré las pausas para mostrar evidencias; ajustaré mi ritmo a los tiempos. No mostraré contraseñas ni cookies. El texto hablado está en inglés. Las indicaciones visuales también están en inglés para practicar. No presentaré una aplicación publicada si aún no existe: usaré la alternativa honesta del bloque 5:30.

## English script

### 0:00–1:00 — Personal introduction and project

Show: camera, application home page, and document cover. Keep the camera visible throughout the recording.

Hello. My name is [YOUR NAME]. I am an Information Technology student. In this video, I will present my Inventory System for the software development, integration, release, and monitoring course.

My project helps a person manage products in one place. The user can save a product name, category, price, and quantity. The application also shows the total value of the inventory and warns about low stock.

The main problem is simple. When people use separate notes, they can lose information or make mistakes. My goal is to keep this information organized and private. I also want to check changes automatically and understand how the application behaves.

### 1:00–2:30 — Tools, technologies, and repository

Show: repository URL, folder tree, package.json, server.js, and Git history. Pause briefly on the eight inherited commits and the new commits.

I developed this project with HTML, CSS, JavaScript, Node version twenty-four, and SQLite. I used Visual Studio Code on Windows. The browser shows the interface. Node runs the server and the REST API. SQLite stores users, sessions, and products in a local database file.

There are no external npm packages. SQLite is included in this version of Node. This makes the project easier to run, but I still need the correct Node version.

Here is my repository on GitHub. The source folder contains the interface and the progressive web application files. The tests folder contains automated checks. The scripts folder contains validation and measurement tools.

I reused my existing project. I did not create a second application. Before changing important files, I made a Git backup and a private database backup. I worked on a separate branch called proyecto-final-u3. The history already contained eight commits. I do not claim that all of them belong to this new stage.

### 2:30–4:00 — Continuous integration and automatic validation

Show: .github/workflows/ci.yml, actual terminal results, and the two local error files. Show GitHub Actions only if an authorized remote run exists.

Continuous integration helps me find problems before I release a change. My workflow runs when I push code or open a pull request. It uses Node twenty-four on Windows and Linux.

First, it checks the package files. Then it checks JavaScript syntax and runs the automated tests. It also starts a temporary application and checks important web resources. Finally, it prepares the progressive web application package.

Before my changes, twenty-three tests passed. After my changes, twenty-five tests passed with no failures. These checks cover login, product operations, validation, user isolation, database persistence, and monitoring.

I also tested an intentional syntax error on a separate local branch. The validator returned exit code one. After I removed that temporary error, it returned zero. I saved both outputs. This is real local evidence. It is not evidence of a remote GitHub Actions run. Remote evidence needs an authorized push.

### 4:00–5:30 — Release and continuous deployment

Show: CHANGELOG.md, package files, render.yaml, .env.example, and deployment manual. If available, show the authorized deployment record.

I prepared product version two point one point zero. This continues the older version two point zero point zero. Initial release and update remain academic milestones. I documented their mapping to the product versions and will confirm it with my teacher.

I prepared Render as the deployment platform. The configuration sets the Node version and starts the existing server. The port comes from an environment variable. Render provides HTTPS, and the application uses secure session cookies.

The database needs a persistent disk. A normal temporary filesystem can lose files after a new deployment. My configuration stores SQLite under the persistent mount path. This requires a paid service and must be approved before activation.

Automatic deployment is configured to wait for successful checks. The build also repeats validation. I have not purchased a service or published the application without permission. The configuration is ready for review, but preparation alone does not prove a successful public release.

### 5:30–7:00 — Application demonstration

Show: browser and application, fictional account, CRUD, search, statistics, and health. Use the public HTTPS URL only after authorized deployment. Never show the password while typing.

Choose exactly one opening that matches the evidence:

Public version: “This is the public HTTPS address of my application. I verified this deployment after receiving permission.”

Local alternative: “Public deployment is still pending authorization. I will demonstrate the local application and clearly identify this limit.”

Now I will sign in with a demonstration account. Each account has its own inventory. Here I can add a product with a name, category, price, and quantity. After saving, I can see the new record in the table.

Next, I will edit the quantity. The application updates the product and the inventory statistics. I can search by name or category. A low quantity appears in the stock alert. I will also delete a different demonstration product.

The automated tests check that data survives a server restart. After public deployment, I must repeat this check on the persistent disk. I must also verify installation on a real phone. I will not describe these public checks as completed until I have the evidence.

### 7:00–9:00 — Monitoring and performance evaluation

Show: /health, monitoring code, sanitized logs, before/after JSON files, and comparison table. Show UptimeRobot only if a real monitor has been configured.

Monitoring helps me know if the server is available and if requests are becoming slow. I added a health endpoint. It checks the database and returns the status, application version, and uptime. If the database check fails, it returns an unavailable status.

In production, the server writes structured activity records. Each record includes a route category, an HTTP method, a status code, and a response duration. It does not include passwords, session cookies, tokens, or request bodies. This protects private information while keeping useful technical evidence.

I also prepared instructions for UptimeRobot. A monitor can check the public health address and send an alert. A real monitoring history is still a separate requirement. Instructions are not the same as a configured service.

For performance, I used a local Node script with fictional conditions and an in-memory database. I sent ten requests at the same time. I used thirty warm-up requests and five rounds of three hundred requests for each scenario.

The result files include average latency, the ninety-fifth percentile, elapsed time, and failures. The ninety-fifth percentile tells me the response time below which about ninety-five percent of requests finished. It helps me see slower requests that an average can hide.

These are HTTP measurements. They do not measure the full visual loading process. Browser automation now works outside the session sandbox, without changing security policies. Lighthouse measured the local public screen: performance and accessibility scored one hundred, best practices ninety-six, and search optimization ninety. This is one simulated mobile run, not a public service guarantee.

### 9:00–10:30 — Improvements, results, and conclusion

Show: document 08 with actual values, cache implementation, requirements matrix, and camera. Pause on the comparison table instead of reading every decimal.

I found two opportunities for improvement. First, the server read the same public files for every request. I added a small production cache with a memory limit. It stores public files only. Private API responses and sessions are not cached. The cache resets when the application restarts.

Second, the server loads all products when it needs one product. A future improvement is a direct database query for that product and its owner. I documented this opportunity without claiming an unmeasured benefit.

I repeated the load test with the same request count and concurrency. Both scenarios completed without failed requests. The comparison table shows lower average latency and lower average round-level ninety-fifth percentile after the changes. These local results can vary with the computer, so I do not present them as a public service guarantee.

My main lesson is that working software also needs tests, safe storage, monitoring, and honest evidence. The remaining tasks are public deployment, remote validation, real monitoring, and the final manual captures. Thank you for watching my presentation.

## Traducción independiente al español

### 0:00–1:00

Hola. Mi nombre es [MI NOMBRE]. Soy estudiante de Tecnologías de la Información. En este video presentaré mi Sistema de Inventario para la materia de desarrollo, integración, liberación y monitoreo de software.

Mi proyecto ayuda a administrar productos en un solo lugar. Permite guardar nombre, categoría, precio y cantidad. También muestra el valor total y avisa cuando quedan pocas existencias.

El problema es sencillo: al usar notas separadas podemos perder información o cometer errores. Quiero mantener la información organizada y privada, comprobar los cambios automáticamente y entender el comportamiento de la aplicación.

### 1:00–2:30

Desarrollé el proyecto con HTML, CSS, JavaScript, Node 24 y SQLite. Usé Visual Studio Code en Windows. El navegador muestra la interfaz, Node ejecuta el servidor y la API REST, y SQLite guarda usuarios, sesiones y productos en un archivo local.

No hay paquetes npm externos. Esta versión de Node incluye SQLite. Eso facilita ejecutar el proyecto, aunque necesito la versión correcta de Node.

Aquí está mi repositorio en GitHub. La carpeta src contiene la interfaz y la PWA; tests contiene las pruebas; scripts contiene las herramientas de validación y medición.

Reutilicé mi proyecto existente. Antes de cambiar archivos importantes hice un respaldo Git y otro privado de la base. Trabajé en proyecto-final-u3. Ya existían ocho commits; no afirmo que todos pertenezcan a esta nueva etapa.

### 2:30–4:00

La integración continua me ayuda a encontrar problemas antes de liberar cambios. El flujo se ejecuta al hacer push o abrir un pull request. Usa Node 24 en Windows y Linux.

Primero revisa los archivos del paquete, luego sintaxis y pruebas. También inicia una aplicación temporal para comprobar recursos web y prepara el paquete PWA.

Antes pasaban 23 pruebas; después pasaron 25 sin fallos. Cubren acceso, productos, validación, aislamiento entre usuarios, persistencia y monitoreo.

Probé un error de sintaxis intencional en una rama local separada. El validador devolvió 1; al quitar el error devolvió 0. Guardé ambas salidas. Es evidencia local real, no una ejecución remota de Actions. Para esa evidencia necesito un push autorizado.

### 4:00–5:30

Preparé producto 2.1.0 para continuar el anterior 2.0.0. La liberación inicial y la actualización son hitos académicos. Documenté su equivalencia con las versiones del producto y la confirmaré con el profesor.

Preparé Render. La configuración fija Node e inicia el servidor existente. El puerto llega por una variable. Render proporciona HTTPS y la aplicación usa cookies seguras.

La base necesita disco persistente porque el almacenamiento temporal puede perder archivos tras un despliegue. SQLite queda bajo el montaje persistente. Esto requiere un servicio de pago y aprobación previa.

El despliegue automático espera comprobaciones exitosas y el build repite validaciones. No contraté ni publiqué sin permiso. Tener la configuración lista no demuestra una publicación pública exitosa.

### 5:30–7:00

Elegiré solo la apertura verdadera: “Esta es la dirección HTTPS pública; verifiqué el despliegue después de recibir permiso”, o “La publicación sigue pendiente de autorización; demostraré la aplicación local y señalaré ese límite”.

Iniciaré sesión con una cuenta de demostración. Cada cuenta tiene su inventario. Agregaré un producto con nombre, categoría, precio y cantidad; aparecerá en la tabla.

Editaré su cantidad y se actualizarán las estadísticas. Buscaré por nombre o categoría. Una cantidad baja aparece en las alertas. Eliminaré otro producto ficticio.

Las pruebas automáticas comprueban persistencia al reiniciar. Después de publicar debo repetirlo en el disco persistente y verificar instalación en un teléfono real. No diré que completé esas pruebas públicas hasta tener evidencia.

### 7:00–9:00

El monitoreo permite saber si el servidor está disponible y si las solicitudes se vuelven lentas. Agregué health: revisa la base y devuelve estado, versión y tiempo de funcionamiento. Si falla la consulta devuelve indisponibilidad.

En producción guardo registros estructurados con categoría de ruta, método HTTP, código y duración. Excluyo contraseñas, cookies, tokens y cuerpos de solicitud para proteger la información privada.

Preparé instrucciones para UptimeRobot. Un monitor puede revisar health público y enviar alertas. El historial real sigue siendo un requisito separado: instrucciones no equivalen a un servicio configurado.

Medí rendimiento con un script Node local, condiciones ficticias y base en memoria. Envié diez solicitudes a la vez, treinta de calentamiento y cinco rondas de trescientas por escenario.

Los archivos incluyen latencia media, percentil 95, tiempo total y fallos. El percentil 95 indica el tiempo bajo el que terminó aproximadamente el 95% de solicitudes; permite observar respuestas lentas que la media puede ocultar.

Estas mediciones son HTTP y no carga visual completa. El navegador funciona fuera del sandbox de la sesión, sin cambiar políticas de seguridad. Lighthouse midió la pantalla pública local: rendimiento y accesibilidad 100, buenas prácticas 96 y SEO 90. Es una ejecución móvil simulada, no garantía del servicio público.

### 9:00–10:30

Encontré dos oportunidades. El servidor leía los mismos archivos públicos por solicitud; agregué una caché de producción pequeña y limitada en memoria. Solo guarda archivos públicos y se reinicia con la aplicación. No almacena API privada ni sesiones.

También se cargan todos los productos para consultar uno. Propongo una consulta directa por producto y propietario, sin atribuirle un beneficio que todavía no medí.

Repetí la carga con la misma cantidad y concurrencia. Ambos escenarios terminaron sin fallos. La tabla muestra menor latencia media y menor promedio de los p95 de cada ronda después del cambio. Los resultados varían según el equipo; no son una garantía del servicio público.

Aprendí que el software necesita pruebas, almacenamiento seguro, monitoreo y evidencia honesta. Faltan publicación, validación remota, monitoreo real y capturas manuales. Gracias por ver mi presentación.
