import assert from 'node:assert/strict';

// Condensed host DOM for the two different render paths. Only the editor
// wraps a quoted block widget in buffers. Native embeds keep their own UI.
export async function nativeViews(page, css, phoneClasses) {
  const quoted='<div class="el-blockquote"><blockquote><p>One</p><blockquote><p>Two</p><blockquote><p>Three</p></blockquote></blockquote></blockquote></div>';
  const passage=html=>`<div class="internal-embed markdown-embed inline-embed is-loaded" data-type="block">
    <div class="markdown-embed-content"><div class="markdown-preview-view markdown-rendered">
      <div class="markdown-preview-sizer" style="min-height:160px">${html}</div>
    </div></div><div class="markdown-embed-link"></div></div>`;
  const first=passage('<div class="el-p"><p>A lantern swung above the steps. Its reflection broke into three gold lines on the water.</p></div>');
  const nested=passage(quoted);
  const note='<div class="markdown-reading-view"><div class="markdown-rendered">'+first+nested+'</div></div>'+
    '<div class="markdown-source-view is-live-preview mod-cm6"><div class="cm-content">'+first+nested+
    '<div class="cm-line HyperMD-quote"><span class="cm-formatting-quote cm-formatting-quote-1"></span><span class="cm-widgetBuffer"></span>'+nested+'<span class="cm-widgetBuffer"></span></div></div></div>';
  await page.setContent(`<style>
    * { box-sizing:border-box }
    body { --font-preferred-size:16px; margin:0; font:16px/1.62 var(--font-text-theme) }
    p,blockquote { margin:0 }
    .inline-embed { position:relative; border-inline-start:2px solid gray }
    .markdown-embed-link {position:absolute; inset-inline-end:4px;top:4px;width:24px;height:24px}
    .empty-state-hotkey,.other { border-radius:var(--hotkey-radius,26px) }
    .bases-header { padding-inline-start:8px; border-bottom:1px solid gray }
    :is(.bases-embed,.block-language-base) > .bases-header { padding-inline-start:2px }
    .bases-view.is-grouped[data-view-type="list"] { padding-inline:16px }
    .bases-view[data-view-type="cards"],.bases-kanban-container { padding:var(--size-4-3,12px) }
    .bases-kanban-column { border-radius:var(--bases-kanban-column-radius) }
    .bases-kanban-card { border-radius:var(--bases-kanban-card-radius) }
    .bases-cards-item { border-radius:var(--bases-cards-radius) }
    .bases-kanban-column-create { opacity:0 }
    .text-icon-button,.bases-kanban-column-create { display:inline-block; height:26px }
  </style><div class="workspace-leaf-content" data-type="markdown">${note}
    <div class="internal-embed bases-embed inline-embed is-loaded">Table</div></div>
    <div class="empty-state-action"><span class="empty-state-hotkey">Open</span></div><span class="other"></span>
    <div class="view-content">
    <div class="bases-header"><div class="bases-toolbar"><div class="bases-toolbar-item bases-toolbar-views-menu"><span class="text-icon-button">View</span></div></div></div>
    <div class="bases-view is-grouped" data-view-type="list">
      <div class="bases-list-group"><div class="bases-group-heading">Status</div></div>
      <div class="bases-kanban-container"><div class="bases-kanban-column"><div class="bases-kanban-column-header"><span class="bases-kanban-column-create">+</span></div>
        <div class="bases-kanban-card" tabindex="0"></div>
        <div class="bases-kanban-column-footer"><span class="text-icon-button">New</span></div></div></div>
      <div class="bases-cards-item"></div></div></div>`);
  await page.addStyleTag({content:css});
  for(const [width,mobile] of [[670,false],[393,true],[392,true],[867,true]]){
    await page.setViewportSize({width,height:1100});
    for(const scheme of ['light','dark']){
      const cls='theme-'+scheme+(mobile?' '+phoneClasses:'');
      const result=await page.evaluate(async cls=>{
        document.body.className=cls;
        await document.fonts.ready;
        const q=s=>document.querySelector(s), style=(s,p)=>getComputedStyle(q(s),p);
        const rect=e=>e.getBoundingClientRect(), radius=s=>parseFloat(style(s).borderTopLeftRadius);
        const guides=[...document.querySelectorAll('.markdown-embed')].map(e=>{
          const g=getComputedStyle(e,'::before'),x=rect(e).x;
          const quotes=[...e.querySelectorAll('blockquote')].map(b=>{
            const mark=getComputedStyle(b,'::after');
            return [rect(b.querySelector('p')).x-x,mark.backgroundImage.includes('gradient')];
          });
          const link=rect(e.querySelector('.markdown-embed-link')),r=new Range();
          r.selectNodeContents(e.querySelector('p'));
          const hit=[...r.getClientRects()].some(t=>t.y<link.bottom&&t.bottom>link.y&&t.right>link.x);
          const sizer=e.querySelector('.markdown-preview-sizer');
          const height=getComputedStyle(sizer).minHeight;
          e.dataset.type='heading';
          const section=getComputedStyle(sizer).minHeight;
          e.dataset.type='block';
          return [parseFloat(g.insetInlineStart),parseFloat(g.borderInlineStartWidth),g.backgroundImage,quotes,hit,height,section];
        });
        const group=q('.bases-view'), positions=[];
        for(const dir of ['ltr','rtl']){
          document.body.dir=dir;
          const start=dir==='rtl'?'right':'left';
          for(const [type,first] of [['list','.bases-group-heading'],['kanban','.bases-kanban-column'],['cards','.bases-cards-item']]){
            group.dataset.viewType=type;
            positions.push(rect(q('.bases-toolbar .text-icon-button'))[start]-rect(q(first))[start]);
          }
        }
        group.dataset.viewType='list';
        document.body.dir='ltr';
        const divider=style('.bases-header').borderBottomColor;
        const listGap=style('.bases-header').paddingBlockEnd;
        group.classList.remove('is-grouped');
        const plain=style('.bases-header').paddingInlineStart;
        const dividers=['list','kanban','table','cards'].map(type=>{
          group.dataset.viewType=type;
          const header=style('.bases-header');
          const standalone=[header.borderBottomColor,header.paddingInlineStart,header.paddingBlockEnd];
          const embedded=['bases-embed','block-language-base'].map(host=>{
            group.parentElement.className=host;
            return header.paddingInlineStart;
          });
          group.parentElement.className='view-content';
          return [...standalone,...embedded];
        });
        group.dataset.viewType='list';
        group.classList.add('is-grouped');
        const widget=q('.cm-line .markdown-embed'),display=()=>getComputedStyle(widget).display;
        const inactive=display();
        q('.cm-line').classList.add('cm-active');
        const active=display();
        q('.cm-line').classList.remove('cm-active');
        return {guides,positions,divider,plain,listGap,dividers,inactive,active,base:style('.bases-embed','::before').content,
          corners:['.bases-kanban-column','.bases-kanban-card','.bases-cards-item','.bases-kanban-column-footer .text-icon-button','.empty-state-hotkey','.other'].map(radius),
          sizes:[...document.querySelectorAll('.text-icon-button,.bases-kanban-column-create')].map(e=>rect(e).height),
          plus:style('.bases-kanban-column-create').opacity};
      },cls);
      const label=cls+' '+width;
      assert.deepEqual(result.positions,[0,0,0,0,0,0],label);
      assert.equal(result.divider,'rgba(0, 0, 0, 0)');
      assert.equal(result.plain,'8px');
      const line='rgb(128, 128, 128)';
      const spaced=[line,'8px','6px'];
      assert.equal(result.listGap,'6px');
      assert.deepEqual(result.dividers,[
        [...spaced,'2px','2px'],[result.divider,'12px','0px','2px','2px'],
        [...spaced,'0px','0px'],[line,'12px','0px','2px','2px']
      ]);
      assert.equal(result.base,'none');
      assert.equal(result.inactive,'inline-block');
      assert.equal(result.active,'block');
      for(const [x,w,bg,levels,hit,height,section] of result.guides){
        assert.deepEqual([x,w,bg,hit,height,section],[7,2,'none',false,'0px','160px'],label);
        if(levels.length)assert.deepEqual(levels,[[48,true],[72,true],[96,true]],label);
      }
      const r=mobile?12:8;
      assert.deepEqual(result.corners,[r+8,r,r,r,r/2,26],label);
      assert.equal(result.plus,mobile?'1':'0',label);
      for(const size of result.sizes)assert.equal(size,mobile?44:26,label);
    }
  }
  await railPath(page,css,phoneClasses);
  await lastBase(page,phoneClasses);
}

