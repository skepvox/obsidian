import assert from 'node:assert/strict';
import {PNG} from 'pngjs';

const near=(a,b,what,tolerance=0.5)=>assert.ok(Math.abs(a-b)<=tolerance,what+' '+a+' vs '+b);
const pixel=(png,x,y)=>[...png.data.subarray(4*(Math.floor(y)*png.width+Math.floor(x)),4*(Math.floor(y)*png.width+Math.floor(x))+3)];
const delta=(a,b)=>Math.max(...a.map((v,i)=>Math.abs(v-b[i])));

export async function documentLayout(page,classes) {
  await page.setViewportSize({width:469,height:669});
  await page.evaluate(()=>{
    const q=s=>document.querySelector(s);
    const head='<div class="inline-title">Notes</div><div class="metadata-container" data-property-count="1"><div class="metadata-content" style="display:block"><div class="metadata-property"><div class="metadata-property-key"><input class="metadata-property-key-input" value="title"></div><div class="metadata-property-value">A title</div></div><button class="metadata-add-button">Add property</button></div></div>';
    q('.markdown-preview-sizer').insertAdjacentHTML('afterbegin','<div class="markdown-preview-pusher" style="margin-bottom:-32px"></div><div class="mod-header">'+head+'</div>');
    q('.cm-sizer').insertAdjacentHTML('afterbegin',head);
    q('.cm-content').innerHTML='<div contenteditable="false"></div><div class="cm-line HyperMD-header">First heading</div><div class="cm-line HyperMD-frontmatter"><span class="cm-atom cm-hmd-frontmatter">title</span></div>';
    q('.cm-gutterElement').textContent='12345';
    document.head.insertAdjacentHTML('beforeend','<style>.cm-line.HyperMD-header{padding-top:var(--p-spacing)}.inline-title{font-size:var(--inline-title-size)}.metadata-content{padding:12px;background:red}.markdown-preview-pusher{height:0.01px}.cm-line{position:relative}</style>');
  });
  for(const rail of ['leading','trailing'])for(const scale of [1,1.5])for(const size of [null,14,16,20]){
    const m=await page.evaluate(async ({classes,rail,scale,size})=>{
      const q=s=>document.querySelector(s),r=s=>q(s).getBoundingClientRect(),s=n=>getComputedStyle(q(n));
      document.body.className=classes+' theme-dark has-'+rail+'-rail';
      document.body.style.cssText='--native-header-top:24px;--safe-area-inset-top:'+(scale===1?0:36)+'px;--preferred-text-scale:'+scale+';';
      if(size)document.body.style.setProperty('--font-text-size',size+'px');
      await document.fonts.ready;
      const a=r('.markdown-preview-view'),b=r('.cm-scroller'),numbers=r('.cm-gutterElement'),text=r('.cm-content');
      return {start:text.x,word:r('#reading').x,read:r('.inline-title').y-a.y,write:r('.cm-sizer .inline-title').y-b.y,
        readX:r('.inline-title').x,writeX:r('.cm-sizer .inline-title').x,
        gap:rail==='leading'?text.x-numbers.right:numbers.left-text.right,head:parseFloat(s('.HyperMD-header').paddingTop),
        raw:parseFloat(s('.cm-hmd-frontmatter').fontSize),key:parseFloat(s('.metadata-property-key-input').fontSize),
        body:parseFloat(s('.cm-content').fontSize),title:parseFloat(s('.inline-title').fontSize),
        card:s('.metadata-content').paddingLeft,add:r('.metadata-add-button').width};
    },{classes,rail,scale,size});
    near(m.start,rail==='leading'?124:18,'numbered start');
    near(m.word,m.start,'reading x');
    near(m.readX,m.start,'title x');
    near(m.writeX,m.start,'editor title x');
    near(m.read,scale===1?24:48,'title inset');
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

export async function navigation(page,classes){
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
    const img=PNG.sync.read(await page.screenshot());
    const bg=pixel(img,2,2);
    const [x,y]=[m.x,m.y];
    assert.ok(delta(pixel(img,x+4,y+6),bg)<8,'empty back must show the background');
    assert.ok(delta(pixel(img,x+7,y+11),bg)>35,'empty front flap must remain filled');
    const left=[];
    for(const [icon,mid,h] of m.rows){
      near(icon,m.rows[0][0],'stable icon');
      near(h,phone?34:30,'row height');
      const start=Array.from({length:40},(_,i)=>i).find(i=>delta(pixel(img,i,mid),bg)>6);
      assert.ok(start>0&&start<icon,'clipped active edge '+start);
      left.push(start);
    }
    assert.equal(new Set(left).size,1,'moving left edge');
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
