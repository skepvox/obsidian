import assert from 'node:assert/strict';
import {PNG} from 'pngjs';

const near=(a,b,what,tolerance=0.5)=>assert.ok(Math.abs(a-b)<=tolerance,what+' '+a+' vs '+b);
const pixel=(png,x,y)=>[...png.data.subarray(4*(Math.floor(y)*png.width+Math.floor(x)),4*(Math.floor(y)*png.width+Math.floor(x))+3)];
const delta=(a,b)=>Math.max(...a.map((v,i)=>Math.abs(v-b[i])));

// The folded Duo can restore the editor before the native bar or pane marker.
// Check the first themed layout and both orders of the later signals.
export async function foldedStartup(page,classes) {
  await page.setViewportSize({width:466,height:678});
  await page.evaluate(()=>{
    const leaf=document.querySelector('[data-type="markdown"]');
    leaf.style.cssText='display:flex;flex-direction:column';
    leaf.insertAdjacentHTML('afterbegin','<div class="view-header"><div class="view-header-left"></div><div class="view-header-title-container">Jetty</div><div class="view-actions"></div></div>');
  });
  for(const mode of ['dark','light'])for(const marked of [false,true])for(const size of [null,16]){
    const states=await page.evaluate(async ({classes,mode,marked,size})=>{
      const q=s=>document.querySelector(s),body=document.body;
      body.className=classes.replace('has-native-bar','')+' theme-'+mode+' has-trailing-rail';
      body.style.cssText='--preferred-text-scale:0.91666667;--view-header-height:44px;--native-header-top:24px;--safe-area-inset-top:0px';
      if(size)body.style.setProperty('--font-text-size',size+'px');
      const pane=q('.workspace-tabs'),gutter=q('.cm-gutters'),parent=gutter.parentElement;
      pane.classList.toggle('mod-beside-rail',marked);
      q('#reading').textContent=q('#editing').textContent='Check the first line and the next line as the note opens.';
      await document.fonts.ready;
      const bounds=el=>{
        const r=el.getBoundingClientRect();
        return [r.x,r.width,r.y,r.height];
      };
      const measure=()=>{
        const live=bounds(q('#editing')),numbers=bounds(q('.cm-lineNumbers')),read=bounds(q('#reading'));
        gutter.remove();
        const plain=bounds(q('#editing'));
        parent.prepend(gutter);
        const title=bounds(q('[data-type="markdown"] .view-header-title-container'));
        return {live,numbers,read,plain,title,size:parseFloat(getComputedStyle(q('#editing')).fontSize)};
      };
      const early=measure();
      body.classList.add('has-native-bar');
      const bar=measure();
      pane.classList.add('mod-beside-rail');
      return {early,bar,settled:measure()};
    },{classes,mode,marked,size});
    const id='folded startup '+[mode,marked,size??'default'].join(' ');
    assert.deepEqual(states.early,states.settled,id+' before the bar');
    assert.deepEqual(states.bar,states.settled,id+' before the pane marker');
    const {live,plain,read,numbers}=states.early;
    assert.deepEqual(live,plain,id+' numbers off');
    for(const view of [live,read])assert.deepEqual(view.slice(0,2),[18,324],id+' writing column');
    near(numbers[0],346,id+' numbers beside the rail');
    near(states.early.size,(size??15)*11/12,id+' body size',.02);
  }

  // The same width can also occur without a rail or on the leading side.
  for(const extra of ['', 'has-leading-rail', 'has-leading-rail has-trailing-rail', 'is-fold-open has-trailing-rail']){
    const order=await page.evaluate(({classes,extra})=>{
      document.body.className=classes.replace('has-native-bar','')+' theme-dark '+extra;
      return getComputedStyle(document.querySelector('.cm-gutters')).order;
    },{classes,extra});
    assert.equal(order,'0','premature right gutter for '+extra);
  }
}

