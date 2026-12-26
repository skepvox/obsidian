import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {PNG} from 'pngjs';

// Mirror the phone's Settings sheet with native search. The standalone
// community modal is covered by the desktop and mobile Settings fixtures.
// The theme is attached and detached in place. No installation is performed.
const thumbnail=readFileSync(new URL('../screenshot.png',import.meta.url)).toString('base64');
const {version}=JSON.parse(readFileSync(new URL('../manifest.json',import.meta.url),'utf8'));
const host=`<!doctype html><meta charset="utf-8"><style>
  * {box-sizing:border-box}
  body {margin:0;font:var(--font-ui-medium)/1.36 var(--font-interface-theme,system-ui);
    --font-ui-medium:calc(14px * var(--preferred-text-scale));--font-ui-small:calc(12px * var(--preferred-text-scale));
    --font-ui-smaller:calc(11px * var(--preferred-text-scale));--touch-size-m:44px;--touch-size-l:48px;--safe-area-inset-bottom:86px;
    --touch-radius-m:44px;--button-radius:var(--touch-radius-m);--button-corner-shape:superellipse(1.33);
    --setting-items-background:var(--background-primary);--settings-background:var(--background-secondary);
    color:var(--text-normal);background:var(--settings-background)}
  .modal {background:var(--settings-background);padding:16px 16px 32px}
  .has-leading-rail .modal {margin-left:84px}
  .has-trailing-rail .modal {margin-right:84px}
  .community-modal-search-results {display:grid;grid-template-columns:repeat(auto-fill,minmax(240px,1fr));gap:8px}
  .is-phone.is-mobile .mod-community-theme .community-item {display:grid;grid-template-columns:1fr 160px;grid-auto-flow:column dense}
  .community-item {padding:16px;background:var(--setting-items-background);border-radius:8px}
  .community-item-name,.community-item-author,.community-item-downloads {grid-column:1}
  .community-item-author,.community-item-downloads,.flair {font-size:var(--font-ui-smaller)}
  .flair {margin-inline-start:4px}
  .is-phone.is-mobile .mod-community-theme .community-item .community-item-screenshot {grid-row:1/span 4;height:90px}
  .community-item-screenshot {max-width:100%;aspect-ratio:16/9;object-fit:cover}
  .community-modal-meta,.setting-items {margin-block:16px;background:var(--setting-items-background);border-radius:var(--setting-items-radius)}
  .community-modal-meta {padding:20px}
  .community-modal-info-name {font-size:var(--h2-size);margin-block-end:24px}
  .community-modal-info-author,.community-modal-info-version {color:var(--text-muted);font-size:var(--font-ui-small)}
  .community-modal-button-container,.setting-item-control {display:flex;gap:8px}
  .is-mobile .community-modal-button-container {flex-direction:column}
  button {font:var(--font-ui-small) var(--font-interface-theme,system-ui);height:var(--input-height,44px);
    border:0;border-radius:var(--button-radius);corner-shape:var(--button-corner-shape);white-space:nowrap;padding:4px 12px}
  .vertical-tab-nav-item {display:flex;align-items:center;height:48px;padding-inline:16px}
  .setting-item {display:flex;flex-direction:column;gap:16px;padding:16px}
  .is-phone .modal .setting-item-control {width:100%;justify-content:flex-end}
  .is-phone .modal .setting-item-control button:not(.clickable-icon,.stepper-button) {width:100%}
  .setting-item.mod-toggle,.setting-item.mod-navigable,.setting-item.mod-stepper {flex-direction:row}
  .setting-item-info {flex:1 1 auto;min-width:0}
  .is-phone .modal :is(.mod-toggle,.mod-navigable,.mod-stepper) .setting-item-control {width:auto;flex:1 1 auto;align-items:center}
  .is-phone .modal .setting-item-control :is(select,input) {width:100%;font-size:var(--font-ui-small)}
  input[type="color"] {appearance:none;border:0;background:transparent;height:40px;width:44px;padding:0}
  input[type="color"]::-webkit-color-swatch-wrapper {padding:2px}
  input[type="color"]::-webkit-color-swatch {border:0;border-radius:50%;height:40px;width:40px;align-self:center}
  .reset {flex:none;width:26px;height:26px}
  .checkbox-container {flex:none;width:63px;height:28px}
  .stepper {flex:none;display:flex;width:94px;height:var(--stepper-height,32px)}
  .stepper-button {position:relative;width:47px;height:100%;padding:0}
  .stepper-value {font-size:var(--font-ui-small)}
  .setting-item-description {font-size:var(--font-ui-smaller)}
</style><body></body>`;

