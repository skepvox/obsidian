import assert from 'node:assert/strict';

// The host also keeps a hidden select for measuring each visible picker.
const picker=(options,width)=>`<select class="dropdown" style="--dropdown-fitted-width:${width}px">${options}</select>
  <select class="dropdown is-measuring" aria-hidden="true" tabindex="-1"></select>`;
const icon='<div class="clickable-icon extra-setting-button"><svg width="16" height="16"></svg></div>';
const row=(id,name,description,controls,kind='')=>`<div id="${id}" class="setting-item ${kind}">
  <div class="setting-item-info"><div class="setting-item-name">${name}</div><div class="setting-item-description">${description}</div></div>
  <div class="setting-item-control">${controls}</div></div>`;
const disclosure=(value,warning=false)=>`<div class="setting-item-value">${value}</div>
  ${warning?'<div class="setting-item-status mod-warning"></div>':''}<div class="setting-item-chevron"></div>`;

export function appearancePane(phone) {
  return `<div class="setting-tab-screen"><div class="setting-screen-title"><div class="setting-page-title">Appearance</div></div>
  <div class="vertical-tab-content"><div class="setting-group"><div class="setting-items">
    ${row('scheme','Base color scheme',"Choose Obsidian's default color scheme.",picker('<option value="obsidian">Dark</option><option value="moonstone">Light</option>',75))}
    ${row('accent','Accent color','Choose the accent color used throughout the app.',icon+'<input type="color" value="#91a6cc">','mod-toggle')}
    ${row('themes','Themes','Manage installed themes and browse community themes.',(phone?'':icon)+picker('<option>skepvox</option>',96)+'<button>Manage</button>')}
    ${row('updates','Current community themes','You currently have 2 themes installed.','<button>Check for updates</button>')}
    ${row('snippets','CSS snippets',"Manage your collection of CSS files for tweaking the app's appearance.",disclosure('0 enabled'),'mod-navigable')}
  </div></div>
  <div class="setting-group"><div class="setting-item setting-item-heading"><div class="setting-item-name">Font</div></div><div class="setting-items">
    ${row('font','Interface font','Set base font for all of Obsidian.',disclosure('Skepvox JetBrains Mono',true),'mod-navigable')}
    ${row('size','Font size','Font size in pixels that affects editing and reading views.',icon+'<span class="stepper-value">16</span><div class="stepper"><button class="stepper-button">−</button><button class="stepper-button">+</button></div>','mod-stepper')}
    ${row('quick','Quick font size adjustment','Adjust the font size using the trackpad pinch-zoom gesture.','<label class="checkbox-container" tabindex="0"></label>','mod-toggle')}
  </div></div>
  ${phone?'':'<div class="setting-group"><div class="setting-items">'+row('custom','Custom app icon','Choose a custom icon for the app.',icon+'<button>Choose</button>')+'</div></div>'}</div></div>`;
}

const host=`<!doctype html><style>
  * {box-sizing:border-box}
  body {margin:0;font:var(--font-ui-small)/1.36 var(--font-interface-theme)}
  .vertical-tab-content {container-type:inline-size}
  .is-native-sheet .vertical-tab-content {padding-inline:16px max(16px,var(--safe-area-inset-right))}
  .vertical-tab-nav-item {display:flex}
  .vertical-tab-nav-item-icon {display:flex;align-items:center;margin-inline-end:8px;flex:none}
  .vertical-tab-nav-item-title {white-space:pre;overflow:hidden}
  .setting-item {display:flex;padding-inline:20px}
  .setting-item-info,.setting-item-value {min-width:0}
  .setting-item-value {white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
  .setting-item-control {display:flex;align-items:center;flex:1 1 auto}
  .clickable-icon {display:flex;align-items:center;justify-content:center}
  .setting-item-chevron,.setting-item-status {width:16px;height:16px}
  button,select {appearance:none;font:inherit;height:var(--input-height);border:0;white-space:nowrap;border-radius:var(--button-radius)}
  select.is-measuring {position:absolute;visibility:hidden}
  .stepper {display:flex;height:var(--stepper-height,26px)}
  .stepper-button {width:var(--stepper-button-width,47px);height:100%;padding:0;border-radius:0;
    color:var(--text-normal);background-color:var(--stepper-background)}
  .stepper-button:first-child {border-start-start-radius:var(--stepper-radius)}
  .stepper-button:last-child {border-start-end-radius:var(--stepper-radius)}
  .stepper .stepper-button:focus-visible {box-shadow:inset 0 0 0 3px var(--background-modifier-border-focus)}
  .checkbox-container {width:44px;height:20px}
  .community-modal-info {display:flex;flex-direction:column;padding-inline:32px}
  .is-mobile .community-modal-info {padding-inline:0}
  .is-mobile .community-modal-readme {padding:20px}
  @container (width <= 400px) {
    .setting-item:not(.mod-navigable,.mod-toggle,.mod-stepper) {flex-direction:column}
    .setting-item-control,.setting-item-control > button,.setting-item-control select {width:100%}
  }
  </style><body><main class="modal mod-settings mod-sidebar-layout"></main></body>`;

