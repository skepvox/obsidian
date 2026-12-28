import assert from 'node:assert/strict';

// Reproduce the host's container breakpoint and the General and Core plugins
// controls, including a hidden sizing copy and an unrelated control outside.
const row = (id, name, control, mods = '') => `
  <div class="setting-item ${mods}" id="${id}">
    <div class="setting-item-info"><div class="setting-item-name">${name}</div>
      <div class="setting-item-description">A description with <a href="#">more information</a> about this option.</div></div>
    <div class="setting-item-control">${control}</div>
  </div>`;
const choice = width => `<select class="dropdown" style="--dropdown-fitted-width:${width}px"><option>English</option></select>
  <select class="dropdown is-measuring" tabindex="-1"></select>`;
const sheet = `<!doctype html><style>
  * {box-sizing:border-box}
  body {margin:0;font:14px var(--font-interface-theme);--slider-thumb-background:white}
  .modal {background:var(--settings-background)}
  .vertical-tab-content {container-type:inline-size}
  .setting-items {background:var(--setting-items-background);border-radius:var(--setting-items-radius)}
  .setting-item {display:flex;padding-inline:20px;gap:12px;align-items:center}
  .setting-item-info {min-width:0;flex:1 1 auto}
  .setting-item-name {font-weight:var(--setting-item-name-weight)}
  .setting-item-control {display:flex;flex:1 1 auto;align-items:center;gap:8px}
  button,select {appearance:none;font:inherit;border:0;height:var(--input-height)}
  .dropdown {width:var(--dropdown-fitted-width);--dropdown-icon-background:white}
  .is-measuring {position:absolute;visibility:hidden;width:max-content}
  .combobox-button.mod-error {box-shadow:inset 0 0 0 1px var(--text-error)}
  button.mod-loading::after {content:"";border-top:2px solid var(--text-color)}
  .vertical-tab-nav-item {display:flex;height:52px;padding-inline:20px}
  .vertical-tab-nav-item-title {overflow:hidden;white-space:pre}
  .setting-page-title {white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
  .checkbox-container {flex:none;width:63px;height:28px}
  .clickable-icon {display:flex;width:24px;height:24px}
  .empty-state-hotkey {font:13px var(--font-interface-theme);padding:2px 6px 2px 4px}
  @container (width <= 400px) {
    .setting-item:not(.mod-toggle) {flex-direction:column}
    .setting-item:not(.mod-toggle) .setting-item-control,.setting-item-control button,.dropdown:not(.is-measuring) {width:100%}
  }
</style><body>
  <div class="modal mod-settings mod-sidebar-layout">
    <div class="setting-screen-title"><div class="setting-page-title">Community plugins</div></div>
    <div class="vertical-tab-nav-item"><span class="vertical-tab-nav-item-title">Unique note creator</span></div>
    <div class="setting-tab-screen"><div class="vertical-tab-content">
      <div class="setting-group"><div class="setting-items">
        ${row('account','Your account','<button>Log in</button><button>Sign up</button>')}
        ${row('help','Help','<button>Open</button>')}
        ${row('date','Date format',choice(237))}
        ${row('day','First day of week',choice(167))}
        ${row('path','Folder','<button class="combobox-button mod-error">Folder</button>','is-invalid')}
        ${row('clear','History','<button class="mod-destructive">Clear</button>')}
        ${row('view','Zoom','<input type="range">')}
        ${row('more','Options','<span class="setting-item-chevron"></span>','mod-navigable')}
        ${row('plugin','Backlinks','<div class="clickable-icon extra-setting-button" tabindex="0"></div><label class="checkbox-container"></label>','mod-toggle')}
      </div></div>
    </div></div>
  </div>
  <div class="mod-root"><div class="workspace-leaf-content" data-type="empty">
    <div class="empty-state-action-list"><div class="empty-state-action"><span class="empty-state-hotkey">⌘ N</span></div></div>
  </div></div>
  <span class="nav-files-container"><span class="nav-file-tag">PDF</span></span>
  <input type="range" id="outside"><select class="dropdown" id="untouched"></select>
</body>`;

