// Build the stand-alone homepages. No runtime packages are required.
import { readFileSync, mkdirSync, writeFileSync } from 'node:fs';
const root = new URL('../', import.meta.url);
const read = file => readFileSync(new URL(file, import.meta.url), 'utf8');
const page = read('home.html');
const fragments = Object.fromEntries(['lead','people','programs','stories','contact','footer'].map(key => [key, read(key + '.html')]));
const rhythm = '<i class="rhythm" aria-hidden="true">' + '<i></i>'.repeat(4) + '</i>';
const icons = {
  down: '<path d="m6 9 6 6 6-6"/>',
  arrow: '<path d="M3 12h17m-7-7 7 7-7 7"/>',
  diagonal: '<path d="M5 19 19 5M6 5h13v13"/>',
  south: '<path d="M12 3v17M5 13l7 7 7-7"/>',
  plus: '<path d="M4 12h16M12 4v16"/>',
  close: '<path d="m5 5 14 14M5 19 19 5"/>',
  menu: '<path d="M2 7h20M2 16h20"/>',
  mail: '<rect x="2" y="4.5" width="20" height="15" rx="1.5"/><path d="m3 6 9 7 9-7"/>'
};
const icon = name => {
  if (!icons[name]) throw Error(name);
  return '<svg class="icon i-' + name + '" aria-hidden="true" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">' + icons[name] + '</svg>';
};
const source = page.replace(/@@(\w+)/g, (_, key) => fragments[key])
  .replaceAll('[rhythm]', rhythm)
  .replace(/\[icon:(\w+)\]/g, (_,key) => icon(key));
for (const dir of ['', 'ka/', 'en/']) {
  const lang = dir === 'en/' ? 'en' : 'ka';
  const prefix = dir ? '../' : '';
  const html = source
    .replaceAll('%%lang%%', lang)
    .replaceAll('%%root%%', prefix)
    .replace(/\{\{([^|{}]*)\|([^{}]*)\}\}/g, (_, ka, en) => lang === 'ka' ? ka : en)
    .replace('data-locale="' + lang + '"', 'data-locale="' + lang + '" aria-current="page"');
  if (html.includes('{{') || html.includes('%%') || html.includes('undefined')) throw Error('Check template fields in ' + dir);
  mkdirSync(new URL(dir, root), {recursive:true});
  writeFileSync(new URL(dir + 'index.html', root), html.trimEnd() + '\n');
}