export async function appearance(page,css) {
  await page.setContent(host);
  await page.addStyleTag({content:css});
  await sidebar(page);
  await page.keyboard.press('Tab');
  let count=0;
  // The native sheet uses its own viewport. Only the folded sheet reserves
  // space inside it for the trailing rail.
  const duoSheets={
    450:{height:670,right:76,field:318},
    653:{height:661,right:0,field:581}
  };
  for(const phone of [false,true]) {
    // Desktop dimensions are pane widths after the sidebar and margins.
    for(const width of phone?[320,393,450,653,852]:[361,455,529,596,685]) {
      const sheet=duoSheets[width];
      const scales=sheet?[11/12]:width===320?[1,1.5,2]:[1,1.5];
      await page.setViewportSize({width,height:sheet?.height??900});
      for(const mode of ['light','dark']) for(const scale of scales) {
        const issues=await page.evaluate(async ({phone,mode,scale,pane,sheet})=>{
          const q=s=>document.querySelector(s),box=e=>e.getBoundingClientRect(),style=e=>getComputedStyle(e);
          document.body.className='theme-'+mode+(phone?' is-mobile is-phone is-ios':' mod-macos');
          if(sheet){
            document.body.classList.add('is-native-sheet','has-trailing-rail');
            if(!sheet.right)document.body.classList.add('is-fold-open');
            document.body.style.setProperty('--safe-area-inset-right',sheet.right+'px');
          }else document.body.style.removeProperty('--safe-area-inset-right');
          document.body.style.setProperty('--preferred-text-scale',scale);
          document.body.style.setProperty('--font-ui-small',(phone?12:13)*scale+'px');
          q('main').innerHTML=pane+'<div class="setting-tab-screen"><div class="setting-screen-title"><div class="setting-page-title">Editor</div></div><div class="vertical-tab-content"><div class="setting-item-control"><button id="other">Manage</button></div></div></div>';
          q('#scheme select').selectedIndex=mode==='light'?1:0;
          if(scale>1){
            q('#themes button').textContent='Gerenciar';
            q('#updates .setting-item-control').innerHTML='<button>Ver atualizações</button><button>Atualizar todos os temas</button>';
          }
          await document.fonts.ready;
          const fail=[],min=phone?44:32;
          for(const picker of document.querySelectorAll('select:not(.is-measuring)')){
            if(style(picker).getPropertyValue('--dropdown-icon-background').trim()!=='transparent')fail.push('picker disc');
          }
          if(phone&&innerWidth===320&&scale>1){
            if(parseFloat(style(q('.setting-page-title')).fontSize)!==14*scale)fail.push('title fallback');
            const value=q('#font .setting-item-value');
            if(box(value).width<140||box(value).height>220||box(value).top<box(q('#font .setting-item-info')).bottom)
              fail.push('font and warning');
            if(box(q('#size .setting-item-control')).top<box(q('#size .setting-item-info')).bottom)fail.push('stack stepper');
          }
          if(q('.setting-item-heading .setting-item-name').innerText!=='Font')fail.push('font heading');
          if(q('.setting-page-title').innerText!=='Appearance'||
             q('.setting-tab-screen:last-child .setting-page-title').innerText!=='Editor')fail.push('screen title');
          const manage=q('#themes button'),range=document.createRange();
          range.selectNodeContents(manage);
          if(range.getClientRects().length!==1)fail.push('split action');
          if(style(q('#other')).getPropertyValue('--sk-appearance-primary'))fail.push('other pane');
          for(const e of document.querySelectorAll('.setting-items :is(button:not(.stepper-button),select:not(.is-measuring))')){
            if(parseFloat(style(e).borderRadius)!==(phone?12:8)||box(e).height<min-0.5)fail.push('command '+e.closest('.setting-item').id);
          }
          const step=q('.stepper'),[minus,plus]=step.children;
          const number=box(q('.stepper-value')),reset=box(q('#size svg'));
          if(Math.abs((number.left-reset.right)-(box(step).left-number.right))>1)fail.push('number centering');
          if(box(step).height<min||box(minus).width<min||box(plus).width<min||
             parseFloat(style(minus).borderTopLeftRadius)!==box(step).height/2||
             parseFloat(style(plus).borderTopRightRadius)!==box(step).height/2||
             box(minus).right!==box(plus).left)fail.push('stepper');
          const wash=mode==='light'?'rgb(209, 206, 197)':'rgb(50, 44, 64)';
          const rest=mode==='light'?'rgb(242, 236, 224)':'rgb(19, 16, 25)';
          const toggle=q('#quick .checkbox-container');
          toggle.focus({preventScroll:true});
          if(style(q('#quick')).backgroundColor!==wash||style(toggle).outlineStyle!=='solid'||style(toggle).outlineOffset!=='2px')fail.push('switch focus');
          toggle.blur();
          if(style(q('#quick')).backgroundColor===wash)fail.push('switch blur');
          for(const button of [minus,plus]){
            const before=box(button);
            button.focus({preventScroll:true});
            const s=style(button);
            if(!button.matches(':focus-visible')||s.boxShadow!=='none'||s.outlineStyle!=='solid'||s.outlineOffset!=='-2px'||
               s.backgroundColor!==wash||style(button===minus?plus:minus).backgroundColor!==rest)fail.push('stepper focus');
            if(box(button).width!==before.width||box(button).height!==before.height)fail.push('stepper resize');
            button.blur();
          }
          minus.setAttribute('aria-disabled','true');
          minus.focus({preventScroll:true});
          if(style(minus).outlineWidth!=='2px'||style(minus).backgroundColor===wash)fail.push('bound stepper');
          minus.blur();
          minus.removeAttribute('aria-disabled');
          const update=q('#updates button'),idle=style(update).boxShadow;
          update.setAttribute('aria-disabled','true');
          const disabled=style(update).boxShadow;
          if(disabled===idle)fail.push('disabled edge');
          update.classList.add('mobile-tap');
          if(style(update).boxShadow!==disabled)fail.push('disabled press');
          update.removeAttribute('aria-disabled');
          update.classList.remove('mobile-tap');
          for(const group of document.querySelectorAll('.setting-items .setting-item-control')){
            const info=box(group.previousElementSibling),r=box(group),row=box(group.parentElement);
            if(r.top<info.bottom-1&&r.left<info.right+7)fail.push('label '+group.parentElement.id);
            let prev;
            for(const el of group.children){
              if(el.classList.contains('is-measuring'))continue;
              const b=box(el);
              if(b.left<row.left+19||b.right>row.right-19||el.scrollWidth>el.clientWidth+1)fail.push('overflow '+group.parentElement.id);
              if(prev&&b.top<prev.bottom-1&&b.left<prev.right-1)fail.push('overlap '+group.parentElement.id);
              prev=b;
            }
          }
          if(!phone&&scale===1) {
            const picker=box(q('#themes select')),update=box(q('#updates button'));
            for(const el of [q('#scheme select'),q('#themes select'),manage,step,q('#custom button')]){
              if(box(el).width!==104)fail.push('column width '+el.tagName);
            }
            if(update.width!==216||update.left!==picker.left||update.right!==box(manage).right)fail.push('two columns');
          }
          if(phone&&scale<=1) {
            const scheme=box(q('#scheme select')),update=box(q('#updates button')),picker=box(q('#themes select'));
            if(Math.abs(update.width-(sheet?.field??innerWidth-40))>1||update.x!==scheme.x||update.width!==scheme.width)fail.push('full width');
            if(picker.left!==scheme.left||box(manage).right!==scheme.right)fail.push('picker edges');
            if(innerWidth>=393&&(picker.y!==box(manage).y||Math.abs(box(manage).left-picker.right-8)>0.5))fail.push('picker pair');
            if(sheet&&(scheme.left!==36||box(minus).width!==47||box(plus).width!==47))fail.push('Duo geometry');
          }
          return fail;
        },{phone,mode,scale,pane:appearancePane(phone),sheet});
        assert.deepEqual(issues,[],[phone?'phone':'desktop',width,mode,scale,issues].join(' '));
        count++;
      }
    }
  }
  await appearanceColors(page);
  await themeActions(page);
  return count;
}