export async function documentLayout(page,classes) {
  await page.setViewportSize({width:469,height:669});
  await page.evaluate(()=>{
    const q=s=>document.querySelector(s);
    // The phone stacks the content in a flex column under a fixed path.
    // Normal block flow would collapse the content margin into the leaf.
    const leaf=q('[data-type="markdown"]');
    leaf.style.cssText='display:flex;flex-direction:column';
    leaf.insertAdjacentHTML('afterbegin','<div class="view-header" style="top:calc(var(--safe-area-inset-top) + 12px);height:var(--view-header-height)"><span class="view-header-title-parent" style="font-size:var(--font-ui-small)">Walks /</span><span class="view-header-title" style="font-size:var(--font-ui-medium)"> Jetty</span></div>');
    const head=`<div class="inline-title">Notes</div><div class="metadata-container" data-property-count="1">
      <div class="metadata-properties-heading"><div class="metadata-properties-title">Properties</div></div>
      <div class="metadata-content" style="display:block"><div class="metadata-properties"><div class="metadata-property">
        <div class="metadata-property-key"><span class="metadata-property-icon"></span><input class="metadata-property-key-input" value="title"></div>
        <div class="metadata-property-value"><div class="metadata-input-longtext">One</div></div></div></div>
        <div class="metadata-add-button" tabindex="0"><span>Add property</span></div>
      </div></div>`;
    q('.markdown-preview-sizer').insertAdjacentHTML('afterbegin','<div class="markdown-preview-pusher" style="margin-bottom:-32px"></div><div class="mod-header">'+head+'</div>');
    q('.cm-sizer').insertAdjacentHTML('afterbegin',head);
    for(const el of document.querySelectorAll('.markdown-preview-view,.markdown-source-view'))el.classList.add('show-properties');
    q('.cm-content').innerHTML='<div contenteditable="false"></div><div class="cm-line HyperMD-header">First heading</div><div class="cm-line HyperMD-frontmatter"><span class="cm-atom cm-hmd-frontmatter">title</span></div>';
    q('.cm-gutterElement').textContent='12345';
    document.head.insertAdjacentHTML('beforeend','<style>.cm-line.HyperMD-header{padding-top:var(--p-spacing)}.inline-title{font-size:var(--inline-title-size)}.metadata-container{transform:translateX(-4px)}.metadata-content{padding:12px;background:red;transform:translateX(-12px)}.metadata-property{min-height:44px}.markdown-preview-pusher{height:0.01px}.cm-line{position:relative}</style>');
  });
  for(const rail of ['leading','trailing'])for(const scale of [1,1.5,2])for(const size of [null,14,16,20]){
    const m=await page.evaluate(async ({classes,rail,scale,size})=>{
      const q=s=>document.querySelector(s),r=s=>q(s).getBoundingClientRect(),s=n=>getComputedStyle(q(n));
      document.body.className=classes+' theme-dark has-'+rail+'-rail';
      document.body.style.cssText='--view-header-height:44px;--native-header-top:24px;--safe-area-inset-top:'+(scale===1?0:36)+'px;--preferred-text-scale:'+scale+';';
      if(size)document.body.style.setProperty('--font-text-size',size+'px');
      await document.fonts.ready;
      const leaf=q('[data-type="markdown"]');
      const withTitle=on=>{
        leaf.classList.toggle('show-inline-title',on);
        leaf.querySelector('.view-header').style.display=on?'none':'flex';
        for(const item of leaf.querySelectorAll('.inline-title,.metadata-container'))item.style.display=on?'':'none';
      };
      withTitle(false);
      const end=Math.max(r('.view-header-title-parent').bottom,r('.view-header-title').bottom);
      const gapRead=r('#reading').y-end;
      const gapEdit=r('.HyperMD-header').y-r('.cm-scroller').y+r('.markdown-preview-view').y-end;
      withTitle(true);
      const a=r('.markdown-preview-view'),b=r('.cm-scroller'),numbers=r('.cm-gutterElement'),text=r('.cm-content');
      const form=r('.metadata-container'),field=r('.metadata-property-key-input');
      const editor=q('.markdown-source-view');
      editor.classList.remove('is-live-preview');
      const sourceX=r('.cm-content').x;
      editor.classList.add('is-live-preview');
      return {sourceX,formX:form.x,fieldX:field.x,fieldY:field.y-form.y,formH:form.height,line:r('.HyperMD-frontmatter').height,
        gapRead,gapEdit,start:text.x,word:r('#reading').x,read:r('.inline-title').y-a.y,write:r('.cm-sizer .inline-title').y-b.y,
        readX:r('.inline-title').x,writeX:r('.cm-sizer .inline-title').x,
        gap:rail==='leading'?text.x-numbers.right:numbers.left-text.right,head:parseFloat(s('.HyperMD-header').paddingTop),
        raw:parseFloat(s('.cm-hmd-frontmatter').fontSize),key:parseFloat(s('.metadata-property-key-input').fontSize),
        body:parseFloat(s('.cm-content').fontSize),title:parseFloat(s('.inline-title').fontSize),
        card:s('.metadata-content').paddingLeft,add:r('.metadata-add-button').width};
    },{classes,rail,scale,size});
    near(m.start,rail==='leading'?124:18,'numbered start');
    near(m.word,m.start,'reading x');
    near(m.readX,m.start,'title x');
    near(m.sourceX,m.start,'source gutter');
    near(m.formX,m.start,'opening delimiter');
    near(m.fieldX,m.start,'property key');
    near(m.fieldY,m.line,'property row');
    near(m.formH,3*m.line,'one property plus two delimiters');
    near(m.writeX,m.start,'editor title x');
    assert.ok(m.gapRead>=6,'heading must clear the folder path');
    near(m.gapEdit,m.gapRead,'path clearance in editor');
    near(m.read,scale===1?24:48,'compact inline title inset');
    near(m.write,m.read,'editor title inset');
    assert.ok(m.gap>=3,'gutter gap '+m.gap);
    assert.equal(m.head,0);
    near(m.body,(size||15)*scale,'body',.02);
    near(m.title,(size||14)*1.12*scale,'compact heading',.02);
    near(m.raw,m.body*.95,'raw metadata',.02);
    near(m.key,m.raw,'property key',.02);
    assert.equal(m.card,'0px');
    assert.ok(m.add>0);
  }
  // Obsidian retains one literal space in the task token. Compare actual
  // first letters rather than the containing span, which includes the space.
  for(const base of [14,16,20]) {
    const letters=await page.evaluate(async base=>{
      document.body.style.cssText='--font-text-size:'+base+'px';
      document.body.className='theme-dark';
      const content=document.querySelector('.cm-content');
      content.innerHTML='<div class="cm-line HyperMD-list-line HyperMD-list-line-1 HyperMD-task-line"><label class="task-list-label"><input type="checkbox" class="task-list-item-checkbox" style="width:var(--checkbox-size);padding:0"></label><img class="cm-widgetBuffer" alt=""><span class="cm-list-1"> Compare the tide<br>next line</span></div>';
      content.style.whiteSpace='pre-wrap';
      const label=content.querySelector('.cm-list-1');
      const x=(node,i)=>{
        const range=document.createRange();
        range.setStart(node,i);
        range.setEnd(node,i+1);
        return range.getBoundingClientRect().x-content.getBoundingClientRect().x;
      };
      await document.fonts.ready;
      return [x(label.firstChild,1),x(label.lastChild,0)];
    },base);
    near(letters[0],letters[1],'first task word at '+base);
    near(letters[0],Math.max(24,base*1.5),'checkbox spacing at '+base);
  }
  const fallback=await page.evaluate(()=>{
    document.body.style.cssText='';
    document.body.className='theme-light';
    const q=s=>document.querySelector(s);
    return [getComputedStyle(q('.cm-content')).fontSize,getComputedStyle(q('.markdown-preview-pusher')).marginBottom];
  });
  assert.deepEqual(fallback,['14px','-32px']);
}

