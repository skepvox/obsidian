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
  assert.equal(object('package-lock.json').packages[''].version,m.version);
  assert.ok(css.startsWith('/* skepvox '+m.version+' |'));
});

test('Build is current and portable',()=>{
  execFileSync(process.execPath,['scripts/build.mjs','--check']);
  assert.ok(Buffer.byteLength(css)<700*1024);
  assert.doesNotMatch(css,/\/Users\/|\/home\/|file:\/\/|\.obsidian\/|\.env\b|@import\b|\.mod-view-mode/i);
  // Include the complete selector when :has contains :is, :not or :nth-child.
  const child='[class~="HyperMD-list-line"]:not([class~="HyperMD-list-line-nobullet"], [class~="HyperMD-quote"]) > .cm-hmd-list-indent > :is(.cm-indent, .cm-indent-spacing)';
  const relations=css.match(/:has\((?:[^()]|\((?:[^()]|\([^()]*\))*\))*\)/g)??[];
  assert.equal(relations.length,css.match(/:has\(/g)?.length);
  assert.deepEqual(relations.map(s=>s.replace(/\s+/g,' ')).sort(),[
    `:has( + ${child}, + [class~="HyperMD-empty-line"] + ${child} )`,
    ':has(> [contenteditable="false"]:empty:first-child + .cm-line:not([class~="HyperMD-frontmatter"], [class~="HyperMD-empty-line"]))',
    ':has(+ .cm-line:not([class~="HyperMD-frontmatter"], [class~="HyperMD-empty-line"]))',
    ':has(+ :is(.el-ul, .el-ol) > .contains-task-list)',
    ':has(> li > :is(ul, ol))',
    ':has(+ [class~="cm-contentContainer"] > .cm-content > [class~="HyperMD-empty-line"]:nth-child(1 of .cm-line))',
    ':has(+ .mod-header)',
    ':has(> .view-content > .markdown-source-view.is-readable-line-width)',
    ':has(+ blockquote)',
    ':has(> .markdown-embed-link)',
    ':has(.search-result-file-match.mobile-tap)',
    ':has(.search-result-file-match:is(.has-focus, .mobile-tap))',
    ':has(~ .bases-view[data-view-type="kanban"])',
    ':has(~ .bases-view:is([data-view-type="cards"], [data-view-type="kanban"]))',
    ':has(~ .bases-view:is([data-view-type="table"], [data-view-type="list"]))',
    ':has(~ .bases-view.is-grouped[data-view-type="list"])',
    ':has(~ .bases-view:is([data-view-type="table"], .is-grouped[data-view-type="list"]))',
    ':has(> .el-p:nth-last-child(1 of :not(.mod-footer)))',
    ':has(> .el-p:nth-last-child(1 of :not(.mod-footer)) > p > .bases-embed:only-child)',
    ':has(> .bases-embed:nth-last-child(1 of :not([class~="HyperMD-empty-line"])))',
    ':has(+ a.tag)',
    ':has(+ .cm-hashtag-begin)',
    ':has(> a.tag + a.tag)',
    ':has(> li:only-child)',
    ':has(> .cm-hashtag-end + .cm-hashtag-begin)',
    ':has(> .nav-folder-children > *)',
    ':has(> .tree-item-self.is-active, > .tree-item-self.is-selected)',
    ':has(> .nav-folder-children)',
    ':has(+ [data-section="options"], + [data-section="core-plugins"])',
    ':has( > button:not(.clickable-icon, .mod-icon, .combobox-button) + button:not(.clickable-icon, .mod-icon, .combobox-button) )',
    ':has(> .setting-item-control > :is(button, select.dropdown, input, textarea))',
    ':has(+ .setting-item-status)',
    ':has(> .setting-item-control > .setting-item-value)',
    ':has(> .setting-item-control > .checkbox-container:only-child:focus-visible)',
    ':has(> .setting-item-info :is(a[href], button, [tabindex]))',
    ':has(> .stepper-button:focus-visible)',
    ':has(select.dropdown > option[value="moonstone"])',
    ':has(.setting-item-control > input[type="color"])'
  ].sort());
  const overrides=[],accentReaders=[];
  root.walkDecls(d=>{
    if(d.important)overrides.push(d.prop);
    assert.doesNotMatch(d.prop,/^--(safe-area-inset-.+|native-header-inset|mobile-toolbar-height|accent-[hsl])$/);
    if(/var\(--accent-[hsl]\b/.test(d.value))accentReaders.push([d.prop,d.parent.selectors]);
  });
  // Only Appearance and the community theme browser read the stored accent. The global aliases stay fixed.
  assert.deepEqual(accentReaders,[['--sk-appearance-accent',
    ['body .modal.mod-settings .setting-tab-screen:has(select.dropdown > option[value="moonstone"]):has(.setting-item-control > input[type="color"])','body .modal.mod-community-theme','body .modal.mod-settings .mod-community-theme']]]);
  assert.doesNotMatch(css,/var\(--(?:color-accent|interactive-accent-hsl|sk-accent)\b/);
  assert.doesNotMatch(css,/--sk-file-color|font-style:\s*(italic|oblique)/);
  // Cached block height, inline quote and list offsets, Base end space, native header spacer.
  assert.deepEqual(overrides,['min-height','padding-inline-start','text-indent','text-indent','padding-inline-start','padding-block-end','margin-block-end']);
});

test('Note and Files scales stay independent of local Settings sizes',()=>{
  const values=prop=>{
    const out=[];
    root.walkDecls(prop,d=>out.push(d.value));
    return out;
  };
  assert.deepEqual(values('--sk-heading'),['1.12em','calc(1.12em * 14 / 15)']);
  for(let level=1;level<=6;level++)assert.deepEqual(values('--h'+level+'-size'),['var(--sk-heading)']);
  assert.deepEqual(values('--inline-title-size'),['1.72em','var(--sk-heading)']);
  assert.deepEqual(values('--font-text-size'),['14px','15px']);
  assert.deepEqual(values('--sk-tree-font'),['13px','calc(13px * var(--preferred-text-scale, 1))']);
  assert.deepEqual(values('--metadata-label-font-size'),['calc(var(--sk-size) * 0.95)']);
  assert.deepEqual(values('--metadata-input-font-size'),['var(--metadata-label-font-size)']);
  postcss.parse(read('src/settings.css')).walkDecls(d=>{
    assert.doesNotMatch(d.prop,/^(?:font|--font-ui-.*|--.*-font-size|--h[1-6]-size|--font-text-size)$/);
    if(d.prop==='font-size') {
      assert.match(d.value,/^var\(--(?:font-ui-(?:small|smaller|medium|large)|sk-(?:help|field|label|title-size))\)$/);
      let scope=d.parent;
      while(scope.parent.type!=='root')scope=scope.parent;
      assert.match(scope.selector,/\.mod-(?:settings|community-modal)/);
    }
  });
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
    for(let i=2;i<=6;i++)assert.ok(ratio(v['--h'+i+'-color'],v['--background-primary'])>=4.5,name+' heading '+i);
    const properties=['key','punctuation','value','fence'].map(role=>v['--sk-property-'+role]);
    assert.equal(new Set(properties).size,4);
    for(const c of properties)assert.ok(ratio(c,v['--background-primary'])>=4.5,name+' frontmatter');
    for(const fg of ['text-normal','text-muted','text-faint','sk-title','sk-signal','sk-marker','sk-emphasis','sk-link','sk-link-hover','text-success','text-error','text-warning']){
      for(const bg of ['background-primary','background-secondary','sk-selected','sk-hover','sk-code','sk-raised','sk-tree-hover','sk-tree-current','sk-tree-selected','sk-wash','sk-wash-hover']){
        const n=ratio(v['--'+fg],v['--'+bg]);
        assert.ok(n>=4.5,name+' '+fg+' on '+bg+' '+n.toFixed(2));
      }
    }
    for(const ink of ['text-normal','text-muted','sk-link','sk-link-hover']){
      assert.ok(ratio(v['--'+ink],v['--text-highlight-bg'])>=4.5,name+' '+ink+' on default highlight');
    }
    assert.ok(ratio(v['--sk-title'],v['--sk-match'])>=4.5);
    assert.ok(ratio(v['--text-normal'],v['--background-primary'])>=7);
    assert.ok(ratio(v['--color-base-50'],v['--background-primary'])>=3);
    assert.ok(ratio(v['--sk-marker'],v['--sk-guide'])>=3);
    assert.ok(ratio(v['--sk-signal'],v['--sk-guide'])>=3);
  }
});
test('Only color roles vary by scheme. Print has independent ink and paper',()=>{
  for(const sheet of ['tree','shell','notes','bases','mobile','settings','access']){
    const text=read('src/'+sheet+'.css').replaceAll(':is(.theme-dark, .theme-light)','');
    assert.doesNotMatch(text,/\.theme-(dark|light)\b/);
  }
  const print=css.slice(css.lastIndexOf('@media print'));
  assert.match(print,/--background-primary: #fff;/);
  assert.match(print,/--text-normal: #12121a;/);
});
