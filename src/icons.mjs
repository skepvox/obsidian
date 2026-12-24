import {readFileSync} from 'node:fs';

// Preserve the original outlines, including the Markdown M and the Excel X.
// See licenses/CREDITS.txt for attribution and changes of format.
const symbols = JSON.parse(readFileSync(new URL('./symbols.json', import.meta.url)));
const extras = {
  video:'M.5 2H15.5V14H.5ZM2 3.5H4V5H2ZM6 3.5H8V5H6ZM10 3.5H12V5H10ZM6 6L10.5 8.5L6 11Z',
  canvas:'M1 1H8V7H1ZM9 9H15V15H9ZM9 3H13V8H11.5V4.5H9ZM3 8H4.5V11.5H8V13H3Z',
  base: 'M1 3L8 .5L15 3V5L8 7.5L1 5ZM1 6.5L8 9L15 6.5V9L8 11.5L1 9ZM1 10.5L8 13L15 10.5V13L8 15.5L1 13Z',
  code:'M.5 8L5 3.5L6.2 4.7L2.9 8L6.2 11.3L5 12.5ZM15.5 8L11 3.5L9.8 4.7L13.1 8L9.8 11.3L11 12.5ZM6.1 14L8.5 2H10L7.6 14Z',
};
const colors = {
  note:'text-muted', book:'sk-title', pdf:'sk-red', sheet:'sk-green',
  csv:'sk-green', text:'sk-green', word:'sk-blue', slides:'sk-sand',
  image:'sk-iris', css:'sk-iris', audio:'sk-mint', video:'sk-rose',
  python:'sk-gold', json:'sk-gold', base:'sk-mint', canvas:'sk-blue'
};
const masks = {};
for (const [key,{path}] of Object.entries(symbols)) {
  const folder = key === 'open' || key === 'closed';
  const svg = stroke => '<svg xmlns="http://www.w3.org/2000/svg" viewBox="'+(folder || key === 'empty' ? '-144 -144 2336 2336' : '-24 -24 2096 2096')+'"><path transform="translate(0 1638) scale(1 -1)" '+stroke+' d="'+path+'"/></svg>';
  masks[key] = svg(folder ? 'stroke="black" stroke-width="265" stroke-linejoin="round"' : '');
  if (folder) masks[key+'fill'] = svg('');
}
for (const [key,d] of Object.entries(extras)) {
  masks[key] = '<svg viewBox="0 0 16 16" xmlns="http://www.w3.org/2000/svg"><path fill-rule="evenodd" d="'+d+'"/></svg>';
}

export const extensions = {
  note:'md markdown', text:'txt rtf', pdf:'pdf', python:'py pyw', json:'json jsonl yaml yml',
  code:'js ts cjs mjs tsx jsx rs rb html xml go c cpp java toml sh', css:'css scss',
  canvas:'canvas', base:'base', csv:'csv tsv', sheet:'xls xlsx ods numbers',
  slides:'ppt pptx odp key', word:'doc docx odt pages',
  image:'png jpg jpeg gif svg avif bmp webp heic tif tiff',
  audio:'mp3 flac wav ogg m4a opus aac aiff aif wma', video:'mp4 ogv webm mov mkv m4v'
};

export function icons() {
  const defs = Object.entries(masks).map(([key,svg]) =>
    '  --sk-icon-'+key+': url("data:image/svg+xml;base64,'+Buffer.from(svg).toString('base64')+'");'
  );
  const groups = Object.entries(extensions).map(([key,types])=>{
    const selectors = types.split(' ').flatMap(ext=>[
      '.nav-file-title[data-path$=".'+ext+'" i]',
      '.tree-item[data-path$=".'+ext+'" i] > .bookmark > .tree-item-icon > svg.lucide-file'
    ]);
    return selectors.join(',\n')+' {\n  --sk-file: var(--sk-icon-'+key+');\n  --sk-file-color: var(--'+(colors[key] || 'text-muted')+');\n}';
  });
  return 'body {\n'+defs.join('\n')+'\n}\n\n'+groups.join('\n\n');
}