export async function navigation(page,classes,pixels=true){
  await page.setViewportSize({width:408,height:620});
  await page.evaluate(()=>{
    document.body.style.cssText='';
    const title='<div class="nav-folder-title tree-item-self"><div class="collapse-icon"></div><div class="nav-folder-title-content">Notes</div></div>';
    const folder=(state,content)=>'<div class="tree-item nav-folder '+state+'">'+title+(content===null?'':'<div class="nav-folder-children">'+content+'</div>')+'</div>';
    const file=(i,pad,margin)=>'<div class="tree-item nav-file"><div tabindex="0" class="tree-item-self nav-file-title is-active" style="padding-inline-start:'+pad+'px!important;margin-inline-start:'+margin+'px!important" data-path="Note.md"><div class="nav-file-title-content">Note '+i+'</div></div></div>';
    document.body.innerHTML='<div class="workspace"><div class="nav-files-container" style="width:340px">'+
      folder('is-collapsed','')+folder('populated','<div hidden></div>')+folder('empty','')+folder('unknown',null)+
      [[8,0],[22,2],[30,-6],[27,-3],[61,-53]].map(([p,m],i)=>file(i,p,m)).join('')+
      Array.from({length:50},(_,i)=>file(i,8,0)).join('')+'</div></div>';
  });
  for(const phone of [false,true])for(const scheme of ['dark','light']){
    const m=await page.evaluate(async ({classes,phone,scheme})=>{
      document.body.className='theme-'+scheme+(phone?' '+classes:'');
      const q=s=>document.querySelector(s),nav=q('.nav-files-container'),e=q('.empty'),children=q('.empty .nav-folder-children');
      const mask=selector=>getComputedStyle(q(selector+' .nav-folder-title-content'),'::before').maskImage;
      nav.scrollTop=0;
      await document.fonts.ready;
      const shapes=['.is-collapsed','.populated','.empty','.unknown'].map(mask);
      const redraw=()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)));
      children.innerHTML='<div class="nav-folder" hidden></div>';
      await redraw();
      const full=mask('.empty');
      children.replaceChildren();
      await redraw();
      const empty=mask('.empty');
      e.classList.add('is-collapsed');
      const closed=mask('.empty');
      e.classList.remove('is-collapsed');
      const rows=[...nav.querySelectorAll('.nav-file-title')].slice(0,5);
      const glyph=q('.empty .nav-folder-title-content').getBoundingClientRect();
      return {distinct:new Set(shapes).size,missing:shapes[3]===shapes[1],added:full===shapes[1],removed:empty===shapes[2],
        closed:closed===shapes[0],x:glyph.x,y:glyph.y+glyph.height/2-8,
        overflow:nav.scrollWidth-nav.clientWidth,font:getComputedStyle(rows[0]).fontSize,
        rows:rows.map(x=>{const r=x.getBoundingClientRect();return [x.firstElementChild.getBoundingClientRect().x,r.y+r.height/2,r.height]})};
    },{phone,scheme,classes});
    assert.equal(m.distinct,3);
    assert.ok(m.missing&&m.added&&m.removed&&m.closed,'folder transitions '+JSON.stringify(m));
    assert.equal(m.overflow,0);
    assert.equal(m.font,'13px');
    const img=pixels?PNG.sync.read(await page.screenshot()):null;
    const bg=img&&pixel(img,2,2);
    if(img){
      const [x,y]=[m.x,m.y];
      assert.ok(delta(pixel(img,x+4,y+6),bg)<8,'empty back must show the background');
      assert.ok(delta(pixel(img,x+7,y+11),bg)>35,'empty front flap must remain filled');
    }
    const left=[];
    for(const [icon,mid,h] of m.rows){
      near(icon,m.rows[0][0],'stable icon');
      near(h,phone?34:30,'row height');
      if(!img)continue;
      const start=Array.from({length:40},(_,i)=>i).find(i=>delta(pixel(img,i,mid),bg)>6);
      assert.ok(start>0&&start<icon,'clipped active edge '+start);
      assert.deepEqual(pixel(img,start,mid),pixel(img,start+3,mid),'active file uses a single shade');
      left.push(start);
    }
    if(img)assert.equal(new Set(left).size,1,'moving left edge');
    if(phone){
      const gap=await page.evaluate(()=>{
        const nav=document.querySelector('.nav-files-container');
        nav.scrollTop=nav.scrollHeight;
        return nav.getBoundingClientRect().bottom-nav.lastElementChild.getBoundingClientRect().bottom;
      });
      assert.ok(gap>=88,'insufficient end travel');
    }
  }
}

