const fs=require('node:fs');
const path=require('node:path');
const {spawn}=require('node:child_process');
const {once}=require('node:events');
async function openChrome() {
  const executable=process.env.CHROME_PATH||'C:/Program Files/Google/Chrome/Application/chrome.exe';
  if(!fs.existsSync(executable))throw Error('Configura CHROME_PATH con Chrome/Chromium instalado.');
  const root=path.resolve('artifacts/chrome-tools');fs.mkdirSync(root,{recursive:true});
  const profile=fs.mkdtempSync(path.join(root,'profile-'));
  const browser=spawn(executable,['--headless=new','--no-first-run','--no-default-browser-check','--disable-sync','--disable-background-networking','--remote-debugging-port=0',`--user-data-dir=${profile}`,'about:blank'],{windowsHide:true,stdio:['ignore','ignore','pipe']});
  let socket;const pending=new Map();
  const close=()=>{for(const p of pending.values()){clearTimeout(p.timer);p.reject(Error('Sesión cerrada'));}pending.clear();socket?.close();browser.kill();};
  try {
    const endpoint=await new Promise((resolve,reject)=>{
      let log='';const timer=setTimeout(()=>reject(Error('Chrome no abrió CDP en 20 s.')),20000);
      browser.once('error',e=>{clearTimeout(timer);reject(e);});
      browser.once('exit',()=>{clearTimeout(timer);reject(Error('Chrome terminó antes de abrir CDP.'));});
      browser.stderr.on('data',chunk=>{log+=chunk.toString();const m=log.match(/DevTools listening on (ws:\/\/[^\s]+)/);if(m){clearTimeout(timer);resolve(m[1]);}});
    });
    socket=new WebSocket(endpoint);await once(socket,'open');let sequence=0;
    socket.addEventListener('message',event=>{const msg=JSON.parse(event.data);if(!msg.id)return;const p=pending.get(msg.id);if(!p)return;clearTimeout(p.timer);pending.delete(msg.id);msg.error?p.reject(Error(msg.error.message)):p.resolve(msg.result);});
    function command(method,params={},sessionId){return new Promise((resolve,reject)=>{
      const id=++sequence,timer=setTimeout(()=>{pending.delete(id);reject(Error(`CDP timeout: ${method}. Comprueba el aislamiento del proceso sin desactivar seguridad de Chrome.`));},30000);
      pending.set(id,{resolve,reject,timer});socket.send(JSON.stringify({id,method,params,...(sessionId?{sessionId}:{})}));
    });}
    const target=await command('Target.createTarget',{url:'about:blank'});
    const {sessionId}=await command('Target.attachToTarget',{targetId:target.targetId,flatten:true});
    const send=(method,params)=>command(method,params,sessionId);
    await send('Page.enable');await send('Runtime.enable');
    const evaluate=async expression=>{const r=await send('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true});if(r.exceptionDetails)throw Error(r.exceptionDetails.text);return r.result.value;};
    async function navigate(url){
      const result=await send('Page.navigate',{url});if(result.errorText)throw Error(result.errorText);
      for(let i=0;i<100;i++){if(await evaluate(`location.href===${JSON.stringify(url)} && document.readyState==='complete'`))return;await new Promise(r=>setTimeout(r,100));}
      throw Error('La página no terminó de cargar.');
    }
    return {send,evaluate,navigate,close};
  } catch(e){close();throw e;}
}
module.exports={openChrome};
