import assert from 'node:assert/strict';

// Reading drops leading blank lines. Live Preview can either show the
// native form or leave the YAML lines and their editable separator intact.
export async function frontmatter(page,phoneClasses) {
  const layouts=[[14,1,'dark'],[16,1,'light'],[20,1,'dark'],[16,1.5,'light']];
  for(const rail of ['leading','trailing'])for(const scheme of ['dark','light']){
    layouts.push([15,11/12,scheme,rail],[16,1.5,scheme,rail]);
  }
  for (const [size,scale,scheme,rail] of layouts) {
    await page.setViewportSize(rail?{width:466,height:678}:{width:520,height:900});
    const cases=await page.evaluate(async ({size,scale,scheme,rail,phoneClasses})=>{
      document.body.className='theme-'+scheme+(rail||scale>1?' '+phoneClasses:'')+(rail?' has-'+rail+'-rail':'');
      document.body.style.cssText='--font-text-size:'+size+'px;--preferred-text-scale:'+scale;
      const q=s=>document.querySelector(s),rect=e=>e.getBoundingClientRect();
      const fields=[
        ['done','false','<input class="metadata-input-checkbox" type="checkbox" style="width:16px;height:16px">'],
        ['status','open','<div class="metadata-input-longtext">open</div>'],
        ['priority','3','<input class="metadata-input metadata-input-number" type="number" value="3">']
      ];
      const form='<div class="metadata-container" data-property-count="3"><div class="metadata-properties-heading"></div>'+
        fields.map(([key,,value])=>'<div class="metadata-property"><div class="metadata-property-key"><input class="metadata-property-key-input" value="'+key+'"></div><div class="metadata-property-value">'+value+'</div></div>').join('')+
        '<div class="metadata-add-button"></div></div>';
      const token=(s,cls='')=>'<span class="cm-hmd-frontmatter '+cls+'">'+s+'</span>';
      const fence=token('---','cm-def');
      const yaml=[fence,...fields.map(([k,v])=>token(k,'cm-propertyName')+token(':','cm-meta')+token(' '+v)),fence]
        .map(s=>'<div class="cm-line HyperMD-frontmatter">'+s+'</div>').join('');
      const blank='<div class="cm-line HyperMD-empty-line"><br></div>';
      q('.markdown-preview-sizer').innerHTML='<div class="mod-header">'+form+'</div><div class="el-pre mod-frontmatter"></div><div id="body-start">First</div>';
      const editor=q('.cm-sizer'),text=editor.querySelector('.cm-content');
      editor.querySelector('.metadata-container')?.remove();
      editor.insertAdjacentHTML('afterbegin',form);
      const visible=editor.querySelector('.metadata-container');
      const read=q('.mod-header .metadata-container');
      const results=[];
      q('.markdown-preview-view').classList.add('show-properties');
      for (const raw of [true,false]) for(const count of [0,1,2]){
        q('.markdown-source-view').classList.toggle('show-properties',!raw);
        visible.hidden=raw;
        text.innerHTML=(raw?yaml:'<div contenteditable="false"></div>')+blank.repeat(count)+
          (rail?'<div id="edit-start" class="cm-line"><span class="cm-strong">First</span></div>':'<div id="edit-start" class="cm-line HyperMD-header">First</div>')+
          blank+'<div class="cm-line">End</div>';
        await document.fonts.ready;
        const start=rect(raw?text:visible).y;
        const line=rect(read.querySelector('.metadata-add-button')).height;
        const first=rect(q('#edit-start'));
        const offsets=[...read.querySelectorAll('.metadata-property')].map((row,i)=>{
          const value=rect(row.querySelector('.metadata-property-value > *'));
          if(!raw){
            const field=visible.querySelectorAll('.metadata-property')[i];
            return [value.x-rect(field.querySelector('.metadata-property-value > *')).x,rect(row).y-rect(read).y-rect(field).y+start];
          }
          const source=text.querySelectorAll('.HyperMD-frontmatter')[i+1];
          const range=new Range(),valueText=source.lastChild.firstChild;
          range.setStart(valueText,1);
          range.setEnd(valueText,2);
          return [value.x-rect(range).x,rect(row).y-rect(read).y-rect(source).y+start];
        });
        const color=(el,pseudo)=>getComputedStyle(el,pseudo).color;
        const fences=[color(read.querySelector('.metadata-properties-heading'),'::before'),
          color(read.querySelector('.metadata-add-button'),'::before'),...[...text.querySelectorAll('.cm-def')].map(e=>color(e))];
        const punctuation=[color(read.querySelector('.metadata-property-key'),'::after'),
          ...[...text.querySelectorAll('.cm-meta')].map(e=>color(e))];
        const keys=[color(read.querySelector('.metadata-property-key-input')),...[...text.querySelectorAll('.cm-propertyName')].map(e=>color(e))];
        results.push({raw,count,offsets,line,fences,punctuation,keys,edit:first.y-start,read:rect(q('#body-start')).y-rect(read).y,
          inner:rect(text.lastChild).y-first.bottom});
      }
      return results;
    },{size,scale,scheme,rail,phoneClasses});
    for (const c of cases) {
      const near=(a,b,label)=>assert.ok(Math.abs(a-b)<=1,label+' '+JSON.stringify(c));
      const separator=rail?size*scale:c.line;
      near(c.read,5*c.line+separator,'three properties, two delimiter rows and a separator');
      if(c.count<=1)assert.ok(Math.abs(c.edit-c.read)<.1,'body shifted '+JSON.stringify({rail,size,scale,...c}));
      near(c.edit,c.read+Math.max(0,c.count-1)*c.inner,'editor respects real blanks');
      near(c.inner,separator,'ordinary blank line');
      assert.equal(new Set(c.fences).size,1,'matching source and form delimiters');
      assert.equal(new Set(c.punctuation).size,1,'matching source and form colons');
      assert.notEqual(c.fences[0],c.punctuation[0]);
      assert.equal(new Set(c.keys).size,1,'matching source and form labels');
      assert.notEqual(c.keys[0],c.punctuation[0]);
      for (const [dx,dy] of c.offsets) {
        near(dx,0,'value origin');
        near(dy,0,'property row');
      }
    }
  }
}

