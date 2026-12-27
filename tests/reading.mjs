import assert from 'node:assert/strict';
import {PNG} from 'pngjs';

const near=(a,b,name)=>assert.ok(Math.abs(a-b)<=1,name+' '+a+' vs '+b);

// A lazy line has no source marker. The editor still reports the quote depth.
export async function passages(page,phoneClasses){
  await page.setViewportSize({width:390,height:840});
  for(const mode of ['light','dark'])for(const mobile of [false,true]){
    const info=await page.evaluate(async ({mode,mobile,phoneClasses})=>{
      document.body.className='theme-'+mode+(mobile?' '+phoneClasses:'');
      document.body.style.cssText='--font-text-size:16px';
      const quote=depth=>'cm-line HyperMD-quote HyperMD-quote-'+depth;
      const marker='<span class="cm-blockquote-border">&gt;</span><img class="cm-widgetBuffer" style="width:0"><span class="cm-formatting-quote"> </span>';
      const lines=[1,2,3].map(d=>'<div class="'+quote(d)+'"><span class="cm-formatting-quote-1">&gt; </span>'+marker.repeat(d-1)+'<span class="start">North</span></div>'+
        '<div class="'+quote(d)+' HyperMD-quote-lazy"><span>Facing the water, look back toward the entrance.</span></div>').join('');
      document.body.innerHTML='<style>.cm-content{width:268px}.cm-line{position:relative}.HyperMD-quote::before{position:absolute}.cm-em{font-style:italic}</style>'+
        '<div class="markdown-reading-view"><div class="markdown-rendered"><blockquote>North<blockquote>East</blockquote></blockquote>'+
        '<em>Low</em> <i>water</i> <strong><em>Now</em></strong><hr></div></div>'+
        '<div class="markdown-source-view mod-cm6 is-live-preview"><div class="cm-content">'+lines+
        '<div class="cm-line">Outside</div><div class="'+quote(1)+'">&gt; South</div><span class="cm-em">Low</span><div class="hr"><hr></div></div></div>';
      await document.fonts.ready;
      const q=s=>[...document.querySelectorAll(s)];
      const tick=e=>getComputedStyle(e,'::after');
      const origin=document.querySelector('.cm-content').getBoundingClientRect().x;
      const left=e=>{
        const range=new Range();
        range.selectNodeContents(e);
        return [...range.getClientRects()].filter(b=>b.width>12).map(b=>b.x-origin);
      };
      const body=getComputedStyle(document.body);
      const center=(e,p)=>{
        const s=getComputedStyle(e,p);
        return parseFloat(s.left)+parseFloat(s.width)/2;
      };
      return {
        widths:['--sk-guide-width','--sk-tick-width'].map(k=>body.getPropertyValue(k).trim()),
        rules:q('hr').map(e=>{
          const s=getComputedStyle(e,'::before');
          return [s.left,parseFloat(s.height),parseFloat(s.width)/parseFloat(s.fontSize),s.backgroundColor];
        }),
        quoteColors:[...q('blockquote'),q('.HyperMD-quote')[0]].map(e=>[getComputedStyle(e,'::before').color,tick(e).color]),
        axes:[...q('blockquote'),q('.HyperMD-quote')[0]].map(e=>[center(e,'::before'),center(e,'::after')]),
        lines:q('.HyperMD-quote-lazy').map(e=>[left(e.previousElementSibling.querySelector('.start'))[0],left(e.firstChild)]),
        starts:q('blockquote,.HyperMD-quote').map(e=>tick(e).backgroundImage.includes('radial-gradient')),
        nested:q('.cm-blockquote-border').map(e=>{
          const s=getComputedStyle(e,'::before');
          return [s.backgroundImage.includes('radial-gradient'),parseFloat(s.marginInlineStart)+parseFloat(s.width)/2];
        }),
        emphasis:q('em,i,.cm-em').map(e=>{const s=getComputedStyle(e);return [s.fontStyle,s.fontWeight,s.color]}),
        ink:body.color,
        headings:[1,2,3,4,5,6].map(i=>['size','weight','color'].map(k=>body.getPropertyValue('--h'+i+'-'+k).trim()))
      };
    },{mode,mobile,phoneClasses});
    for(const [depth,[first,rest]] of info.lines.entries()){
      near(first,24*(depth+1),'step '+depth);
      assert.ok(rest.length>=2);
      for(const x of rest)near(x,first,'quote continuation');
    }
    assert.deepEqual(info.starts,[true,true,true,false,false,false,false,false,true],'rendered quotes and outer Live Preview starts');
    assert.deepEqual(info.nested.map(([mark])=>mark),[true,false,true],'mark only the new depth after a lazy line');
    for(const [,axis] of info.nested)assert.ok(Math.abs(axis-8)<.01,'inner tick centered on its guide');
    assert.deepEqual(info.widths,['1px','1.6px']);
    for(const [start,height,length,ink] of info.rules){
      assert.equal(start,'0px');
      assert.ok(Math.abs(height-1.6)<.02&&Math.abs(length-.7)<.01,'horizontal mark matches the vertical mark');
      assert.equal(ink,mode==='dark'?'rgb(199, 214, 255)':'rgb(42, 33, 65)');
    }
    for(const inks of info.quoteColors)assert.deepEqual(inks,mode==='dark'?
      ['rgb(71, 67, 86)','rgb(164, 177, 196)']:['rgb(195, 189, 195)','rgb(80, 73, 92)']);
    for(const [guide,tick] of info.axes) {
      assert.ok(Math.abs(guide-8)<.01 && Math.abs(tick-guide)<.01,'quote mark centered on its 1px guide');
    }
    assert.deepEqual(info.emphasis.map(e=>e[0]),Array(4).fill('normal'));
    assert.deepEqual(info.emphasis.map(e=>e[1]),['500','500','700','500']);
    assert.deepEqual(info.emphasis.map(e=>e[2]),mode==='dark'?
      ['rgb(164, 177, 196)','rgb(164, 177, 196)','rgb(230, 198, 145)','rgb(164, 177, 196)']:
      ['rgb(80, 73, 92)','rgb(80, 73, 92)','rgb(104, 80, 45)','rgb(80, 73, 92)']);
    assert.notEqual(info.emphasis[0][2],info.ink);
    assert.deepEqual(info.headings.map(h=>h[0]),Array(6).fill('1.12em'));
    assert.equal(new Set(info.headings.map(h=>h[2])).size,6);
    assert.deepEqual(info.headings.map(h=>h[1]),['700','700','600','600','500','500']);
  }
}

