import assert from 'node:assert/strict';
import {PNG} from 'pngjs';

// Compare the same words, including cases where the total line count matches.
export async function viewParity(page, phoneClasses) {
  const layouts = [
    ['', 14, 1], ['', 16, 1], ['', 20, 1], [phoneClasses, 16, 1],
    [phoneClasses + ' has-leading-rail', 16, 1], [phoneClasses + ' has-trailing-rail', 16, 11/12]
  ];
  for (const scheme of ['light', 'dark']) for (const [classes, size, scale] of layouts) {
    const label = [scheme, classes || 'desktop', size, scale].join(' ');
    await page.setViewportSize({width: classes ? 466 : 900, height: 750});
    const result = await page.evaluate(async ({classes, size, scale, scheme}) => {
      document.body.className = 'theme-' + scheme + ' ' + classes;
      document.body.style.cssText = '--font-text-size:' + size + 'px;--preferred-text-scale:' + scale;
      document.body.innerHTML = `
        <style>
          .cm-lineWrapping { white-space: break-spaces }
          .markdown-rendered blockquote { margin: 1em 0 }
          .markdown-rendered p { margin-block: var(--p-spacing) }
          .cm-line { position: relative }
        </style>
        <div class="mod-root">
          <div class="markdown-reading-view"><div class="markdown-rendered markdown-preview-sizer"></div></div>
          <div class="markdown-source-view mod-cm6 is-live-preview"><div class="cm-content cm-lineWrapping"></div></div>
        </div>`;
      const read = document.querySelector('.markdown-rendered');
      const edit = document.querySelector('.cm-content');
      const rect = el => el.getBoundingClientRect();
      const names = ['Alpha', 'Bravo', 'Cedar', 'Delta', 'Ember', 'Fir'];
      read.innerHTML = names.map(n => '<div class="el-blockquote"><blockquote>' + n + '</blockquote></div>').join('') +
        '<div class="el-p"><p>Grove</p></div>';
      await document.fonts.ready;
      const blocks = [...read.querySelectorAll('blockquote,p')].map(rect);
      const gaps = blocks.slice(1).map((b, i) => b.top - blocks[i].bottom);

      const title = 'Measure the water just before dawn and check the lights by the bridge';
      // Measure both views from the heading block. The editor's inline span
      // can start below the top of its line box in WebKit.
      const words = (el, block = el) => {
        const range = new Range();
        const top = rect(block).top;
        return [...title.matchAll(/\S+/g)].map(({index}) => {
          range.setStart(el.firstChild, index);
          range.setEnd(el.firstChild, index + 1);
          // WebKit can return a zero-width box after the hanging space
          // before the first visible character of the next line.
          const glyph = [...range.getClientRects()].find(box => box.width > 0);
          return glyph.top - top;
        });
      };
      const mismatches = [];
      for (let level = 1; level <= 6; level++) {
        const h = 'h' + level;
        const style = 'margin:0;font-size:var(--' + h + '-size);font-weight:var(--' + h + '-weight);line-height:var(--' + h + '-line-height)';
        read.innerHTML = '<div class="el-' + h + '"><' + h + ' style="' + style + '">' + title + '</' + h + '></div>' +
          '<div class="el-p"><p>First paragraph</p></div>';
        edit.innerHTML = '<div class="cm-line HyperMD-header" style="' + style + '"><span class="cm-header">' + title + '</span></div>' +
          '<div class="cm-line HyperMD-empty-line"><br></div><div class="cm-line">First paragraph</div>';
        const rendered = read.firstChild.firstChild;
        const heading = edit.firstChild;
        const widths = classes ? [313, 324] : [349, 351, 355.39, 360, 362, 640];
        await document.fonts.load(getComputedStyle(heading).fontWeight + ' 16px "skepvox Mono"');
        for (const width of widths) {
          read.style.width = edit.style.width = width + 'px';
          const a = words(rendered), b = words(heading.firstChild, heading);
          if (a.some((y, i) => Math.abs(y - b[i]) > 1)) mismatches.push({level, width, a, b});
          // A paragraph follows one editable blank, even when the heading wraps.
          const readingGap = rect(read.lastChild.firstChild).top - rect(rendered).bottom;
          const liveGap = rect(edit.lastChild).top - rect(heading).bottom;
          if (liveGap <= 0 || Math.abs(readingGap - liveGap) > 1) mismatches.push({level, width, readingGap, liveGap});
        }
      }
      const whiteSpace = () => getComputedStyle(edit.firstChild).whiteSpace;
      const inactive = whiteSpace();
      edit.firstChild.classList.add('cm-active');
      const active = whiteSpace();
      edit.firstChild.classList.remove('cm-active');
      edit.parentElement.classList.remove('is-live-preview');
      return {gaps, mismatches, inactive, active, source: whiteSpace()};
    }, {classes, size, scale, scheme});
    // The last gap is the ordinary paragraph separator, including compact rail spacing.
    assert.equal(result.gaps.length, 6);
    for (const gap of result.gaps) assert.ok(Math.abs(gap - result.gaps.at(-1)) < .1, label + ' quote gaps ' + result.gaps);
    assert.deepEqual(result.mismatches, [], label + ' heading word positions');
    assert.equal(result.inactive, 'pre-wrap', label);
    assert.equal(result.active, 'break-spaces', label);
    assert.equal(result.source, 'break-spaces', label);
  }
}

