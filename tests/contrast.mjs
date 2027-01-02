import assert from 'node:assert/strict';
import {PNG} from 'pngjs';

// Keep just the host states that compete with a theme declaration.
const surfaces = `
  <style>
    body { --notice-color:#fafafa }
    .menu-item:not(.is-label):not(.is-disabled).selected { background:var(--background-modifier-hover) }
    .is-warning { color:var(--text-error) }
    .workspace-leaf.mod-active .tree-item-self.has-focus { box-shadow:0 0 0 2px blue }
    .tree-item-self.is-being-dragged { background:var(--interactive-accent) }
    .checkbox-container { background:var(--toggle-background) }
    .checkbox-container.is-enabled { background:var(--toggle-background-enabled,var(--interactive-accent)) }
    .checkbox-container::after { content:""; background:var(--toggle-thumb-color) }
    .checkbox-container:focus-visible { outline:3px solid blue }
    .canvas-group-label { color:var(--text-on-accent); background:var(--canvas-color) }
    .tag { color:var(--tag-color); background:var(--tag-background) }
    .callout { --callout-color:var(--callout-warning); background:color-mix(in srgb,var(--callout-color) 10%,transparent) }
    .callout-title { color:var(--callout-color) }
    .callout td { border:1px solid color-mix(in srgb,var(--callout-color) 30%,transparent) }
    tr:hover { background:var(--table-row-background-hover) }
    tr:nth-child(odd):hover { background:var(--table-row-alt-background-hover) }
  </style>
  <div class="menu">
    <div class="menu-item selected">Add link</div><div class="menu-item is-warning mobile-tap">Remove</div>
    <div class="menu-item is-disabled selected">Cut</div><div class="menu-item is-label selected">Edit</div>
  </div>
  <div class="workspace"><div class="workspace-leaf mod-active"><div class="nav-files-container">
    <div class="tree-item-self nav-file-title is-active">Study</div>
    <div class="tree-item-self nav-file-title is-selected">Special</div>
    <div class="tree-item-self nav-file-title is-selected has-focus">Source</div>
    <div class="tree-item-self nav-file-title is-being-dragged">Harbor</div>
  </div></div></div>
  <div class="modal mod-settings"><div class="setting-item mod-toggle"><div class="setting-item-control">
    <label tabindex="0" class="checkbox-container"></label><button>Reset</button>
  </div></div></div>
  <div class="notice"><span class="notice-cta">Undo</span></div>
  <div class="canvas-node-group is-themed mod-canvas-color-custom">
    <span class="canvas-group-label" style="--canvas-color:#808080">Gray</span>
    <span class="canvas-group-label" style="--canvas-color:#16243c">Navy</span>
    <span class="canvas-group-label" contenteditable="true" style="--canvas-color:#ffe89b">Editing</span>
  </div>
  <div class="markdown-rendered">
    <a class="tag">Coast</a>
    <div class="callout"><div class="callout-title">Warning</div>
      <table><tbody><tr><td>Harbor</td></tr><tr><td>Lake</td></tr></tbody></table>
    </div>
  </div>`;

