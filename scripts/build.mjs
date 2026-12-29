import {readFileSync, writeFileSync, readdirSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {resolve} from 'node:path';
import {createHash} from 'node:crypto';
import {icons} from '../src/icons.mjs';

const root = fileURLToPath(new URL('../', import.meta.url));
const bytes = path => readFileSync(resolve(root,path));
const read = path => bytes(path).toString('utf8').trim();
const digest = data => createHash('sha256').update(data).digest('hex');
const files = JSON.parse(read('fonts/checksums.json'));
const version = JSON.parse(read('manifest.json')).version;
const out = [
  '/* skepvox ' + version + ' | MIT | Built from src/ and fonts/ */',
  '/*\n' + read('LICENSE') + '\n*/',
  '/*\n' + read('fonts/OFL.txt') + '\n*/'
];
for (const [file,hash] of Object.entries(files)) {
  const data = bytes('fonts/'+file);
  if (digest(data) !== hash) throw Error('Changed asset: '+file);
  if (file.endsWith('.woff2')) {
    const weight = { Regular:400, Medium:500, SemiBold:600, Bold:700 }[file.split('-')[1].split('.')[0]];
    out.push('@font-face {\n  font-family: "skepvox Mono";\n  font-style: normal;\n  font-weight: '+weight+';\n  font-display: swap;\n  src: url("data:font/woff2;base64,'+data.toString('base64')+'") format("woff2");\n}');
  }
}
for (const name of readdirSync(resolve(root,'licenses')).sort()) {
  if (!name.endsWith('.txt')) continue;
  const text = read('licenses/'+name);
  if (text.includes('*/')) throw Error('Invalid license text');
  out.push('/* '+name+'\n'+text+'\n*/');
}
out.push(icons());
for (const name of ['palette','shell','desktop','tree','notes','bases','mobile','settings','access']) out.push(read('src/'+name+'.css'));
const built = out.join('\n\n')+'\n';
if (process.argv.includes('--check')) {
  if (bytes('theme.css').toString() !== built) throw Error('Rebuild theme.css before release');
} else {
  writeFileSync(resolve(root,'theme.css'),built);
}
console.log('theme.css', Buffer.byteLength(built), 'bytes',digest(built));
