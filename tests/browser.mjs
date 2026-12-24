import {navigation,documentLayout} from './regressions.mjs';
import {lists,bodySizes} from './lists.mjs';
import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import {webkit,chromium} from 'playwright-core';
import {PNG} from 'pngjs';

const host=readFileSync('tests/host.html','utf8');
const css=readFileSync('theme.css','utf8');
const near=(a,b,label)=>assert.ok(Math.abs(a-b)<=1,label+' '+a+' vs '+b);
const colors={dark:[14,12,19],light:[251,250,253]};
const px=(png,x,y)=>Array.from(png.data.subarray((png.width*Math.floor(y)+Math.floor(x))*4,(png.width*Math.floor(y)+Math.floor(x))*4+3));
const screen=async p=>PNG.sync.read(await p.screenshot());
const bodyClasses='is-ios is-phone is-mobile has-native-chrome is-floating-nav has-native-bar show-view-header';

async function panes(page){
  let count=0;
  const cases=[
    [469,669,'leading'],[469,669,'trailing'],[469,669,'trailing',true],[469,669,'leading'],
    [466,678,'trailing'],[466,678,'leading'],[951,669,'trailing',true],
    [951,669,'trailing',true,'left'],[951,669,'trailing',false,'right'],
    [320,568,'none'],[390,844,'none'],[469,669,'trailing',false,'',1.5],
    [469,669,'trailing',true,'',2],[320,568,'none',false,'',2]
  ];
  for(const [width,height,rail,marked=false,pinned='',scale=1] of cases){
    const id=[width,rail,marked,pinned,scale].join(' ');
    await page.setViewportSize({width,height});
    await page.evaluate(({rail,marked,pinned,width,scale,classes})=>{
      const q=s=>document.querySelector(s);
      document.body.className=classes+' theme-dark'+(rail==='none'?'':' has-'+rail+'-rail')+(width>=800?' is-fold-open':'');
      document.body.style.setProperty('--preferred-text-scale',scale);
      q('.workspace-tabs').classList.toggle('mod-beside-rail',marked);
      q('.workspace-drawer')?.remove();
      q('.workspace').className='workspace';
      if(pinned){
        const drawer=document.createElement('div');
        drawer.className='workspace-drawer is-pinned';
        q('.workspace').classList.add('is-'+pinned+'-sidedock-pinned','is-'+pinned+'-sidedock-open');
        q('.workspace')[pinned==='right'?'append':'prepend'](drawer);
      }
      for(const s of ['#reading','#editing','#source'])q(s).textContent='A loose ring struck the last post twice, then fell quiet. Beyond the jetty, a seam of silver marked the turn of the tide.';
    },{rail,marked,pinned,width,scale,classes:bodyClasses});
    let first;
    for(const mode of ['dark','light','dark']){
      const data=await page.evaluate(async mode=>{
        const q=s=>document.querySelector(s), rect=s=>q(s).getBoundingClientRect();
        const bounds=s=>{const r=rect(s);return [r.x,r.width,r.right,r.height]};
        document.body.classList.remove('theme-dark','theme-light');
        document.body.classList.add('theme-'+mode);
        await document.fonts.ready;
        const no=q('.cm-gutters'),parent=no.parentElement;
        no.remove();
        const plain=bounds('#editing');
        parent.prepend(no);
        return {paper:getComputedStyle(document.body).backgroundColor,read:bounds('#reading'),
          live:bounds('#editing'),plain,source:bounds('#source'),numbers:bounds('.cm-gutterElement'),
          buttons:[...document.querySelectorAll('.empty-state-action')].map(n=>{
            const r=n.getBoundingClientRect();return [r.x+r.width/2,r.height,r.height-2*parseFloat(getComputedStyle(n).borderTopWidth)]}),
          header:bounds('.view-header-title-container span'),root:bounds('.mod-root'),
          size:getComputedStyle(q('#reading')).fontSize,
          family:getComputedStyle(q('#reading')).fontFamily,
          loaded:[...document.fonts].some(f=>f.family.includes('skepvox')&&f.status==='loaded')};
      },mode);
      assert.equal(data.paper,'rgb('+colors[mode].join(', ')+')');
      assert.equal(data.size,16*scale+'px');
      assert.ok(data.loaded&&data.family.includes('skepvox'));
      const {paper,...positions}=data;
      if(!first)first=positions;
      assert.deepEqual(positions,first,id+' changed across palettes');
      const left=data.root[0]+(rail==='leading'?84:0);
      const right=data.root[2]-(rail==='trailing'&&pinned!=='right'?84:0);
      for(const item of ['read','live','plain','source']){
        const [x,w,end,h]=data[item];
        assert.ok(x>=left&&end<=right+1&&w>120&&h>0,id+' '+item+' '+data[item]);
      }
      if(rail!=='none'){
        near(data.read[1],data.live[1],id+' editing width');
        near(data.read[0],data.live[0],id+' numbered origin');
        if(rail==='leading')near(data.read[0],left+40,id+' rail reserve');
      }
      near(data.read[1],data.plain[1],id+' no numbers width');
      near(data.read[0],data.plain[0],id+' start');
      near(data.read[3],rail==='none'?data.plain[3]:data.live[3],id+' wraps');
      if(width===469)near(data.read[1],327,id+' 327px');
      if(rail!=='none'){
        assert.ok(data.numbers[0]>=left-1&&data.numbers[2]<=right+1,id+' gutter');
        const center=(left+right)/2;
        near(data.header[0]+data.header[1]/2,center,id+' header');
        assert.equal(data.buttons.length,4);
        for(const [x,h,face] of data.buttons){
          near(x,center,id+' button');
          assert.ok(h>=44&&face>=34,id+' action size');
        }
      }
      count++;
    }
  }
  await page.setViewportSize({width:469,height:669});
  const padding=await page.evaluate(classes=>{
    document.body.className=classes+' theme-dark has-trailing-rail';
    const tab=document.querySelector('.workspace-tabs');
    tab.after(tab.cloneNode(true));
    return Array.from(document.querySelectorAll('.markdown-preview-view'),n=>getComputedStyle(n).paddingRight);
  },bodyClasses);
  assert.deepEqual(padding,['18px','18px'],'Do not guess which split touches the rail');
  return count;
}