function markup(installed){
  const actions=installed?
    '<button>Stop using this theme</button><button>Uninstall</button>':
    '<button class="mod-cta">Install and use</button>';
  return `<main class="modal mod-settings mod-native-search"><div class="setting-page mod-community-page mod-community-theme">
    <div class="community-modal-search-results-wrapper"><div class="community-modal-search-results">
      <div class="community-item is-selected" tabindex="0"><div class="community-item-name">skepvox${installed?'<span class="flair">Active</span>':''}</div>
        <div class="community-item-author">skepvox</div><div class="community-item-downloads">Downloads</div>
        <img alt="Theme preview" class="community-item-screenshot" src="data:image/png;base64,${thumbnail}"></div>
    </div></div>
    <div class="community-modal-meta"><div class="community-modal-info-name">skepvox${installed?'<span class="flair">Installed</span>':''}</div>
      <div class="community-modal-info-author">By skepvox</div><div class="community-modal-info-version">${version}</div>
      <div class="community-modal-button-container">${actions}</div>
    </div></div>
    <div class="setting-group"><div class="setting-group-heading">Appearance</div><div class="setting-items">
      <div class="vertical-tab-nav-item"><div class="vertical-tab-nav-item-title">Community themes</div></div>
      <div class="setting-item mod-toggle"><div class="setting-item-info">Accent colour</div>
      <div class="setting-item-control"><span class="reset"></span><input type="color" value="#8a5cf5"></div></div>
      <div class="setting-item mod-toggle"><div class="setting-item-info">Editing preferences</div>
      <div class="setting-item-control"><span class="reset"></span><span class="checkbox-container"></span></div></div>
      <div class="setting-item mod-navigable"><div class="setting-item-info">CSS snippets</div>
      <div class="setting-item-control"><span>None</span><span>›</span></div></div>
      <div class="setting-item mod-stepper"><div class="setting-item-info">Font size</div>
      <div class="setting-item-control"><span class="reset"></span><span class="stepper-value">16</span>
      <div class="stepper"><button class="stepper-button">−</button><button class="stepper-button">+</button></div></div></div>
      <div class="setting-item"><div class="setting-item-name">Themes</div>
      <div class="setting-item-control"><select class="dropdown"><option>skepvox</option></select><button>Manage</button></div></div>
      <div class="setting-item">
      <div class="setting-item-control"><button>Manage</button><button>Check for updates</button></div></div>
    </div></div></main>`;
}

// Native controls can report a square bounding box while painting an oval.
async function roundSwatch(page,desc) {
  const input=page.locator('input[type=color]');
  const {width,height,data}=PNG.sync.read(await input.screenshot());
  const xs=new Set(),ys=new Set();
  let area=0;
  for(let i=0;i<data.length;i+=4) {
    if(data[i+2]-data[i]>60 && data[i]-data[i+1]>20) {
      xs.add((i/4)%width);
      ys.add(Math.floor(i/4/width));
      area++;
    }
  }
  assert.ok(xs.size>=39 && Math.abs(xs.size-ys.size)<=1,
    'accent swatch '+xs.size+' by '+ys.size+' '+desc);
  assert.ok(Math.abs(area/(xs.size*ys.size)-Math.PI/4)<.05,'round swatch '+desc);
}

