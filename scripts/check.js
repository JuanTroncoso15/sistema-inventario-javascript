const fs = require('node:fs');
const path = require('node:path');
const { spawnSync } = require('node:child_process');
function scan(dir) {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap(entry => entry.isDirectory() ? scan(path.join(dir,entry.name)) : entry.name.endsWith('.js') ? [path.join(dir,entry.name)] : []);
}
for (const file of ['server.js', ...scan('src'), ...scan('scripts'), ...scan('tests')]) {
  const result = spawnSync(process.execPath, ['--check',file], { encoding:'utf8' });
  if (result.status !== 0) { process.stderr.write(result.stderr); process.exit(1); }
}
console.log('Sintaxis JavaScript correcta.');
