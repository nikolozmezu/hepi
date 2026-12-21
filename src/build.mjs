// Build the stand-alone site. No runtime packages are required.
import { readFileSync, mkdirSync, writeFileSync } from 'node:fs';
import { blogPages } from './blog.mjs';
const root = new URL('../', import.meta.url);
const read = file => readFileSync(new URL(file, import.meta.url), 'utf8');
const rhythm = '<i class="rhythm" aria-hidden="true">' + '<i></i>'.repeat(4) + '</i>';
const icons = {
  bookmark: '<path d="M6 3h12a1 1 0 0 1 1 1v17l-7-4.5L5 21V4a1 1 0 0 1 1-1Z"/>',
  target: '<circle cx="11" cy="13" r="9"/><circle cx="11" cy="13" r="5"/><path d="m11 13 7-7m0 0V3l3-2v3h2l-2 2z"/>',
  org: '<rect x="9" y="3" width="6" height="5" rx="1"/><rect x="2" y="16" width="6" height="5" rx="1"/><rect x="16" y="16" width="6" height="5" rx="1"/><path d="M12 8v4m-7 4v-4h14v4"/>',
  flow: '<path d="M4 10a8 8 0 0 1 14-3l2 3m0-6v6h-6m6 4a8 8 0 0 1-14 3l-2-3m0 6v-6h6"/>',
  book: '<path d="M12 6C9 4 5 4 2 5v14c3-1 7-1 10 1 3-2 7-2 10-1V5c-3-1-7-1-10 1Zm0 0v14"/>',
  down: '<path d="m6 9 6 6 6-6"/>',
  arrow: '<path d="M3 12h17m-7-7 7 7-7 7"/>',
  diagonal: '<path d="M5 19 19 5M6 5h13v13"/>',
  south: '<path d="M12 3v17M5 13l7 7 7-7"/>',
  plus: '<path d="M4 12h16M12 4v16"/>',
  minus: '<path d="M4 12h16"/>',
  check: '<path d="m4 12 5 5L20 6"/>',
  close: '<path d="m5 5 14 14M5 19 19 5"/>',
  menu: '<path d="M2 7h20M2 16h20"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  chat: '<path d="M5 4h14a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H9l-6 3V6a2 2 0 0 1 2-2ZM8 9h8M8 13h5"/>',
  laptop: '<path d="M4 16V5h16v11M2 16h20l-1 3H3zM8.5 8.5l2 2-2 2M13 12.5h2.5"/>',
  globe: '<circle cx="12" cy="12" r="9.5"/><ellipse cx="12" cy="12" rx="4" ry="9.5"/><path d="M2.5 12h19"/>',
  phone: '<path d="M8.5 3H5a2 2 0 0 0-2 2.3A18 18 0 0 0 18.7 21a2 2 0 0 0 2.3-2v-3.5l-5-2-2.2 2.2a15 15 0 0 1-5.5-5.5L10.5 8z"/>',
  briefcase: '<rect x="3" y="7" width="18" height="13" rx="2"/><path d="M9 7V4h6v3M3 11q9 5 18 0M12 13v2"/>',
  chart: '<path d="M3 20h18M6 16V9m6 7V4m6 12v-5"/>',
  search: '<circle cx="10" cy="10" r="6.5"/><path d="m15 15 6 6"/>',
  people: '<circle cx="9" cy="7" r="3.5"/><path d="M2 20v-2a6 5 0 0 1 6-5h2a6 5 0 0 1 6 5v2M16 4a3.5 3.5 0 0 1 0 7m2 3q4 1 4 6"/>',
  shop: '<path d="M4 12v8h16v-8M9 20v-5h6v5M5 4h14l2 5a3 3 0 0 1-6 0 3 3 0 0 1-6 0 3 3 0 0 1-6 0zM9 9l1-5m5 5-1-5"/>',
  copy: '<rect x="8" y="8" width="12" height="13" rx="2"/><path d="M15 5V3H4v13h1"/>',
  print: '<path d="M6 8V3h12v5m0 9h3V8H3v9h3m0-3h12v7H6zM17 11h1"/>',
  reset: '<path d="M4 11a8 8 0 1 1 2 6M4 5v6h6"/>',
  sliders: '<path d="M3 7h5m4 0h9M3 17h10m4 0h4"/><circle cx="10" cy="7" r="2"/><circle cx="15" cy="17" r="2"/>',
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

// Keep the homepage and directory on the same titles, formats and filter values.
// An exercise is a sibling link, separate from the button that opens the course.
function cataloguePage() {
  const exercises = {
    leadership: ['work-planner', '{{სცადეთ დელეგირება|Try delegating a task}}'],
    'ai-work': ['work-notes', '{{იპოვეთ AI-ის შეცდომა|Spot the AI error}}'],
    finance: ['work-budget', '{{შეადარეთ ხარჯები|Compare the costs}}']
  };
  const items = render('program-items').replace(/<button [^>]*data-open="([\w-]+)"[^>]*>[\s\S]*?<\/button>/g,
    (button, id) => {
      const [art, label] = exercises[id];
      const illustrated = button.replace(/<img [^>]+>/,
        `<svg class="program-art" viewBox="0 0 200 144" aria-hidden="true"><use href="#${art}"/></svg>`);
      return `<article class="catalogue-entry">
      ${illustrated}
      <a class="text-link sample" href="%%professionals%%?exercise=${id}#practice">${label} [icon:diagonal]</a>
    </article>`;
    });
  if (items.includes('<img ') || items.match(/class="catalogue-entry"/g)?.length !== Object.keys(exercises).length) {
    throw Error('Check the program entries and exercise links');
  }
  return render('programs-page').replace('%%catalogueItems%%',items);
}

// Use the same labels as the homepage enquiry form, program dialogs and consulting list.
function contactPage() {
  const symbols = {general:'chat', training:'book', team:'people', consulting:'briefcase', diagnostics:'chart', community:'globe'};
  const buttons = render('contact-options').trim().replace(/<option value="([\w-]+)">([^<]+)<\/option>/g,
    (_,value,label) => `<button type="button" value="${value}" aria-controls="contact-form">[icon:${symbols[value]}]${label}[icon:arrow]</button>`);
  function options(source, pattern) {
    const matches = [...render(source).matchAll(pattern)];
    if (!matches.length) throw Error('No contact options for ' + source);
    return matches.map(([,value,label]) => `<option value="${value}">${label}</option>`).join('\n          ');
  }
  return render('contact-page')
    .replace('%%subjectButtons%%', buttons)
    .replace('%%programOptions%%', options('programs', /<template id="([\w-]+)" data-program>[\s\S]*?<h2>([^<]+)<\/h2>/g))
    .replace('%%areaOptions%%', options('consulting', /aria-controls="case-([\w-]+)">\[icon:\w+\]([^<]+?)\[icon:arrow\]<\/button>/g));
}

const pages = {
  home: {
    path: '',
    meta: render('home-meta'),
    main: ['lead', 'catalogue', 'programs', 'stories', 'contact'].map(render).join('\n'),
    css: ['about-letters.css?rev=white-sky-black', 'homepage.css']
  },
  business: {
    path: 'business/',
    meta: `  <title>{{ბიზნესისთვის|For business owners}} — HEPI</title>
  <meta name="description" content="{{გაიგეთ, რა აფერხებს ბიზნესის ზრდას და შეარჩიეთ დიაგნოსტიკა, კონსალტინგი ან გუნდის სწავლება.|Find out what’s holding your business back and choose between diagnostics, consulting and team training.}}">`,
    main: render('business'),
    css: 'business.css?rev=orders'
  },
  professionals: {
    path: 'professionals/',
    meta: `  <title>{{პროფესიონალებისთვის|For Professionals &amp; Managers}} — HEPI</title>
  <meta name="description" content="{{შეარჩიეთ პროგრამა გუნდის მართვაში, AI-ის გამოყენებასა თუ ფინანსების ანალიზში. სცადეთ სავარჯიშო და დაგეგმეთ ტრენინგი თქვენი გუნდისთვის.|Explore HEPI programs in team leadership, AI at work and financial analysis. Try a budgeting exercise or request training for your team.}}">`,
    main: render('professionals'),
    css: 'professionals.css?rev=exercises'
  },
  'personal-development': {
    path: 'personal-development/',
    meta: `  <title>{{პიროვნული განვითარებისთვის|Personal Development}} — HEPI</title>
  <meta name="description" content="{{აირჩიეთ ერთკვირიანი გეგმა დროის მართვის, კომუნიკაციის, AI-ის გამოყენების, კარიერის ან ბიზნესის საფუძვლების შესასწავლად. გაეცანით HEPI-ის ვორქშოფებს.|Choose a one-week plan for time management, communication, AI skills, career planning or business basics. Explore workshops at HEPI.}}">`,
    main: render('personal-development'),
    css: 'personal-development.css?rev=week',
    scriptRev: 'week'
  },
  programs: {
    path: 'programs/',
    meta: `  <title>{{სასწავლო პროგრამები|Training Programs}} — HEPI</title>
  <meta name="description" content="{{შეარჩიეთ HEPI-ის ტრენინგი, ვორქშოფი ან მასტერკლასი თემისა და აუდიტორიის მიხედვით. მოითხოვეთ ინფორმაცია შემდეგი ჯგუფის შესახებ ან დაგეგმეთ ტრენინგი გუნდისთვის.|Explore HEPI training, workshops and masterclasses by audience, subject and format. Ask about the next group or arrange training for your team.}}">`,
    main: cataloguePage(),
    css: 'programs.css?rev=practice',
    scriptRev: 'practice'
  },
  consulting: {
    path: 'consulting/',
    meta: `  <title>{{კონსალტინგი და დანერგვა|Consulting &amp; Implementation}} — HEPI</title>
  <meta name="description" content="{{გაეცანით HEPI-ის საკონსულტაციო მიმართულებებს, ნახეთ პროცესის დანერგვის მაგალითი და განიხილეთ თქვენი პროექტი ჩვენს გუნდთან.|Explore HEPI consulting in sales, strategy, management, people, finance and operations. See how a new approval process works and discuss your project.}}">`,
    main: render('consulting'),
    css: 'consulting.css?rev=cases',
    scriptRev: 'cases'
  },
  diagnostics: {
    path: 'diagnostics/',
    meta: `  <title>{{დიაგნოსტიკა და გაუმჯობესება|Diagnostics &amp; Continuous Improvement}} — HEPI</title>
  <meta name="description" content="{{ნახეთ, როგორ ადგენს HEPI, სად ფერხდება სამუშაო პროცესი. შეადარეთ გაყიდვების ორი არხი და მოითხოვეთ თქვენი ბიზნესის შეფასება.|See how HEPI reviews your processes and data to decide what to improve first. Compare two sales channels and request a business assessment.}}">`,
    main: render('diagnostics'),
    css: 'diagnostics.css?rev=review',
    scriptRev: 'review'
  },
  community: {
    path: 'community/',
    meta: `  <title>HEPI Community — {{ვორქშოფები და შეხვედრები|Workshops &amp; events}}</title>
  <meta name="description" content="{{გაეცანით HEPI Community-ის უფასო ვორქშოფებს, პროფესიულ შეხვედრებსა და საუბრებს ექსპერტებთან. აირჩიეთ თემა და მოითხოვეთ მომდევნო შეხვედრის დეტალები.|Explore free HEPI Community workshops, networking events and conversations with experts. Choose a topic and ask about the next event.}}">`,
    main: render('community'),
    css: 'community.css?rev=roundtable',
    scriptRev: 'roundtable'
  },
  about: {
    path: 'about/',
    meta: `  <title>{{ჩვენ შესახებ|About Us}} — HEPI</title>
  <meta name="description" content="{{გაიგეთ, რას ნიშნავს HEPI და როგორ ვაკავშირებთ სწავლებას, კონსალტინგსა და ტექნოლოგიას ყოველდღიურ სამუშაოსთან.|Learn what HEPI stands for and how our team brings training, consulting and technology into day-to-day work.}}">`,
    main: render('about'),
    css: 'about.css?rev=team',
    scriptRev: 'team'
  },
  contact: {
    path: 'contact/',
    meta: `  <title>{{კონტაქტი|Contact}} — HEPI</title>
  <meta name="description" content="{{მოგვწერეთ მისამართზე contact@hepi.ge ან მოამზადეთ წერილი სასწავლო პროგრამებზე, კონსალტინგზე, დიაგნოსტიკასა თუ HEPI Community-ის შეხვედრებზე.|Email contact@hepi.ge or prepare an enquiry about training, consulting, business diagnostics or HEPI Community events.}}">`,
    main: contactPage(),
    css: 'contact.css?rev=letter',
    scriptRev: 'letter'
  },
  ...blogPages(render)
};

function build(lang, name, dir = lang + '/' + pages[name].path) {
  const page = pages[name];
  const prefix = '../'.repeat(dir.split('/').length - 1);
  const href = (key, locale = lang) => prefix + locale + '/' + pages[key].path + 'index.html';
  const home = name === 'home' ? '' : href('home');
  const contactTopic = {programs:'training', consulting:'consulting', diagnostics:'diagnostics', community:'community'}[name];
  function navigation(route) {
    if (route === 'home') return `href="${home || '#top'}"`;
    if (route === 'contact') {
      if (name === 'contact') return 'href="#contact" aria-current="page"';
      return `href="${href(route)}${contactTopic ? '?topic=' + contactTopic : ''}" data-contact-link`;
    }
    if (pages[route]) return `href="${href(route)}"` + (route === (page.parent || name) ? ' aria-current="page"' : '');
    return `href="${home}#${route}"`;
  }
  const html = render('home')
    .replace('%%meta%%', page.meta)
    .replace('%%main%%', page.main)
    .replace('%%scriptRev%%', page.scriptRev || 'contact-pages')
    .replace('%%extraStyles%%', [page.css].flat().filter(Boolean)
      .map(css => `\n  <link rel="stylesheet" href="${prefix}${css}">`).join(''))
    .replace(/\[nav:([\w-]+)\]/g, (_,route) => navigation(route))
    .replaceAll('%%home%%', href('home'))
    .replaceAll('%%contact%%', href('contact'))
    .replaceAll('%%teamContact%%', name === 'home' ? '#contact' : href('contact') + '?topic=team#contact')
    .replaceAll('%%programs%%', href('programs'))
    .replaceAll('%%professionals%%', href('professionals'))
    .replaceAll('%%consulting%%', href('consulting'))
    .replaceAll('%%community%%', href('community'))
    .replaceAll('%%blog%%', href('blog'))
    .replaceAll('%%personal%%', href('personal-development'))
    .replaceAll('%%diagnostics%%', href('diagnostics'))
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