// Mobile adds half a screen of end padding. An embedded Base is followed
// by the footer in Reading and, with a final newline, an empty editor line.
async function lastBase(page,phoneClasses) {
  for(const [width,height] of [[466,678],[951,669],[393,852]]){
    await page.setViewportSize({width,height});
    const floating=width===393;
    const cls=(floating?phoneClasses.replace('has-native-bar',''):phoneClasses+' has-trailing-rail')+' theme-dark';
    for(const live of [false,true]){
      const m=await page.evaluate(({cls,live,floating})=>{
        document.body.className=cls;
        const view=document.querySelector('.view-content');
        view.parentElement.dataset.type='markdown';
        view.parentElement.style.setProperty('--view-bottom-spacing','86px');
        view.parentElement.style.setProperty('--file-margins-x','18px');
        const tag=live?'div':'span';
        const base='<'+tag+' class="bases-embed" style="display:block;height:445px"><'+tag+' class="bases-header">All records</'+tag+'></'+tag+'>';
        view.innerHTML=live
          ? '<div class="markdown-source-view mod-cm6 is-live-preview"><div class="cm-editor"><div class="cm-scroller"><div class="cm-content"></div></div></div></div>'
          : '<div class="markdown-reading-view"><div class="markdown-preview-view"><div class="markdown-preview-sizer"></div></div></div>';
        const scroller=view.querySelector('.cm-scroller,.markdown-preview-view'),body=scroller.firstElementChild;
        scroller.style.height='622px';
        body.style.paddingBottom='311px';
        body.innerHTML='<div style="height:191px"></div>'+(live
          ? base+'<div class="cm-line HyperMD-empty-line"></div>'
          : '<div class="el-p"><p>'+base+'</p></div><div class="mod-footer"></div>');
        const bounds=e=>e.getBoundingClientRect(), embed=body.querySelector('.bases-embed');
        if(floating){
          // Native expansion on both sides puts the selector behind the line numbers.
          embed.style.width='var(--bases-embed-width,calc(100% + 36px))';
          embed.style.transform='var(--bases-embed-transform,translateX(-18px))';
        }
        scroller.scrollTop=220;
        const clipped=bounds(embed).top<bounds(scroller).top ||
          bounds(embed).bottom>bounds(scroller).bottom-(floating?77:0);
        const text=bounds(body.firstElementChild);
        const gutterClear=!floating || (bounds(embed).left===text.left && bounds(embed).right===text.right+18);
        const gap=()=>getComputedStyle(body).paddingBottom;
        const end=gap();
        const following=document.createElement('div');
        following.className=live?'cm-line':'el-p';
        following.textContent='Following paragraph';
        body.insertBefore(following,body.lastElementChild);
        const followed=gap();
        following.remove();
        return {clipped,gutterClear,end,followed,restored:gap()};
      },{cls,live,floating});
      const end=floating?'86px':'24px';
      assert.deepEqual(m,{clipped:false,gutterClear:true,end,followed:'311px',restored:end},'Trailing Base at '+width+' live='+live);
      if(!live){
        // A preceding paragraph keeps :has(> .el-p) true throughout. Exercise
        // repeated edits with and without Obsidian's optional footer.
        const gaps=await page.evaluate(()=>{
          const sizer=document.querySelector('.markdown-preview-sizer');
          sizer.firstElementChild.className='el-p';
          const footer=sizer.querySelector('.mod-footer'),values=[];
          const gap=()=>values.push(getComputedStyle(sizer).paddingBottom);
          for(const tail of [footer,null]){
            if(!tail)footer.remove();
            gap();
            for(const kind of ['el-p','el-h2','el-p']){
              const block=document.createElement('div');
              block.className=kind;
              block.innerHTML=kind==='el-p'?'<p>Following text</p>':'<h2>Next</h2>';
              sizer.insertBefore(block,tail);
              gap();
              block.remove();
              gap();
            }
          }
          return values;
        });
        const cycle=[end,'311px',end,'311px',end,'311px',end];
        assert.deepEqual(gaps,[...cycle,...cycle],'Reading after a Base at '+width);
      }
    }
  }
}