export async function themeBrowser(page,css,classes,pixels=true){
  await page.setContent(host);
  const style=await page.addStyleTag({content:css});
  let count=0;
  for(const [width,height,rail] of [[390,844,''],[393,852,''],[466,678,'trailing'],[951,669,'trailing'],[469,669,'leading'],[469,669,'trailing']]){
    await page.setViewportSize({width,height});
    for(const mode of ['dark','light'])for(const scale of [11/12,1,1.5,2])for(const installed of [false,true]){
      const desc=[width,rail,mode,scale,installed].join(' ');
      const props=await page.evaluate(async ({style,html,cls,scale})=>{
        document.body.className=cls;
        document.body.style.setProperty('--preferred-text-scale',scale);
        document.body.innerHTML=html;
        const q=s=>document.querySelector(s),all=s=>[...document.querySelectorAll(s)];
        const summary=()=>[q('button').getBoundingClientRect().width,getComputedStyle(q('button')).borderRadius,
          getComputedStyle(q('.community-item')).gridTemplateColumns,getComputedStyle(q('.community-modal-info-name')).fontSize];
        const themeActions=()=>{
          const box=q('.community-modal-button-container').getBoundingClientRect();
          return all('.community-modal-button-container > button').map((button,i)=>{
            const r=button.getBoundingClientRect(),s=getComputedStyle(button);
            return {left:r.left-box.left,right:box.right-r.right,
              gap:r.top-(i?button.previousElementSibling.getBoundingClientRect().bottom:box.top),
              radius:s.borderRadius,corner:s.getPropertyValue('--button-corner-shape'),shape:s.getPropertyValue('corner-shape')};
          });
        };
        await q('img').decode();
        style.sheet.disabled=true;
        await document.fonts.ready;
        const original=summary();
        const nativeRows=themeActions();
        style.sheet.disabled=false;
        await document.fonts.ready;
        const active=summary();
        const frame=q('main').getBoundingClientRect();
        const crop=all('main *').filter(e=>{
          const r=e.getBoundingClientRect();
          if(!r.width&&!r.height)return false; // Native select options have no page box.
          return r.left<frame.left-.5||r.right>frame.right+.5||e.scrollWidth-e.clientWidth>1||e.scrollHeight-e.clientHeight>1;
        }).map(e=>e.className||e.tagName);
        const nav=q('.vertical-tab-nav-item');
        const buttons=all('button:not(.stepper-button)').map(b=>{
          const s=getComputedStyle(b),r=b.getBoundingClientRect();
          return [r.height,r.width,parseFloat(s.fontSize),parseFloat(s.borderRadius),s.color,s.backgroundColor];
        });
        const image=q('img').getBoundingClientRect();
        const clash=all('.community-item-name,.community-item-author,.community-item-downloads').some(e=>{
          const r=e.getBoundingClientRect();
          return image.left<r.right&&image.right>r.left&&image.top<r.bottom&&image.bottom>r.top;
        });
        const actions=all('.dropdown,.setting-item-control button:not(.stepper-button)').map(b=>b.getBoundingClientRect().top);
        const stepper=all('.stepper-button').every(el=>{
          const box=el.getBoundingClientRect(),s=getComputedStyle(el);
          return box.width>=44 && box.height>=44 && box.height-parseFloat(s.borderTopWidth)-parseFloat(s.borderBottomWidth)===32;
        });
        const clipped=all('.setting-item-control').filter(e=>[...e.children].some(child=>{
          const box=e.getBoundingClientRect(),r=child.getBoundingClientRect();
          return r.x<box.x-1||r.right>box.right+1||r.top<box.top-1||r.bottom>box.bottom+1;
        })).length;
        const mask=getComputedStyle(q('.community-modal-search-results-wrapper')).maskImage;
        const result={original,active,nativeRows,rows:themeActions(),buttons,actions,stepper,crop,clash,clipped,mask,ratio:image.width/image.height,nav:nav.offsetHeight,overflow:document.documentElement.scrollWidth-innerWidth};
        style.sheet.disabled=true;
        await document.fonts.ready;
        result.removed=summary();
        style.sheet.disabled=false;
        return result;
      },{style,html:markup(installed),scale,cls:classes+' is-native-sheet theme-'+mode+(rail?' has-'+rail+'-rail':'')+(width===951?' is-fold-open':'')});
      assert.deepEqual(props.original,props.removed,'removal '+desc);
      assert.notDeepEqual(props.original,props.active,'activation '+desc);
      const geometry=rows=>rows.map(({left,right,gap})=>[left,right,gap]);
      assert.deepEqual(geometry(props.rows),geometry(props.nativeRows),'native action widths and stacking '+desc);
      assert.equal(props.rows.length,installed?2:1);
      for(const [i,row] of props.rows.entries()){
        assert.equal(row.left,0,desc);
        assert.equal(row.right,0,desc);
        assert.equal(row.gap,i?8:0,desc);
        assert.equal(row.corner.trim(),'round',desc);
        if(row.shape)assert.equal(row.shape,'round',desc);
        assert.ok(parseFloat(row.radius)>=props.buttons[i][0]/2,desc);
        if(scale<=1)assert.equal(props.buttons[i][0],44,'native button height '+desc);
      }
      assert.deepEqual(props.crop,[],desc);
      assert.ok(!props.clash && Math.abs(props.ratio-16/9)<.02, 'thumbnail '+desc+' '+props.ratio);
      assert.equal(props.overflow,0,desc);
      assert.ok(props.nav>=44,desc);
      assert.equal(props.clipped,0,'control bounds '+desc);
      assert.match(props.mask,/linear-gradient/);
      assert.ok(props.stepper,'stepper hit area '+desc);
      if(scale<=1){
        assert.equal(props.actions[0],props.actions[1],'picker and Manage '+desc);
        assert.equal(props.actions[2],props.actions[3],'pair short actions '+desc);
      }
      for(const [h,w,font,radius,ink,fill] of props.buttons){
        assert.ok(h>=44&&w>=44&&radius>=h/2,'pill target '+desc);
        assert.ok(Math.abs(font-12*scale)<.01,'label size '+desc);
        assert.notEqual(ink,fill,desc);
      }
      if(scale===11/12){
        if(installed&&pixels)await roundSwatch(page,desc);
        // WebKit can skip buttons in its default tab order. Enter keyboard
        // modality first and inspect the focus ring on each action directly.
        await page.keyboard.press('Tab');
        for(const button of await page.locator('.community-modal-button-container button').all()){
          await button.focus();
          const feedback=await button.evaluate(b=>{
            const s=getComputedStyle(b);
            const focus=b.matches(':focus-visible') && s.outlineStyle==='solid' && parseFloat(s.outlineWidth)>=2;
            const original=s.boxShadow;
            b.classList.add('mobile-tap');
            const pressed=s.boxShadow;
            b.classList.remove('mobile-tap');
            return focus && pressed!==original && s.boxShadow===original;
          });
          assert.ok(feedback,'focus and press feedback '+desc);
        }
      }
      assert.notDeepEqual(props.buttons[0].slice(4),props.buttons[1].slice(4),'action hierarchy '+desc);
      count++;
    }
  }
  return count;
}
