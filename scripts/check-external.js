// Prueba manual de integración REAL: requiere acceso a Internet, fuera de CI.
const { createApp } = require('../server');
const { randomBytes } = require('node:crypto');
const { once } = require('node:events');
(async () => {
  const { server } = createApp({ dbPath: ':memory:' });
  server.listen(0,'127.0.0.1'); await once(server,'listening');
  const base = `http://127.0.0.1:${server.address().port}`;
  try {
    const auth = await fetch(base+'/api/auth/register',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({email:randomBytes(8).toString('hex')+'@example.test',password:randomBytes(24).toString('hex')})});
    if (auth.status !== 201) throw new Error('Fallo de registro en la prueba temporal.');
    const cookie = auth.headers.get('set-cookie').split(';')[0]; await auth.json();
    const result = await fetch(base+'/api/exchange-rate',{headers:{Cookie:cookie}});
    const value = await result.json();
    if (result.status !== 200) throw new Error(value.error);
    console.log(JSON.stringify({verified:'API local → Frankfurter REAL',...value},null,2));
  } finally { await new Promise(resolve => server.close(resolve)); }
})().catch(error => { console.error(error.message); process.exitCode = 1; });
