// Compare a live desktop notebook to two independent, read-only USB inventories.
// No settings, vault contents or device identifiers belong in the repository.
import {createHash} from 'node:crypto';
import {lstatSync, readdirSync, readFileSync} from 'node:fs';
import {join, resolve} from 'node:path';
import {fileURLToPath} from 'node:url';

export function inventory(root) {
  if (!lstatSync(root).isDirectory()) throw Error('Expected a Tide Atlas directory');
  const files = Object.create(null), directories = [], seen = new Set();
  function visit(dir, prefix) {
    for (const name of readdirSync(dir).sort()) {
      if (name.startsWith('.')) continue;
      const file = join(dir, name), path = prefix + name.normalize('NFC');
      const key = path.toLowerCase();
      if (seen.has(key)) throw Error('Ambiguous filename ' + path);
      seen.add(key);
      const info = lstatSync(file);
      if (info.isDirectory()) {
        directories.push(path);
        visit(file, path + '/');
      } else if (info.isFile()) {
        files[path] = createHash('sha256').update(readFileSync(file)).digest('hex');
      } else {
        throw Error('Unsupported file or symbolic link ' + path);
      }
    }
  }
  visit(root, '');
  if (!files['Index.md'] || !files['Walks/Lantern Point/Jetty.md']) throw Error('Check the Tide Atlas root');
  return {files, directories};
}

export function compare(expected, receipt, label) {
  const {device, observed, files, directories} = receipt;
  if (device !== label || typeof observed !== 'string' || !Number.isFinite(Date.parse(observed))
    || !files || typeof files !== 'object' || Array.isArray(files)
    || !Object.values(files).every(hash => /^[a-f0-9]{64}$/.test(hash))
    || !Array.isArray(directories) || new Set(directories).size !== directories.length) {
    throw Error('Invalid or mislabeled ' + label + ' inventory');
  }
  const differences = [];
  const paths = (kind, desktop, phone) => {
    for (const path of desktop) if (!phone.has(path)) differences.push('missing ' + kind + ' ' + path);
    for (const path of phone) if (!desktop.has(path)) differences.push('extra ' + kind + ' ' + path);
  };
  paths('folder', new Set(expected.directories), new Set(directories));
  paths('file', new Set(Object.keys(expected.files)), new Set(Object.keys(files)));
  for (const [path, digest] of Object.entries(expected.files)) {
    if (Object.hasOwn(files, path) && files[path] !== digest) differences.push('changed file ' + path);
  }
  return differences;
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  try {
    const [root, mobile, duo] = process.argv.slice(2);
    if (!duo || process.argv.length !== 5) throw Error('Supply the desktop directory, mobile.json and duo.json');
    const expected = inventory(root);
    console.log('Desktop', Object.keys(expected.files).length, 'files and', expected.directories.length, 'folders');
    for (const [label, path] of [['mobile', mobile], ['duo', duo]]) {
      try {
        const receipt = JSON.parse(readFileSync(path, 'utf8'));
        const errors = compare(expected, receipt, label);
        console.log(label, receipt.observed, errors.length ? errors.length + ' differences' : 'matches desktop');
        if (errors.length) {
          console.error(errors.join('\n'));
          process.exitCode = 1;
        }
      } catch (error) {
        console.error(label, error.code === 'ENOENT' ? 'needs a device inventory' : error.message);
        process.exitCode = 1;
      }
    }
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  }
}