// The desktop browser opens a modal. The phone pushes a Settings page.
// Both must show the current paper and the same action hierarchy.
async function themeActions(page) {
  await page.setViewportSize({width:760,height:700});
  await page.mouse.move(750,680);
  for(const mode of ['dark','light']){
    let desktop;
    for(const [phone,width] of [[false,640],[false,280],[true,361]]){
      const label=[mode,phone?'phone':'desktop',width].join(' ');
      const result=await page.evaluate(async ({mode,phone,width})=>{
        const body=document.body;
        body.className='theme-'+mode+(phone?' is-mobile is-ios is-phone':' mod-macos');
        body.style.cssText='--font-ui-small:13px;--accent-h:120;--accent-s:100%;--accent-l:50%';
        const actions='<div class="community-modal-details"><div class="community-modal-info"><div class="community-modal-meta">'+
          '<div class="community-modal-button-container"><button>Stop using this theme</button><button>Uninstall</button></div>'+
          '<div class="community-modal-button-container"><button class="mod-cta">Install and use</button></div>'+
          '</div><div class="community-modal-readme"><span>Description</span></div></div></div>';
        body.innerHTML=phone?'<main class="modal mod-settings"><div class="setting-page mod-community-theme mod-details">'+actions+'</div></main>':
          '<main class="modal mod-community-modal mod-community-theme">'+actions+'</main>';
        const q=s=>document.querySelector(s),style=e=>getComputedStyle(e);
        q('main').style.width=width+'px';
        await document.fonts.ready;
        const rows=[...document.querySelectorAll('button')].map(b=>{
          const s=style(b),box=b.getBoundingClientRect(),parent=b.parentElement.getBoundingClientRect();
          const paint=[s.backgroundColor,s.color,s.boxShadow];
          b.classList.add('mobile-tap');
          const pressed=s.boxShadow;
          b.classList.remove('mobile-tap');
          return {paint,pressed,corners:parseFloat(s.borderRadius)===(phone?12:8),
            width:box.width,height:box.height,top:box.top,bottom:box.bottom,
            fits:b.scrollWidth<=b.clientWidth+1&&box.left>=parent.left-1&&box.right<=parent.right+1};
        });
        const paint=sel=>style(q(sel)).backgroundColor;
        const inset=q('.community-modal-button-container').getBoundingClientRect().left-q('.community-modal-readme span').getBoundingClientRect().left;
        return {rows,inset,surfaces:['.mod-community-theme','.community-modal-details','.community-modal-readme','.community-modal-meta'].map(paint)};
      },{mode,phone,width});
      const paper=mode==='dark'?'rgb(14, 12, 19)':'rgb(246, 241, 230)';
      const panel=mode==='dark'?'rgb(28, 24, 37)':'rgb(255, 253, 248)';
      assert.deepEqual(result.surfaces,[paper,paper,paper,panel],label);
      assert.equal(result.inset,0,'aligned content '+label);
      const [stop,remove,install]=result.rows;
      assert.deepEqual(result.rows.map(r=>r.width),phone?[321,321,321]:[216,104,216],label);
      for(const row of result.rows){
        assert.ok(row.fits&&row.corners,label);
        assert.equal(row.height,phone?44:32,label);
        assert.notEqual(row.pressed,row.paint[2],'press '+label);
      }
      if(phone||width<400)assert.equal(remove.top-stop.bottom,8,label);
      else assert.equal(remove.top,stop.top,label);
      assert.equal(remove.paint[0],'rgba(0, 0, 0, 0)',label);
      assert.notEqual(stop.paint[0],remove.paint[0],label);
      assert.match(stop.paint[2],/1px.*inset|inset.*1px/,label);
      assert.equal(remove.paint[2],stop.paint[2],label);
      assert.equal(install.paint[2],'none',label);
      assert.equal(install.paint[1],paper,label);
      const paints=result.rows.map(r=>r.paint);
      if(desktop)assert.deepEqual(paints,desktop,'matching action colors '+label);
      else desktop=paints;
    }
  }
}