const luminance=rgb=>rgb.map(v=>v/255)
  .map(v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4)
  .reduce((sum,c,i)=>sum+c*[.2126,.7152,.0722][i],0);

async function files(page){
  await page.setViewportSize({width:440,height:690});
  const paths=['Jetty.md','Jetty.PDF','Jetty.PDF.md','readme.MD','MyREADME.md','Walk/readme.md','Sounding.xlsx','Contrast.PNG','Route.canvas','Tides.base','Week.csv','Format.css','Plot.py','Data.JSON','File.docx','Slides.pptx','Music.m4a','Footage.mp4','Notes.txt','Measure.js','Unknown.xyz'];
  await page.evaluate(paths=>{
    const folder=name=>'<div class="nav-folder-title tree-item-self" tabindex="0" data-path="'+name+'"><div class="collapse-icon"></div><div class="nav-folder-title-content">'+name+'</div></div>';
    document.body.style.cssText='';
    document.body.className='theme-dark';
    document.body.innerHTML='<div class="workspace"><div class="nav-files-container" style="width:240px"><div class="nav-folder is-collapsed">'+folder('001 Read')+'</div><div class="nav-folder">'+folder('Walks')+'<div class="nav-folder-children">'+paths.map((name,i)=>'<div class="nav-file"><div class="tree-item-self nav-file-title" style="padding-left:'+(i%2?24:8)+'px" data-path="'+name+'"><div class="nav-file-title-content">'+name+'</div></div></div>').join('')+'</div></div></div></div>';
  },paths);
  for(const mode of ['dark','light']){
    for(const accent of ['#047857','#91a6cc','#fefa0d','#060606','#fafafa','#8a5cf5']){
      const tree=await page.evaluate(async ({mode,accent})=>{
        document.body.className='theme-'+mode;
        document.body.style.setProperty('--color-accent',accent);
        await document.fonts.ready;
        const rows=s=>[...document.querySelectorAll(s)].map(e=>{
          const r=e.getBoundingClientRect(),style=getComputedStyle(e,'::before');
          return {x:r.x,y:r.y+parseFloat(style.top),shape:style.maskImage.slice(-90)};
        });
        const nav=document.querySelector('.nav-files-container');
        const ctx=document.createElement('canvas').getContext('2d');
        ctx.fillStyle=getComputedStyle(document.querySelector('.nav-folder-title-content'),'::before').backgroundColor;
        ctx.fillRect(0,0,1,1);
        const tint=[...ctx.getImageData(0,0,1,1).data].slice(0,3);
        return {tint,folders:rows('.nav-folder-title-content'),files:rows('.nav-file-title-content'),
          scroll:nav.scrollWidth-nav.clientWidth};
      },{mode,accent});
      const img=await screen(page);
      assert.deepEqual(px(img,420,15),colors[mode]);
      assert.equal(tree.scroll,0);
      assert.notEqual(tree.folders[0].shape,tree.folders[1].shape);
      const surface=px(img,2,2),a=luminance(tree.tint),b=luminance(surface);
      assert.ok((Math.max(a,b)+.05)/(Math.min(a,b)+.05)>=3,'folder contrast '+mode+' '+accent);
      if(accent==='#8a5cf5')assert.ok(tree.tint[2]>tree.tint[0]&&tree.tint[0]>tree.tint[1],'violet tint');
      if(accent==='#047857')assert.ok(tree.tint[1]>tree.tint[2]&&tree.tint[2]>tree.tint[0],'teal tint');
      for(const f of tree.folders){
        assert.deepEqual(px(img,f.x+7,f.y+9),tree.tint,mode+' '+accent);
        for(let y=0;y<16;y++)for(let x=0;x<16;x++){
          const color=px(img,f.x+x,f.y+y);
          assert.ok(color.every((c,i)=>c>=Math.min(surface[i],tree.tint[i])-2&&c<=Math.max(surface[i],tree.tint[i])+2),'second color on folder rim');
        }
      }
      const masks=tree.files.map(f=>f.shape);
      assert.equal(masks[0],masks[2]);
      assert.equal(masks[3],masks[5]);
      assert.equal(masks[0],masks[4]);
      assert.equal(new Set(masks).size,paths.length-3);
      for(const [i,f] of tree.files.entries()){
        near(f.x,tree.folders[1].x+24,paths[i]+' icon axis');
        if(f.y+16>=img.height)continue;
        let painted=0;
        const background=px(img,2,f.y);
        for(let dy=0;dy<16;dy++)for(let dx=0;dx<16;dx++){
          if(px(img,f.x+dx,f.y+dy).some((v,j)=>Math.abs(v-background[j])>32))painted++;
        }
        assert.ok(painted>9,paths[i]+' blank symbol');
      }
    }
  }
  await page.emulateMedia({media:'print'});
  assert.equal(await page.evaluate(()=>getComputedStyle(document.body).backgroundColor),'rgb(255, 255, 255)');
  await page.emulateMedia({media:'screen',reducedMotion:'reduce'});
  assert.equal(await page.evaluate(()=>{document.body.style.setProperty('--font-text-override','serif');return getComputedStyle(document.body).fontFamily}),'serif');
}
for(const engine of [chromium,webkit]){
  const key='SKEPVOX_'+engine.name().toUpperCase();
  const browser=await engine.launch({executablePath:process.env[key]||undefined});
  try {
    const page=await browser.newPage({deviceScaleFactor:1});
    const requests=[];
    await page.route('**/*',route=>{requests.push(route.request().url());return route.abort()});
    await page.setContent(host);
    await page.addStyleTag({content:css});
    const count=await panes(page);
    await page.setContent(host);
    await page.addStyleTag({content:css});
    await documentLayout(page,bodyClasses);
    await lists(page);
    const sizeChecks=await bodySizes(page,bodyClasses);
    await navigation(page,bodyClasses);
    await files(page);
    assert.deepEqual(requests,[]);
    console.log(engine.name(),browser.version(),count+' layout frames, 6 list checks, '+sizeChecks+' text size checks, 12 tree paints, folder transitions, metadata, title and task positions, no requests');
  } finally {await browser.close()}
}
