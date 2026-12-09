(function (global) {
  let csrf = '';
  const LOCK_KEY = 'inventario.session-locked';
  let memoryLock = false;
  function isLocked() { try { return memoryLock || localStorage.getItem(LOCK_KEY)==='true'; } catch { return memoryLock; } }
  function lockSession() { memoryLock=true; try { localStorage.setItem(LOCK_KEY,'true'); } catch { /* Bloqueo en memoria si el almacenamiento no está disponible. */ } }
  function unlock() { memoryLock=false; try { localStorage.removeItem(LOCK_KEY); } catch { /* Sin almacenamiento disponible. */ } }
  async function revokeLockedSession() {
    if(!isLocked()) return;
    try { await request('/auth/me','GET',undefined,true); await request('/auth/logout','POST',{},true); }
    catch(e) { if(e.status!==401) throw e; }
    finally { csrf=''; }
  }
  async function request(route, method = 'GET', data, internal = false) {
    if(!internal && isLocked()) {
      if(['/auth/login','/auth/register'].includes(route)) await revokeLockedSession();
      else if(route!=='/auth/logout') { const e=new Error('Sesión bloqueada localmente. Inicia sesión de nuevo.'); e.status=401; throw e; }
    }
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
    if(!internal && ['/auth/login','/auth/register'].includes(route)) unlock();
    return value;
  }
  global.InventoryApi = { request, lockSession, isLocked, revokeLockedSession, clearSession: () => { csrf = ''; } };
})(window);