export async function inlineSpacing(page,classes) {
  const samples=await page.evaluate(async classes=>{
    const output=[];
    for(const mobile of [false,true])for(const size of [14,16,20])for(const dark of [true,false]) {
      document.body.className=(mobile?classes+' ':'')+(dark?'theme-dark':'theme-light');
      document.body.style.cssText='--font-text-size:'+size+'px;--preferred-text-scale:1';
      const words='tide coast shelf harbour dawn island rocks sea light ocean survey'.split(' ');
      const line=words.concat(words);
      const read=line.map(w=>'<a class="tag">#'+w+'</a>').join(' ');
      const edit=line.map(w=>'<span class="cm-hashtag cm-hashtag-begin">#</span><span class="cm-hashtag cm-hashtag-end">'+w+'</span>').join(' ');
      const marks='<mark data-highlight="green" style="--highlight-background:#266340">stones were gone</mark><span class="period">.</span>';
      document.body.innerHTML='<style>.tag,.cm-hashtag{padding:var(--tag-padding-y) var(--tag-padding-x);background:var(--tag-background);font-size:var(--tag-size)}.cm-hashtag-begin{padding-right:0}.cm-hashtag-end{padding-left:0}.run{width:25ch;line-height:var(--line-height-normal)}</style>'+
        '<div class="markdown-reading-view"><div class="markdown-rendered"><p class="run">'+read+'</p>'+marks+'</div></div>'+
        '<div class="markdown-source-view mod-cm6 is-live-preview"><div class="cm-line run">'+edit+'</div></div>';
      await document.fonts.ready;
      const get=(parent,s)=>[...parent.querySelectorAll(s)].map(e=>e.getBoundingClientRect());
      for(const row of document.querySelectorAll('.run')) {
        const starts=get(row,'.tag,.cm-hashtag-begin'),ends=get(row,'.tag,.cm-hashtag-end');
        const across=[],down=[];
        for(let i=1;i<starts.length;i++){
          const a=ends[i-1],b=starts[i];
          if(Math.abs(a.y-b.y)<1)across.push(b.left-a.right);
          else down.push(b.top-a.bottom);
        }
        output.push([Math.min(...across),Math.min(...down),down.length,row.scrollWidth-row.clientWidth]);
      }
      const mark=document.querySelector('mark'),dot=document.querySelector('.period');
      const before=dot.getBoundingClientRect().x,shadow=getComputedStyle(mark).boxShadow;
      mark.style.boxShadow='none';
      if(!shadow.includes('38, 99, 64')||before!==dot.getBoundingClientRect().x)throw Error('Highlight changed ink or advance');
    }
    return output;
  },classes);
  for(const [across,down,wraps,extra] of samples){
    assert.ok(wraps>=2&&extra<=1,'tag wrapping '+[across,down,wraps,extra]);
    assert.ok(across>=1&&down>=1,'tag collision '+[across,down]);
    near(across,down,'tag gaps',1.5);
  }
}

