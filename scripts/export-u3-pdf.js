// Impresión nativa de Chrome: Markdown -> HTML seguro -> PDF universitario.
const fs=require('node:fs');
const path=require('node:path');
const {pathToFileURL}=require('node:url');
const {openChrome}=require('./chrome-session');
const root=path.resolve('docs/proyecto-final-u3'),out=path.join(root,'pdf');
const htmlDir=path.resolve('artifacts/u3-print');
const escape=s=>s.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
function inline(s){
  return escape(s).replace(/`([^`]+)`/g,'<code>$1</code>').replace(/\*\*([^*]+)\*\*/g,'<strong>$1</strong>').replace(/\[([^\]]+)\]\(([^)]+)\)/g,(_,label,url)=>/^https?:\/\//.test(url)?`<a href="${url}">${label}</a>`:label);
}
function markdown(text){
  const lines=text.replace(/\r/g,'').split('\n'),html=[];let i=0;
  while(i<lines.length){
    const line=lines[i];if(!line.trim()){i++;continue;}
    if(line.startsWith('```')){const code=[];i++;while(i<lines.length&&!lines[i].startsWith('```'))code.push(lines[i++]);i++;html.push('<pre><code>'+escape(code.join('\n'))+'</code></pre>');continue;}
    const heading=line.match(/^(#{1,6})\s+(.*)/);if(heading){html.push(`<h${heading[1].length}>${inline(heading[2])}</h${heading[1].length}>`);i++;continue;}
    if(line.startsWith('|')&&/^\|[\s:|\-]+\|\s*$/.test(lines[i+1]||'')){
      const cells=s=>s.trim().replace(/^\||\|$/g,'').split('|').map(c=>c.trim());
      html.push('<table><thead><tr>'+cells(line).map(c=>'<th>'+inline(c)+'</th>').join('')+'</tr></thead><tbody>');i+=2;
      while(i<lines.length&&lines[i].startsWith('|'))html.push('<tr>'+cells(lines[i++]).map(c=>'<td>'+inline(c)+'</td>').join('')+'</tr>');
      html.push('</tbody></table>');continue;
    }
    if(/^(?:- |\d+\. )/.test(line)){
      const ordered=/^\d/.test(line),tag=ordered?'ol':'ul',pattern=ordered?/^\d+\. /:/^- /;
      html.push('<'+tag+'>');while(i<lines.length&&pattern.test(lines[i]))html.push('<li>'+inline(lines[i++].replace(pattern,''))+'</li>');html.push('</'+tag+'>');continue;
    }
    const paragraph=[];
    while(i<lines.length&&lines[i].trim()&&!/^(?:#{1,6} |```|\||- |\d+\. )/.test(lines[i]))paragraph.push(lines[i++]);
    if(!paragraph.length)html.push('<p>'+inline(lines[i++])+'</p>');else html.push('<p>'+inline(paragraph.join(' '))+'</p>');
  }
  return html.join('\n');
}
const styles=`@page{size:A4;margin:22mm 18mm 22mm}*{box-sizing:border-box}body{font:10.5pt/1.55 Arial,sans-serif;color:#172536;margin:0}h1{font-size:23pt;line-height:1.2;color:#143d62;margin:12mm 0 8mm}h2{font-size:15pt;color:#174b74;border-bottom:1px solid #b9cddd;padding-bottom:3mm;margin-top:9mm}h3{font-size:12pt;color:#174b74;margin-top:6mm}h1,h2,h3{break-after:avoid}p{orphans:3;widows:3;margin:0 0 3.5mm}a{color:#174b74;text-decoration:none;overflow-wrap:anywhere}table{border-collapse:collapse;width:100%;font-size:9pt;margin:5mm 0;table-layout:auto}thead{display:table-header-group}th{background:#e5edf4;text-align:left;color:#143d62}td,th{border:1px solid #bdcbd7;padding:2.1mm;vertical-align:top;overflow-wrap:anywhere}tr{break-inside:avoid}pre{white-space:pre-wrap;overflow-wrap:anywhere;background:#f1f4f7;border:1px solid #d8e0e7;border-radius:3px;padding:4mm;font-size:8.7pt;line-height:1.45}code{font-family:Consolas,monospace;font-size:.92em}li{margin-bottom:2mm}section.meta{font-size:10pt;color:#53677b;border-left:4px solid #174b74;padding:3mm 5mm;background:#f3f6f8;margin-bottom:6mm}.badge{font-size:9pt;color:#174b74;letter-spacing:.8px;text-transform:uppercase}`;
async function main(){
  fs.mkdirSync(htmlDir,{recursive:true});
  if(fs.existsSync(out))fs.cpSync(out,path.resolve('artifacts/pdf-anteriores-'+Date.now()),{recursive:true});
  fs.mkdirSync(out,{recursive:true});
  const chrome=await openChrome();const results=[];
  try {
    for(const file of fs.readdirSync(root).filter(f=>/^\d\d-.*\.md$/.test(f))){
      const text=fs.readFileSync(path.join(root,file),'utf8'),title=text.match(/^# (.+)/m)?.[1]||file;
      const content=markdown(text.replace(/^# .+\r?\n/,''));
      const html=`<!doctype html><html lang="es"><meta charset="utf-8"><title>${escape(title)}</title><style>${styles}</style><body><div class="badge">Proyecto final · Tecnologías de la Información</div><h1>${inline(title)}</h1><section class="meta">Sistema de Inventario · Desarrollo, integración, liberación y monitoreo de software<br>Estudiante: [Nombre completo] · Universidad: [Completar] · Grupo: [Completar]<br>Entrega U3 · Fecha de referencia: 29 de noviembre de 2026</section>${content}</body></html>`;
      const htmlFile=path.join(htmlDir,file.replace(/\.md$/,'.html'));fs.writeFileSync(htmlFile,html);
      await chrome.navigate(pathToFileURL(htmlFile).href);await chrome.evaluate('document.fonts.ready.then(()=>true)');
      const pdf=await chrome.send('Page.printToPDF',{printBackground:true,preferCSSPageSize:true,displayHeaderFooter:true,headerTemplate:'<div style="font:8px Arial;width:100%;margin:0 18mm;color:#64748b">Sistema de Inventario · Proyecto final U3</div>',footerTemplate:'<div style="font:8px Arial;width:100%;margin:0 18mm;color:#64748b;text-align:right">Página <span class="pageNumber"></span> de <span class="totalPages"></span></div>'});
      const bytes=Buffer.from(pdf.data,'base64'),target=path.join(out,file.replace(/\.md$/,'.pdf'));fs.writeFileSync(target,bytes);
      const pages=(bytes.toString('latin1').match(/\/Type\s*\/Page\b/g)||[]).length;results.push({file:path.basename(target),bytes:bytes.length,pages});
      if(file.startsWith('09-')){await chrome.send('Emulation.setDeviceMetricsOverride',{width:1000,height:1400,deviceScaleFactor:1,mobile:false});const shot=await chrome.send('Page.captureScreenshot',{format:'png',captureBeyondViewport:false});fs.writeFileSync(path.join(htmlDir,'vista-tabla.png'),Buffer.from(shot.data,'base64'));}
    }
    fs.writeFileSync(path.join(root,'resultados/pdf-formato.json'),JSON.stringify({date:new Date().toISOString(),engine:'Chrome Page.printToPDF',format:'A4, encabezados, tablas, márgenes, numeración',documents:results},null,2));console.log(JSON.stringify(results,null,2));
  } finally {chrome.close();}
}
if(require.main===module)main().catch(e=>{console.error(e.message);process.exitCode=1;});
module.exports={markdown};