export async function linkStates(page) {
  await page.setViewportSize({width: 393, height: 700});
  for (const scheme of ['light', 'dark']) {
    await page.evaluate(scheme => {
      document.body.className = 'theme-' + scheme;
      document.body.style.cssText = '--font-text-size:16px';
      const named = ['red', 'orange', 'yellow', 'green', 'blue', 'purple'];
      // Obsidian sets hover decoration on the unresolved anchor and body ink inside marks.
      document.body.innerHTML = `
        <style>
          .markdown-rendered .internal-link { color:var(--link-color); text-decoration-line:var(--link-decoration) }
          .markdown-rendered .internal-link:hover { color:var(--link-color-hover) }
          .markdown-rendered .internal-link.is-unresolved { color:var(--link-unresolved-color) }
          .markdown-rendered .internal-link.is-unresolved:hover {
            color:var(--link-color-hover); text-decoration-line:var(--link-decoration-hover);
            text-decoration-color:var(--link-color-hover)
          }
          .markdown-rendered mark .internal-link { color:var(--text-normal) }
        </style>
        <div class="markdown-reading-view"><div class="markdown-rendered">
          <a href="#" class="internal-link is-unresolved" id="missing">West Reef</a>
          <a href="#" class="internal-link" id="plain">Study</a>
          <a href="#" class="external-link" id="external">Web</a>
          <mark data-highlight=""><a href="#" class="internal-link" id="marked">Study</a></mark>
          <mark data-highlight=""><a href="#" class="internal-link is-unresolved" id="marked-missing">West Reef</a></mark>
          ${named.map(color => '<mark data-highlight="' + color + '"><a href="#" class="internal-link named">Study</a></mark>').join(' ')}
        </div></div>
        <div class="markdown-source-view mod-cm6 is-live-preview">
          <span class="cm-hmd-internal-link"><span class="cm-underline" id="live">Study</span></span>
          <span class="cm-hmd-internal-link"><span class="is-unresolved"><span class="cm-underline" id="live-missing">West Reef</span></span></span>
          <span class="cm-link"><span class="cm-underline" id="live-external">Web</span></span>
        </div>`;
    }, scheme);
    const state = id => page.locator(id).evaluate(el => {
      const s = getComputedStyle(el);
      return [s.color, s.textDecorationLine, s.textDecorationStyle, s.textDecorationColor, s.textDecorationThickness];
    });
    await page.mouse.move(10, 200);
    const plain = await state('#plain'), missing = await state('#missing');
    for (const id of ['#plain', '#missing', '#external', '#live', '#live-external', '#live-missing']) {
      const check = async () => {
        const [, line, style, , thickness] = await state(id);
        assert.deepEqual([line, style, thickness], ['underline', id.endsWith('missing') ? 'dotted' : 'solid', '0.5px'], id);
      };
      await check();
      await page.locator(id).hover();
      await check();
      await page.mouse.move(10, 200);
    }
    assert.notEqual(missing[0], plain[0]);
    assert.deepEqual(await state('#marked'), plain);
    const named = await page.locator('.named').evaluateAll(links => links.map(el => getComputedStyle(el).color));
    assert.deepEqual(named, Array(6).fill(scheme === 'light' ? 'rgb(19, 78, 81)' : plain[0]));
    for (const id of ['#missing', '#marked-missing']) {
      await page.locator(id).focus();
      assert.deepEqual(await state(id), missing);
      await page.locator(id).hover();
      assert.deepEqual(await state(id), missing);
      await page.mouse.move(10, 200);
      assert.deepEqual(await state(id), missing);
    }
    await page.locator('#plain').hover();
    const hover = await state('#plain');
    assert.notEqual(hover[0], plain[0]);
    await page.locator('#marked').hover();
    assert.deepEqual(await state('#marked'), hover);
  }
}