export async function graphAndDrawers(page,classes,pixels=true) {
  await page.setViewportSize({width:466,height:678});
  await page.evaluate(()=>{
    document.head.insertAdjacentHTML('beforeend',`<style>
      .workspace-drawer-inner {padding-top:36px}
      .nav-header.mod-no-buttons {padding-block:12px}
      .view-header {padding-inline:calc(12px + var(--safe-area-inset-left)) calc(12px + var(--safe-area-inset-right))}
      .view-header-left {min-width:44px}
      .view-actions {min-width:152px;margin-left:auto}
      .view-header-title-container {display:flex}
    </style>`);
    document.body.innerHTML=`<div class="workspace"><div class="workspace-split mod-root" style="padding:0">
      <div class="workspace-tab-header" data-type="graph"><span class="workspace-tab-header-inner-title">Graph view</span></div>
      <div class="workspace-leaf-content" data-type="graph">
        <div class="view-header"><div class="view-header-left"></div>
          <div class="view-header-title-container"><span class="view-header-title">Graph view</span></div>
          <div class="view-actions"></div>
        </div>
      </div>
    </div></div>
    <div class="workspace-drawer mod-left"><div class="workspace-drawer-inner">
      <div class="workspace-leaf-content" data-type="file-explorer"><div class="nav-header mod-no-buttons"></div></div>
    </div></div>
    <div class="workspace-drawer mod-right"><div class="workspace-drawer-inner">
      <div class="workspace-leaf-content" data-type="backlink"><div class="nav-header mod-no-buttons"></div></div>
    </div></div>`;
  });
  for(const rail of ['leading','trailing','desktop']){
    const data=await page.evaluate(({rail,classes})=>{
      const mobile=rail!=='desktop',q=s=>document.querySelector(s);
      document.body.className='theme-dark'+(mobile?' '+classes+' has-'+rail+'-rail':'');
      const title=q('.view-header-title').getBoundingClientRect();
      const transforms=['.view-header-title','.workspace-tab-header-inner-title'].map(s=>getComputedStyle(q(s)).textTransform);
      const insets=()=>Array.from(document.querySelectorAll('.workspace-drawer-inner'),n=>parseFloat(getComputedStyle(n).paddingTop));
      const pinned=insets();
      document.body.classList.add('is-sidebar-web-view');
      document.body.style.setProperty('--safe-area-inset-top','6px');
      document.body.style.setProperty('--view-header-height','44px');
      return {center:title.x+title.width/2,transforms,pinned,sidebar:insets(),
        toolbar:Array.from(document.querySelectorAll('.nav-header'),e=>e.offsetHeight)};
    },{rail,classes});
    near(data.center,233+(rail==='leading'?42:rail==='trailing'?-42:0),rail+' graph center');
    assert.deepEqual(data.transforms,['capitalize','capitalize']);
    assert.deepEqual(data.pinned,[36,36]);
    assert.deepEqual(data.sidebar,rail==='desktop'?[36,36]:[70,26]);
    assert.deepEqual(data.toolbar,rail==='desktop'?[24,24]:[0,0]);
  }
  await navigationEdges(page,classes,pixels);
}

async function navigationEdges(page,classes,pixels) {
  await page.evaluate(()=>{
    document.body.removeAttribute('style');
    document.querySelector('.mod-left .workspace-leaf-content').insertAdjacentHTML('beforeend',`
      <div class="view-content"><div class="nav-files-container">
        <div class="nav-folder is-collapsed"><div class="tree-item-self nav-folder-title"><div class="nav-folder-title-content">Archive</div></div></div>
        <div class="nav-file"><div class="tree-item-self nav-file-title is-active"><div class="nav-file-title-content">Index</div></div></div>
      </div></div>`);
  });
  // The vault switcher is native. Its measured text edge is one pixel
  // inside the folder mask. Moving the mask must not move the selection.
  for(const [width,height,rail,axis,insets,pinned=false] of [
    [393,852,'',28,[36,36]],
    [852,393,'',38,[60,20]],
    [466,678,'has-trailing-rail',28,[64,20]],
    [469,669,'has-leading-rail',20,[64,20]],
    [469,669,'has-trailing-rail',20,[64,20]],
    [951,669,'has-trailing-rail',28,[36,36],true],
    [678,477,'has-trailing-rail',28,[64,20]]
  ]){
    await page.setViewportSize({width,height});
    const result=await page.evaluate(({rail,classes,pinned})=>{
      document.body.className='theme-dark '+(pinned?'is-fold-open ':'is-sidebar-web-view ')+classes+' '+rail;
      const q=s=>document.querySelector(s);
      q('.workspace-drawer.mod-left').classList.toggle('is-pinned',pinned);
      const box=q('.nav-files-container').getBoundingClientRect(),row=q('.nav-file-title').getBoundingClientRect();
      const file=q('.nav-file-title'),title=q('.nav-file-title-content');
      const state=()=>[getComputedStyle(file,'::after').borderInlineStartWidth,title.getBoundingClientRect().left];
      const menu=[state()];
      file.classList.add('is-selected','has-focus');
      menu.push(state());
      file.classList.add('has-active-menu');
      menu.push(state());
      file.classList.remove('has-active-menu');
      menu.push(state());
      file.classList.remove('is-selected','has-focus');
      return {
        menu,axis:q('.nav-folder-title-content').getBoundingClientRect().left-box.left,
        left:box.left,right:box.right,mid:row.y+row.height/2,
        wash:getComputedStyle(document.body).getPropertyValue('--sk-tree-current').trim(),
        insets:Array.from(document.querySelectorAll('.workspace-drawer-inner'),n=>parseFloat(getComputedStyle(n).paddingTop))
      };
    },{rail,classes,pinned});
    const label=width+' '+rail;
    assert.deepEqual(result.menu.map(r=>r[0]),['0px','0px','2px','0px'],label+' menu target only');
    assert.equal(new Set(result.menu.map(r=>r[1])).size,1,label+' stable file title');
    near(result.axis,axis,label+' folder axis');
    assert.deepEqual(result.insets,insets,label+' drawer clearance');
    if(!pixels)continue;
    const img=PNG.sync.read(await page.screenshot());
    const ink=[...Buffer.from(result.wash.slice(1),'hex')];
    for(const x of [result.left+15,result.right-16])assert.ok(delta(pixel(img,x,result.mid),ink)>6,label+' clear root margin');
    for(const x of [result.left+16,result.right-17])assert.ok(delta(pixel(img,x,result.mid),ink)<=1,label+' root selection');
  }
}

