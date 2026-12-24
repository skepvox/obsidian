import {readFileSync,writeFileSync,mkdirSync,readdirSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {resolve} from 'node:path';
import {execFileSync} from 'node:child_process';

execFileSync(process.execPath,['scripts/build.mjs','--check'],{stdio:'inherit'});
const manifest=JSON.parse(readFileSync('manifest.json','utf8'));
if(!/^\d+\.\d+\.\d+$/.test(manifest.version))throw Error('Invalid version');
const dir=resolve('dist',manifest.version);
const files=['manifest.json','theme.css'];
mkdirSync(dir,{recursive:true});
if(readdirSync(dir).some(f=>!files.includes(f))) throw Error('Expected an isolated release directory');
for(const file of files){
  const data=readFileSync(file);
  writeFileSync(resolve(dir,file),data);
  const copy=readFileSync(resolve(dir,file));
  if(!data.equals(copy)) throw Error('Release attachment mismatch');
  console.log(createHash('sha256').update(copy).digest('hex'),file);
}