async function sidebar(page) {
  const groups=[['Options','options'],['Core plugins','core-plugins'],['Community plugins','community-plugins']];
  const titles=await page.evaluate(groups=>{
    const main=document.querySelector('main');
    main.innerHTML=groups.map(([name,section])=>`
      <div class="vertical-tab-header-group-title">${name}</div>
      <div class="vertical-tab-header-group-items" data-section="${section}" style="width:156px">
        <div class="vertical-tab-nav-item ${section==='options'?'is-active':''}">
          <div class="vertical-tab-nav-item-icon"><svg width="16" height="16"></svg></div>
          <div class="vertical-tab-nav-item-title">${section==='options'?'Appearance':'Unique note creator'}</div>
        </div>
      </div>`).join('');
    const body=document.body,headings=()=>[...main.querySelectorAll('.vertical-tab-header-group-title')].map(e=>e.innerText);
    body.className='mod-macos theme-dark';
    const desktop=headings();
    for(const row of main.querySelectorAll('.vertical-tab-nav-item')){
      const center=el=>el.getBoundingClientRect().y+el.getBoundingClientRect().height/2;
      const title=row.lastElementChild;
      if(Math.abs(center(row.querySelector('svg'))-center(title))>0.5||title.scrollWidth>title.clientWidth+1)
        throw Error('Sidebar alignment or clipping: '+title.innerText);
    }
    body.className='is-mobile is-phone is-ios theme-dark';
    return [desktop,headings()];
  },groups);
  assert.deepEqual(titles,[['OPTIONS','CORE PLUGINS','Community plugins'],groups.map(([name])=>name)]);
}