// Replay the CSS states observed on the portrait iPhone. The native
// sheet moves outside WebKit, so these tests make no travel assumptions.
export async function drawerBlur(page,classes){
  const phone=classes+' has-sidebar-web-view';
  await page.emulateMedia({reducedMotion:'no-preference'});
  for(const [width,height,rail] of [
    [393,852,''],[466,678,' has-trailing-rail'],
    [469,669,' has-leading-rail'],[469,669,' has-trailing-rail']
  ]){
    await page.setViewportSize({width,height});
    await checkDrawerPair(page,phone+rail);
  }
  for(const [width,height,body,flags='',motion='no-preference'] of [
    [393,852,'mod-macos'],[393,852,classes],[393,852,phone,'is-left-sidedock-pinned'],
    [469,669,phone+' has-leading-rail','is-left-sidedock-pinned'],
    [469,669,phone+' has-trailing-rail','is-right-sidedock-pinned'],
    [466,678,phone+' is-fold-open'],[951,669,phone+' is-fold-open has-trailing-rail'],
    [852,393,phone],[393,852,phone,'','reduce'],[466,678,phone+' has-trailing-rail','','reduce']
  ]){
    await page.setViewportSize({width,height});
    await page.emulateMedia({reducedMotion:motion});
    const filter=await page.evaluate(({body,flags})=>{
      document.body.className='theme-light '+body;
      document.querySelector('.workspace').className='workspace is-left-sidedock-open '+flags;
      return getComputedStyle(document.querySelector('.mod-root')).filter;
    },{body,flags});
    assert.equal(filter,'none',[width,height,body,flags,motion].join(' '));
  }
}

async function checkDrawerPair(page,phone){
  for(const scheme of ['dark','light']){
    for(const side of ['left','right']){
      const sample=await page.evaluate(({phone,side,scheme})=>{
        document.body.className='theme-'+scheme+' '+phone;
        const ws=document.querySelector('.workspace'),root=ws.querySelector('.mod-root');
        const open=' is-'+side+'-sidedock-open',drag=open+' is-dragging-sidebar';
        function state(extra){
          ws.className='workspace'+extra;
          const s=getComputedStyle(root),duration=s.transitionDuration.split(',')[0];
          for(const a of ws.getAnimations({subtree:true}))a.finish();
          return [s.filter,s.opacity,duration,...['::before','::after'].map(p=>getComputedStyle(ws,p).opacity)];
        }
        const states=['',drag,'',drag,open,drag,'',open,''].map(state);
        document.body.classList.add('is-sidebar-web-view');
        const pane=document.querySelector('.workspace-drawer.mod-'+side),shade=getComputedStyle(pane,'::after');
        return {states,edge:getComputedStyle(document.body).getPropertyValue('--sk-drawer-edge').trim(),
          shade:shade.pointerEvents,direction:shade.getPropertyValue('--sk-drawer-side').trim()};
      },{phone,side,scheme});
      const clear=['none','1','0.245s','0','0'],drag=['blur(2.5px)','0.88','0.85s','0','0'];
      const open=['blur(14px)','0.42','0.245s',...(side==='left'?['1','0']:['0','1'])];
      assert.deepEqual(sample.states,[clear,drag,clear,drag,open,drag,clear,open,clear],scheme+' '+side);
      assert.equal(sample.edge,scheme==='dark'?'#0b0a0f':'#e4dfd5');
      assert.equal(sample.shade,'none');
      assert.equal(sample.direction,side==='left'?'right':'left');
    }
  }
}