async function controls(page, light) {
  await page.evaluate(html => { document.body.innerHTML = html }, surfaces);
  const checkAccents = async () => {
    const colors = await page.evaluate(() => {
      const probe = document.body.appendChild(document.createElement('span'));
      probe.style.cssText = 'color:var(--interactive-accent);background:hsl(var(--interactive-accent-hsl));border-color:hsl(var(--color-accent-hsl))';
      const s = getComputedStyle(probe);
      const result = [s.color, s.backgroundColor, s.borderTopColor];
      probe.remove();
      return result;
    });
    assert.equal(new Set(colors).size, 1, 'accent aliases '+colors);
  };
  await checkAccents();
  const style = (selector, prop, pseudo) => page.locator(selector).evaluateAll(
    (items, [prop, pseudo]) => items.map(el => getComputedStyle(el, pseudo)[prop]), [prop, pseudo]);
  const wash = light ? 'rgb(209, 206, 197)' : 'rgb(50, 44, 64)';
  const clear = 'rgba(0, 0, 0, 0)';
  assert.deepEqual(await style('.menu-item', 'backgroundColor'), [wash, wash, clear, clear]);
  assert.deepEqual(await style('.menu-item', 'boxShadow'), Array(4).fill('none'));
  const rows = await style('.nav-file-title', 'backgroundColor', '::after');
  assert.equal(new Set(rows).size, 3, 'current file, selection and keyboard endpoint');
  assert.equal(rows[1], wash);
  assert.equal(rows[3], wash);
  assert.deepEqual(await style('.has-focus', 'boxShadow'), ['none']);
  assert.deepEqual(await style('.is-being-dragged', 'backgroundColor'), [clear]);
  if (page.context().browser().browserType().name() === 'chromium') {
    await page.emulateMedia({forcedColors:'active'});
    const [selected, , disabled] = await style('.menu-item', 'backgroundColor');
    assert.notEqual(selected, disabled, 'system colors must keep the menu target visible');
    assert.deepEqual(await style('.has-focus', 'outlineStyle', '::after'), ['solid']);
    await page.emulateMedia({forcedColors:'none'});
  }

  await page.keyboard.press('Tab');
  await page.locator('.checkbox-container').focus();
  assert.deepEqual(await style('.mod-toggle', 'backgroundColor'), [clear], 'a second control precludes a row wash');
  assert.deepEqual(await style('.checkbox-container', 'outlineStyle'), ['solid']);
  await page.locator('.mod-toggle').evaluate(row => {
    row.querySelector('button').remove();
    row.insertAdjacentHTML('afterbegin', '<div class="setting-item-info"><a href="#">Help</a></div>');
  });
  assert.deepEqual(await style('.mod-toggle', 'backgroundColor'), [clear], 'a separate help link also precludes a row wash');
  assert.deepEqual(await style('.checkbox-container', 'outlineStyle'), ['solid']);
  const track = light ? 'rgb(195, 189, 195)' : 'rgb(164, 177, 196)';
  const edge = await style('.checkbox-container', 'boxShadow');
  assert.equal(edge[0] === 'none', !light);
  assert.deepEqual(await style('.checkbox-container', 'backgroundColor'), [track]);
  assert.deepEqual(await style('.checkbox-container', 'backgroundColor', '::after'), [light ? 'rgb(80, 73, 92)' : 'rgb(14, 12, 19)']);
  await page.locator('.checkbox-container').evaluate(e => e.classList.add('is-enabled'));
  assert.deepEqual(await style('.checkbox-container', 'backgroundColor'), [track]);
  assert.deepEqual(await style('.checkbox-container', 'boxShadow'), edge);
  assert.deepEqual(await style('.checkbox-container', 'backgroundColor', '::after'), [light ? 'rgb(20, 94, 96)' : 'rgb(15, 80, 77)']);
  await page.emulateMedia({contrast:'more'});
  if (await page.evaluate(() => matchMedia('(prefers-contrast: more)').matches)) {
    await checkAccents();
    assert.deepEqual(await style('.checkbox-container', 'backgroundColor', '::after'), await style('body', 'backgroundColor'));
    assert.deepEqual(await style('.has-focus', 'outlineStyle', '::after'), ['solid']);
  }
  await page.emulateMedia({contrast:'no-preference'});
  const notice = await style('.notice-cta', 'color');
  assert.deepEqual(notice, [light ? 'rgb(250, 250, 250)' : 'rgb(199, 214, 255)']);
  await page.locator('.notice-cta').hover();
  if (light) assert.deepEqual(await style('.notice-cta', 'color'), notice);
  const labels = await style('.canvas-group-label', 'color');
  const [paper] = await style('body', 'backgroundColor');
  if (await page.evaluate(() => CSS.supports('color', 'contrast-color(red)'))) {
    assert.deepEqual(labels, ['rgb(0, 0, 0)', 'rgb(255, 255, 255)', paper]);
  } else {
    assert.deepEqual(await style('.canvas-group-label', 'backgroundColor'), [paper, paper, 'rgb(255, 232, 155)']);
  }
  assert.deepEqual(await style('.callout', 'borderLeftColor'), await style('.callout-title', 'color'));
  assert.deepEqual(await style('.callout', 'borderLeftWidth'), ['2px']);
  assert.notDeepEqual(await style('.callout', 'backgroundColor'), [clear]);
  assert.deepEqual(await style('.callout td', 'borderLeftWidth'), ['1px', '1px']);
  for (const row of await page.locator('tr').all()) {
    await row.hover();
    assert.equal(await row.evaluate(e => getComputedStyle(e).backgroundColor), light ? 'rgb(232, 229, 220)' : 'rgb(28, 24, 37)');
  }
  await page.emulateMedia({media:'print'});
  assert.deepEqual(await style('.tag', 'backgroundColor'), ['rgb(238, 238, 238)']);
  await page.emulateMedia({media:'screen'});
}

