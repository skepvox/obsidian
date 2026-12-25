import {test} from 'node:test';
import assert from 'node:assert/strict';
import {spawnSync} from 'node:child_process';
import {mkdirSync, mkdtempSync, rmSync, symlinkSync, writeFileSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {inventory, compare} from '../scripts/check-atlas.mjs';

function sample(t) {
  const tmp = mkdtempSync(join(tmpdir(), 'tide-atlas-'));
  t.after(() => rmSync(tmp, {recursive:true, force:true}));
  const root = join(tmp, 'Tide Atlas');
  const add = (path, data) => writeFileSync(join(root,path), data);
  for (const path of ['Walks/Lantern Point','Workshop/Native','Workshop/Plugins','.obsidian']) {
    mkdirSync(join(root,path), {recursive:true});
  }
  add('Index.md', 'Index');
  add('Walks/Lantern Point/Jetty.md', 'Low tide');
  add('Workshop/Native/Mare\u0301.pdf', Buffer.from([0,255,128]));
  add('.obsidian/app.json', '{}');
  add('Workshop/.DS_Store', 'hidden');
  const record = device => ({device,observed:new Date().toISOString(),...inventory(root)});
  return {root, tmp, add, record};
}

test('Tide Atlas compares bytes, normalized paths and empty folders independently of settings', t => {
  const {root, add, record} = sample(t);
  const phone = record('mobile');
  assert.equal(Object.keys(phone.files).length,3);
  assert.ok(phone.files['Workshop/Native/Maré.pdf']);
  assert.ok(phone.directories.includes('Workshop/Plugins'));
  add('.obsidian/app.json', '{"showLineNumber":true}');
  assert.deepEqual(compare(inventory(root),phone,'mobile'),[]);
  add('Workshop/Native/Mare\u0301.pdf', Buffer.from([0,255,129]));
  add('Workshop/Plugins/Calendar.md','New example');
  phone.directories.splice(phone.directories.indexOf('Workshop/Plugins'),1);
  phone.directories.push('Workshop/Log');
  phone.files['Workshop/Log/Old.md'] = phone.files['Index.md'];
  assert.deepEqual(compare(inventory(root),phone,'mobile').sort(),[
    'changed file Workshop/Native/Maré.pdf', 'extra file Workshop/Log/Old.md',
    'extra folder Workshop/Log', 'missing file Workshop/Plugins/Calendar.md', 'missing folder Workshop/Plugins'
  ]);
  symlinkSync(join(root,'Index.md'),join(root,'shortcut.md'));
  assert.throws(()=>inventory(root),/symbolic link/);
});

test('Both device inventories must match the current desktop after a new example', t => {
  const {root,tmp,add,record} = sample(t);
  const save = device => writeFileSync(join(tmp,device+'.json'),JSON.stringify(record(device)));
  const run = (duo='duo') => spawnSync(process.execPath,[
    'scripts/check-atlas.mjs',root,join(tmp,'mobile.json'),join(tmp,duo+'.json')
  ],{encoding:'utf8'});
  save('mobile');
  assert.match(run().stderr,/duo needs a device inventory/);
  assert.match(run('mobile').stderr,/mislabeled duo/);
  save('duo');
  assert.equal(run().status,0);
  add('Workshop/Native/Quotes.md','New test');
  save('mobile');
  const stale = run();
  assert.equal(stale.status,1);
  assert.match(stale.stderr,/missing file Workshop\/Native\/Quotes.md/);
  save('duo');
  assert.equal(run().status,0);
});