export async function quoteAccents(page,classes){
  // Cover descent, continuation, returning to an ancestor, jumping levels
  // and opening a new passage with several markers on its first line.
  const depths=[1,2,2,3,2,1,3,0,3,4,5,6,7,8,8];
  await page.evaluate(depths=>{
    document.body.removeAttribute('style');
    const row=depth=>depth?
      '<div class="cm-line HyperMD-quote HyperMD-quote-'+depth+'"><span>&gt; </span>'+
      '<span class="cm-blockquote-border" contenteditable="false">&gt;</span><span> </span>'.repeat(depth-1)+'Shallows</div>':
      '<div class="cm-line">Outside</div>';
    document.querySelector('.view-content').innerHTML=`
      <div class="markdown-reading-view"><div class="markdown-rendered">
        <blockquote>Channel<blockquote>Shallows<blockquote>Jetty</blockquote></blockquote></blockquote>
        <div class="callout" style="--callout-color:rgb(24,140,172)"><blockquote>Field note</blockquote></div>
      </div></div>
      <div class="markdown-source-view mod-cm6 is-live-preview"><div class="cm-content">
        ${depths.map(row).join('')}
      </div></div>
      <div class="markdown-source-view mod-cm6"><span class="cm-blockquote-border"></span></div>
      <span id="accent" style="color:var(--indentation-guide-color)"></span>`;
  },depths);
  const starts=depths.map((depth,i)=>Array.from({length:depth},(_,level)=>level>=(depths[i-1]||0)));
  const layouts=[
    [1440,960,''],[393,852,'phone'],[852,393,'phone'],[466,678,'trailing'],
    [951,669,'trailing'],[469,669,'leading'],[469,669,'trailing']
  ];
  const accents=['#8a5cf5','#047857','#fefa0d','#ff00ff'];
  for(const [width,height,layout] of layouts){
    await page.setViewportSize({width,height});
    for(const mode of ['dark','light']){
      const label=[width,height,layout,mode].join(' ');
      const samples=await page.evaluate(({layout,mode,classes,accents})=>{
        const phone=classes.replace('has-native-bar','');
        const device=layout==='phone'?phone:layout?classes+' has-'+layout+'-rail':'';
        document.body.className='theme-'+mode+' '+device;
        const q=s=>[...document.querySelectorAll(s)];
        const image=(el,pseudo)=>getComputedStyle(el,pseudo).backgroundImage;
        const tick=(el,pseudo)=>image(el,pseudo).includes('radial-gradient');
        const blocks=q('.markdown-rendered blockquote:not(.callout *)');
        const guides=[...blocks,...q('.HyperMD-quote,.is-live-preview .cm-blockquote-border')];
        return accents.map(accent=>{
          document.body.style.setProperty('--color-accent',accent);
          const ink=getComputedStyle(document.querySelector('#accent')).color;
          return {ink,guides:guides.every(el=>image(el,'::before').includes(ink)),
            reading:blocks.map(el=>tick(el,'::after')),
            live:q('.cm-line').map(el=>el.matches('.HyperMD-quote')?
              [tick(el,'::after'),...Array.from(el.querySelectorAll('.cm-blockquote-border'),b=>tick(b,'::before'))]:[]),
            source:getComputedStyle(document.querySelector('.mod-cm6:not(.is-live-preview) .cm-blockquote-border'),'::before').borderInlineStart,
            callout:getComputedStyle(document.querySelector('.callout')).borderInlineStart,
            calloutTick:tick(document.querySelector('.callout blockquote'),'::after')};
        });
      },{layout,mode,classes,accents});
      assert.equal(new Set(samples.map(s=>s.ink)).size,1,label+' stable quote ink');
      for(const {ink,guides,reading,live,source,callout,calloutTick} of samples){
        assert.ok(guides,label+' outer and nested quote rules');
        assert.deepEqual(reading,[true,true,true],label+' Reading quote starts');
        assert.deepEqual(live,starts,label+' Live Preview quote starts');
        assert.equal(source,'1px solid '+ink,label+' raw source guide');
        assert.equal(callout,'2px solid rgb(24, 140, 172)',label+' independent callout');
        assert.equal(calloutTick,false,label+' independent callout quote');
      }
    }
  }
  return layouts.length*2*accents.length;
}

export async function desktopControls(page){
  await page.setViewportSize({width:1152,height:800});
  const controls=await page.evaluate(()=>{
    document.body.removeAttribute('style');
    document.body.className='theme-dark mod-macos';
    const icon='<svg class="svg-icon"></svg>';
    document.body.innerHTML=`<div class="workspace">
      <div class="workspace-ribbon mod-left">
        <div class="clickable-icon side-dock-ribbon-action">${icon}</div>
      </div>
      <div class="workspace-split mod-left-split" style="width:300px">
        <div class="workspace-tab-header-container">
          <div class="workspace-tab-header-container-inner"><div class="workspace-tab-header">${icon}</div></div>
          <div class="sidebar-toggle-button mod-left"><div class="clickable-icon">${icon}</div></div>
        </div>
        <div class="nav-header"><div class="nav-buttons-container">
          <div class="nav-action-button clickable-icon">${icon}</div>
        </div></div>
      </div>
    </div>`;
    document.querySelector('.workspace').insertAdjacentHTML('beforeend',`
      <div class="workspace-split mod-root"><div class="workspace-tabs">
        <div class="workspace-tab-header-container"><div class="workspace-tab-header-container-inner">
          <div class="workspace-tab-header is-active"><div class="workspace-tab-header-inner">
            <span class="workspace-tab-header-inner-title">Jetty</span>${icon}</div></div>
        </div>
        <div class="workspace-tab-header-new-tab"><div class="clickable-icon">${icon}</div></div>
        <div class="workspace-tab-header-tab-list"><div class="clickable-icon">${icon}</div></div>
        <div class="sidebar-toggle-button mod-right"><div class="clickable-icon">${icon}</div></div></div>
      </div></div>`);
    const q=s=>document.querySelector(s),rect=s=>q(s).getBoundingClientRect();
    const tab=q('.mod-root .workspace-tab-header');
    const ribbon=q('.workspace-ribbon');
    return {icons:Array.from(document.querySelectorAll('svg'),el=>[el.clientWidth,el.clientHeight]),
      centers:Array.from(document.querySelectorAll('.mod-root :is(svg,.workspace-tab-header-inner-title)'),el=>{
        const b=el.getBoundingClientRect();
        return b.y+b.height/2-rect('.mod-root .workspace-tab-header-container').y;
      }),
      joined:[getComputedStyle(tab).borderBottomLeftRadius,getComputedStyle(tab).borderBottomRightRadius,
        rect('.mod-root .workspace-tab-header-container').bottom-tab.getBoundingClientRect().bottom],
      rail:[rect('.workspace-ribbon').width,getComputedStyle(ribbon).borderRightWidth],
      order:rect('.sidebar-toggle-button').left<rect('.workspace-tab-header').left,
      rows:[rect('.workspace-tab-header-container').height,rect('.nav-header').height],
      first:rect('.nav-action-button svg').left+9-rect('.mod-left-split').left};
  });
  assert.deepEqual(controls.icons,[[18,18],[20,20],[20,20],[18,18],[16,16],[20,20],[20,20],[20,20]]);
  assert.equal(controls.centers.length,5);
  for(const y of controls.centers)near(y,20,'top rail center');
  assert.deepEqual(controls.joined,['0px','0px',0],'document tab joins the page');
  assert.deepEqual(controls.rail,[46,'0px']);
  assert.ok(controls.order,'sidebar toggle precedes the Files tab');
  assert.deepEqual(controls.rows,[40,40]);
  near(controls.first,24,'first Files action');
}