// The Heading spacing note has no blank between "Before a quote" and
// the quote itself. Model Obsidian's padding separately from actual lines.
export async function headingSpacing(page,phoneClasses) {
  await page.setViewportSize({width:466,height:678});
  for(const classes of ['',phoneClasses,phoneClasses+' has-trailing-rail']){
    const cases=await page.evaluate(async classes=>{
      document.body.className='theme-dark '+classes;
      document.body.style.cssText='--font-text-size:16px;--preferred-text-scale:1';
      document.body.innerHTML='<style>.cm-line{position:relative}.HyperMD-header + .cm-line{padding-top:var(--p-spacing-empty)}</style>'+
        '<div class="mod-root"><div class="markdown-source-view mod-cm6 is-live-preview"><div class="cm-content"></div></div></div>'+
        '<div class="markdown-reading-view"><div class="markdown-preview-sizer markdown-rendered"></div></div>';
      const content=document.querySelector('.cm-content'),reading=document.querySelector('.markdown-preview-sizer');
      const head='<div class="cm-line HyperMD-header">Before a quote</div>';
      const blank='<div class="cm-line HyperMD-empty-line"><br></div>';
      const rect=e=>e.getBoundingClientRect();
      await document.fonts.ready;
      const results=[];
      for(const [next,tag,html] of [
        ['HyperMD-quote','blockquote','<blockquote>Quote</blockquote>'],
        ['HyperMD-list-line','ul','<ul><li>Item</li></ul>'],
        ['HyperMD-header','h4','<h4>Next heading</h4>'],
        ['','div','<div class="callout">Callout</div>']
      ]){
        reading.innerHTML='<div class="el-h3"><h3>Before a quote</h3></div><div class="el-'+tag+'">'+html+'</div>';
        const gap=rect(reading.lastChild.firstChild).top-rect(reading.firstChild.firstChild).bottom;
        for(const count of [0,1,2]){
          content.innerHTML=head+blank.repeat(count)+'<div class="cm-line '+next+'">Text</div>';
          const e=content.lastChild;
          const space=[...content.querySelectorAll('.HyperMD-empty-line')].reduce((sum,line)=>sum+rect(line).height,0);
          results.push({tag,count,gap,space,actual:rect(e).top-rect(content.firstChild).bottom,
            top:parseFloat(getComputedStyle(e).paddingTop),head:parseFloat(getComputedStyle(content.firstChild).paddingTop)});
        }
      }
      return results;
    },classes);
    for(const c of cases) {
      assert.ok(Math.abs(c.actual-c.space)<.1 && c.space>=c.count*15,JSON.stringify(c));
      assert.equal(c.top+c.head,0,'No automatic spacing around '+c.tag);
      assert.equal(c.gap,0,'Reading gap before '+c.tag);
    }
  }
}
