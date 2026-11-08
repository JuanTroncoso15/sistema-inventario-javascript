(function () {
  const status = document.querySelector('#install-status');
  const button = document.querySelector('#install-app');
  let installEvent;
  if (window.matchMedia('(display-mode: standalone)').matches || navigator.standalone) status.textContent = 'Aplicación abierta en modo independiente.';
  else status.textContent = 'La instalación depende del navegador. Consulta las instrucciones anteriores.';
  window.addEventListener('beforeinstallprompt', event => { event.preventDefault(); installEvent = event; button.hidden = false; });
  button.addEventListener('click', async () => {
    if (!installEvent) return;
    try { await installEvent.prompt(); const choice = await installEvent.userChoice; status.textContent = choice.outcome === 'accepted' ? 'Solicitud de instalación aceptada.' : 'Instalación cancelada. Puedes intentarlo desde el menú del navegador.'; }
    catch { status.textContent = 'No se pudo abrir la instalación. Usa el menú del navegador.'; }
    finally { installEvent = null; button.hidden = true; }
  });
  window.addEventListener('appinstalled', () => { button.hidden = true; status.textContent = 'Aplicación instalada en este dispositivo.'; });
  if ('serviceWorker' in navigator && window.isSecureContext) navigator.serviceWorker.register('/sw.js').catch(() => { status.textContent = 'No se pudo preparar la apertura sin conexión. Reintenta al recuperar el servidor.'; });
})();