// Mirror the deepest commonly opened Workshop branch, without shipping the test vault.
export async function workshopTree(page,classes) {
  await page.setViewportSize({width:392,height:640});
  for(const mobile of [false,true])for(const scheme of ['dark','light']){
    const state=await page.evaluate(async ({mobile,scheme,classes})=>{
      document.body.className='theme-'+scheme+(mobile?' '+classes:'');
      document.body.style.cssText='';
      const path='Workshop/Native/10 File explorer';
      const item=(type,key,children='',closed=false)=>{
        const name=key.split('/').at(-1).replace(/\.md$/,'');
        const title='nav-'+type+'-title';
        const nested=type==='folder'?'<div class="nav-folder-children">'+children+'</div>':'';
        return '<div class="tree-item nav-'+type+(closed?' is-collapsed':'')+'">'+
          '<div class="tree-item-self '+title+'" data-path="'+key+'">'+
          '<div class="'+title+'-content">'+name+'</div></div>'+nested+'</div>';
      };
      const log=Array.from({length:240},(_,i)=>item('file',path+'/Scrolling/Reading '+String(i+1).padStart(3,'0')+'.md')).join('');
      const entries=item('folder',path+'/001 Samples','',true)+item('folder',path+'/002 Empty')+
        item('folder',path+'/Multilingual filenames','',true)+item('folder',path+'/Scrolling',log);
      const branch=item('folder','Workshop/Native',item('folder',path,entries))+
        item('folder','Workshop/Plugins','',true)+item('file','Workshop/Workshop.md');
      document.body.innerHTML='<div class="workspace"><div class="nav-files-container" style="width:260px">'+
        item('folder','Workshop',branch)+item('file','Index.md')+'</div></div>';
      await document.fonts.ready;
      const nav=document.querySelector('.nav-files-container');
      const row=key=>nav.querySelector('[data-path="'+key+'"]');
      const icon=key=>row(key).querySelector('div');
      const x=key=>icon(key).getBoundingClientRect().left;
      const mask=key=>getComputedStyle(icon(key),'::before').maskImage;
      const first=path+'/Scrolling/Reading 001.md',last=path+'/Scrolling/Reading 240.md';
      const axes=['Workshop','Workshop/Native',path,path+'/Scrolling',first].map(x);
      const shapes=new Set([path,path+'/001 Samples',path+'/002 Empty'].map(mask)).size;
      const itemRow=row(last).parentElement;
      row(last).classList.add('is-active');
      const mark=getComputedStyle(itemRow,'::before'), offset=itemRow.getBoundingClientRect().left+parseFloat(mark.marginLeft);
      const guides=[...nav.querySelectorAll('.nav-folder-children')].filter(e=>e.contains(itemRow)).map(e=>{
        const s=getComputedStyle(e,'::before');
        return e.getBoundingClientRect().left+parseFloat(s.left)+parseFloat(s.width)/2;
      });
      const marks=guides.map((_,i)=>offset+(i+.5)*parseFloat(mark.width)/guides.length);
      const wash=x(last)+parseFloat(getComputedStyle(row(last),'::after').marginLeft);
      nav.scrollTop=nav.scrollHeight;
      return {axes,shapes,marks,guides,wash,overflow:nav.scrollWidth-nav.clientWidth,drift:x(last)-x(first),
        gap:nav.getBoundingClientRect().bottom-row('Index.md').getBoundingClientRect().bottom,
        lastVisible:row(last).getBoundingClientRect().top>=nav.getBoundingClientRect().top};
    },{mobile,scheme,classes});
    assert.equal(state.shapes,3);
    assert.equal(state.overflow,0);
    assert.equal(state.guides.length,4);
    state.guides.forEach((x,i)=>near(state.marks[i],x,'ancestor tick '+i,.1));
    near(state.wash,(state.guides.at(-1)+state.axes.at(-1))/2,'deep selection wash',.1);
    for(let i=1;i<state.axes.length;i++)near(state.axes[i]-state.axes[i-1],24,'Workshop indentation');
    near(state.drift,0,'first and last log icon');
    assert.ok(state.lastVisible && state.gap>=(mobile?88:0),'Workshop end travel '+JSON.stringify(state));
  }
}
