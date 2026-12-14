// Build the stand-alone homepages. No runtime packages are required.
import { readFileSync, mkdirSync, writeFileSync } from 'node:fs';
const root = new URL('../', import.meta.url);
const read = file => readFileSync(new URL(file, import.meta.url), 'utf8');
const fragments = Object.fromEntries(
  ['lead','people','programs','stories','contact','footer','map'].map(key => [key, read(key + '.html')])
);
const rhythm = '<i class="rhythm" aria-hidden="true">' + '<i></i>'.repeat(4) + '</i>';
const icons = {
  down: '<path d="m6 9 6 6 6-6"/>',
  arrow: '<path d="M3 12h17m-7-7 7 7-7 7"/>',
  diagonal: '<path d="M5 19 19 5M6 5h13v13"/>',
  south: '<path d="M12 3v17M5 13l7 7 7-7"/>',
  plus: '<path d="M4 12h16M12 4v16"/>',
  close: '<path d="m5 5 14 14M5 19 19 5"/>',
  menu: '<path d="M2 7h20M2 16h20"/>',
  inbox: '<path d="M2 13l4-9h12l4 9v7H2zM2 13h6l2 3h4l2-3h6"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 6v6l4 2"/>',
  reply: '<path d="M9 5l-6 6 6 6M3 11h10q8 0 8 8"/>',
  mail: '<rect x="2" y="4.5" width="20" height="15" rx="1.5"/><path d="m3 6 9 7 9-7"/>'
};
const icon = name => {
  if (!icons[name]) throw Error(name);
  return '<svg class="icon i-' + name + '" aria-hidden="true" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">' + icons[name] + '</svg>';
};
// Four architectural outlines per service, in the same order as the wordmark colours.
const figures = {
  learning: i => `M${5+11*i} 49V${32-7*i}l10 -5v${17+7*i}z`,
  consulting: i => `M${5+8*i} ${10+3*i}l20 -6v33l-20 6z`,
  platform: i => `M4 ${16+8*i}l24 -12 24 12 -24 12z`,
  diagnostics: i => `M${5+i*7} 28a${12+i*.5} 21 0 1 1 ${24+i} 0a${12+i*.5} 21 0 1 1 -${24+i} 0`
};
function figure(key) {
  const planes = Array.from({length:4}, (_, i) => '<path d="' + figures[key](i) + '"/>');
  return '<svg class="plan" viewBox="0 0 56 56" width="56" height="56" aria-hidden="true">' + planes.join('') + '</svg>';
}
function expand(source) {
  return source.replace(/@@(\w+)/g, (_, key) => expand(fragments[key]));
}
for (const dir of ['', 'ka/', 'en/', 'v3/', 'v3/en/']) {
  const third = dir.startsWith('v3/');
  const lang = dir.endsWith('en/') ? 'en' : 'ka';
  const prefix = '../'.repeat(dir.split('/').length - 1);
  const other = third ? (lang === 'ka' ? 'en/' : '../') : (lang === 'ka' ? 'en/' : 'ka/');
  const html = expand(read(third ? 'workbook.html' : 'home.html'))
    .replace(/\[figure:(\w+)\]/g, (_, key) => figure(key))
    .replaceAll('[rhythm]', rhythm)
    .replace(/\[icon:(\w+)\]/g, (_,key) => icon(key))
    .replaceAll('%%other%%', (third ? '' : prefix) + other + 'index.html')
    .replaceAll('%%break%%', third ? ' ' : '<br>')
    .replaceAll('%%lang%%', lang)
    .replaceAll('%%root%%', prefix)
    .replace(/\{\{([^|{}]*)\|([^{}]*)\}\}/g, (_, ka, en) => lang === 'ka' ? ka : en)
    .replace('data-locale="' + lang + '"', 'data-locale="' + lang + '" aria-current="page"');
  if (html.includes('{{') || html.includes('%%') || html.includes('undefined')) throw Error('Check template fields in ' + dir);
  mkdirSync(new URL(dir, root), {recursive:true});
  writeFileSync(new URL(dir + 'index.html', root), html.trimEnd() + '\n');
}
