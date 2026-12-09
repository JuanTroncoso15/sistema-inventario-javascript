# Instalación y actualización

## Servidor

1. Usar Node 24. Ejecutar `npm.cmd test` y `node scripts/check.js`.
2. Desarrollo: `node server.js`; abrir http://localhost:8080. No hay credenciales predeterminadas.
3. Antes de actualizar un servidor con datos, detenerlo, copiar data completa a una ubicación privada y conservar la versión anterior. No ejecutar pruebas sobre esa base.
4. Render previsto: revisar render.yaml, disco persistente, DB_PATH, HOST, NODE_ENV y COOKIE_SECURE. El propietario debe autorizar expresamente cualquier servicio/costo/despliegue. No se desplegó aquí.
5. Tras despliegue autorizado verificar certificado HTTPS, /health con 2.1.2, login/CRUD y persistencia tras reinicio/redeploy. No confiar solo en un health verde.

## PWA

Abrir URL HTTPS confirmada en el teléfono. Android: menú del navegador → instalar aplicación. iOS: compartir → añadir a pantalla de inicio. Abrir desde icono, verificar modo independiente y flujo manual. No equivale a un APK.

Al actualizar el shell se usa inventario-shell-v2.1.2. Cerrar ventanas anteriores y reabrir para permitir activar el nuevo service worker. No se borran productos SQLite ni copia local heredada. La API privada no se cachea; sin servidor no se guarda CRUD.

## Android

Seguir 11-apk-release.md. Configurar origen HTTPS de Render mediante INVENTORY_URL; no se asume una URL real. Instalar APK verificado, abrir y registrar una cuenta ficticia. Confirmar cookies después de cerrar/reabrir, importación y guardado mediante selectores del sistema.

Para actualizar, mismo applicationId, misma clave de firma y versionCode mayor. Debug usa otro ID y se instala por separado. Un cambio del origen del servidor cambia cookies/localStorage: preparar respaldo y login explícito en el nuevo origen; no prometer migración automática.

Si falla el certificado no continuar ni desactivar TLS. Si falla una operación por red, volver a consultar antes de repetirla. Logout sin red limpia la vista pero deja revocación remota pendiente hasta recuperar conexión.
