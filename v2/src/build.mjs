// Build the stand-alone site. No runtime packages are required.
import { readFileSync, mkdirSync, writeFileSync } from 'node:fs';
import { seoHead, writeSearchFiles } from './seo.mjs';
import { blogPages, readingList } from './blog.mjs';
const root = new URL('../', import.meta.url);
const read = file => readFileSync(new URL(file, import.meta.url), 'utf8');
const photos = JSON.parse(read('photos.json'));
const site = new URL(process.env.HEPI_SITE_URL || 'https://nikolozmezu.github.io/hepi/v2/');
if (!site.pathname.endsWith('/')) site.pathname += '/';

// Originals keep their full aspect ratio. Each layout controls the crop.
function responsivePhoto(tag, name) {
  if (!photos[name]) throw Error('Missing image in photos.json: ' + name);
  const [width,height] = photos[name];
  const base = '%%root%%assets/photos/' + name;
  const sizes = tag.match(/sizes="([^"]+)"/)?.[1] || '(max-width: 740px) 94vw, (max-width: 1600px) 52vw, 780px';
  return tag.replace(/ (?:width|height|sizes)="[^"]*"/g,'').replace('<img ', '<img width="' + width + '" height="' + height +
    '" srcset="' + base + '-640.webp 640w, ' + base + '.webp ' + width + 'w" sizes="' + sizes + '" ');
}
const rhythm = '<i class="rhythm" aria-hidden="true">' + '<i></i>'.repeat(4) + '</i>';
const icons = {
  pause: '<path d="M8 5v14m8-14v14" stroke-width="3" stroke-linecap="butt"/>',
  play: '<path d="M6 4l14 8L6 20z" stroke="none" fill="currentColor"/>',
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
    .replace('%%areaOptions%%', options('consulting', /aria-controls="case-([\w-]+)">([^<]+?)\[icon:arrow\]<\/button>/g));
}