export async function settingsControls(page, css) {
  await page.setContent(sheet);
  await page.addStyleTag({content:css});
  await page.keyboard.press('Tab');
  for (const mode of ['light','dark']) {
    const light = mode === 'light';
    await page.evaluate(mode => {
      document.body.className = 'mod-macos theme-' + mode;
      document.body.removeAttribute('style');
      document.body.dir = 'ltr';
    }, mode);
    for (const width of [192,399,400,401,455,685]) {
      await page.setViewportSize({width,height:800});
      const fit = await page.evaluate(async () => {
        await document.fonts.ready;
        const rect = q => document.querySelector(q).getBoundingClientRect();
        const [a,b] = [...document.querySelectorAll('#account button')].map(e => e.getBoundingClientRect());
        return {
          actions:[a.width,a.height,b.width,b.height,rect('#help button').width],
          gap:b.top === a.top ? b.left-a.right : b.top-a.bottom,
          trailing:rect('#account').right-b.right,
          wrapped:b.top > a.top,
          choices:['#date','#day'].map(q => {
            const el=rect(q+' select');
            return [el.width,el.top >= rect(q+' .setting-item-info').bottom];
          })
        };
      });
      const label = mode+' pane '+width;
      assert.deepEqual(fit.actions,[104,32,104,32,104],label);
      assert.equal(fit.gap,8,label);
      assert.equal(fit.wrapped,width===192,label);
      assert.equal(fit.trailing,20,label);
      if (width===455) assert.deepEqual(fit.choices,[[237,true],[167,false]],label);
      if (width<=400) assert.deepEqual(fit.choices,[[width-40,true],[width-40,true]],label);
    }
    const painted = await page.evaluate(() => {
      const q = sel => document.querySelector(sel), style = sel => getComputedStyle(q(sel));
      const role = (sel,key) => style(sel).getPropertyValue(key).trim();
      const paints = sel => [style(sel).backgroundColor,style(sel).color];
      const primary = q('#help button');
      const before = primary.offsetWidth;
      primary.classList.add('mod-loading');
      const busy = [primary.offsetWidth===before,style('#help button').webkitTextFillColor,
        getComputedStyle(primary,'::after').borderTopColor===style('#help button').color];
      primary.classList.remove('mod-loading');
      q('#path button').focus();
      const combo = style('#path button');
      q('#more').classList.add('mobile-tap');
      const badge = style('.empty-state-hotkey');
      return {
        group:style('.setting-items').backgroundColor, fill:style('#date select').backgroundColor,
        discs:['#date select','#date .is-measuring','#untouched'].map(q=>role(q,'--dropdown-icon-background')),
        busy, path:[combo.outlineWidth,combo.outlineOffset,combo.boxShadow.includes('inset')],
        slider:['#view input','#outside'].map(q=>role(q,'--slider-thumb-background')),
        press:style('#more').backgroundColor, risk:style('#clear button').color,
        badge:paints('.empty-state-hotkey'), file:paints('.nav-file-tag'),
        shortcut:[badge.fontSize,parseFloat(badge.paddingLeft),parseFloat(badge.paddingRight),parseFloat(badge.wordSpacing)]
      };
    });
    assert.equal(painted.group,light?'rgb(246, 241, 230)':'rgb(28, 24, 37)');
    assert.equal(painted.fill,light?'rgb(228, 225, 217)':'rgb(34, 30, 45)');
    assert.deepEqual(painted.discs,['transparent','white','white']);
    assert.deepEqual(painted.busy,[true,'rgba(0, 0, 0, 0)',true]);
    assert.deepEqual(painted.path,['2px','2px',true]);
    assert.deepEqual(painted.slider,[light?'white':'#0e0c13','white']);
    assert.equal(painted.press,light?'rgb(209, 206, 197)':'rgb(50, 44, 64)');
    assert.equal(painted.risk,light?'rgb(150, 52, 45)':'rgb(238, 125, 140)');
    assert.deepEqual(painted.badge,painted.file);
    const [size,left,right,space]=painted.shortcut;
    assert.ok(size==='13px'&&left===right&&left>7&&Math.abs(2*left+space-10)<0.1, 'redistribute shortcut space');

    for (const [width,scale,inset] of [[320,2,0],[469,1.5,84],[450,11/12,76]]) {
      await page.setViewportSize({width,height:800});
      const phone = await page.evaluate(({mode,scale,inset})=>{
        const body=document.body;
        body.className='theme-'+mode+' is-mobile is-ios is-phone';
        body.dir=inset===84?'rtl':'ltr';
        body.style.cssText='--preferred-text-scale:'+scale+';--safe-area-inset-'+(body.dir==='rtl'?'left':'right')+':'+inset+'px';
        const q=sel=>document.querySelector(sel);
        const title=q('.setting-page-title'),row=q('.vertical-tab-nav-item-title');
        const gear=q('.extra-setting-button').getBoundingClientRect(),toggle=q('.checkbox-container').getBoundingClientRect();
        return {title:title.offsetWidth,clipped:row.scrollWidth>row.clientWidth+1,
          gear:[gear.width,gear.height,body.dir==='rtl'?gear.left-toggle.right:toggle.left-gear.right]};
      },{mode,scale,inset});
      assert.ok(phone.title<=width-2*inset-16);
      assert.equal(phone.clipped,false);
      assert.deepEqual(phone.gear,[44,44,8]);
    }
  }
  if (page.context().browser().browserType().name()==='chromium') {
    await page.emulateMedia({forcedColors:'active'});
    await page.locator('.vertical-tab-nav-item').evaluate(el=>{el.tabIndex=0;el.focus()});
    assert.equal(await page.locator('.vertical-tab-nav-item').evaluate(e=>getComputedStyle(e).outlineWidth),'2px');
    await page.emulateMedia({forcedColors:'none'});
  }
}
