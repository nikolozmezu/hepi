(() => {
  'use strict';

  // Local files can have opaque origins. Keep the standalone links usable there.
  if (!['https:', 'http:'].includes(location.protocol)) return;

  const root = new URL('../', location.href);
  const frame = document.querySelector('#site');
  const versions = document.querySelector('#versions');
  const switches = [...versions.querySelectorAll('a')];
  const direct = document.querySelector('#direct');
  const download = document.querySelector('#download');
  const heading = document.querySelector('#heading');

  // The comparison URL only accepts shared pages and finite public UI choices.
  // Never copy arbitrary query strings, hashes, form fields or history.state.
  const pages = new Set([
    '', 'about', 'blog', 'business', 'community', 'consulting', 'contact', 'diagnostics',
    'personal-development', 'professionals', 'programs', 'blog/ai-meeting-notes',
    'blog/before-automation', 'blog/delegation', 'blog/delivery-costs', 'blog/focus-time',
    'blog/sales-enquiries', 'blog/weekly-meeting'
  ]);
  const sections = new Set((
    'top main audiences business professionals personal services education consulting platform ' +
    'diagnostics approach programs community blog about about-letters contact meaning letter-h ' +
    'letter-e letter-p letter-i team articles needs assess implement train example before after ' +
    'formats workshops exercise-management exercise-finance exercise-hr exercise-ai areas ' +
    'case-sales case-strategy case-management case-hr case-finance case-process discount ' +
    'assessment plan week-time week-communication week-ai week-career week-business ai-workshop ' +
    'practice brief-task report-task budget-task questions next-group team-training free-workshops ' +
    'part-1 part-2 part-3 part-4 next human-ai empowerment productivity innovation footer-nav ' +
    'outline-leadership outline-ai-work outline-finance outline register'
  ).split(' '));
  const courses = new Set(['leadership','ai-work','finance']);
  const areas = 'sales strategy management hr finance process';
  const goals = 'time communication ai career business';
  const choices = {
    slide: '0 1 2',
    for: 'all owners managers individuals',
    subject: 'all leadership ai finance',
    format: 'all training workshop masterclass',
    view: 'leadership ai-work finance human-ai empowerment productivity innovation privacy',
    topic: 'general training team consulting diagnostics community ' + goals,
    program: 'leadership ai-work finance',
    project: areas, area: areas, goal: goals,
    event: 'meetup talk management finance hr ai',
    workshop: 'management finance hr ai',
    discount: '1 2 3 4 5 6 7 8 9 10 11 12 13 14 15',
    flow: 'after', channel: 'web phone compare', letter: 'h e p i',
    category: 'all management leadership finance sales processes ai personal',
    exercise: 'leadership ai-work finance',
    brief: 'meeting deadline update', report: 'sketches monday approval', expense: 'ads delivery licences'
  };
  const panels = ['assess implement train', 'education consulting platform diagnostics', 'next-group team-training free-workshops'];

  function publicView(url) {
    const params = new URLSearchParams();
    for (const [key, values] of Object.entries(choices)) {
      const value = url.searchParams.get(key);
      if (values.split(' ').includes(value)) params.set(key, value);
    }
    const expanded = url.searchParams.get('expanded');
    if (expanded !== null && expanded.length < 64) {
      const selected = new Set(expanded.split(','));
      if (!expanded || panels.some(group => [...selected].every(id => group.split(' ').includes(id)))) {
        params.set('expanded', [...selected].join(','));
      }
    }
    return {params, hash: sections.has(url.hash.slice(1)) ? url.hash : ''};
  }

  function readComparison() {
    const url = new URL(location.href);
    const page = url.searchParams.get('page');
    return {
      version: url.searchParams.get('v') === '1' ? '1' : '2',
      language: url.searchParams.get('lang') === 'en' ? 'en' : 'ka',
      page: pages.has(page) ? page : '',
      ...publicView(url)
    };
  }

  function readSite(includeView) {
    const site = frame.contentWindow;
    let url;
    try {
      url = new URL(site.location.href);
    } catch {
      return null;
    }
    if (url.origin !== root.origin || !url.pathname.startsWith(root.pathname)) return null;
    const path = url.pathname.slice(root.pathname.length).replace(/index\.html$/, '').replace(/\/$/, '');
    const parts = path ? path.split('/') : [];
    const version = parts[0] === 'v2' ? '2' : '1';
    if (version === '2') parts.shift();
    const language = parts.shift() || 'ka';
    const course = version === '2' && parts.length === 2 && parts[0] === 'programs' && courses.has(parts[1]) ? parts[1] : '';
    const page = course ? 'programs' : parts.join('/');
    if (!['ka', 'en'].includes(language) || !pages.has(page)) return null;

    // Both sites expose their language-switch link builder. Reuse the public
    // section and choices it produces, then apply our own allowlist again.
    if (includeView && typeof site.pageLink === 'function') {
      const link = document.createElement('a');
      link.href = url.pathname;
      try {
        const view = new URL(site.pageLink(link));
        url.search = view.search;
        if (site.scrollY > 0 && view.hash) url.hash = view.hash;
      } catch {
        // A navigation may still be in progress. Use the public page URL.
      }
    }
    if (course) url.searchParams.set('view',course);
    return {version, language, page, ...publicView(url)};
  }

  function siteUrl(state, version = state.version) {
    const folder = (version === '2' ? 'v2/' : '') + state.language + '/';
    const course = state.params.get('view');
    const detail = version === '2' && courses.has(course);
    const page = detail ? 'programs/' + course : state.page;
    const path = folder + (page ? page + '/' : '') + 'index.html';
    const url = new URL(path, root);
    url.search = state.params;
    if (detail) url.searchParams.delete('view');
    // V1 still displays the outline in its catalogue, V2 has a full document.
    if (courses.has(course)) {
      url.hash = detail ? (['#register','#outline','#top'].includes(state.hash) ? state.hash : '') : '#programs';
    } else url.hash = state.hash;
    return url.href;
  }

  function compareUrl(state) {
    const url = new URL(location.pathname, location.origin);
    url.searchParams.set('v', state.version);
    if (state.language === 'en') url.searchParams.set('lang', 'en');
    if (state.page) url.searchParams.set('page', state.page);
    state.params.forEach((value, key) => url.searchParams.set(key, value));
    url.hash = state.hash;
    return url.href;
  }

  let current;
  let loading = false;
  function display(state) {
    const address = compareUrl(state);
    if (current && location.href === address && compareUrl(current) === address) return;
    current = state;
    if (location.href !== address) history.replaceState(null, '', address);
    const en = state.language === 'en';
    const name = 'HEPI V' + state.version;
    document.documentElement.lang = state.language;
    heading.textContent = en ? 'Compare designs' : 'დიზაინის შედარება';
    document.title = name + ' · ' + heading.textContent;
    frame.title = name;
    versions.setAttribute('aria-label', en ? 'Choose version' : 'ვერსიის არჩევა');
    for (const link of switches) {
      link.href = siteUrl(state, link.dataset.version);
      if (link.dataset.version === state.version) link.setAttribute('aria-current', 'true');
      else link.removeAttribute('aria-current');
    }
    direct.href = siteUrl(state);
    direct.querySelector('span').textContent = en ? 'Open site' : 'გახსნა';
    direct.title = en ? 'Open ' + name + ' in a new tab' : name + ' · ახალ ჩანართში გახსნა';
    direct.setAttribute('aria-label', direct.title);
    download.href = 'HEPI-v' + state.version + '.zip';
    download.querySelector('span').textContent = en ? 'Download' : 'ჩამოტვირთვა';
    download.title = en ? 'Download ' + name + ' (ZIP)' : name + ' · ჩამოტვირთვა (ZIP)';
    download.setAttribute('aria-label', download.title);
  }

  function sync(includeView = false) {
    if (loading) return;
    const state = readSite(includeView);
    if (state) display(state);
  }

  frame.addEventListener('load', () => {
    loading = false;
    const state = readSite(false);
    if (!state) return;
    display(state);
    const site = frame.contentWindow;
    const onLocation = () => sync();
    const onSelection = () => requestAnimationFrame(() => sync(true));
    site.addEventListener('hashchange', onLocation);
    site.addEventListener('hepi:section', onLocation);
    site.addEventListener('popstate', onLocation);
    site.navigation?.addEventListener('currententrychange', onLocation);
    for (const event of ['click', 'change', 'close', 'keyup']) {
      site.document.addEventListener(event, onSelection, true);
    }
  });

  versions.addEventListener('click', event => {
    const link = event.target.closest('a');
    if (!link || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    sync(true);
    if (current.version === link.dataset.version) return;
    loading = true;
    display({...current, version: link.dataset.version});
    frame.contentWindow.location.replace(direct.href);
  });
  direct.addEventListener('click', () => sync(true));

  display(readComparison());
  document.querySelector('#fallback').hidden = true;
  versions.hidden = document.querySelector('.actions').hidden = frame.hidden = false;
  loading = true;
  frame.src = direct.href;
})();