async function marks(page, light, pixels) {
  const sample = await page.evaluate(async () => {
    const colors = ['red', 'orange', 'yellow', 'green', 'blue', 'purple'];
    const read = '<b>Gold</b><em>Low</em><a class="internal-link">Link</a><a class="internal-link is-unresolved">Lost</a><a class="external-link">Web</a>';
    const edit = ['cm-strong', 'cm-em', 'cm-hmd-internal-link', 'cm-hmd-internal-link', 'cm-link'];
    document.body.innerHTML = `
      <style>
        ::selection { background:var(--text-selection) }
        mark,.cm-highlight { background:var(--highlight-background); color:var(--text-normal) }
        .markdown-rendered mark .internal-link { color:var(--text-normal) }
        .markdown-rendered,.cm-line { font: 500 18px/30px "skepvox Mono" }
        .cm-header-5 { color:var(--h5-color) }
        .cm-header-6 { color:var(--h6-color) }
        .cm-underline { color:var(--link-color) }
        .sample { --highlight-background:rgba(var(--color-blue-rgb),.3) }
      </style>
      <div class="markdown-rendered">
        ${colors.map(c => '<mark data-highlight="' + c + '">' + read + '</mark><br>').join('')}
      </div>
      <div class="markdown-source-view mod-cm6 is-live-preview"><div class="cm-content">
        ${colors.map(c => '<div class="cm-line">' + edit.map((role, i) =>
          '<span class="cm-highlight cm-highlight-' + c + ' ' + role + '">' +
          (i === 3 ? '<span class="is-unresolved">Lost</span>' : 'Text') + '</span>').join('') + '</div>').join('')}
      </div></div>
      <div class="markdown-reading-view"><div class="markdown-rendered">
        <mark data-highlight="" style="--highlight-background:var(--text-highlight-bg)">Morning <b class="pick">tide</b> rises</mark>.
      </div></div>
      <div class="markdown-source-view mod-cm6 is-live-preview"><div class="cm-content">
        <div class="cm-line cm-active"><span class="cm-highlight cm-highlight-blue cm-link sample"><span class="cm-underline pick">Harbor</span></span> <span class="cm-link"><span class="cm-underline pick">Ordinary</span></span></div>
      </div></div>
      <div class="markdown-source-view mod-cm6"><div class="cm-content">
        <div class="cm-line HyperMD-frontmatter"><span class="cm-hmd-frontmatter cm-meta pick">Status:</span></div>
        <div class="cm-line"><span class="cm-header-5 pick">Heading</span></div>
        <div class="cm-line"><span class="cm-header-6 pick">Heading</span></div>
      </div></div>`;
    await document.fonts.ready;
    const all = selector => [...document.querySelectorAll(selector)];
    const ink = el => getComputedStyle(el).color;
    const reading = all('mark:not([data-highlight=""]) > *').map(ink);
    const editor = all('.cm-highlight:not(.sample)').map(e => ink(e.firstElementChild || e));
    const words = all('.pick'), first = words[0], last = words.at(-1);
    getSelection().setBaseAndExtent(last.firstChild, last.textContent.length, first.firstChild, 0);
    await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));
    const boxes = words.map(el => {
      const r = new Range();
      r.selectNodeContents(el);
      return r.getBoundingClientRect().toJSON();
    });
    const edges = [first.parentElement, words[1].parentElement].map(e => getComputedStyle(e).boxShadow);
    return {reading, editor, boxes, edges};
  });
  assert.equal(sample.reading.length, 30);
  assert.deepEqual(sample.reading, sample.editor);
  for (const edges of sample.edges) assert.match(edges, /-2\.16px.*1\.26px/, 'highlight ends');
  if (!pixels) return;
  const {data, width} = PNG.sync.read(await page.screenshot());
  const states = ['Reading mark', 'active blue link', 'active link', 'YAML', 'Source H5', 'Source H6'];
  const backgrounds = sample.boxes.map((r, i) => {
    const counts = new Map();
    for (let y = Math.ceil(r.top) + 2; y < r.bottom - 2; y++) {
      for (let x = Math.ceil(r.left) + 2; x < r.right - 2; x++) {
        const offset = (y * width + x) * 4;
        const value = [.2126, .7152, .0722].reduce((sum, weight, k) => {
          const v = data[offset + k] / 255;
          return sum + weight * (v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4);
        }, 0);
        counts.set(value, (counts.get(value) || 0) + 1);
      }
    }
    const [background] = [...counts].sort((a, b) => b[1] - a[1])[0];
    const foreground = (light ? Math.min : Math.max)(...counts.keys());
    const ratio = (Math.max(background, foreground) + .05) / (Math.min(background, foreground) + .05);
    assert.ok(ratio >= 4.5, states[i] + ' painted contrast ' + ratio);
    return background;
  });
  for (const mark of backgrounds.slice(0, 2)) {
    assert.ok(light ? mark < backgrounds[2] : mark > backgrounds[2], 'distinct selection on a mark');
  }
}

export async function contrast(page, pixels) {
  await page.setViewportSize({width: 680, height: 850});
  for (const scheme of ['light', 'dark']) {
    await page.evaluate(scheme => { document.body.className = 'theme-' + scheme }, scheme);
    await controls(page, scheme === 'light');
    await marks(page, scheme === 'light', pixels);
  }
}