const pages = {
  home: {
    path: '',
    meta: render('home-meta'),
    main: ['lead', 'catalogue', 'programs', 'stories', 'contact'].map(render).join('\n').replace('%%readingList%%', readingList()),
    css: ['homepage.css', 'courses.css', 'about-letters.css', 'teaching-motion.css']
  },
  business: {
    path: 'business/',
    meta: `  <title>{{კონსალტინგი და ტრენინგები ბიზნესის მფლობელებისთვის|Consulting and training for business owners}} — HEPI</title>
  <meta name="description" content="{{გაიგეთ, რა აფერხებს ბიზნესის ზრდას და შეარჩიეთ დიაგნოსტიკა, კონსალტინგი ან გუნდის სწავლება.|Find out what’s holding your business back and choose between diagnostics, consulting and team training.}}">`,
    main: render('business'),
    css: 'business.css'
  },
  professionals: {
    path: 'professionals/',
    meta: `  <title>{{ტრენინგები მენეჯერებისა და სპეციალისტებისთვის|Training for managers and professionals}} — HEPI</title>
  <meta name="description" content="{{სცადეთ სამი სავარჯიშო დიზაინის სტუდიის მაგალითზე. გაანაწილეთ საქმე, გადაამოწმეთ AI-ის ჩანაწერები და ახსენით, რატომ გაიზარდა პროექტის ხარჯები.|Try three exercises from a design studio. Delegate a task, check AI meeting notes and explain why a project went over budget.}}">`,
    main: render('professionals'),
    css: 'professionals.css'
  },
  'personal-development': {
    path: 'personal-development/',
    meta: `  <title>{{პიროვნული განვითარებისთვის|Personal Development}} — HEPI</title>
  <meta name="description" content="{{აირჩიეთ ერთკვირიანი გეგმა დროის მართვის, კომუნიკაციის, AI-ის გამოყენების, კარიერის ან ბიზნესის საფუძვლების შესასწავლად. გაეცანით HEPI-ის ვორქშოფებს.|Choose a one-week plan for time management, communication, AI skills, career planning or business basics. Explore workshops at HEPI.}}">`,
    main: render('personal-development'),
    css: 'personal-development.css'
  },
  programs: {
    path: 'programs/',
    meta: `  <title>{{სასწავლო პროგრამები|Training Programs}} — HEPI</title>
  <meta name="description" content="{{შეარჩიეთ HEPI-ის ტრენინგი, ვორქშოფი ან მასტერკლასი თემისა და აუდიტორიის მიხედვით. მოითხოვეთ ინფორმაცია შემდეგი ჯგუფის შესახებ ან დაგეგმეთ ტრენინგი გუნდისთვის.|Explore HEPI training, workshops and masterclasses by audience, subject and format. Ask about the next group or arrange training for your team.}}">`,
    main: render('programs-page'),
    css: ['courses.css','programs.css']
  },
  consulting: {
    path: 'consulting/',
    meta: `  <title>{{ბიზნესკონსალტინგი და დანერგვა|Business consulting and implementation}} — HEPI</title>
  <meta name="description" content="{{გაეცანით კონსალტინგის ექვს მაგალითს. აირჩიეთ 5% ან 12% ფასდაკლება და ნახეთ, ვისი თანხმობაა საჭირო თითოეულ შემთხვევაში.|Explore six examples of HEPI consulting. Try a 5% or 12% discount to see who can approve it when a team changes its sales policy.}}">`,
    main: render('consulting'),
    css: 'consulting.css'
  },
  diagnostics: {
    path: 'diagnostics/',
    meta: `  <title>{{ბიზნესის დიაგნოსტიკა|Business diagnostics}} — HEPI</title>
  <meta name="description" content="{{ნახეთ, როგორ ადგენს HEPI, სად ფერხდება სამუშაო პროცესი. შეადარეთ გაყიდვების ორი არხი და მოითხოვეთ თქვენი ბიზნესის შეფასება.|See how HEPI reviews your processes and data to decide what to improve first. Compare two sales channels and request a business assessment.}}">`,
    main: render('diagnostics'),
    css: 'diagnostics.css'
  },
  community: {
    path: 'community/',
    meta: `  <title>HEPI Community — {{ვორქშოფები და შეხვედრები|Workshops &amp; events}}</title>
  <meta name="description" content="{{სცადეთ სავარჯიშო და შეადარეთ პასუხები. მოგვწერეთ HEPI Community-ის მომდევნო უფასო ვორქშოფზე, პროფესიულ შეხვედრაზე ან ექსპერტთან საუბარზე.|Try a workshop exercise, compare your answer and ask about the next free workshop, meetup or guest talk at HEPI Community.}}">`,
    main: render('community'),
    css: 'community.css'
  },
  about: {
    path: 'about/',
    meta: `  <title>{{ჩვენ შესახებ|About Us}} — HEPI</title>
  <meta name="description" content="{{გაიგეთ, რას ნიშნავს HEPI და როგორ ვაკავშირებთ სწავლებას, კონსალტინგსა და ტექნოლოგიას ყოველდღიურ სამუშაოსთან.|Learn what HEPI stands for and how our team brings training, consulting and technology into day-to-day work.}}">`,
    main: render('about'),
    css: 'about.css'
  },
  contact: {
    path: 'contact/',
    meta: `  <title>{{კონტაქტი|Contact}} — HEPI</title>
  <meta name="description" content="{{მოგვწერეთ მისამართზე contact@hepi.ge ან მოამზადეთ წერილი სასწავლო პროგრამებზე, კონსალტინგზე, დიაგნოსტიკასა თუ HEPI Community-ის შეხვედრებზე.|Email contact@hepi.ge or prepare an enquiry about training, consulting, business diagnostics or HEPI Community events.}}">`,
    main: contactPage(),
    css: 'contact.css'
  },
  ...blogPages(render)
};

