import {nativeViews} from './native.mjs';
import {readingCues} from './reading-cues.mjs';
import {themeBrowser} from './theme-browser.mjs';
import {appearance} from './appearance.mjs';
import {settingsControls} from './settings.mjs';
import {contrast} from './contrast.mjs';
import {passages,selection,settings} from './reading.mjs';
import {frontmatter,headingSpacing} from './frontmatter.mjs';
import {viewParity,linkStates,headingInk} from './view-parity.mjs';
import {workshopTree,navigation,documentLayout,foldedStartup,inlineSpacing,graphAndDrawers,drawerBlur,quoteAccents,desktopControls} from './regressions.mjs';
import {lists,bodySizes} from './lists.mjs';
import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import {webkit,chromium} from 'playwright-core';
import {PNG} from 'pngjs';

const host=readFileSync('tests/host.html','utf8');
const css=readFileSync('theme.css','utf8');
const near=(a,b,label)=>assert.ok(Math.abs(a-b)<=1,label+' '+a+' vs '+b);
const colors={dark:[14,12,19],light:[246,241,230]};
const pixels=!process.argv.includes('--no-screenshots');
const px=(png,x,y)=>Array.from(png.data.subarray((png.width*Math.floor(y)+Math.floor(x))*4,(png.width*Math.floor(y)+Math.floor(x))*4+3));
const screen=async p=>PNG.sync.read(await p.screenshot());
const bodyClasses='is-ios is-phone is-mobile has-native-chrome is-floating-nav has-native-bar show-view-header';