// Actual row padding can extend back to the root. Verify the painted tick
// on every parent guide as selection moves from MD to PDF and to the root.
export async function selection(page,phoneClasses,pixels=true){
  await page.setViewportSize({width:380,height:360});
  for(const mode of ['dark','light'])for(const mobile of [false,true]){
    await page.evaluate(({mode,mobile,phoneClasses})=>{
      document.body.className='theme-'+mode+(mobile?' '+phoneClasses:'');
      const file=ext=>'<div class="nav-file tree-item"><div class="nav-file-title tree-item-self" data-path="Jetty.'+ext+
        '" style="margin-inline-start:-48px!important;padding-inline-start:56px!important"><div class="nav-file-title-content">Jetty</div></div></div>';
      const folder=(name,children)=>'<div class="nav-folder tree-item"><div class="nav-folder-title tree-item-self"><div class="nav-folder-title-content">'+
        name+'</div></div><div class="nav-folder-children">'+children+'</div></div>';
      document.body.innerHTML='<div class="nav-files-container">'+folder('Walks',folder('Lantern Point',file('md')+file('pdf')))+file('txt')+'</div>';
    },{mode,mobile,phoneClasses});
    let geometry;
    for(const index of [0,1,2]){
      const s=await page.evaluate(async index=>{
        const files=[...document.querySelectorAll('.nav-file-title')];
        files.forEach((e,i)=>e.classList.toggle('is-active',i===index));
        await document.fonts.ready;
        const axes=[...document.querySelectorAll('.nav-folder-children')].map(layer=>{
          const line=getComputedStyle(layer,'::before');
          return layer.getBoundingClientRect().x+parseFloat(line.left)+parseFloat(line.width)/2;
        });
        const nav=document.querySelector('.nav-files-container'), row=files[index];
        const wash=()=>{
          const s=getComputedStyle(row,'::after'),icon=row.firstElementChild.getBoundingClientRect().x;
          return [icon+parseFloat(s.marginInlineStart),icon,parseFloat(s.width),parseFloat(s.height)];
        };
        const before=wash();
        nav.hidden=true;
        void nav.offsetHeight;
        nav.hidden=false;
        return {axes,before,after:wash(),length:parseFloat(getComputedStyle(row.parentElement,'::before').height),
          y:files.map(e=>{const r=e.getBoundingClientRect();return r.top+r.height/2}),
          ticks:files.map(e=>getComputedStyle(e.parentElement,'::before').content==='""'),
          fill:getComputedStyle(files[index],'::after').backgroundColor,
          ink:getComputedStyle(document.body).getPropertyValue('--sk-signal').trim()};
      },index);
      if(!geometry)geometry=s.y;
      assert.deepEqual(s.y,geometry,'selection changed row height');
      assert.notEqual(s.fill,'rgba(0, 0, 0, 0)');
      assert.deepEqual(s.ticks,[index===0,index===1,false]);
      assert.deepEqual(s.before,s.after,'reopening Files must not stretch the wash');
      if(index!==2){
        const [left,icon,,height]=s.after;
        assert.ok(Math.abs(left-(icon+s.axes.at(-1))/2)<.1,'wash bisects the space before the icon');
        assert.ok(Math.abs(s.length/height-.4)<.015,'tick length follows the wash height');
      }
      if(!pixels)continue;
      const paint=PNG.sync.read(await page.screenshot());
      const color=Buffer.from(s.ink.slice(1),'hex');
      for(const x of s.axes)for(let i=0;i<2;i++){
        const ys=[];
        for(let y=Math.floor(s.y[i])-12;y<=Math.ceil(s.y[i])+12;y++){
          if([-1,0,1].some(dx=>color.every((v,k)=>Math.abs(v-paint.data[4*(y*paint.width+Math.floor(x)+dx)+k])<10)))ys.push(y);
        }
        if(i===index){
          assert.ok(ys.length>=12 && ys.length<=18,'short tick on guide');
          near((ys[0]+ys.at(-1)+1)/2,s.y[i],'tick at row center');
        }else assert.equal(ys.length,0,'stray tick');
      }
    }
  }
}

