import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync, readdirSync, statSync} from 'node:fs';
import {PNG} from 'pngjs';

const root = new URL('../', import.meta.url);
const read = url => readFileSync(url, 'utf8');
const readme = read(new URL('README.md', root));
const captures = [...readme.matchAll(/^!\[([^\]]+)\]\(\.\/docs\/images\/([^)]+\.png)\)$/gm)];
const names = captures.map(match => match[2]);
const files = dir => readdirSync(new URL('docs/images/'+dir+'/',root))
  .filter(file => file.endsWith('.png')).map(file => dir+'/'+file);

test('The README embeds each scene once in a single scrolling column', () => {
  const headings = ['iPhone Duo','Mobile','Desktop','Credits'].map(h => readme.indexOf('\n## '+h+'\n'));
  assert.ok(headings.every((pos,i) => pos >= 0 && (!i || pos > headings[i-1])));
  assert.equal(captures.length, readme.match(/!\[/g).length);
  assert.equal(new Set(names).size,names.length);
  assert.doesNotMatch(readme,/iPhone\s+\d/i);
  assert.doesNotMatch(readme,/(?<!!)\[[^\]]*\]\([^)]*\.png\)|<(?:img|details|table)\b/i);
  for (const [i,dir] of ['duo','mobile','desktop'].entries()) {
    const block = captures.filter(m => m.index > headings[i] && m.index < headings[i+1]).map(m => m[2]);
    assert.ok(block.length,dir);
    assert.deepEqual(block.filter(name => name.startsWith(dir+'/')).sort(),files(dir).sort());
    if (i<2) assert.ok(block.every(name => name.startsWith(dir+'/')));
    if (dir==='mobile') assert.deepEqual(block.slice(0,2),['mobile/files-dark.png','mobile/files-light.png']);
    if (dir==='desktop') assert.deepEqual(block.slice(0,3),['reading-dark.png','desktop/tree-dark.png','desktop/tree-light.png']);
  }
  for (const m of captures) {
    assert.ok(m[1].trim().length >= 20,'Describe '+m[2]);
    assert.equal(readme.slice(m.index-2,m.index),'\n\n',m[2]);
    assert.equal(readme.slice(m.index+m[0].length,m.index+m[0].length+2),'\n\n',m[2]);
  }
});

test('Both Duo schemes, portrait views and desktop comparisons have matching examples', () => {
  for (const screen of ['front','wide','wide-tree','left','right']) {
    for (const view of ['reading','plain','numbered']) for (const scheme of ['dark','light']) {
      const key = screen==='wide-tree' && view==='reading' ? screen : screen+'-'+view;
      assert.ok(names.includes('duo/'+key+'-'+scheme+'.png'),key+' '+scheme);
    }
  }
  for (const scene of ['front-files','front-backlinks','wide-backlinks']) {
    for (const scheme of ['dark','light']) assert.ok(names.includes('duo/'+scene+'-'+scheme+'.png'));
  }
  assert.equal(names[0],'duo/wide-tree-dark.png');
  assert.ok(names.includes('duo/wide-path-dark.png'));
  for (const scene of ['reading','editing','files','backlinks','graph']) {
    for (const scheme of ['dark','light']) assert.ok(names.includes('mobile/'+scene+'-'+scheme+'.png'));
  }
  for (const [pair,detail] of [['note-dark','narrow'],['metadata-light','fields'],['lists-dark','tasks']]) {
    assert.ok(names.includes('desktop/'+pair+'-pair.png'));
    for (const mode of ['reading','editing']) assert.ok(names.includes('desktop/'+detail+'-'+mode+'.png'));
  }
  for (const scene of ['quotes-reading','quotes-editing','pdf-light','path-dark','graph-dark','graph-light']) {
    assert.ok(names.includes('desktop/'+scene+'.png'),scene);
  }
});

test('The directory preview is a 512 × 288 PNG', () => {
  const preview = PNG.sync.read(readFileSync(new URL('screenshot.png',root)));
  assert.deepEqual([preview.width,preview.height],[512,288]);
});

test('Gallery files decode at capture resolution without private metadata', () => {
  const sizes = new Map();
  for (const name of names) {
    const buf = readFileSync(new URL('docs/images/'+name,root));
    const {width,height,data} = PNG.sync.read(buf);
    for (let pos=8;pos<buf.length;pos+=buf.readUInt32BE(pos)+12) {
      const type = buf.toString('ascii',pos+4,pos+8);
      assert.ok(['IHDR','PLTE','sRGB','gAMA','cHRM','tRNS','IDAT','IEND'].includes(type),name+' '+type);
    }
    if (name.startsWith('duo/')) {
      assert.deepEqual([width,height],name.startsWith('duo/front-') ? [1398,2034] : [2034,1432],name);
    } else if (name.startsWith('mobile/')) {
      assert.deepEqual([width,height],[1180,2556],name);
    } else if (name.startsWith('desktop/tree-')) {
      assert.ok(width>=1200 && height>3*width, name);
      // Reserve the full 40 px of sidebar background at each edge.
      const margin = Buffer.alloc(40*4,data.subarray(0,4));
      for(let y=0;y<height;y++){
        const row=y*width*4;
        for(const x of [0,width-40]) {
          const start=row+x*4;
          assert.ok(data.subarray(start,start+margin.length).equals(margin),name+' margin at row '+y);
        }
      }
    } else if (name.startsWith('desktop/graph-') || name.startsWith('reading-')) {
      assert.deepEqual([width,height],[2880,1920],name);
    } else if (name.endsWith('-pair.png')) {
      assert.ok(width>=2800 && height>=400,name);
    } else if (name.startsWith('desktop/')) {
      assert.ok(width>=600 && height>=400,name);
    } else {
      assert.ok(width>=2400 && height>=1600,name);
    }
    sizes.set(name,[width,height]);
  }
  assert.deepEqual(sizes.get('desktop/tree-dark.png'),sizes.get('desktop/tree-light.png'));
  for (const scene of ['narrow','fields','tasks','quotes']) {
    assert.deepEqual(sizes.get('desktop/'+scene+'-reading.png'),sizes.get('desktop/'+scene+'-editing.png'));
  }
});

test('README and documentation links resolve locally, including section jumps', () => {
  for (const file of ['README.md','docs/SCREENSHOTS.md','docs/TESTING.md','docs/OBSIDIAN-LIMITATIONS.md','docs/RELEASE.md','docs/UI-POLISH.md']) {
    const doc = new URL(file,root);
    for (const [,href] of read(doc).matchAll(/\]\(([^)]+)\)/g)) {
      if (href.startsWith('https://')) continue;
      const url = new URL(href,doc);
      assert.ok(url.href.startsWith(root.href) && statSync(url).isFile(),file+' '+href);
      if (url.hash) {
        const ids = [...read(url).matchAll(/^#+ (.+)$/gm)].map(m =>
          m[1].trim().toLowerCase().replace(/[^\w -]/g,'').replace(/ /g,'-'));
        assert.ok(ids.includes(url.hash.slice(1)),file+' '+href);
      }
    }
  }
});