// Compare the painted sRGB values, including color-mix() results, with
// the exact same accent on each platform. Exercise the live change too.
async function appearanceColors(page) {
  const samples=await page.evaluate(()=>{
    const ctx=document.createElement('canvas').getContext('2d',{willReadFrequently:true});
    const rgb=color=>{
      ctx.fillStyle=color;
      ctx.fillRect(0,0,1,1);
      return [...ctx.getImageData(0,0,1,1).data.slice(0,3)];
    };
    const body=document.body,results=[];
    for(const mode of ['light','dark']) for(const phone of [false,true]){
      body.className='theme-'+mode+(phone?' is-mobile is-ios is-phone':' mod-macos');
      for(const [h,s,l] of [[258,88,66],[216,36,68],[120,100,50],[120,38,50],[60,100,50],[300,100,50],[0,0,0],[0,0,100]]){
        body.style.setProperty('--accent-h',h);
        body.style.setProperty('--accent-s',s+'%');
        body.style.setProperty('--accent-l',l+'%');
        results.push(['#themes button','#updates button','#scheme select','#themes select','.stepper-button','#other'].map(sel=>{
          const style=getComputedStyle(document.querySelector(sel));
          return [rgb(style.backgroundColor),rgb(style.color)];
        }));
      }
    }
    return results;
  });
  const luminance=rgb=>rgb.reduce((sum,n,i)=>{
    const c=n/255;
    return sum+[.2126,.7152,.0722][i]*(c<=.04045?c/12.92:((c+.055)/1.055)**2.4);
  },0);
  let minimum=Infinity;
  for(let i=0;i<samples.length;i+=8){
    const group=samples.slice(i,i+8);
    if(i%16===8)assert.deepEqual(group.map(s=>s.slice(0,5)),samples.slice(i-8,i).map(s=>s.slice(0,5)),'same colors on both platforms');
    assert.notDeepEqual(group[0][0],group[2][0],'changing hue updates Manage');
    assert.deepEqual(group[2],group[3],'neon green capped at 38% saturation');
    for(const sample of group){
      const [manage,update,scheme,theme,step,other]=sample;
      assert.deepEqual(scheme,theme,'matching picker fills');
      assert.deepEqual(update,step,'matching secondary actions');
      assert.deepEqual(other,group[0][5],'other settings retain their colors');
      for(const control of [manage,update,scheme]){
        const [a,b]=control.map(luminance);
        minimum=Math.min(minimum,(Math.max(a,b)+.05)/(Math.min(a,b)+.05));
      }
    }
  }
  assert.ok(minimum>=4.5,'Appearance label contrast '+minimum);
  console.log('Lowest Appearance label contrast',minimum.toFixed(2));
}