export async function headingInk(page, phoneClasses, pixels) {
  for (const scheme of ['light', 'dark']) for (const phone of [false, true]) {
    await page.setViewportSize({width: phone ? 393 : 820, height: 720});
    const sample = await page.evaluate(async ({scheme, classes}) => {
      document.body.className = 'theme-' + scheme + ' ' + classes;
      const levels = [1, 2, 3, 4, 5, 6];
      const heading = i => '<h' + i + ' style="color:var(--h' + i + '-color)">Harbor Station</h' + i + '>';
      const label = i => '<span class="cm-header cm-header-' + i + ' cm-quote">Harbor Station</span>';
      const quote = i => '<div class="cm-line HyperMD-quote"><span class="cm-formatting cm-quote">&gt; </span>' + label(i) + '</div>';
      document.body.innerHTML = `
        <style>
          ::selection { background-color: var(--text-selection) }
          .cm-quote { color: var(--blockquote-color) }
          .cm-line { position: relative }
          .HyperMD-header-6 { color: var(--h6-color) }
          h1,h2,h3,h4,h5,h6,.cm-line { margin:0; font:500 18px/28px "skepvox Mono" }
        </style>
        <div class="markdown-reading-view"><div class="markdown-rendered">
          <blockquote>${levels.map(heading).join('')}</blockquote>
          <div id="selected">${heading(5)}${heading(6)}</div>
        </div></div>
        <div class="markdown-source-view mod-cm6 is-live-preview"><div class="cm-content">
          ${levels.map(quote).join('')}
          <div class="cm-line HyperMD-header HyperMD-header-6 cm-active">Harbor Station</div>
        </div></div>`;
      await document.fonts.ready;
      const all = s => [...document.querySelectorAll(s)];
      const ink = e => getComputedStyle(e).color;
      const labels = all('.cm-header');
      const expected = all('blockquote > *').map(ink), actual = labels.map(ink);
      labels[1].parentElement.classList.add('cm-active');
      const active = ink(labels[1]);
      // Chromium can report the previous heading's ::selection color.
      // Sample the painted text in both views, including the active row.
      const selection = getSelection(), range = new Range();
      const rows = [...all('#selected > *'), ...labels.slice(-2), document.querySelector('.HyperMD-header-6')];
      range.setStart(rows[0].firstChild, 0);
      range.setEnd(rows[3].firstChild, rows[3].textContent.length);
      selection.removeAllRanges();
      selection.addRange(range);
      // Allow WebKit to paint the new selection before capturing the frame.
      await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));
      const boxes = rows.map(el => {
        const text = new Range();
        text.selectNodeContents(el);
        return text.getBoundingClientRect().toJSON();
      });
      return {expected, actual, active, boxes};
    }, {scheme, classes: phone ? phoneClasses : ''});
    assert.deepEqual(sample.actual, sample.expected, 'quoted headings follow the six Reading colors');
    assert.equal(sample.active, sample.expected[1], 'revealing markers keeps the quoted heading color');
    if (!pixels) continue;
    const image = PNG.sync.read(await page.screenshot());
    const luminance = (x, y) => {
      const offset = 4 * (image.width * y + x);
      return [.2126, .7152, .0722].reduce((sum, weight, i) => {
        const v = image.data[offset + i] / 255;
        return sum + weight * (v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4);
      }, 0);
    };
    const states = ['Reading H5', 'Reading H6', 'editor H5', 'editor H6', 'active H6'];
    const paper = luminance(image.width - 1, 1);
    for (const [index, box] of sample.boxes.entries()) {
      const values = [];
      for (let y = Math.ceil(box.top) + 2; y < box.bottom - 2; y++) {
        for (let x = Math.ceil(box.left) + 4; x < box.right - 4; x++) values.push(luminance(x, y));
      }
      const label = [scheme, phone ? 'phone' : 'desktop', states[index]].join(' ');
      assert.ok(!values.includes(paper), label + ' background was not painted');
      const ratio = (Math.max(...values) + .05) / (Math.min(...values) + .05);
      assert.ok(ratio >= 4.5, label + ' contrast ' + ratio);
    }
  }
}