async function panes(page){
  let count=0;
  await page.evaluate(()=>{
    const leaf=document.querySelector('[data-type="markdown"]');
    leaf.querySelector('.markdown-preview-view').classList.add('markdown-rendered');
    leaf.querySelector('.el-p').innerHTML='<p id="reading"></p>';
    leaf.querySelector('.markdown-source-view').classList.add('is-readable-line-width');
    leaf.insertAdjacentHTML('afterbegin','<div class="view-header"><div class="view-header-left"></div><div class="view-header-title-container"><div class="view-header-title-parent"><b class="view-header-breadcrumb">Walks</b></div><div class="view-header-title">Jetty</div></div><div class="view-actions"></div></div>');
    document.head.insertAdjacentHTML('beforeend','<style>.view-header-title-container{display:flex;flex:1 1 auto;min-width:0;justify-content:center;overflow:hidden}[data-type="markdown"] .view-actions{margin-inline-start:auto;min-width:236px;border:1px solid transparent}.view-header-breadcrumb{padding:0 4px}</style>');
  });
  // Exercise both the rail's 15px fallback and explicit preferences. The
  // reference front screen has a 13.75px body and a 21.725px line height.
  const phoneScale=11/12;
  const cases=[
    [466,678,'trailing',false,'',phoneScale,null],
    [466,678,'leading',false,'',phoneScale,15],[466,678,'trailing',false,'',phoneScale,15],
    [469,669,'leading',false,'',phoneScale,15],[469,669,'trailing',false,'',phoneScale,15],
    [951,669,'trailing',true,'',phoneScale,15],
    [393,852,'none',false,'',phoneScale],
    [466,678,'trailing',false,'',phoneScale],[951,669,'trailing',true,'',phoneScale],
    [469,669,'leading',false,'',phoneScale],[469,669,'trailing',false,'',phoneScale],
    [469,669,'leading'],[469,669,'trailing'],[469,669,'trailing',true],[469,669,'leading'],
    [466,678,'trailing'],[466,678,'leading'],[951,669,'trailing',true],
    [951,669,'trailing',true,'left'],[951,669,'trailing',false,'right'],
    [320,568,'none'],[393,852,'none'],[852,393,'none'],[469,669,'trailing',false,'',1.5],
    [469,669,'trailing',true,'',2],[320,568,'none',false,'',2]
  ];
  for(const [width,height,rail,marked=false,pinned='',scale=1,base=16] of cases){
    const id=[width,rail,marked,pinned,scale,base??'default'].join(' ');
    await page.setViewportSize({width,height});
    await page.evaluate(({rail,marked,pinned,width,scale,base,classes})=>{
      const q=s=>document.querySelector(s);
      document.body.className=classes+' theme-dark'+(rail==='none'?'':' has-'+rail+'-rail')+(width>=800?' is-fold-open':'');
      document.body.style.setProperty('--preferred-text-scale',scale);
      if(base===null)document.body.style.removeProperty('--font-text-size');
      else document.body.style.setProperty('--font-text-size',base+'px');
      if(rail==='none')document.body.classList.remove('has-native-bar');
      for(const edge of ['left','right']){
        const name='--safe-area-inset-'+edge;
        if(rail==='none'&&width===852)document.body.style.setProperty(name,'59px');
        else document.body.style.removeProperty(name);
      }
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
    },{rail,marked,pinned,width,scale,base,classes:bodyClasses});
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
          header:bounds('[data-type="empty"] .view-header-title'),root:bounds('.mod-root'),
          labels:[...document.querySelectorAll('[data-type="empty"] :is(.view-header-title, .text-button-label)')].map(n=>n.innerText),
          path:bounds('.view-header-title-parent'),
          text:['#reading','#editing','#source'].map(sel=>{
            const s=getComputedStyle(q(sel));
            const range=document.createRange();
            range.setStart(q(sel).firstChild,0);
            range.setEnd(q(sel).firstChild,10);
            return [parseFloat(s.fontSize),parseFloat(s.lineHeight),range.getBoundingClientRect().width];
          }),
          family:getComputedStyle(q('#reading')).fontFamily,
          loaded:[...document.fonts].some(f=>f.family.includes('skepvox')&&f.status==='loaded')};
      },mode);
      assert.equal(data.paper,'rgb('+colors[mode].join(', ')+')');
      assert.deepEqual(data.labels,['New Tab','New Note','New Base','New Canvas','Go To File']);
      const expected=(base??15)*scale;
      for(const [size,line] of data.text){
        assert.ok(Math.abs(size-expected)<.01,id+' reader size '+size);
        assert.ok(Math.abs(line-expected*1.58)<.02,id+' reader line height '+line);
      }
      if(expected===13.75){
        // Ten JetBrains Mono characters at 0.6em with -0.004em tracking.
        for(const [,,advance] of data.text.slice(0,2))near(advance,81.95,id+' character spacing');
      }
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
      near(data.path[0],data.read[0],id+' path at first word');
      near(data.read[1],data.live[1],id+' editing width');
      near(data.read[0],data.live[0],id+' numbered origin');
      if(rail==='leading')near(data.read[0],left+40,id+' rail reserve');
      if(rail==='none'){
        near(data.header[0]+data.header[1]/2,width/2,id+' New Tab');
        for(const [x] of data.buttons)near(x,width/2,id+' centered action');
        for(const view of ['read','live','plain','source']){
          near(data[view][0],width-data[view][2],id+' centered '+view);
        }
      }
      if(width===393)near(data.read[1],313,'portrait column');
      if(width===852){
        near(data.read[0],99,'landscape left inset');
        near(width-data.read[2],99,'landscape right inset');
      }
      near(data.read[1],data.plain[1],id+' no numbers width');
      near(data.read[0],data.plain[0],id+' start');
      near(data.read[3],data.live[3],id+' wraps');
      if(width===469)near(data.read[1],327,id+' 327px');
      if(rail!=='none'){
        assert.ok(data.numbers[0]>=left-1&&data.numbers[2]<=right+1,id+' gutter');
        const center=(left+right)/2;
        near(data.header[0]+data.header[1]/2,center,id+' header');
        assert.equal(data.buttons.length,4);
        for(const [x,h,face] of data.buttons){
          near(x,center,id+' button');
          assert.ok(h>=44&&face===h-6,id+' action size');
        }
      }
      count++;
    }
  }
  // The four desktop actions share the rail layout's fill. A note title
  // with the same words must retain the user's capitalization.
  for(const mode of ['dark','light']){
    const result=await page.evaluate(({mode,classes})=>{
      const tabs=document.createElement('div');
      tabs.innerHTML=['empty','markdown'].map(type=>'<div class="workspace-tab-header" data-type="'+type+'"><span class="workspace-tab-header-inner-title">New tab</span></div>').join('');
      document.querySelector('.mod-root').append(tabs);
      const fills=['',classes+' has-trailing-rail'].map(s=>{
        document.body.className='theme-'+mode+' '+s;
        return [...document.querySelectorAll('.empty-state-action')].map(e=>getComputedStyle(e).backgroundColor);
      });
      const titles=[...tabs.querySelectorAll('span')].map(n=>n.innerText);
      tabs.remove();
      return {fills,titles};
    },{mode,classes:bodyClasses});
    assert.deepEqual(result.titles,['New Tab','New tab']);
    for(const fills of result.fills)assert.deepEqual(fills,Array(4).fill(mode==='dark'?'rgb(49, 43, 65)':'rgb(207, 206, 201)'));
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
    let reference;
    for(const accent of ['#047857','#91a6cc','#fefa0d','#060606','#fafafa','#8a5cf5']){
      const tree=await page.evaluate(async ({mode,accent})=>{
        document.body.className='theme-'+mode;
        document.body.style.setProperty('--color-accent',accent);
        await document.fonts.ready;
        const rows=s=>[...document.querySelectorAll(s)].map(e=>{
          const r=e.getBoundingClientRect(),style=getComputedStyle(e,'::before');
          return {x:r.x,y:r.y+parseFloat(style.top),ink:style.backgroundColor,label:getComputedStyle(e).color,shape:style.maskImage.slice(-90)};
        });
        const nav=document.querySelector('.nav-files-container');
        const ctx=document.createElement('canvas').getContext('2d');
        const rgb=color=>{
          ctx.fillStyle=color;
          ctx.fillRect(0,0,1,1);
          return [...ctx.getImageData(0,0,1,1).data].slice(0,3);
        };
        const surface=rgb(getComputedStyle(nav).backgroundColor);
        const tint=rgb(getComputedStyle(document.querySelector('.nav-folder-title-content'),'::before').backgroundColor);
        const tag=document.createElement('div');
        tag.className='markdown-rendered';
        document.body.append(tag);
        const paint=prop=>{
          tag.style.color='var(--tag-'+prop+')';
          return rgb(getComputedStyle(tag).color);
        };
        const [ink,fill,hover]=['color','background','background-hover'].map(paint);
        tag.style.color='';
        tag.innerHTML='<a class="tag" style="background:var(--tag-background)"></a>'+
          '<a class="internal-link" style="color:var(--link-color);text-decoration-line:var(--link-decoration)"></a>'+
          '<a class="internal-link is-unresolved" style="color:var(--link-unresolved-color)"></a>'+
          '<div class="workspace-leaf-content" data-type="backlink"><span class="search-result-file-matched-text"></span></div>'+
          '<div class="workspace-leaf-content" data-type="outline"><div class="tree-item-self is-active"></div></div>';
        const style=selector=>getComputedStyle(tag.querySelector(selector));
        const wash=style('.tag').backgroundColor;
        const active=document.querySelector('.nav-file-title');
        active.classList.add('is-active');
        const rowWash=getComputedStyle(active,'::after').backgroundColor,outlineWash=style('.tree-item-self').backgroundColor;
        const match=style('.search-result-file-matched-text');
        const marker=[match.color,match.backgroundColor].map(rgb);
        active.classList.remove('is-active');
        const resolved=style('.internal-link'),missing=style('.is-unresolved');
        const links=[resolved.color,missing.color,resolved.textDecorationLine,missing.textDecorationLine,missing.textDecorationStyle];
        const color=name=>{
          tag.style.color='var(--'+name+')';
          return getComputedStyle(tag).color;
        };
        const graphInk=color("sk-cool"),graph=['graph-node','graph-node-unresolved'].map(color);
        const expected=['sk-link','text-muted'].map(color);
        const controls=['interactive-accent','interactive-accent-hover','text-on-accent','checkbox-color','text-selection','graph-node-focused','icon-color-active','sk-tree-selected','sk-signal','caret-color'].map(color);
        tag.remove();
        return {graphInk,surface,tint,ink,fill,hover,links,wash,rowWash,outlineWash,controls,marker,graph,expected,folders:rows('.nav-folder-title-content'),files:rows('.nav-file-title-content'),
          scroll:nav.scrollWidth-nav.clientWidth};
      },{mode,accent});
      const img=pixels?await screen(page):null;
      if(img)assert.deepEqual(px(img,420,15),colors[mode]);
      assert.equal(tree.scroll,0);
      assert.deepEqual(tree.graph,[tree.graphInk,tree.expected[1]],'existing and missing graph nodes');
      assert.notEqual(tree.folders[0].shape,tree.folders[1].shape);
      const {surface}=tree,a=luminance(tree.tint),b=luminance(surface);
      assert.deepEqual(surface,mode==='dark'?[19,16,25]:[239,233,218],'Files background');
      if(img)assert.deepEqual(px(img,2,2),surface);
      assert.deepEqual(tree.tint,colors[mode==='dark'?'light':'dark'],'folder fill matches the opposite page');
      assert.ok((Math.max(a,b)+.05)/(Math.min(a,b)+.05)>=3,'folder contrast '+mode+' '+accent);
      if(!reference)reference=tree;
      assert.deepEqual(tree,reference,'changing the user accent changed '+mode+' UI colors');
      for(const icon of tree.folders)assert.equal(icon.ink,tree.folders[0].ink,'open and closed folder fill');
      for(const icon of tree.files){
        assert.equal(icon.ink,icon.label,'file icon must follow its label');
        assert.equal(icon.ink,tree.controls[0],'file icons and primary controls share the same ink');
      }
      assert.equal(tree.rowWash,tree.outlineWash,'matching current rows');
      assert.notEqual(tree.rowWash,tree.wash,'tags have their own wash');
      const [label,mark]=tree.marker.map(luminance);
      assert.ok((Math.max(label,mark)+.05)/(Math.min(label,mark)+.05)>=4.5,'backlink contrast');
      assert.ok(Math.abs(mark-b)>Math.abs(luminance(tree.fill)-b),'backlink stronger than tag');
      assert.deepEqual(tree.links.slice(0,2),tree.expected,'resolved and missing note colors');
      assert.notEqual(tree.links[0],tree.links[1]);
      assert.deepEqual(tree.links.slice(2),['underline','underline','dotted']);
      for(const fill of [tree.fill,tree.hover]){
        const x=luminance(tree.ink),y=luminance(fill);
        assert.ok((Math.max(x,y)+.05)/(Math.min(x,y)+.05)>=4.5,'tag contrast '+mode+' '+accent);
      }
      assert.deepEqual(tree.fill,mode==='dark'?[34,30,45]:[228,225,217],'fixed tag wash');
      if(img)for(const f of tree.folders){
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
        if(!img||f.y+16>=img.height)continue;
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
    await foldedStartup(page,bodyClasses);
    await page.setContent(host);
    await page.addStyleTag({content:css});
    const quotes=await quoteAccents(page,bodyClasses);
    await page.setContent(host);
    await page.addStyleTag({content:css});
    await documentLayout(page,bodyClasses);
    await page.setContent(host);
    await page.addStyleTag({content:css});
    await frontmatter(page,bodyClasses);
    const listChecks=await lists(page,pixels);
    const sizeChecks=await bodySizes(page,bodyClasses);
    await inlineSpacing(page,bodyClasses);
    await navigation(page,bodyClasses,pixels);
    await workshopTree(page,bodyClasses);
    await files(page);
    await graphAndDrawers(page,bodyClasses,pixels);
    await drawerBlur(page,bodyClasses);
    await desktopControls(page);
    await headingSpacing(page,bodyClasses);
    await viewParity(page,bodyClasses);
    await linkStates(page);
    await headingInk(page,bodyClasses,pixels);
    await page.setContent(host);
    await page.addStyleTag({content:css});
    await passages(page,bodyClasses);
    await selection(page,bodyClasses,pixels);
    await settings(page,bodyClasses);
    await page.setContent(host);
    await page.addStyleTag({content:css});
    await contrast(page,pixels);
    await settingsControls(page,css);
    const appearanceChecks=await appearance(page,css);
    console.log(engine.name(),appearanceChecks+' Appearance layouts');
    const themes=await themeBrowser(page,css,bodyClasses,pixels);
    await nativeViews(page,css,bodyClasses);
    await readingCues(page,css,bodyClasses);
    assert.deepEqual(requests,[]);
    console.log(engine.name(),browser.version(),pixels?'including pixel checks':'without screenshots',count+' layout frames, '+listChecks+' list checks, '+sizeChecks+' text size checks, 12 tree palettes, 4 Workshop layouts, '+quotes+' quote accent checks, folder transitions, metadata, tag gaps, highlights, title and task positions, graph and drawer geometry, desktop controls, Bases, embeds, quote continuations, moving tree ticks, settings, '+themes+' phone theme browser transitions, no requests');
  } finally {await browser.close()}
}
