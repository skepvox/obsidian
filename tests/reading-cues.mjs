import assert from 'node:assert/strict';

// These controls live in separate leaves in Obsidian. Use different host
// colors to detect a rule leaking into an inactive row or another view.
export async function readingCues(page, css, phoneClasses) {
  const hit='<span class="search-result-file-matched-text">lantern</span>';
  const fields='<div class="metadata-container" data-property-count="1"><div class="metadata-property-value">'+
    '<div class="date-input"><span class="date-input-segment" tabindex="0">08</span>:<span class="date-input-segment" tabindex="0">30</span></div></div></div>';
  await page.setContent(`<style>
    body {margin:0; font:var(--font-preferred-size)/1.62 var(--font-text-theme); color:var(--text-normal)}
    .search-result-file-match {padding:6px}
    .has-focus {box-shadow:inset 0 0 0 2px var(--sk-signal)}
    .thumbnail {display:inline-block;border:8px solid transparent}
    .thumbnail::before {content:"";box-shadow:0 1px 2px black}
    .thumbnail::after {content:attr(data-page-label);color:var(--text-muted);background:var(--background-secondary)}
    .footnote-ref a,.cm-footref {color:var(--footnote-ref-color,var(--text-muted))}
    .footnote-backref {color:var(--text-faint)}
    .footnote-id {color:var(--footnote-id-color,var(--text-muted))}
    .footnote-id.mod-no-occurrences {color:var(--text-faint)}
    .footnotes-view {padding-inline:10px}
    .date-picker-day {display:inline-block;width:32px;line-height:32px;text-align:center}
    .date-picker-day-selected {color:var(--text-on-accent);background-color:var(--interactive-accent);box-shadow:0 0 0 2px var(--sk-signal)}
    .tree-item-self {color:var(--nav-heading-color,var(--text-muted))}
    .date-input-segment:focus {background-color:var(--text-selection)}
  </style>
  <div class="workspace-leaf mod-active">
    <div class="workspace-leaf-content" data-type="search">
      <div class="search-result-file-title">${hit}</div>
      <div id="first" class="search-result-file-match has-focus">First ${hit}</div>
      <div id="second" class="search-result-file-match">Second ${hit}</div>
    </div>
    <div class="workspace-leaf-content" data-type="pdf"><div class="pdf-sidebar-container">
      <span class="thumbnail selected" data-loaded data-page-label="1"></span>
      <span class="thumbnail" data-loaded data-page-label="2"></span>
      <span class="thumbnail selected" data-page-label="3"></span>
      <span class="thumbnail selected" data-loaded data-page-label=""></span>
      <span class="thumbnail selected" data-loaded></span>
    </div></div>
    <div class="workspace-leaf-content" data-type="backlink">${hit}</div>
  </div>
  <div class="mod-root"><div class="workspace-leaf-content" data-type="markdown"><div class="view-content">
    <div class="markdown-reading-view"><div class="markdown-preview-view">${fields}
      <span class="footnote-ref"><a>1</a></span><a class="footnote-backref">↩</a>
      <div class="embedded-backlinks"><div class="backlink-pane">
        <div class="tree-item-self">Linked mentions</div><div class="tree-item-self is-collapsed">Unlinked mentions</div>${hit}
      </div></div>
      <div class="block-language-query">${hit}</div>
    </div></div>
    <div class="markdown-source-view is-live-preview"><span class="cm-footref">1</span>${fields}</div>
    <div class="markdown-source-view"><span class="cm-footref">1</span></div>
  </div></div></div>
  <div class="footnotes-view"><span class="footnote-id">11.</span> Cited<br><span class="footnote-id mod-no-occurrences">12.</span> Unused</div>
  <div class="date-picker-popup"><span class="date-picker-title">January</span>
    <span class="date-picker-day date-picker-day-today date-picker-day-selected">1</span><span class="date-picker-day">8</span>
  </div>`);
  await page.addStyleTag({content:css});
  for(const [width,size,dir,layout] of [
    [740,16,'ltr',''],
    [393,16,'ltr',phoneClasses],
    [466,16,'ltr',phoneClasses+' has-trailing-rail'],
    [951,16,'ltr',phoneClasses+' is-fold-open has-leading-rail'],
    [469,20,'rtl',phoneClasses+' has-leading-rail'],
    [320,22,'rtl',phoneClasses]
  ]){
    await page.setViewportSize({width,height:1000});
    for(const mode of ['light','dark']){
      const id=[mode,width,dir].join(' ');
      await page.evaluate(({classes,dir,size})=>{
        document.body.className=classes;
        document.body.dir=dir;
        document.body.style.setProperty('--font-preferred-size',size+'px');
      },{classes:'theme-'+mode+' '+layout,dir,size});
      await page.locator('#second').hover();
      const checks=await page.evaluate(async()=>{
        await document.fonts.ready;
        const q=s=>document.querySelector(s), all=s=>Array.from(document.querySelectorAll(s));
        const style=(s,p)=>getComputedStyle(typeof s==='string'?q(s):s,p);
        const color=(s,p)=>style(s,p).color, bg=(s,p)=>style(s,p).backgroundColor;
        const role=name=>{
          const span=document.createElement('span');
          span.style.color='var(--'+name+')';
          document.body.append(span);
          const ink=color(span);span.remove();return ink;
        };
        const signal=role('sk-signal'),title=role('sk-title'),paper=role('background-primary');
        const match=role('sk-match'),link=role('sk-link'),muted=role('text-muted');
        const box=e=>{const {x,y,width,height}=e.getBoundingClientRect();return [x,y,width,height]};
        const boxes=()=>JSON.stringify(all('body *:not(style)').map(box));
        const initial=boxes(), rows=all('.search-result-file-match');
        const paints=()=>rows.map(e=>bg(e.firstElementChild));
        const checks={};
        checks.focus=paints()[0]===signal&&paints()[1]===match&&style('#first').boxShadow.includes('inset');
        checks.title=bg('.search-result-file-title span')===match&&color('#first span')===paper;
        rows[1].classList.add('mobile-tap');
        checks.press=paints()[0]===match&&paints()[1]===signal;
        rows[1].classList.remove('mobile-tap');
        rows[0].classList.remove('has-focus');
        checks.hover=paints()[1]===(matchMedia('(hover: hover)').matches?signal:match);
        rows[0].classList.add('has-focus');
        const thumbs=all('.thumbnail');
        const label=t=>[color(t,'::after'),bg(t,'::after')].join();
        checks.pdf=label(thumbs[0])===[paper,signal].join()&&thumbs.slice(1).every(t=>label(t)===[muted,role('background-secondary')].join());
        // The computed outline shorthand includes currentColor even when
        // there is no outline. Check the actual stroke and corners.
        const frame=t=>['','::before','::after'].flatMap(pseudo=>{
          const s=style(t,pseudo||null);
          return [s.borderWidth,s.borderRadius,s.outlineStyle,s.outlineWidth,s.boxShadow];
        }).join();
        checks.frame=thumbs.every(t=>frame(t)===frame(thumbs[1]));
        thumbs[0].classList.remove('selected');thumbs[1].classList.add('selected');
        checks.moved=label(thumbs[1])===[paper,signal].join()&&label(thumbs[0])===label(thumbs[2]);
        thumbs[0].classList.add('selected');thumbs[1].classList.remove('selected');
        checks.refs=['.footnote-ref a','.footnote-backref','.is-live-preview .cm-footref','.footnote-id'].every(s=>color(s)===link);
        const mark=style('.mod-no-occurrences','::before');
        checks.unused=mark.borderInlineStartWidth==='2px'&&mark.pointerEvents==='none'&&color('.mod-no-occurrences')===role('text-faint');
        checks.source=color('.markdown-source-view:not(.is-live-preview) .cm-footref')===muted;
        const today=q('.date-picker-day-today'),other=today.nextElementSibling;
        const selected=[bg(today),style(today).boxShadow].join();
        today.classList.remove('date-picker-day-selected');other.classList.add('date-picker-day-selected');
        checks.today=color('.date-picker-title')===title&&style(today).backgroundImage.includes('gradient')&&style(other).backgroundImage==='none'&&[bg(other),style(other).boxShadow].join()===selected;
        today.classList.add('date-picker-day-selected');other.classList.remove('date-picker-day-selected');
        checks.both=style(today).backgroundImage.includes('gradient')&&bg(today)===role('interactive-accent');
        checks.fields=all('.date-input').every(input=>{
          const minute=input.lastElementChild, active=()=>style(minute).textDecorationLine==='underline';
          minute.focus();
          const on=active()&&color(minute)===title&&bg(minute)===role('text-selection');
          const skip=['mod-native','is-all-selected','is-empty'].every(c=>{
            input.classList.add(c);const off=!active();input.classList.remove(c);return off;
          });
          input.setAttribute('aria-invalid','true');const invalid=!active();input.removeAttribute('aria-invalid');
          minute.classList.add('is-placeholder');const empty=!active();minute.classList.remove('is-placeholder');
          minute.blur();return on&&skip&&invalid&&empty&&!active();
        });
        checks.backlinks=color('.tree-item-self')===title&&color('.is-collapsed')===muted&&bg('.backlink-pane span')===match&&color('.backlink-pane span')===title&&style('.backlink-pane span').fontWeight==='400'&&style('[data-type=backlink] span').fontWeight==='600';
        checks.query=bg('.block-language-query span')!==match;
        checks.geometry=initial===boxes();
        return checks;
      });
      for(const [label,ok] of Object.entries(checks))assert.ok(ok,id+' '+label);
    }
  }
  for(const media of [{media:'print'},{media:'screen',contrast:'more'},{media:'screen',forcedColors:'active'}]){
    await page.emulateMedia(media);
    const result=await page.evaluate(()=>{
      const style=(s,p)=>getComputedStyle(document.querySelector(s),p);
      const badge=style('.thumbnail','::after');
      return [!style('.date-picker-day').backgroundImage.includes('gradient'),
        badge.backgroundColor===style('.thumbnail:nth-child(2)','::after').backgroundColor,
        !style('.cm-footref').getPropertyValue('--footnote-ref-color')];
    });
    if(media.contrast)assert.ok(result[2]);
    else if(!media.forcedColors||await page.evaluate(()=>matchMedia('(forced-colors: active)').matches))assert.deepEqual(result,[true,true,true]);
  }
  await page.emulateMedia({media:'screen',contrast:'no-preference',forcedColors:'none'});
}
