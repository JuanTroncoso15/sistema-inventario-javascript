// Exportación de lectura sin dependencias: texto Markdown, paginado, fuente WinAnsi.
const fs=require('node:fs');
const path=require('node:path');
const root=path.resolve('docs/proyecto-final-u3');
const out=path.join(root,'pdf');fs.mkdirSync(out,{recursive:true});
function pdf(text) {
  text=text.replace(/[–—]/g,'-').replace(/[“”]/g,'"').replace(/[‘’]/g,"'").replace(/[^\x09\x0A\x0D\x20-\xFF]/g,'?');
  const lines=text.split(/\r?\n/).flatMap(line=>{
    const rows=[];while(line.length>95){let at=line.lastIndexOf(' ',95);if(at<1)at=95;rows.push(line.slice(0,at));line=line.slice(at).trimStart();}return [...rows,line];
  });
  const pages=[];for(let i=0;i<lines.length;i+=57)pages.push(lines.slice(i,i+57));
  const objs=[null,'<< /Type /Catalog /Pages 2 0 R >>','', '<< /Type /Font /Subtype /Type1 /BaseFont /Courier /Encoding /WinAnsiEncoding >>'];
  const kids=[];
  for(const page of pages){
    const id=objs.length;kids.push(`${id} 0 R`);
    objs.push(`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Resources << /Font << /F1 3 0 R >> >> /Contents ${id+1} 0 R >>`);
    const stream='BT /F1 9 Tf 12 TL 36 756 Td\n'+page.map((s,i)=>(i?'T* ':'')+'('+s.replace(/\\/g,'\\\\').replace(/\(/g,'\\(').replace(/\)/g,'\\)')+') Tj').join('\n')+'\nET';
    objs.push(`<< /Length ${Buffer.byteLength(stream,'latin1')} >>\nstream\n${stream}\nendstream`);
  }
  objs[2]=`<< /Type /Pages /Count ${pages.length} /Kids [${kids.join(' ')}] >>`;
  let body='%PDF-1.4\n',offsets=[0];
  for(let i=1;i<objs.length;i++){offsets.push(Buffer.byteLength(body,'latin1'));body+=`${i} 0 obj\n${objs[i]}\nendobj\n`;}
  const xref=Buffer.byteLength(body,'latin1');
  body+=`xref\n0 ${objs.length}\n0000000000 65535 f \n`+offsets.slice(1).map(n=>String(n).padStart(10,'0')+' 00000 n \n').join('')+`trailer\n<< /Size ${objs.length} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF\n`;
  return Buffer.from(body,'latin1');
}
for(const file of fs.readdirSync(root).filter(f=>/^\d\d-.*\.md$/.test(f))){
  fs.writeFileSync(path.join(out,file.replace(/\.md$/,'.pdf')),pdf(fs.readFileSync(path.join(root,file),'utf8')));
}
console.log('PDF de lectura exportados a '+out+'; los Markdown conservan formato editable.');
