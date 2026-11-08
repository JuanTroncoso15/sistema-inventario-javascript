(function (global) {
  let csrf = '';
  async function request(route, method = 'GET', data) {
    let response;
    try {
      response = await fetch('/api' + route, {
        method, credentials: 'same-origin', signal: AbortSignal.timeout(12000),
        headers: { 'Content-Type': 'application/json', 'X-CSRF-Token': csrf },
        body: data === undefined ? undefined : JSON.stringify(data)
      });
    } catch {
      throw new Error('No se pudo conectar con el servidor. Comprueba tu conexión y vuelve a consultar antes de repetir una operación.');
    }
    let value;
    try { value = await response.json(); } catch { throw new Error('El servidor devolvió una respuesta inválida.'); }
    if (!response.ok) {
      if (response.status === 401 && !route.startsWith('/auth/')) global.dispatchEvent(new Event('session-expired'));
      const error = new Error(value.error || 'No se pudo completar la operación.');
      error.status = response.status;
      throw error;
    }
    if (value.csrf) csrf = value.csrf;
    return value;
  }
  global.InventoryApi = { request, clearSession: () => { csrf = ''; } };
})(window);
