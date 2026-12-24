import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {execFileSync} from 'node:child_process';
import {readFileSync,readdirSync} from 'node:fs';
import postcss from 'postcss';
import {extensions} from '../src/icons.mjs';

const read = file => readFileSync(new URL('../'+file,import.meta.url),'utf8');
const object = file => JSON.parse(read(file));
const css = read('theme.css');
const root = postcss.parse(css);
const sha = data => createHash('sha256').update(data).digest('hex');

test('Manifest, compatibility map and npm version agree',()=>{
  const m=object('manifest.json');
  assert.deepEqual(Object.keys(m).sort(),['author','minAppVersion','name','version']);
  assert.equal(m.name,'skepvox');
  assert.equal(m.author,'skepvox');
  for(const v of [m.version,m.minAppVersion]) assert.match(v,/^\d+\.\d+\.\d+$/);
  assert.equal(object('versions.json')[m.version],m.minAppVersion);
  for(const file of ['package.json','package-lock.json'])assert.equal(object(file).version,m.version);
});

test('Build is current and portable',()=>{
  execFileSync(process.execPath,['scripts/build.mjs','--check']);
  assert.ok(Buffer.byteLength(css)<700*1024);
  assert.doesNotMatch(css,/\/Users\/|\/home\/|file:\/\/|\.obsidian\/|\.env\b|@import\b|\.mod-view-mode/i);
  assert.deepEqual(css.match(/:has\([^)]+\)/g)?.sort(),[
    ':has(+ .cm-line > .cm-hmd-list-indent > .cm-indent)',
    ':has(+ .mod-header)',
    ':has(> .view-content > .markdown-source-view.is-readable-line-width)',
    ':has(+ a.tag)',
    ':has(+ .cm-hashtag-begin)',
    ':has(> a.tag + a.tag)',
    ':has(> .cm-hashtag-end + .cm-hashtag-begin)',
    ':has(> .nav-folder-children > *)',
    ':has(> .nav-folder-children)'
  ].sort());
  assert.ok(css.includes(":has(+ .cm-line > .cm-hmd-list-indent > .cm-indent)"));
  const overrides=[];
  root.walkDecls(d=>{
    if(d.important)overrides.push(d.prop);
    assert.doesNotMatch(d.prop,/^--(safe-area-inset-.+|native-header-inset|mobile-toolbar-height|accent-[hsl]|color-accent)$/);
  });
  // Only the two inline list offsets and the native header spacer.
  assert.deepEqual(overrides,['text-indent','padding-inline-start','margin-block-end']);
});

test('Four offline webfonts, original paths and all third-party notices travel in the CSS',()=>{
  const sums=object('fonts/checksums.json'),symbols=object('src/symbols.json');
  assert.equal(sha(read('src/symbols.json')),'0e890a55a4b3f7fdfe511a14b38aa52c31c11b151e8ef894813012bada73e3e3');
  assert.equal(symbols.empty.code,'f115');
  assert.equal(sha(symbols.empty.path),'9f27be89247edbb27ec02f6f0dd73a9cdb298bb70c83e3d730afd47521bb46a8');
  const {empty, ...original}=symbols;
  assert.equal(sha(JSON.stringify(original,null,2)+'\n'),'4a63a8352430ce3be312944c1a99bbd961cd81ede29df3767d4b3c636ba2102c');
  assert.equal(symbols.sheet.code,'f021b');
  assert.equal(symbols.note.code,'f48a');
  const fonts=[],icons={};
  root.walkDecls(d=>{
    for(const match of d.value.matchAll(/url\(([^)]*)\)/gi)){
      const parts=match[1].match(/^"data:(font\/woff2|image\/svg\+xml);base64,([A-Za-z0-9+/=]+)"$/);
      assert.ok(parts,'Undeclared or remote asset');
      const data=Buffer.from(parts[2],'base64');
      if(parts[1]==='font/woff2'){
        assert.equal(data.subarray(0,4).toString(),'wOF2');
        fonts.push(sha(data));
      }else{
        const svg=data.toString();
        assert.match(svg,/^<svg [^>]+><path [^>]*d="M[\d. -][MmHhLlVvQqZz\d. -]+"\/><\/svg>$/);
        assert.doesNotMatch(svg,/script|xlink|href=|onload|url\(/i);
        icons[d.prop.replace('--sk-icon-','')]=svg;
      }
    }
  });
  assert.equal(fonts.length,4);
  assert.deepEqual(fonts.sort(),Object.entries(sums).filter(([f])=>f.endsWith('.woff2')).map(([,h])=>h).sort());
  assert.equal(Object.keys(icons).length,23);
  for(const [key,g] of Object.entries(symbols))assert.ok(icons[key].includes('d="'+g.path+'"'),key);
  for(const [key,list] of Object.entries(extensions)){
    assert.ok(icons[key],key);
    for(const ext of list.split(' '))assert.ok(css.includes('[data-path$=".'+ext+'" i]'),ext);
  }
  for(const file of readdirSync('licenses').filter(x=>x.endsWith('.txt')))assert.ok(css.includes(read('licenses/'+file).trim()));
  assert.ok(css.includes(read('LICENSE').trim()));
  assert.ok(css.includes(read('fonts/OFL.txt').trim()));
});

const roles = {};
for(const mode of ['dark','light']){
  const scheme=root.nodes.find(n=>n.selector==='body.theme-'+mode);
  roles[mode]=Object.fromEntries(scheme.nodes.filter(n=>n.type==='decl').map(n=>[n.prop,n.value]));
}
const lum=hex=>hex.slice(1).replace(/^(.)(.)(.)$/,'$1$1$2$2$3$3').match(/../g)
  .map(t=>parseInt(t,16)/255).map(v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4)
  .reduce((sum,c,i)=>sum+c*[.2126,.7152,.0722][i],0);
const ratio=(a,b)=>(Math.max(lum(a),lum(b))+.05)/(Math.min(lum(a),lum(b))+.05);
test('Matching role sets, inverse paper and text, neutral tree contrast',()=>{
  assert.deepEqual(Object.keys(roles.dark).sort(),Object.keys(roles.light).sort());
  for(const [name,v] of Object.entries(roles)){
    assert.equal(v['color-scheme'],name);
    assert.equal(lum(v['--background-primary'])<lum(v['--text-normal']),name==='dark');
    for(const fg of ['text-normal','text-muted','text-faint','sk-blue','sk-iris','sk-title','sk-mint','sk-green','sk-sand','sk-rose','sk-gold','sk-red','sk-section','sk-link','sk-cyan','sk-leaf','sk-wheat','sk-lilac']){
      for(const bg of ['background-primary','background-secondary','sk-selected','sk-hover','sk-code','sk-raised','sk-tree-hover','sk-tree-current','sk-tree-selected']){
        const n=ratio(v['--'+fg],v['--'+bg]);
        assert.ok(n>=4.5,name+' '+fg+' on '+bg+' '+n.toFixed(2));
      }
    }
    assert.ok(ratio(v['--text-normal'],v['--text-highlight-bg'])>=4.5);
  }
});
test('Only color roles vary by scheme. Print has independent ink and paper',()=>{
  for(const sheet of ['tree','shell','notes','mobile','access']){
    const text=read('src/'+sheet+'.css').replaceAll(':is(.theme-dark, .theme-light)','');
    assert.doesNotMatch(text,/\.theme-(dark|light)\b/);
  }
  const print=css.slice(css.lastIndexOf('@media print'));
  assert.match(print,/--background-primary: #fff;/);
  assert.match(print,/--text-normal: #12121a;/);
});