export async function settings(page,phoneClasses){
  for(const [width,scale] of [[1080,1],[393,1],[320,1.5],[466,2]]){
    await page.setViewportSize({width,height:860});
    for(const mode of ['dark','light']){
      const m=await page.evaluate(async ({width,scale,mode,phoneClasses})=>{
        document.body.className='theme-'+mode+(width<600?' '+phoneClasses:'');
        document.body.style.cssText='--preferred-text-scale:'+scale;
        // Give each control the host's type scale. Only the space around the label should change.
        document.body.innerHTML='<style>.modal{padding:16px;font-size:var(--font-ui-medium)}.vertical-tab-nav-item,.setting-item,.setting-item-control{display:flex;align-items:center}'+
          'button,.vertical-tab-nav-item,.setting-item-name{font-size:var(--font-ui-small)}.setting-item-description{font-size:var(--font-ui-smaller)}'+
          '.community-modal-info-name{font-size:1.12em}button{white-space:nowrap;height:56px}</style>'+
          '<div class="modal mod-settings"><div class="vertical-tab-nav-item is-active">Appearance</div>'+
          '<div class="setting-item"><div class="setting-item-info"><div class="setting-item-name">Themes</div><div class="setting-item-description">Installed</div></div>'+
          '<div class="setting-item-control"><button>Manage</button><button>Check for updates</button></div></div></div>'+
          '<div class="modal mod-community-modal mod-community-theme"><div class="community-modal-info-name">skepvox</div>'+
          '<div class="community-modal-button-container"><button class="mod-cta">Install and use</button><button>Stop using this theme</button></div></div>';
        await document.fonts.ready;
        const btn=[...document.querySelectorAll('button,.vertical-tab-nav-item')];
        const labels=['.setting-item-name','.setting-item-description','.community-modal-info-name'];
        return {extra:document.body.scrollWidth-width,labels:labels.map(sel=>parseFloat(getComputedStyle(document.querySelector(sel)).fontSize)),buttons:btn.map(e=>{
          const s=getComputedStyle(e),b=e.getBoundingClientRect();
          return [b.height,parseFloat(s.fontSize),e.scrollWidth-e.clientWidth,e.scrollHeight-e.clientHeight];
        })};
      },{width,scale,mode,phoneClasses});
      assert.equal(m.extra,0,'settings overflow');
      const small=(width<600?12:13)*scale;
      for(const [i,target] of [small,(width<600?11:12)*scale,14*1.12*scale].entries()){
        assert.ok(Math.abs(m.labels[i]-target)<0.02,'native label size '+m.labels[i]+' vs '+target);
      }
      for(const [height,font,x,y] of m.buttons){
        assert.equal(font,small,'native control size');
        assert.ok(height>=(width<600?44:32)&&height<=font*4.4,'control proportions '+height+' / '+font);
        assert.ok(x<=1&&y<=1,'clipped control '+[width,font,x,y]);
      }
    }
  }
}
