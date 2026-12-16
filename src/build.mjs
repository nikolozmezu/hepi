// Build the stand-alone site. No runtime packages are required.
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
  close: '<path d="m5 5 14 14M5 19 19 5"/>',
  menu: '<path d="M2 7h20M2 16h20"/>',
  mail: '<rect x="2" y="4.5" width="20" height="15" rx="1.5"/><path d="m3 6 9 7 9-7"/>'
};
const icon = name => {
  if (!icons[name]) throw Error(name);
  return '<svg class="icon i-' + name + '" aria-hidden="true" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">' + icons[name] + '</svg>';
};

// Each page shares one header, footer, and pair of language links.
function render(key) {
  return read(key + '.html').trimEnd().replace(/@@([\w-]+)/g, (_,name) => render(name));
}

const pages = {
  home: {
    path: '',
    meta: render('home-meta'),
    main: ['lead', 'people', 'catalogue', 'programs', 'stories', 'contact'].map(render).join('\n'),
    css: 'about-letters.css?rev=white-sky-black'
  },
  business: {
    path: 'business/',
    meta: `  <title>{{ბიზნესისთვის|For business owners}} — HEPI</title>
  <meta name="description" content="{{გაიგეთ, რა აფერხებს ბიზნესის ზრდას და შეარჩიეთ დიაგნოსტიკა, კონსალტინგი ან გუნდის სწავლება.|Find out what’s holding your business back and choose between diagnostics, consulting and team training.}}">`,
    main: render('business'),
    css: 'business.css?rev=professionals'
  },
  professionals: {
    path: 'professionals/',
    meta: `  <title>{{პროფესიონალებისთვის|For Professionals &amp; Managers}} — HEPI</title>
  <meta name="description" content="{{შეარჩიეთ პროგრამა გუნდის მართვაში, AI-ის გამოყენებასა თუ ფინანსების ანალიზში. სცადეთ სავარჯიშო და დაგეგმეთ ტრენინგი თქვენი გუნდისთვის.|Explore HEPI programs in team leadership, AI at work and financial analysis. Try a budgeting exercise or request training for your team.}}">`,
    main: render('professionals'),
    css: 'professionals.css'
  }
};

function build(lang, name, dir = lang + '/' + pages[name].path) {
  const page = pages[name];
  const prefix = '../'.repeat(dir.split('/').length - 1);
  const href = (key, locale = lang) => prefix + locale + '/' + pages[key].path + 'index.html';
  const home = name === 'home' ? '' : href('home');
  // Pending destinations retain their homepage summaries and dialogs.
  function navigation(route) {
    if (route === 'home') return `href="${home || '#top'}"`;
    if (pages[route]) return `href="${href(route)}"` + (route === name ? ' aria-current="page"' : '');
    if (route === 'contact' || (route === 'programs' && name === 'professionals')) return `href="#${route}"`;
    const view = route === 'personal-development' ? 'individuals' : null;
    const target = view ? 'personal' : route;
    if (view && home) return `href="${home}?view=${view}#${target}"`;
    return `href="${home}#${target}"` + (view ? ` data-open="${view}"` : '');
  }
  const html = render('home')
    .replace('%%meta%%', page.meta)
    .replace('%%main%%', page.main)
    .replace('%%extraStyles%%', page.css ? `\n  <link rel="stylesheet" href="${prefix}${page.css}">` : '')
    .replace(/\[nav:([\w-]+)\]/g, (_,route) => navigation(route))
    .replaceAll('%%home%%', href('home'))
    .replaceAll('%%kaPage%%', href(name,'ka'))
    .replaceAll('%%enPage%%', href(name,'en'))
    .replaceAll('%%otherPage%%', href(name,lang === 'ka' ? 'en' : 'ka'))
    .replaceAll('[rhythm]', rhythm)
    .replace(/\[icon:(\w+)\]/g, (_,key) => icon(key))
    .replaceAll('%%lang%%', lang)
    .replaceAll('%%root%%', prefix)
    .replace(/\{\{([^|{}]*)\|([^{}]*)\}\}/g, (_, ka, en) => lang === 'ka' ? ka : en)
    .replace('data-locale="' + lang + '"', 'data-locale="' + lang + '" aria-current="page"');
  if (/\{\{|%%|undefined|\[(icon|nav):|@@/.test(html)) throw Error('Check template fields in ' + dir);
  if (html.match(/<h1\b/g)?.length !== 1) throw Error('Check page heading in ' + dir);
  mkdirSync(new URL(dir, root), {recursive:true});
  writeFileSync(new URL(dir + 'index.html', root), html.trimEnd() + '\n');
}

build('ka', 'home', '');
for (const lang of ['ka','en']) {
  for (const name of Object.keys(pages)) build(lang, name);
}
