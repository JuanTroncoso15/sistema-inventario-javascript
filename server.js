const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const { isIP } = require('node:net');
const { DatabaseSync } = require('node:sqlite');
const { randomBytes, createHash, scrypt, timingSafeEqual } = require('node:crypto');
const { promisify } = require('node:util');
const { validateProduct } = require('./src/js/inventario');
const scryptAsync = promisify(scrypt);
const derive = (password, salt, length) => scryptAsync(password, salt, length, { N: 32768, r: 8, p: 3, maxmem: 64 * 1024 * 1024 });
const digest = value => createHash('sha256').update(value).digest('hex');
class ApiError extends Error { constructor(status, message) { super(message); this.status = status; } }
function createApp({ dbPath = process.env.DB_PATH || path.join(__dirname, 'data/inventario.sqlite'), fetchImpl = fetch, now = Date.now, trustedProxyIps = (process.env.TRUSTED_PROXY_IPS || '').split(',').map(v=>v.trim()).filter(Boolean), sessionMs = 28800000, cacheStatic = process.env.NODE_ENV === 'production', logger = entry => { if(process.env.NODE_ENV === 'production') console.log(JSON.stringify(entry)); } } = {}) {
  if (Boolean(process.env.TLS_CERT_PATH) !== Boolean(process.env.TLS_KEY_PATH)) throw new Error('Se requieren TLS_CERT_PATH y TLS_KEY_PATH juntos.');
  if (process.env.NODE_ENV === 'production' && process.env.COOKIE_SECURE !== 'true' && !process.env.TLS_CERT_PATH) throw new Error('Producción requiere HTTPS y cookies Secure.');
  if (dbPath !== ':memory:') fs.mkdirSync(path.dirname(dbPath), { recursive: true });
  const db = new DatabaseSync(dbPath);
  db.exec(`PRAGMA foreign_keys=ON; PRAGMA journal_mode=WAL;
    CREATE TABLE IF NOT EXISTS users(id INTEGER PRIMARY KEY, email TEXT NOT NULL UNIQUE, salt TEXT NOT NULL, hash TEXT NOT NULL);
    CREATE TABLE IF NOT EXISTS sessions(token TEXT PRIMARY KEY, user_id INTEGER NOT NULL REFERENCES users(id), csrf TEXT NOT NULL, expires INTEGER NOT NULL);
    CREATE TABLE IF NOT EXISTS products(id INTEGER PRIMARY KEY AUTOINCREMENT, user_id INTEGER NOT NULL REFERENCES users(id), nombre TEXT NOT NULL, categoria TEXT NOT NULL, precio REAL NOT NULL CHECK(precio>=0), cantidad INTEGER NOT NULL CHECK(cantidad>=0), fechaRegistro TEXT NOT NULL, name_key TEXT NOT NULL, UNIQUE(user_id,name_key));
    CREATE TABLE IF NOT EXISTS imports(user_id INTEGER NOT NULL REFERENCES users(id), fingerprint TEXT NOT NULL, PRIMARY KEY(user_id,fingerprint));
    CREATE TABLE IF NOT EXISTS attempts(key TEXT PRIMARY KEY, count INTEGER NOT NULL, expires INTEGER NOT NULL);`);
  const products = uid => db.prepare('SELECT id,nombre,categoria,precio,cantidad,fechaRegistro FROM products WHERE user_id=? ORDER BY id').all(uid);
  const insert = (uid,p) => db.prepare('INSERT INTO products(user_id,nombre,categoria,precio,cantidad,fechaRegistro,name_key) VALUES(?,?,?,?,?,?,?)').run(uid,p.nombre,p.categoria,p.precio,p.cantidad,p.fechaRegistro,p.nombre.toLowerCase());
  function normalized(data,uid,id=null) { try { return validateProduct(data,products(uid),id); } catch(e) { throw new ApiError(400,e.message); } }
  async function body(req) {
    if (!req.headers['content-type']?.startsWith('application/json')) throw new ApiError(415,'Se requiere application/json.');
    let size=0; const chunks=[];
    for await (const chunk of req) { size+=chunk.length; if(size>262144) throw new ApiError(413,'Solicitud demasiado grande.'); chunks.push(chunk); }
    try { const v=JSON.parse(Buffer.concat(chunks).toString()); if(!v || typeof v!=='object' || Array.isArray(v)) throw Error(); return v; } catch { throw new ApiError(400,'JSON inválido.'); }
  }
  let rateCache, ratePending;
  async function exchange() {
    if(rateCache && Date.now()-rateCache.saved<3600000) return rateCache.data;
    if(ratePending) return ratePending;
    ratePending=(async()=>{ try {
      const r=await fetchImpl('https://api.frankfurter.dev/v2/rate/mxn/usd',{signal:AbortSignal.timeout(6000)});
      if(!r.ok) throw Error(); const v=await r.json();
      if(v.base!=='MXN' || v.quote!=='USD' || typeof v.date!=='string' || !/^\d{4}-\d{2}-\d{2}$/.test(v.date) || !Number.isFinite(Date.parse(v.date)) || new Date(v.date).toISOString().slice(0,10)!==v.date || v.date>new Date(now()).toISOString().slice(0,10) || !Number.isFinite(v.rate) || v.rate<=0) throw Error();
      const data={base:'MXN',currency:'USD',rate:v.rate,date:v.date,provider:'Frankfurter'};
      rateCache={data,saved:Date.now()}; return data;
    } catch { throw new ApiError(502,'No se pudo consultar Frankfurter. Intenta más tarde.'); } finally { ratePending=null; } })(); return ratePending;
  }
  const transport = process.env.TLS_CERT_PATH ? require('node:https') : http;
  const tlsOptions = process.env.TLS_CERT_PATH ? { cert: fs.readFileSync(process.env.TLS_CERT_PATH), key: fs.readFileSync(process.env.TLS_KEY_PATH) } : {};
  const started=performance.now();
  const staticCache=new Map();
  const metrics={requests:0,errors:0,statuses:{},totalMs:0};
  const server=transport.createServer(tlsOptions,async(req,res)=>{
    const requestStart=performance.now();
    let route='unknown';
    res.once('finish',()=>{
      const durationMs=performance.now()-requestStart;
      metrics.requests++;metrics.totalMs+=durationMs;
      metrics.statuses[res.statusCode]=(metrics.statuses[res.statusCode]||0)+1;
      if(res.statusCode>=500) metrics.errors++;
      // Solo categorías constantes: nunca URL, correo, cuerpo, IP ni cabeceras.
      try { logger({event:'http',route,method:['GET','HEAD','POST','PUT','DELETE','OPTIONS'].includes(req.method)?req.method:'OTHER',status:res.statusCode,durationMs:Number(durationMs.toFixed(3))}); } catch { /* El logger no interrumpe respuestas. */ }
    });
    res.setHeader('X-Content-Type-Options','nosniff'); res.setHeader('Referrer-Policy','same-origin');
    res.setHeader('Content-Security-Policy',"default-src 'self'; script-src 'self'; style-src 'self'; img-src 'self'; connect-src 'self'; frame-ancestors 'none'; base-uri 'none'; form-action 'self'");
    const json=(status,v)=>{res.writeHead(status,{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store'});res.end(JSON.stringify(v));};
    const secure=Boolean(req.socket.encrypted) || process.env.COOKIE_SECURE==='true';
    if (secure) res.setHeader('Strict-Transport-Security', 'max-age=31536000');
    const cookie=(token,age)=>res.setHeader('Set-Cookie',`inventory_session=${token}; HttpOnly; SameSite=Strict; Path=/; Max-Age=${age}${secure?'; Secure':''}`);
    try {
      const url=new URL(req.url,'http://localhost');
      route=url.pathname==='/health'?'health':url.pathname.startsWith('/api/auth/')?'auth':url.pathname.startsWith('/api/products')?'products':url.pathname==='/api/exchange-rate'?'exchange':'static';
      if(url.pathname==='/health') {
        if(!['GET','HEAD'].includes(req.method)) throw new ApiError(405,'Método no permitido.');
        try { db.prepare('SELECT 1').get(); } catch { return json(503,{status:'unavailable'}); }
        return json(200,{status:'ok',version:require('./package.json').version,uptimeSeconds:Math.floor((performance.now()-started)/1000)});
      }
      if(!url.pathname.startsWith('/api/')) {
        if(!['GET','HEAD'].includes(req.method)) throw new ApiError(405,'Método no permitido.');
        const root=path.join(__dirname,'src'); const file=path.resolve(root,'.'+decodeURIComponent(url.pathname==='/'?'/index.html':url.pathname));
        if(!file.startsWith(root+path.sep)) throw new ApiError(403,'Acceso denegado.');
        const types={'.html':'text/html; charset=utf-8','.js':'application/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.json':'application/json','.webmanifest':'application/manifest+json','.png':'image/png','.svg':'image/svg+xml'};
        let content=staticCache.get(file);
        if(!content) {
          content=await fs.promises.readFile(file).catch(()=>{throw new ApiError(404,'Archivo no encontrado.');});
          // El conjunto público es pequeño; límite global de 2 MiB por proceso.
          if(cacheStatic && [...staticCache.values()].reduce((n,v)=>n+v.length,0)+content.length<=2097152) staticCache.set(file,content);
        }
        res.writeHead(200,{'Content-Type':types[path.extname(file)]||'application/octet-stream','Cache-Control':'no-cache'});res.end(req.method==='HEAD'?undefined:content);return;
      }
      const write=!['GET','HEAD'].includes(req.method);
      if(write && req.headers.origin && req.headers.origin!==`${secure?'https':'http'}://${req.headers.host}`) throw new ApiError(403,'Origen no permitido.');
      if(write && req.headers['sec-fetch-site']==='cross-site') throw new ApiError(403,'Origen no permitido.');
      db.prepare('DELETE FROM sessions WHERE expires<=?').run(Date.now());
      const raw=req.headers.cookie?.match(/(?:^|;\s*)inventory_session=([a-f0-9]{64})(?:;|$)/)?.[1];
      const session=raw && db.prepare('SELECT sessions.*,email FROM sessions JOIN users ON users.id=user_id WHERE token=?').get(digest(raw));
      if(['/api/auth/register','/api/auth/login'].includes(url.pathname) && req.method==='POST') {
        const data=await body(req); const email=typeof data.email==='string'?data.email.trim().toLowerCase():'';
        if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)||email.length>254||typeof data.password!=='string'||data.password.length<12||data.password.length>128) throw new ApiError(400,'Correo válido y contraseña de 12 a 128 caracteres requeridos.');
        db.prepare('DELETE FROM attempts WHERE expires<=?').run(Date.now());
        // Solo proxies explícitos pueden proporcionar UNA IP saneada en X-Real-IP.
        const peer=req.socket.remoteAddress, forwarded=req.headers['x-real-ip'];
        const ip=trustedProxyIps.includes(peer) && typeof forwarded==='string' && isIP(forwarded) ? forwarded : peer;
        const accountKey='account:'+digest(email), networkKey='network:'+digest(ip);
        const attempt=(key,limit)=>{if(db.prepare('SELECT count FROM attempts WHERE key=?').get(key)?.count>=limit) throw new ApiError(429,'Demasiados intentos. Espera 15 minutos.');};
        const increment=key=>db.prepare('INSERT INTO attempts VALUES(?,1,?) ON CONFLICT(key) DO UPDATE SET count=count+1').run(key,Date.now()+900000);
        attempt(networkKey,300); increment(networkKey);
        attempt(accountKey,15); increment(accountKey);
        const user=db.prepare('SELECT * FROM users WHERE email=?').get(email); let uid;
        if(url.pathname.endsWith('register')) {
          if(user) throw new ApiError(409,'No se pudo registrar ese correo.');
          const salt=randomBytes(16).toString('hex'); const hash=(await derive(data.password,salt,64)).toString('hex');
          try { uid=Number(db.prepare('INSERT INTO users(email,salt,hash) VALUES(?,?,?)').run(email,salt,hash).lastInsertRowid); } catch { throw new ApiError(409,'No se pudo registrar ese correo.'); }
        } else {
          const hash=await derive(data.password,user?.salt||'invalid-user-salt',64);
          if(!user||!timingSafeEqual(hash,Buffer.from(user.hash,'hex'))) throw new ApiError(401,'Credenciales incorrectas.'); uid=user.id;
        }
        db.prepare('DELETE FROM attempts WHERE key=?').run(accountKey);
        if(session) db.prepare('DELETE FROM sessions WHERE token=?').run(session.token);
        const token=randomBytes(32).toString('hex'),csrf=randomBytes(32).toString('hex');
        db.prepare('INSERT INTO sessions VALUES(?,?,?,?)').run(digest(token),uid,csrf,Date.now()+sessionMs);
        cookie(token,Math.floor(sessionMs/1000));return json(url.pathname.endsWith('register')?201:200,{user:{id:uid,email},csrf});
      }
      if(!session) throw new ApiError(401,'Inicia sesión para continuar.');
      if(write&&req.headers['x-csrf-token']!==session.csrf) throw new ApiError(403,'Token CSRF inválido.');
      const uid=session.user_id;
      if(url.pathname==='/api/products/export'&&req.method==='GET') {
        res.setHeader('Content-Disposition','attachment; filename="inventario-respaldo.json"');
        return json(200,products(uid));
      }
      if(url.pathname==='/api/auth/me'&&req.method==='GET') return json(200,{user:{id:uid,email:session.email},csrf:session.csrf});
      if(url.pathname==='/api/auth/logout'&&req.method==='POST') {db.prepare('DELETE FROM sessions WHERE token=?').run(session.token);cookie('',0);return json(200,{message:'Sesión cerrada.'});}
      if(url.pathname==='/api/exchange-rate'&&req.method==='GET') return json(200,await exchange());
      if(url.pathname==='/api/products/import'&&req.method==='POST') {
        const data=await body(req);if(!Array.isArray(data.products)||data.products.length>500) throw new ApiError(400,'Importa un máximo de 500 productos.');
        let imported=0,skipped=0; db.exec('BEGIN IMMEDIATE');
        try {for(const original of data.products) {
          const fingerprint=digest(JSON.stringify(original));
          if(db.prepare('SELECT 1 FROM imports WHERE user_id=? AND fingerprint=?').get(uid,fingerprint)) {skipped++;continue;}
          insert(uid,normalized(original,uid));db.prepare('INSERT INTO imports VALUES(?,?)').run(uid,fingerprint);imported++;
        } db.exec('COMMIT');} catch(e) {db.exec('ROLLBACK');throw e;}
        return json(200,{imported,skipped,products:products(uid)});
      }
      if(url.pathname==='/api/products') {
        if(req.method==='GET') return json(200,products(uid));
        if(req.method==='POST') {const p=normalized(await body(req),uid);return json(201,{id:Number(insert(uid,p).lastInsertRowid),...p});}
      }
      const match=url.pathname.match(/^\/api\/products\/([1-9]\d*)$/);
      if(match) {
        const id=Number(match[1]),current=products(uid).find(p=>p.id===id);if(!current) throw new ApiError(404,'Producto no encontrado.');
        if(req.method==='GET') return json(200,current);
        if(req.method==='PUT') {const p=normalized({...await body(req),fechaRegistro:current.fechaRegistro},uid,id);db.prepare('UPDATE products SET nombre=?,categoria=?,precio=?,cantidad=?,name_key=? WHERE id=? AND user_id=?').run(p.nombre,p.categoria,p.precio,p.cantidad,p.nombre.toLowerCase(),id,uid);return json(200,{id,...p});}
        if(req.method==='DELETE') {db.prepare('DELETE FROM products WHERE id=? AND user_id=?').run(id,uid);return json(200,{message:'Producto eliminado.'});}
      }
      throw new ApiError(404,'Ruta no encontrada.');
    } catch(e) {json(e.status||500,{error:e.status?e.message:'Error interno del servidor.'});}
  });
  server.requestTimeout=15000;server.once('close',()=>db.close());return {server,db,metrics};
}
if(require.main===module) {const {server}=createApp();server.listen(process.env.PORT||8080,process.env.HOST||'127.0.0.1',()=>console.log(`Inventario: ${process.env.TLS_CERT_PATH?'https':'http'}://localhost:${process.env.PORT||8080}`));for(const signal of ['SIGINT','SIGTERM']) process.on(signal,()=>server.close());}
module.exports={createApp};
