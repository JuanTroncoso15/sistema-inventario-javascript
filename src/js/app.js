(function () {
  const inventory = window.InventoryManager;
  const storage = window.InventoryStorage;
  const api = window.InventoryApi;
  const $ = selector => document.querySelector(selector);
  const form = $('#product-form');
  const tableBody = $('#product-table-body');
  const searchInput = $('#search-input');
  const submitButton = $('#submit-btn');
  const toast = $('#toast');
  const status = $('#connection-status');
  const state = { products: [], editingId: null, user: null, busy: false, rate: null };
  const escape = value => String(value).replace(/[&<>"']/g, char => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
  function message(text, error = false) { status.textContent = text; status.className = error ? 'error' : ''; }
  function showToast(text, type = 'success') {
    toast.textContent = text; toast.className = `toast visible ${type}`;
    window.clearTimeout(showToast.timeoutId);
    showToast.timeoutId = window.setTimeout(() => { toast.className = 'toast'; }, 4000);
  }
  function formatCurrency(value, currency = 'MXN') { return new Intl.NumberFormat('es-MX', {style:'currency',currency}).format(value); }
  function renderRate() {
    if (!state.rate) return;
    const r = state.rate;
    $('#exchange-status').textContent = `${formatCurrency(inventory.getTotalInventoryValue(state.products) * r.rate, 'USD')} USD · 1 MXN = ${r.rate} USD · Fecha: ${r.date} · ${r.provider} (referencia diaria, no cotización de venta).`;
  }
  function renderTable() {
    const visible = inventory.searchProducts(state.products, searchInput.value);
    if (!visible.length) {
      tableBody.innerHTML = `<tr><td colspan="7" class="empty-state">${state.products.length ? 'No hay productos que coincidan con la búsqueda.' : 'Tu inventario está vacío. Registra un producto o importa tu copia local.'}</td></tr>`;
      return;
    }
    tableBody.innerHTML = visible.map(p => `<tr class="${p.cantidad <= 5 ? 'low-stock' : ''}">
      <td>${p.id}</td><td>${escape(p.nombre)}</td><td>${escape(p.categoria)}</td><td>${formatCurrency(p.precio)}</td><td>${p.cantidad}</td><td>${escape(p.fechaRegistro)}</td>
      <td><div class="actions"><button class="action-btn edit-btn" data-action="edit" data-id="${p.id}">Editar</button><button class="action-btn delete-btn" data-action="delete" data-id="${p.id}">Eliminar</button></div></td></tr>`).join('');
  }
  function refreshView() {
    $('#total-products').textContent = inventory.getTotalProducts(state.products);
    $('#inventory-value').textContent = formatCurrency(inventory.getTotalInventoryValue(state.products));
    $('#low-stock-count').textContent = inventory.getLowStockProducts(state.products).length;
    renderTable(); renderRate();
  }
  function resetForm() { form.reset(); state.editingId = null; submitButton.textContent = 'Guardar producto'; $('#cancel-edit').classList.add('hidden'); }
  function signedOut() {
    window.clearTimeout(showToast.timeoutId); toast.textContent = ''; toast.className = 'toast'; searchInput.value = '';
    state.user = null; state.products = []; state.rate = null; api.clearSession(); resetForm(); refreshView();
    $('#inventory-panel').hidden = true; $('#account-panel').hidden = true; $('#auth-panel').hidden = false;
    $('#account-email').textContent = ''; $('#migration-status').textContent = ''; $('#exchange-status').textContent = 'Todavía no se ha consultado una tasa.';
  }
  function localCopy() {
    const raw = localStorage.getItem(storage.STORAGE_KEY);
    const products = raw === null ? [] : JSON.parse(raw);
    if (!Array.isArray(products)) throw new Error('La copia local no es una lista válida. Descarga el respaldo antes de revisarla.');
    return products;
  }
  function migrationNotice() {
    try {
      const count = localCopy().length;
      $('#migration-status').textContent = count ? `Hay ${count} productos en la copia local de este navegador. Puedes importarlos a ${state.user.email}. No se borrará esa copia. Los conflictos cancelan todo el lote.` : 'No hay productos locales por importar en este origen del navegador.';
      $('#import-local').hidden = count === 0;
    } catch (e) { $('#migration-status').textContent = e.message; $('#import-local').hidden = true; }
  }
  async function loadProducts() {
    state.products = await api.request('/products'); refreshView();
  }
  async function run(task, loading) {
    if (state.busy) return;
    state.busy = true; message(loading); document.body.setAttribute('aria-busy','true');
    document.querySelectorAll('button').forEach(b => { b.disabled = true; });
    try { await task(); }
    catch (e) { message(e.message,true); showToast(e.message,'error'); }
    finally { state.busy = false; document.body.removeAttribute('aria-busy'); document.querySelectorAll('button').forEach(b => { b.disabled = false; }); }
  }
  $('#auth-form').addEventListener('submit', event => {
    event.preventDefault(); const mode = event.submitter?.value || 'login';
    const data = Object.fromEntries(new FormData(event.currentTarget));
    run(async () => {
      const result = await api.request('/auth/' + mode,'POST',data); state.user = result.user;
      $('#auth-form').reset(); $('#auth-panel').hidden = true; $('#account-panel').hidden = false; $('#inventory-panel').hidden = false;
      $('#account-email').textContent = `Sesión: ${state.user.email}`; migrationNotice();
      await loadProducts(); message('Sesión activa. Inventario actualizado desde el servidor.');
    }, mode === 'register' ? 'Creando cuenta…' : 'Iniciando sesión…');
  });
  form.addEventListener('submit', event => {
    event.preventDefault(); const payload = Object.fromEntries(new FormData(form));
    run(async () => {
      inventory.validateProduct(payload,state.products,state.editingId);
      const editing = state.editingId !== null;
      const p = await api.request(editing ? '/products/' + state.editingId : '/products', editing ? 'PUT' : 'POST',payload);
      state.products = editing ? state.products.map(item => item.id === p.id ? p : item) : [...state.products,p];
      resetForm(); refreshView(); message('Producto guardado en SQLite.'); showToast('Producto guardado correctamente.');
    },'Guardando producto…');
  });
  tableBody.addEventListener('click', event => {
    const button = event.target.closest('[data-action]'); if (!button || state.busy) return;
    const p = state.products.find(item => item.id === Number(button.dataset.id)); if (!p) return;
    if (button.dataset.action === 'edit') {
      $('#product-name').value = p.nombre; $('#product-category').value = p.categoria; $('#product-price').value = p.precio; $('#product-quantity').value = p.cantidad;
      state.editingId = p.id; submitButton.textContent = 'Actualizar producto'; $('#cancel-edit').classList.remove('hidden'); $('#product-name').focus();
    } else if (button.dataset.action === 'delete') {
      run(async () => {
        await api.request('/products/' + p.id,'DELETE'); state.products = inventory.deleteProduct(state.products,p.id);
        if (state.editingId === p.id) resetForm(); refreshView(); message('Producto eliminado del servidor.'); showToast(`Se eliminó ${p.nombre}.`);
      },'Eliminando producto…');
    }
  });
  searchInput.addEventListener('input',renderTable); $('#cancel-edit').addEventListener('click',resetForm);
  $('#reload-products').addEventListener('click',() => run(async () => { await loadProducts(); message('Inventario actualizado.'); },'Consultando inventario…'));
  $('#logout').addEventListener('click',() => run(async () => {
    api.lockSession(); signedOut();
    try { await api.revokeLockedSession(); message('Sesión cerrada en este dispositivo y en el servidor.'); }
    catch { message('Sesión bloqueada en este dispositivo. La revocación del servidor queda pendiente de recuperar conexión.',true); }
  },'Cerrando sesión…'));
  function downloadJson(raw,filename) {
    if(window.InventoryNativeDownload) { window.InventoryNativeDownload.postMessage(JSON.stringify({raw,filename})); return; }
    const url=URL.createObjectURL(new Blob([raw],{type:'application/json'}));
    const a=document.createElement('a'); a.href=url; a.download=filename; a.click();
    window.setTimeout(()=>URL.revokeObjectURL(url),1000);
  }
  $('#export-products').addEventListener('click',()=>run(async()=>{
    const products=await api.request('/products/export');
    downloadJson(JSON.stringify(products,null,2),'inventario-respaldo.json');
    message('Respaldo del inventario actual descargado desde el servidor.');
  },'Preparando respaldo del inventario…'));
  $('#import-local').addEventListener('click',() => run(async () => {
    const result = await api.request('/products/import','POST',{products:localCopy()});
    state.products = result.products; refreshView();
    $('#migration-status').textContent = `Importados: ${result.imported}. Ya importados: ${result.skipped}. La copia local permanece intacta.`;
    message('Importación verificada en el servidor.'); showToast('Importación completada.');
  },'Importando copia local…'));
  $('#import-file').addEventListener('change', event => {
    const file = event.target.files[0]; if (!file) return;
    run(async () => {
      if (file.size > 250000) throw new Error('El respaldo debe pesar menos de 250 KB.');
      let products;
      try { products = JSON.parse(await file.text()); } catch { throw new Error('El archivo no contiene JSON válido.'); }
      if (!Array.isArray(products)) throw new Error('El respaldo debe contener una lista de productos.');
      const result = await api.request('/products/import','POST',{products});
      state.products = result.products; refreshView();
      $('#migration-status').textContent = `Respaldo importado: ${result.imported}. Ya importados: ${result.skipped}.`;
      message('Respaldo importado en la cuenta actual.');
    },'Importando archivo…');
    event.target.value = '';
  });
  $('#export-local').addEventListener('click',() => {
    try {
      const raw = localStorage.getItem(storage.STORAGE_KEY) || '[]';
      downloadJson(raw,'inventario-local-respaldo.json');
    } catch (e) { message(e.message,true); }
  });
  $('#exchange-refresh').addEventListener('click',() => run(async () => {
    $('#exchange-status').textContent = 'Consultando Frankfurter…';
    try { state.rate = await api.request('/exchange-rate'); renderRate(); message('Tasa real consultada correctamente.'); }
    catch (e) { state.rate = null; $('#exchange-status').textContent = e.message; throw e; }
  },'Consultando tasa externa…'));
  window.addEventListener('session-expired',() => { signedOut(); message('La sesión caducó. Inicia sesión de nuevo.',true); });
  window.addEventListener('offline',() => message('Sin conexión. No se guardarán cambios hasta recuperar el servidor.',true));
  window.addEventListener('online',() => message('Conexión de red recuperada. Actualiza el inventario para verificar el servidor.'));
  window.addEventListener('online',()=>{ if(api.isLocked()) run(async()=>{await api.revokeLockedSession(); message('Revocación pendiente completada. Inicia sesión para continuar.');},'Revocando sesión pendiente…'); });
  window.addEventListener('storage',event=>{if(event.key==='inventario.session-locked' && event.newValue==='true') {signedOut(); message('Sesión bloqueada desde otra ventana.');}});
  refreshView();
  run(async () => {
    if(api.isLocked()) { signedOut(); try {await api.revokeLockedSession(); message('Sesión bloqueada. Inicia sesión para continuar.');} catch {message('Sesión bloqueada localmente. Revocación pendiente de conexión.',true);} return; }
    try {
      const result = await api.request('/auth/me'); state.user = result.user;
      $('#auth-panel').hidden = true; $('#account-panel').hidden = false; $('#inventory-panel').hidden = false;
      $('#account-email').textContent = `Sesión: ${state.user.email}`; migrationNotice(); await loadProducts(); message('Inventario actualizado desde el servidor.');
    } catch (e) { if (e.status === 401) { signedOut(); message('Inicia sesión o crea una cuenta para continuar.'); } else throw e; }
  },'Comprobando sesión…');
})();