// The fixed path can cover a toolbar even when the controls measure 44px.
// Test the hit area at rest and an embedded table crossing the path.
async function railPath(page,css,phoneClasses) {
  await page.setContent(`<style>
    body {margin:0; --native-header-top:24px; --view-header-height:44px; --safe-area-inset-top:0px; --preferred-text-scale:1}
    .workspace-leaf-content {display:flex; flex-direction:column; height:100vh}
    .view-header {position:fixed; top:12px; width:100%; height:44px; z-index:1}
    .view-content {overflow:hidden; flex:1}
    [data-type=bases] > .view-content {margin-top:52px}
    [data-type=markdown] > .view-content {mask-image:linear-gradient(#0004,#000 56px)}
    .cm-scroller,.markdown-preview-view {height:300px; overflow:auto}
    .bases-header {height:44px; margin-top:2px}
  </style><div class="workspace-split mod-root"><div class="workspace-tabs">
    <div class="workspace-leaf mod-active"><div class="workspace-leaf-content" data-type="bases">
      <div class="view-header">Station log</div><div class="view-content"></div>
    </div></div></div></div>`);
  await page.addStyleTag({content:css});
  for(const [width,rail] of [[951,'trailing'],[466,'trailing'],[469,'leading']]){
    await page.setViewportSize({width,height:669});
    const result=await page.evaluate(classes=>{
      document.body.className=classes;
      const leaf=document.querySelector('.workspace-leaf-content'),view=leaf.querySelector('.view-content');
      const toolbar='<div class="bases-header">All records</div>';
      leaf.dataset.type='bases';
      view.innerHTML=toolbar;
      const top=view.firstElementChild.getBoundingClientRect().top;
      const hits=Array.from({length:44},(_,i)=>document.elementFromPoint(50,top+i+0.5)===view.firstElementChild);
      leaf.dataset.type='markdown';
      const table='<div style="height:190px"></div>'+toolbar+'<div style="height:700px"></div>';
      const clean=[];
      for(const live of [false,true]){
        view.innerHTML=live
          ? '<div class="markdown-source-view mod-cm6"><div class="cm-editor"><div class="cm-scroller">'+table+'</div></div></div>'
          : '<div class="markdown-reading-view"><div class="markdown-preview-view">'+table+'</div></div>';
        const scroller=view.querySelector('.cm-scroller,.markdown-preview-view');
        scroller.scrollTop=220;
        const path=leaf.querySelector('.view-header').getBoundingClientRect();
        clean.push(scroller.scrollTop===220 && scroller.getBoundingClientRect().top>=path.bottom &&
          !document.elementsFromPoint(50,34).some(e=>view.contains(e)));
      }
      return [hits.filter(Boolean).length,...clean];
    },phoneClasses+' theme-dark has-'+rail+'-rail');
    assert.deepEqual(result,[44,true,true],'File path overlap at '+width);
  }
}
