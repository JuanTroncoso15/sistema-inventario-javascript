// No instala herramientas ni compila; solo detecta y consulta el wrapper.
const fs=require('node:fs');
const path=require('node:path');
const {spawnSync}=require('node:child_process');
const {createHash}=require('node:crypto');
const root=path.resolve(__dirname,'..'),out=path.join(root,'artifacts/proyecto-integrador-final');
fs.mkdirSync(out,{recursive:true});
const windows=process.platform==='win32';
const tools=Object.fromEntries(['java','javac','adb','gradle'].map(name=>[name,spawnSync(windows?'where.exe':'which',[name],{encoding:'utf8',windowsHide:true}).status===0]));
const wrapper=spawnSync(windows?'cmd.exe':'sh',windows?['/d','/c','android\\gradlew.bat','--version']:['android/gradlew','--version'],{cwd:root,env:{...process.env,GRADLE_USER_HOME:path.join(root,'.gradle-home')},windowsHide:true,encoding:'utf8',timeout:30000});
const log=((wrapper.stdout||'')+(wrapper.stderr||'')+(wrapper.error?wrapper.error.message:'')).split(root).join('<PROYECTO>').replace(/[ \t]+$/gm,'');
const result={date:new Date().toISOString(),tools,javaHomeConfigured:Boolean(process.env.JAVA_HOME),androidHomeConfigured:Boolean(process.env.ANDROID_HOME||process.env.ANDROID_SDK_ROOT),wrapperExitCode:wrapper.status,wrapperSha256:createHash('sha256').update(fs.readFileSync(path.join(root,'android/gradle/wrapper/gradle-wrapper.jar'))).digest('hex'),remoteUrlConfigured:Boolean(process.env.INVENTORY_URL),apkGeneratedByThisCheck:false,scope:'Detección en PATH y entorno; no descarta instalaciones en rutas personalizadas. No instala, compila ni firma.'};
fs.writeFileSync(path.join(out,'android-tools.json'),JSON.stringify(result,null,2)+'\n');fs.writeFileSync(path.join(out,'android-wrapper.txt'),log);
console.log(JSON.stringify(result,null,2));