// Script-free users can open outlines, read the exercises and reach contact links.
// Derive the content from the same templates used by the interactive version.
function withFallbacks(main) {
  const outlines = new Map([...render('programs').matchAll(/<template id="([\w-]+)" data-program>([\s\S]*?)<\/template>/g)]
    .map(([, id, contents]) => [id, contents.slice(contents.indexOf('</h2>') + 5)]));
  const articleFallback = (article, choices) => {
    const answer = choices.match(/<button[^>]*value="([\w-]+)"[^>]*data-correct/)?.[1];
    const text = choices.split('id="answer-' + answer + '" hidden>')[1]?.split('</p>')[0];
    if (!answer || !text) throw Error('Check the exercise answers');
    const option = choices.match(/<button[^>]*data-correct[^>]*>([^<]+)<\/button>/)?.[1];
    const explanation = option ? '<p><strong>' + option + '</strong></p>' + text.split('</strong>')[1] : text;
    return article.replace(/<button(?=[^>]*aria-pressed)/g, '<button disabled')
      .replace('<div class="review">', '<div class="review"><noscript><details class="exercise-key"><summary>{{პასუხის ნახვა|Check your answer}}</summary>' + explanation + '</details></noscript>');
  };
  return main.replace(/<article class="exercise"([\s\S]*?)<\/article>/g, articleFallback)
    .replace(/<button([^>]*?data-open="([\w-]+)"[^>]*)>([\s\S]*?)<\/button>/g, (button, attributes, id, content) => {
      if (attributes.includes('class="program"')) {
        if (!outlines.has(id)) throw Error('Check course outline ' + id);
        const title = content.match(/<span class="program-title">(.*?)<\/span>/)[1];
        return button + `<noscript><details class="syllabus" id="outline-${id}">
          <summary>${title} [icon:plus]</summary>${outlines.get(id)}
          <a class="text-link" href="mailto:contact@hepi.ge">contact@hepi.ge [icon:diagonal]</a>
        </details></noscript>`;
      }
      const destination = outlines.has(id) ? '%%programs%%#outline-' + id : '%%about%%#' + id;
      return button + `<noscript><a href="${destination}" class="static-link">${content}</a></noscript>`;
    });
}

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
    .replace('%%main%%', () => withFallbacks(page.main))
    .replace('%%plainPrivacy%%', render('form-templates').split('<template id="privacy">')[1].split('</template>')[0].split('</h2>')[1])
    .replace('%%extraStyles%%', [page.css].flat().filter(Boolean)
      .map(css => `\n  <link rel="stylesheet" href="${prefix}${css}">`).join(''))
    .replace(/\[nav:([\w-]+)\]/g, (_,route) => navigation(route))
    .replaceAll('%%home%%', href('home'))
    .replaceAll('%%about%%', href('about'))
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
    .replaceAll('%%page%%', page.parent || name)
    .replaceAll('%%site%%', site.href)
    .replace(/<img\b[^>]*src="%%root%%assets\/photos\/([\w-]+)\.webp"[^>]*>/g, responsivePhoto)
    .replaceAll('%%lang%%', lang)
    .replaceAll('%%root%%', prefix)
    .replace(/\{\{([^|{}]*)\|([^{}]*)\}\}/g, (_, ka, en) => lang === 'ka' ? ka : en)
    .replace('data-locale="' + lang + '"', 'data-locale="' + lang + '" aria-current="page"');
  if (/\{\{|%%|undefined|\[(icon|nav):|@@/.test(html)) throw Error('Check template fields in ' + dir);
  if (html.match(/<h1\b/g)?.length !== 1) throw Error('Check page heading in ' + dir);
  mkdirSync(new URL(dir, root), {recursive:true});
  const document = html.replace('</head>', () => seoHead({html, lang, name, page, pages, site}) + '\n</head>');
  writeFileSync(new URL(dir + 'index.html', root), document.trimEnd() + '\n');
}

build('ka', 'home', '');
for (const lang of ['ka','en']) {
  for (const name of Object.keys(pages)) build(lang, name);
}
writeSearchFiles({root, pages, site});
