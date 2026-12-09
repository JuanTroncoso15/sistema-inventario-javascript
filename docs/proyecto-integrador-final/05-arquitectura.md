# Arquitectura y diagramas

```mermaid
flowchart LR
  P[PWA / navegador] -->|HTTPS mismo origen| N[Node.js API y archivos públicos]
  A[APK WebView] -->|HTTPS mismo origen configurable| N
  N --> S[(SQLite: usuarios, sesiones, productos)]
  N -->|HTTPS, solo MXN/USD| F[Frankfurter]
  P --> C[Service worker: shell público]
  A --> D[Selector de documentos Android]
```

```mermaid
sequenceDiagram
  participant U as Usuario
  participant C as Cliente
  participant S as Servidor
  U->>C: Cerrar sesión sin red
  C->>C: Marcar bloqueo y limpiar productos/CSRF
  C--xS: Revocación falla por red
  Note over C: No restaura sesión al recargar
  U->>C: Recuperar conexión / abrir aplicación
  C->>S: GET auth/me para token de revocación
  C->>S: POST logout con CSRF
  S->>S: Invalidar sesión
  Note over C: Requiere login explícito
```

Capacitor es compatible con HTML/CSS/JS, pero empaquetar `src` cambiaría el origen del fetch y exigiría revisar CORS, SameSite y cookies entre orígenes. Su opción `server.url` está documentada para live reload, no como configuración de producción. Se eligió un contenedor WebView sin plugins ni puente JavaScript genérico, que carga el sitio HTTPS directamente. No se presenta como una aplicación Capacitor generada.

WebView restringe navegación y solicitudes HTTP(S) al origen configurado, mantiene cookies de primera parte, desactiva contenido mixto y rechaza certificados inválidos. Un WebMessagePort destinado al origen autorizado entrega JSON al selector de guardado; no se usa addJavascriptInterface. La interfaz y las reglas viven en el servidor, sin duplicación.

Fuentes oficiales consultadas: [configuración Capacitor v8](https://capacitorjs.com/docs/v8/config), [WebView Android](https://developer.android.com/develop/ui/views/layout/webapps/webview), [compatibilidad AGP 8.11](https://developer.android.com/build/releases/agp-8-11-0-release-notes).
