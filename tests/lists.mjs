import assert from 'node:assert/strict';

// A two-line parent and a wrapped child expose guides sized to a single line.
export async function lists(page) {
  await page.setViewportSize({width:800,height:600});
  await page.evaluate(()=>{
    document.body.style.cssText='';
    document.body.innerHTML=`
      <style>
        .cm-content {width:380px;margin:30px}
        .cm-line {position:relative}
        .cm-hmd-list-indent {display:inline-block}
        .cm-indent::before, li > ul::before {content:""}
        .cm-formatting-list-ul {display:inline-block;width:2ch;text-indent:0}
        .list-bullet {position:relative;display:inline-block;width:1ch}
        li {position:relative}
        ul {margin:0;padding:0;list-style:none}
        .markdown-reading-view {width:380px;margin-left:30px}
      </style>
      <div class="markdown-source-view mod-cm6 is-live-preview"><div class="cm-content">
        <div class="cm-line HyperMD-list-line HyperMD-list-line-1" style="padding-inline-start:35px;text-indent:-35px"><span class="cm-fold-indicator"></span><span class="cm-formatting-list cm-formatting-list-ul"><span class="list-bullet"></span></span>North ledge<br>and the eastern steps</div>
        <div class="cm-line HyperMD-list-line HyperMD-list-line-2" style="padding-inline-start:66px;text-indent:-66px"><span class="cm-hmd-list-indent"><span class="cm-indent">    </span></span><span class="cm-formatting-list cm-formatting-list-ul"><span class="list-bullet"></span></span>First child<br>second line<br>third line</div>
      </div></div>
      <div class="markdown-reading-view"><div class="markdown-preview-sizer"><div class="el-ul"><ul>
        <li>North ledge<br>and the eastern steps<ul><li>First child<br>second line<br>third line</li></ul></li>
      </ul></div></div></div>`;
  });
  for(const size of [14,16,20]){
    for(const scheme of ['dark','light']){
      const data=await page.evaluate(async ({scheme,size})=>{
        document.body.className='theme-'+scheme;
        document.body.style.setProperty('--font-text-size',size+'px');
        await document.fonts.ready;
        const q=s=>document.querySelector(s);
        const r=s=>q(s).getBoundingClientRect();
        const live=r('.cm-line'),child=r('.HyperMD-list-line-2'),read=r('.el-ul li');
        const a=getComputedStyle(q('.cm-indent'),'::before');
        const b=getComputedStyle(q('li > ul'),'::before');
        const bullet=r('.cm-line .list-bullet');
        const ctx=document.createElement('canvas').getContext('2d');
        ctx.fillStyle=b.backgroundColor;
        ctx.fillRect(0,0,1,1);
        return {ink:[...ctx.getImageData(0,0,1,1).data].slice(0,3),
          axis:bullet.x+bullet.width/2,live:live.x+parseFloat(a.left)+.5,
          read:read.x+parseFloat(b.left)+.5,mark:live.x+Math.max(size,16)/2,
          start:live.bottom-2,until:child.bottom-1,readingY:read.bottom-2};
      },{size,scheme});
      for(const k of ['axis','read','live'])assert.ok(Math.abs(data[k]-data.mark)<.51,k+' guide misses marker');
      const image=await page.screenshot();
      const {PNG}=await import('pngjs');
      const png=PNG.sync.read(image);
      const expected=data.ink;
      const painted=y=>[-1,0,1].some(dx=>{
        const i=4*(png.width*Math.floor(y)+Math.floor(data.mark)+dx);
        return expected.every((n,k)=>Math.abs(png.data[i+k]-n)<5);
      });
      for(let y=Math.ceil(data.start);y<data.until;y++)assert.ok(painted(y),'Missing editor guide at '+y);
      assert.ok(painted(data.readingY),'Reading guide ends early');
    }
  }
}

// Compare the rendered labels with a paragraph. An absolute font size on
// any ancestor can undo the phone's scale, even when a task inherits it.
export async function bodySizes(page,phoneClasses){
  await page.evaluate(()=>{
    document.body.style.cssText='';
    document.body.innerHTML=`
      <style>
        .tag {font-size:var(--tag-size)}
        code {font-size:var(--code-size)}
        td {font-size:var(--table-text-size)}
      </style>
      <div class="markdown-reading-view">
        <div class="markdown-preview-view markdown-rendered"><div class="markdown-preview-sizer">
          <div class="el-p"><p id="reference">The tide is rising.</p></div>
          <div class="el-ul"><ul>
            <li data-check>Ordinary bullet</li>
            <li class="task-list-item is-checked" data-task="x" data-check>
              <input class="task-list-item-checkbox" type="checkbox" checked>Check the tide
              <ul><li class="task-list-item" data-check>
                <input class="task-list-item-checkbox" type="checkbox">Check the <a data-check>steps</a>
                <ul><li data-check>Nested text</li></ul>
              </li></ul>
            </li>
          </ul></div>
          <div class="el-ol"><ol><li data-check>Numbered item</li></ol></div>
          <p><code data-check>Low water</code> <a class="tag" data-check>#notes</a></p>
          <table><tbody><tr><td data-check>Jetty</td></tr></tbody></table>
        </div></div>
      </div>
      <div class="markdown-source-view mod-cm6 is-live-preview"><div class="cm-content">
        <div class="cm-line" data-check>Paragraph in Live Preview</div>
        <div class="cm-line HyperMD-list-line HyperMD-list-line-1 HyperMD-task-line" data-task="x">
          <span class="task-list-label"><input type="checkbox" checked></span><span class="cm-list-1" data-check> Check the tide</span>
        </div>
        <div class="cm-line HyperMD-list-line HyperMD-list-line-2 HyperMD-task-line" data-task="">
          <span class="task-list-label"><input type="checkbox"></span><span class="cm-list-2" data-check> Check the steps</span>
        </div>
      </div></div>`;
  });
  let count=0;
  for(const [width,classes,scale] of [[1152,'',1],[466,phoneClasses,1],[469,phoneClasses+' has-leading-rail',1.5],[469,phoneClasses+' has-trailing-rail',2]]){
    await page.setViewportSize({width,height:720});
    for(const size of [14,16,20])for(const mode of ['dark','light']){
      const result=await page.evaluate(({size,mode,classes,scale})=>{
        document.body.className='theme-'+mode+' '+classes;
        document.body.style.setProperty('--font-text-size',size+'px');
        document.body.style.setProperty('--preferred-text-scale',String(scale));
        const font=e=>getComputedStyle(e).fontSize;
        const reference=font(document.getElementById('reference'));
        const labels=[...document.querySelectorAll('[data-check]')];
        return {reference,compared:labels.length,different:labels.filter(e=>font(e)!==reference).map(e=>[e.textContent.trim(),font(e)])};
      },{size,mode,classes,scale});
      assert.equal(result.reference,size*scale+'px');
      assert.equal(result.compared,12);
      assert.deepEqual(result.different,[],mode+' '+size+'px scale '+scale);
      count++;
    }
  }
  return count;
}
