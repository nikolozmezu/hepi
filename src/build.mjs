// Build the stand-alone homepages. No runtime packages are required.
import { readFileSync, mkdirSync, writeFileSync } from 'node:fs';
const root = new URL('../', import.meta.url);
const read = file => readFileSync(new URL(file, import.meta.url), 'utf8');
const rhythm = '<i class="rhythm" aria-hidden="true">' + '<i></i>'.repeat(4) + '</i>';
const icons = {
  down: '<path d="m6 9 6 6 6-6"/>',
  arrow: '<path d="M3 12h17m-7-7 7 7-7 7"/>',
  diagonal: '<path d="M5 19 19 5M6 5h13v13"/>',
  south: '<path d="M12 3v17M5 13l7 7 7-7"/>',
  plus: '<path d="M4 12h16M12 4v16"/>',
  book: '<path d="M2 5q5-2 10 1 5-3 10-1v14q-5-2-10 1-5-3-10-1zM12 6v14"/>',
  talk: '<path d="M15 12H8l-4 3v-3H2V3h13zM10 16v2h6l4 3v-3h2V9h-3"/>',
  layers: '<path d="m12 3 10 5-10 5L2 8zM2 12l10 5 10-5M2 16l10 5 10-5"/>',
  search: '<circle cx="10" cy="10" r="7.5"/><path d="m16 16 6 6M6.5 12l2-2 2 1 3-4"/>',
  close: '<path d="m5 5 14 14M5 19 19 5"/>',
  menu: '<path d="M2 7h20M2 16h20"/>',
  mail: '<rect x="2" y="4.5" width="20" height="15" rx="1.5"/><path d="m3 6 9 7 9-7"/>'
};
const icon = name => {
  if (!icons[name]) throw Error(name);
  return '<svg class="icon i-' + name + '" aria-hidden="true" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">' + icons[name] + '</svg>';
};
// V2 replaces only selected sections. Shared copy, forms and menus have one source.
function render(key, illustrated) {
  const file = illustrated && ['lead','about','catalogue','journal'].includes(key) ? key + '-v2' : key;
  return read(file + '.html').trimEnd().replace(/@@([\w-]+)/g, (_, name) => render(name, illustrated));
}
for (const dir of ['', 'ka/', 'en/', 'v2/', 'v2/en/']) {
  const illustrated = dir.startsWith('v2/');
  const lang = dir.endsWith('en/') ? 'en' : 'ka';
  const version = illustrated ? '2' : '1';
  const prefix = '../'.repeat(dir.split('/').length - 1);
  const ka = prefix + (illustrated ? 'v2/' : 'ka/') + 'index.html';
  const en = prefix + (illustrated ? 'v2/en/' : 'en/') + 'index.html';
  const css = illustrated ? ['illustrated.css','services-v2.css','sections-v2.css'] : [];
  const html = render('home', illustrated)
    .replace('%%wordmark%%', illustrated ? 'hepi-navy.png' : 'hepi.png')
    .replace('%%theme%%', illustrated ? '#fcfbf7' : '#070d23')
    .replaceAll('%%edition%%', illustrated ? 'people' : 'letters')
    .replaceAll('[rhythm]', rhythm)
    .replace(/\[icon:(\w+)\]/g, (_,key) => icon(key))
    .replace('%%extraStyles%%', css.map(file => '\n  <link rel="stylesheet" href="' + prefix + file + '?rev=people">').join(''))
    .replaceAll('%%kaPage%%', ka)
    .replaceAll('%%enPage%%', en)
    .replaceAll('%%otherPage%%', lang === 'ka' ? en : ka)
    .replaceAll('%%v1Page%%', prefix + (lang === 'ka' ? '' : 'en/') + 'index.html')
    .replaceAll('%%v2Page%%', prefix + (lang === 'ka' ? 'v2/' : 'v2/en/') + 'index.html')
    .replace('%%version%%', version)
    .replace('data-version="' + version + '" aria-label', 'data-version="' + version + '" aria-current="page" aria-label')
    .replaceAll('%%lang%%', lang)
    .replaceAll('%%root%%', prefix)
    .replace(/\{\{([^|{}]*)\|([^{}]*)\}\}/g, (_, ka, en) => lang === 'ka' ? ka : en)
    .replace('data-locale="' + lang + '"', 'data-locale="' + lang + '" aria-current="page"');
  if (html.includes('{{') || html.includes('%%') || html.includes('undefined')) throw Error('Check template fields in ' + dir);
  mkdirSync(new URL(dir, root), {recursive:true});
  writeFileSync(new URL(dir + 'index.html', root), html.trimEnd() + '\n');
}
