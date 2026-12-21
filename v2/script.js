'use strict';

const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
const byId = id => document.getElementById(id);
const english = document.documentElement.lang === 'en';
const local = (ka, en) => english ? en : ka;
const initial = new URLSearchParams(location.search);
document.documentElement.classList.add('js');
const header = $('.header');
const menuSwitch = $('.burger');
const dropdowns = $$('.dropdown');

// Keep public selections with the history entry when a browser rebuilds the page.
function rememberChoice(key,value) {
  history.replaceState({...history.state, [key]:value},'');
}
function restoredChoice(key) {
  return history.state?.[key] ?? new URLSearchParams(location.search).get(key);
}

// Separate thresholds avoid replaying the reveal on small scroll reversals.
function syncHeaderBrand() {
  const y = window.scrollY;
  if (y > 32 || y < 8) header.classList.toggle('is-scrolled', y > 32);
}
syncHeaderBrand();
window.addEventListener('scroll', syncHeaderBrand, {passive:true});
window.addEventListener('pageshow', syncHeaderBrand);

// Clean directory URLs on the hosted site. File previews need explicit index files.
if (location.protocol !== 'file:') {
  for (const link of $$('a[href*="index.html"]')) {
    const url = new URL(link.href);
    url.pathname = url.pathname.replace(/index\.html$/, '');
    link.href = url.href;
  }
}

function toggleMenu(open) {
  header.classList.toggle('menu-open', open);
  menuSwitch.setAttribute('aria-expanded', String(open));
  if (!open) {
    clearMenuIntent();
    showDropdown(null);
  }
}
menuSwitch.addEventListener('click', () => {
  const open = !header.classList.contains('menu-open');
  toggleMenu(open);
  if (open) $('#nav .mobile-link').focus({preventScroll:true});
});
// Follow the actual header layout, including when text size changes.
let compactMenu = menuSwitch.offsetWidth > 0;
function checkMenuLayout() {
  const compact = menuSwitch.offsetWidth > 0;
  if (compact !== compactMenu) toggleMenu(false);
  compactMenu = compact;
}
if ('ResizeObserver' in window) new ResizeObserver(checkMenuLayout).observe(menuSwitch);
else window.addEventListener('resize', checkMenuLayout);
// Desktop hover intent keeps an incidental pass across the header from opening a menu.
// Touch and keyboard users can always operate the native disclosure.
let menuTimer;
let previewMenu;
function clearMenuIntent() {
  clearTimeout(menuTimer);
  previewMenu = null;
}
function showDropdown(selected) {
  dropdowns.forEach(item => { item.open = item === selected; });
}
for (const drop of dropdowns) {
  const trigger = $('summary',drop);
  drop.addEventListener('toggle', () => {
    if (drop.open) showDropdown(drop);
    else if (previewMenu === drop) previewMenu = null;
  });
  drop.addEventListener('pointerenter', event => {
    if (compactMenu || event.pointerType !== 'mouse') return;
    clearTimeout(menuTimer);
    if (drop.open || header.matches(':focus-visible, :has(.drop-list a:focus-visible)')) return;
    menuTimer = setTimeout(() => {
      if (!compactMenu && drop.matches(':hover')) {
        previewMenu = drop;
        showDropdown(drop);
      }
    }, 135);
  });
  drop.addEventListener('pointerleave', event => {
    if (compactMenu || event.pointerType !== 'mouse') return;
    clearTimeout(menuTimer);
    menuTimer = setTimeout(() => {
      if (!drop.matches(':hover, :has(:focus-visible)') && !compactMenu) {
        if (previewMenu === drop) previewMenu = null;
        drop.open = false;
      }
    }, 210);
  });
  trigger.addEventListener('click', event => {
    // The first click on an already previewed group keeps the links available.
    if (!compactMenu && previewMenu === drop && drop.open && event.detail) event.preventDefault();
    clearMenuIntent();
    if (!drop.open) showDropdown(null);
  });
  drop.addEventListener('keydown', event => {
    if (compactMenu || !['ArrowDown','ArrowUp','ArrowLeft','ArrowRight'].includes(event.key)) return;
    event.preventDefault();
    clearMenuIntent();
    showDropdown(drop);
    const links = $$('a',drop);
    const backwards = event.key === 'ArrowLeft' || event.key === 'ArrowUp';
    const current = links.indexOf(document.activeElement);
    const index = current < 0 ? (backwards ? links.length - 1 : 0)
      : (current + (backwards ? -1 : 1) + links.length) % links.length;
    links[index].focus({preventScroll:true});
  });
}
header.addEventListener('pointerleave', event => {
  if (compactMenu || event.pointerType !== 'mouse') return;
  clearTimeout(menuTimer);
  menuTimer = setTimeout(() => {
    if (!compactMenu && !header.matches(':has(:focus-visible)')) showDropdown(null);
  }, 185);
});
document.addEventListener('keydown', event => {
  if (event.key !== 'Escape') return;
  clearMenuIntent();
  const opened = dropdowns.find(drop => drop.open);
  if (opened) {
    opened.open = false;
    $('summary', opened).focus({preventScroll:true});
  } else if (header.classList.contains('menu-open')) {
    toggleMenu(false);
    menuSwitch.focus({preventScroll:true});
  }
});
document.addEventListener('focusin', event => {
  if (!header.contains(event.target)) toggleMenu(false);
  // In the stacked menu, closing a row on pointer focus moves the next
  // link or summary before its click. Let click/toggle handle that case.
  else if (!compactMenu || !event.target.closest('#nav') || event.target.matches(':focus-visible')) {
    dropdowns.forEach(drop => { if (!drop.contains(event.target)) drop.open = false; });
  }
});
document.addEventListener('click', event => {
  if (!header.contains(event.target)) toggleMenu(false);
});

const motionOff = () => document.documentElement.dataset.motion === 'off';

// The progress animation is the only clock for the homepage carousel.
const deck = $('.slides');
let current = 0;
if (deck) {
  const hero = deck.closest('.hero');
  const slides = $$('.slide', deck);
  const counter = $('.counter', hero);
  const bars = $$('.rail i', hero);
  const slideDuration = 6500;
  $('.pager',hero).hidden = false;
  function updatePlayback() {
    deck.setAttribute('aria-live', motionOff() ? 'polite' : 'off');
  }
  updatePlayback();
  window.addEventListener('hepi:motion', () => {
    updatePlayback();
    syncPlayback();
  });
  const hoverDuration = 12000;
  const hoverSpeed = slideDuration / hoverDuration;
  let speed = matchMedia('(hover:hover)').matches && hero.matches(':hover') ? hoverSpeed : 1;
  let inView = true;
  let swipe = null;
  let cycle;

  function syncPlayback() {
    const hold = motionOff() || document.hidden || !inView || swipe !== null || deck.contains(document.activeElement);
    hero.classList.toggle('held',hold);
    if (hold && cycle.playState === 'running') cycle.pause();
    if (!hold && cycle.playState === 'paused') cycle.play();
  }

  function startCycle() {
    if (cycle) {
      // Retract the outgoing segment from its current fill, even on a manual change.
      const previous = cycle.effect.target;
      const progress = cycle.effect.getComputedTiming().progress;
      cycle.onfinish = null;
      cycle.cancel();
      if (!motionOff()) previous.animate([
        {transform:'scaleX(' + progress + ')'}, {transform:'scaleX(0)'}
      ], {duration:300, easing:'ease-out'});
    }
    cycle = bars[current].animate([
      {transform:'scaleX(0)'}, {transform:'scaleX(1)'}
    ], {duration:slideDuration, fill:'forwards'});
    cycle.playbackRate = speed;
    cycle.onfinish = () => showSlide(current + 1);
    syncPlayback();
  }

  function showSlide(index) {
    const direction = Math.sign(index - current);
    const outgoing = slides[current];
    current = (index + slides.length) % slides.length;
    // Preserve the last magnification while the previous frame dissolves.
    if (outgoing !== slides[current] && !motionOff()) outgoing.classList.add('departing');
    slides[current].classList.remove('departing');
    slides.forEach((slide, i) => {
      slide.inert = i !== current;
      slide.classList.toggle('is-active', i === current);
      slide.setAttribute('aria-hidden', String(i !== current));
    });
    counter.textContent = String(current + 1).padStart(2, '0');
    if (!motionOff()) counter.animate?.([
      {opacity:0, transform:'translateY(' + direction * 8 + 'px)'},
      {opacity:1, transform:'translateY(0)'}
    ], {duration:280, easing:'ease-out'});
    startCycle();
  }

  function clearFrame(event) {
    if (event.propertyName === 'opacity' && event.target.matches('.slide:not(.is-active)')) {
      event.target.classList.remove('departing');
    }
  }
  deck.addEventListener('transitionend', clearFrame);
  deck.addEventListener('transitioncancel', clearFrame);

  function adjustSpeed(event) {
    if (event.pointerType === 'touch') return;
    speed = event.type === 'pointerenter' ? hoverSpeed : 1;
    cycle.updatePlaybackRate(speed);
  }
  hero.addEventListener('pointerenter', adjustSpeed);
  hero.addEventListener('pointerleave', adjustSpeed);
  $$('[data-step]',hero).forEach(button => {
    button.addEventListener('click', () => showSlide(current + Number(button.dataset.step)));
  });
  hero.addEventListener('keydown', event => {
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
    event.preventDefault();
    if (deck.contains(event.target)) $('[data-step]',hero).focus({preventScroll:true});
    showSlide(current + (event.key === 'ArrowLeft' ? -1 : 1));
  });
  hero.addEventListener('touchstart', e => {
    swipe = e.touches.length === 1 ? e.touches[0] : null;
    syncPlayback();
  }, {passive:true});
  hero.addEventListener('touchcancel', () => {
    swipe = null;
    syncPlayback();
  }, {passive:true});
  hero.addEventListener('touchend', e => {
    const start = swipe;
    swipe = null;
    if (start && e.changedTouches.length) {
      const dx = e.changedTouches[0].clientX - start.clientX;
      const dy = e.changedTouches[0].clientY - start.clientY;
      if (Math.abs(dx) > 55 && Math.abs(dx) > 1.6 * Math.abs(dy)) showSlide(current + (dx > 0 ? -1 : 1));
    }
    syncPlayback();
  }, {passive:true});

  const startSlide = Number(initial.get('slide'));
  if (Number.isInteger(startSlide) && startSlide > 0 && startSlide < slides.length) showSlide(startSlide);
  else startCycle();
  document.addEventListener('visibilitychange', syncPlayback);
  deck.addEventListener('focusin', syncPlayback);
  deck.addEventListener('focusout', () => queueMicrotask(syncPlayback));
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(entries => {
      inView = entries[entries.length - 1].isIntersecting;
      syncPlayback();
    }).observe(hero);
  }
}

const filters = $$('.filters button');
const audiencePicker = $('.audience-picker select');
const catalogueLink = $('.catalogue-link');
if (audiencePicker) {
  for (const button of filters) {
    const value = button.dataset.filter;
    const label = value === 'all' ? local('ყველა პროგრამა','All programs') : button.textContent.trim();
    audiencePicker.add(new Option(label,value));
  }
  audiencePicker.addEventListener('change', () => chooseAudience(audiencePicker.value));
  audiencePicker.parentElement.hidden = false;
}
const rows = $$('.program');
const catalogue = byId('catalogue-filters');
const fields = catalogue ? $$('select', catalogue) : [];
let audience = 'all';
// Preserve only public filter choices when following a course and returning to the list.
const courseFilters = new URLSearchParams();
const backToCourses = $('.course-back');
if (backToCourses) {
  const choices = {for:['owners','managers','individuals'], subject:['leadership','ai','finance'], format:['training','workshop','masterclass']};
  for (const [name,values] of Object.entries(choices)) {
    if (values.includes(initial.get(name))) courseFilters.set(name, initial.get(name));
  }
  backToCourses.search = courseFilters.toString();
}
function showPrograms(matches, animate) {
  const selection = new URLSearchParams();
  if (audience !== 'all') selection.set('for',audience);
  for (const field of fields) if (field.value !== 'all') selection.set(field.name,field.value);
  // Measure before and after filtering, so retained programs move to their new slots.
  animate &&= !motionOff();
  const previous = animate ? rows.map(row => row.hidden ? null : row.getBoundingClientRect()) : [];
  rows.forEach(row => {
    row.getAnimations?.().forEach(animation => animation.cancel());
    row.hidden = !matches(row);
    row.search = selection.toString();
  });
  if (!animate) return;
  const positions = rows.map(row => row.getBoundingClientRect());
  rows.forEach((row, i) => {
    if (row.hidden) return;
    const entering = previous[i] === null;
    const x = entering ? 0 : previous[i].left - positions[i].left;
    const y = entering ? 14 : previous[i].top - positions[i].top;
    if (!x && !y) return;
    row.animate?.([
      {transform:'translate(' + x + 'px,' + y + 'px)', opacity:entering ? 0 : 1},
      {transform:'none', opacity:1}
    ], {duration:340, delay:entering ? 60 + i * 35 : 0, fill:'backwards', easing:'cubic-bezier(.22,.75,.25,1)'});
  });
}
function forAudience(row, group) {
  return group === 'all' || row.dataset.groups.split(' ').includes(group);
}
function filterPrograms(group, animate = false) {
  if (!filters.length) return;
  audience = filters.some(b => b.dataset.filter === group) ? group : 'all';
  filters.forEach(b => b.setAttribute('aria-pressed', String(b.dataset.filter === audience)));
  if (audiencePicker) audiencePicker.value = audience;
  if (catalogueLink) {
    const url = new URL(catalogueLink.href);
    if (audience === 'all') url.searchParams.delete('for');
    else url.searchParams.set('for',audience);
    url.hash = 'programs';
    catalogueLink.href = url.href;
  }
  showPrograms(row => forAudience(row, audience), animate);
}
function chooseAudience(group) {
  filterPrograms(group,true);
  rememberChoice('for',audience);
}
if (filters.length) {
  filters.forEach(b => b.addEventListener('click', () => chooseAudience(b.dataset.filter)));
  const restoreAudience = () => filterPrograms(restoredChoice('for'));
  restoreAudience();
  window.addEventListener('pageshow',restoreAudience);
  window.addEventListener('popstate',restoreAudience);
}

const panel = $('#panel');
const content = $('.panel-body');
const topics = $('#contact-form [name="topic"]');
const programPicker = $('#contact-form [name="program"]');
const projectPicker = $('#contact-form [name="area"]');
const eventPicker = $('#contact-form [name="event"]');
const contactDesk = $('.contact-desk');
const contactLinks = $$('[data-contact-link]');
const contactTarget = contactLinks[0]?.href;
const views = new Set($$('[data-open]').map(el => el.dataset.open));

// Keep shareable catalogue filters independent of any form contents.
function writeCatalogueState(url) {
  for (const field of fields) {
    if (field.value === 'all') url.searchParams.delete(field.name);
    else url.searchParams.set(field.name, field.value);
  }
  if (panel.open) url.searchParams.set('view', content.dataset.id);
  else url.searchParams.delete('view');
}
function syncCatalogueLink() {
  if (!catalogue) return;
  if (location.protocol === 'file:') {
    rememberChoice('catalogue',Object.fromEntries(fields.map(field => [field.name,field.value])));
    return;
  }
  const url = new URL(location.href);
  writeCatalogueState(url);
  history.replaceState(null, '', url);
}
if (catalogue) {
  const mobileFilters = matchMedia('(max-width: 740px)');
  const toggle = byId('toggle-filters');
  const reset = $('[data-clear-filters]', catalogue);
  const empty = $('.no-programs');
  const summary = $('.active-filters');
  const alternatives = $('.filter-options');
  const resultCount = byId('result-count');
  const countLabel = n => n + local(' პროგრამა', n === 1 ? ' program' : ' programs');
  const matches = (row,field) => field.name === 'for'
    ? forAudience(row,field.value)
    : row.dataset[field.name] === field.value;
  function displayFilters(expanded) {
    toggle.hidden = !mobileFilters.matches;
    toggle.setAttribute('aria-expanded', String(expanded));
    catalogue.hidden = !expanded;
    summary.hidden = expanded || !summary.childElementCount;
  }
  // Keep the choice the visitor wants when the full combination has no results.
  function renderChoices(active, noMatches) {
    summary.replaceChildren();
    alternatives.replaceChildren();
    for (const field of active) {
      const label = field.selectedOptions[0].textContent;
      const remove = byId('applied-filter').content.firstElementChild.cloneNode(true);
      $('span',remove).textContent = label;
      remove.setAttribute('aria-label',local('ფილტრის მოხსნა — ','Remove filter — ') + label);
      remove.addEventListener('click', () => {
        field.value = 'all';
        applyFilters(true);
        toggle.focus({preventScroll:true});
      });
      summary.append(remove);
      if (!noMatches) continue;
      const count = rows.filter(row => matches(row,field)).length;
      if (!count) continue;
      const keep = byId('filter-option').content.firstElementChild.cloneNode(true);
      $('span',keep).textContent = label;
      $('strong',keep).textContent = countLabel(count);
      keep.addEventListener('click', () => {
        fields.forEach(other => { if (other !== field) other.value = 'all'; });
        applyFilters(true);
        resultCount.focus();
      });
      alternatives.append(keep);
    }
    summary.hidden = !catalogue.hidden || !active.length;
  }
  function applyFilters(animate) {
    const active = fields.filter(field => field.value !== 'all');
    showPrograms(row => active.every(field => matches(row,field)), animate);
    const count = rows.filter(row => !row.hidden).length;
    resultCount.textContent = countLabel(count);
    empty.hidden = count > 0;
    renderChoices(active,!count);
    reset.disabled = !active.length;
    $('span', toggle).textContent = active.length ? '(' + active.length + ')' : '';
    if (animate) syncCatalogueLink();
  }
  function restoreCatalogue() {
    const query = new URLSearchParams(location.search);
    for (const field of fields) {
      field.value = history.state?.catalogue?.[field.name] ?? query.get(field.name);
      if (field.selectedIndex < 0) field.value = 'all';
    }
    applyFilters(false);
  }
  catalogue.addEventListener('change', () => applyFilters(true));
  toggle.addEventListener('click', () => displayFilters(catalogue.hidden));
  $$('[data-clear-filters]').forEach(button => button.addEventListener('click', () => {
    fields.forEach(field => { field.value = 'all'; });
    applyFilters(true);
    (catalogue.hidden ? toggle : fields[0]).focus();
  }));
  function sizeFilters() {
    displayFilters(!mobileFilters.matches);
  }
  mobileFilters.addEventListener('change', sizeFilters);
  sizeFilters();
  restoreCatalogue();
  window.addEventListener('pageshow',restoreCatalogue);
  window.addEventListener('popstate',restoreCatalogue);
}

// A copied course link must not include private data, draft text or filters.
const courseShare = $('.program-share');
if (courseShare) {
  courseShare.hidden = false;
  $('button',courseShare).addEventListener('click', () => {
    const url = location.protocol === 'file:' ? $('link[rel=canonical]').href : new URL(location.pathname, location.origin).href;
    copyText(url, $('[role="status"]',courseShare), local('ბმული დაკოპირდა.', 'Link copied.'),local('პროგრამის ბმული','Program link'));
  });
}
function showView(id) {
  if (!views.has(id)) return;
  const template = byId(id);
  content.replaceChildren(template.content.cloneNode(true));
  content.dataset.id = id;
  const title = $('h2',content);
  title.id = 'panel-title';
  if (!panel.open) panel.showModal();
  else if (!motionOff()) content.animate?.([{opacity:0, transform:'translateX(14px)'}, {opacity:1, transform:'none'}],
    {duration:260, easing:'ease-out'});
  panel.scrollTop = 0;
  $('.panel-close').focus({preventScroll:true});
  syncCatalogueLink();
}
$('.panel-close').addEventListener('click', () => panel.close());
panel.addEventListener('click', event => {
  const bounds = panel.getBoundingClientRect();
  if (event.target === panel && (event.clientX < bounds.left || event.clientX > bounds.right ||
      event.clientY < bounds.top || event.clientY > bounds.bottom)) panel.close();
});
panel.addEventListener('close', async () => {
  syncCatalogueLink();
  // Leave the panel intact until its visual exit, including a native Escape close.
  if (panel.getAnimations) await Promise.allSettled(panel.getAnimations().map(a => a.finished));
  if (!panel.open) content.replaceChildren();
});

const services = $$('.service');
const defaultService = services.find(item => item.open)?.id;
const illustrations = $$('.service-visual [data-for]');
if (illustrations.length) {
  function illustrate(id) {
    for (const image of illustrations) image.classList.toggle('selected',image.dataset.for === id);
  }
  illustrate(defaultService);
  for (const item of services) {
    const summary = $('summary',item);
    const restore = () => illustrate(services.find(entry => entry.open)?.id || defaultService);
    // Pointer movement is intentional. A row moving under a stationary pointer
    // as another section collapses must not replace the selected picture.
    summary.addEventListener('pointermove', event => {
      if (innerWidth > 740 && event.pointerType === 'mouse' && !motionOff() && (event.movementX || event.movementY)) {
        illustrate(item.id);
      }
    });
    summary.addEventListener('pointerleave',restore);
    summary.addEventListener('focus', () => { if (summary.matches(':focus-visible')) illustrate(item.id); });
    summary.addEventListener('blur',restore);
    item.addEventListener('toggle', () => {
      if (!item.open) return;
      services.forEach(other => { if (other !== item) other.open = false; });
      illustrate(item.id);
    });
  }
}
function openService(service) {
  // Close preceding rows before the browser calculates the anchor's scroll position.
  const list = service.parentElement;
  list.classList.add('positioning');
  services.forEach(item => { item.open = item === service; });
  requestAnimationFrame(() => list.classList.remove('positioning'));
}
function scrollTarget(target) {
  if (target.classList.contains('service') && innerWidth > 900) return target.closest('section');
  return target;
}
function showPicker(picker, applicable, id) {
  const available = applicable && picker.options.length > 1;
  picker.disabled = !available;
  picker.closest('label').hidden = !available;
  picker.value = available && [...picker.options].some(o => o.value === id) ? id : picker.options[0].value;
}

// Only public menu choices belong in history or language links.
const contactFields = {topic:topics, program:programPicker, project:projectPicker, event:eventPicker};
function contactChoices() {
  const choices = {};
  for (const [key,picker] of Object.entries(contactFields)) {
    if (picker && !picker.disabled && picker.selectedIndex > 0) choices[key] = picker.value;
  }
  return choices;
}
function writeContactState(url) {
  for (const [key,value] of Object.entries(contactChoices())) url.searchParams.set(key,value);
}
function updateContactLinks(detail, value) {
  if (!contactTarget) return;
  const url = new URL(contactTarget);
  if (detail) url.searchParams.set(detail,value);
  else writeContactState(url);
  for (const link of contactLinks) {
    url.hash = link.hash;
    link.href = url.href;
  }
}
function showContactTopic({topic, program, project, event}, remember = false) {
  const draft = $('.draft',topics.form);
  const previous = draft && contactChoices();
  topics.value = [...topics.options].some(opt => opt.value === topic) ? topic : topics.options[0].value;
  if (programPicker) showPicker(programPicker, ['training', 'team'].includes(topics.value), program);
  if (projectPicker) showPicker(projectPicker, topics.value === 'consulting', project);
  if (eventPicker) showPicker(eventPicker, topics.value === 'community', event);
  if (contactDesk) {
    for (const button of $$('.topic-list button', contactDesk)) {
      button.setAttribute('aria-pressed',String(button.value === topics.value));
    }
  }
  const choices = contactChoices();
  // A same-page Back action can restore another subject without firing input.
  if (draft && (remember || Object.keys(contactFields).some(key => previous[key] !== choices[key]))) draft.remove();
  if (remember) rememberChoice('contact',choices);
  updateContactLinks();
}
if (topics) {
  // Browsers can skip the initially disabled select when restoring form values.
  const restoreContact = () => showContactTopic(history.state?.contact ?? Object.fromEntries(initial));
  restoreContact();
  window.addEventListener('pageshow', restoreContact);
  window.addEventListener('popstate', restoreContact);
  for (const picker of Object.values(contactFields)) {
    picker?.addEventListener('change', () => showContactTopic(contactChoices(),true));
  }
  topics.form.hidden = false;
}
if (contactDesk) {
  $('.section-intro',contactDesk).hidden = false;
  for (const button of $$('.topic-list button',contactDesk)) {
    button.addEventListener('click', () => {
      if (button.value === topics.value) return;
      topics.value = button.value;
      topics.dispatchEvent(new Event('change'));
    });
  }
  const message = $('textarea',contactDesk);
  const count = $('.message-count',contactDesk);
  const showLength = () => { count.textContent = message.value.length + ' / ' + message.maxLength; };
  message.addEventListener('input',showLength);
  window.addEventListener('pageshow',showLength);

  const copy = $('.copy-address');
  const status = $('.address-status');
  copy.hidden = false;
  let clearStatus;
  copy.addEventListener('click', async () => {
    clearTimeout(clearStatus);
    const address = $('.direct-mail a').href.slice('mailto:'.length);
    await copyText(address,status,local('მისამართი დაკოპირდა.', 'Address copied.'),local('ელფოსტა','Email address'));
    if ($('textarea',status)) return;
    copy.classList.add('copied');
    clearStatus = setTimeout(() => {
      status.replaceChildren();
      copy.classList.remove('copied');
    },2600);
  });
}
function navigateTo(target, link) {
  if (target.classList.contains('service')) openService(target);
  if (target.id === 'programs' && link.dataset.audience) chooseAudience(link.dataset.audience);
  if (link.dataset.exercise) {
    selectExercise(link.dataset.exercise);
    writeExercise(link,true);
  } else if (location.hash !== link.hash) history.pushState(history.state,'',link.hash);
  if (target.id === 'contact' && topics && !contactDesk) {
    showContactTopic({topic:link.dataset.topic},true);
  }
  if (panel.open) panel.close();
  toggleMenu(false);
  const focusTarget = target.matches('details') ? $('summary',target) : target;
  if (!focusTarget.matches('a,button,summary')) focusTarget.tabIndex = -1;
  focusTarget.focus({preventScroll:true});
  scrollToSection(scrollTarget(target));
}

// Business owners can compare three services without losing sight of the other choices.
const needOptions = $('.need-options');
if (needOptions) {
  const buttons = $$('button',needOptions);
  function chooseNeed(active) {
    for (const button of buttons) {
      const selected = button === active;
      button.setAttribute('aria-pressed',String(selected));
      const panel = byId(button.getAttribute('aria-controls'));
      panel.inert = !selected;
      panel.setAttribute('aria-hidden',String(!selected));
    }
  }
  function restoreNeed() {
    const id = location.hash.slice(1);
    const match = key => buttons.find(b => b.getAttribute('aria-controls') === key);
    const target = match(id);
    chooseNeed(target || match(initial.get('expanded')) || buttons[0]);
    // Native fragment positioning would otherwise put the options above the viewport.
    if (target) requestAnimationFrame(() => byId('needs').scrollIntoView());
  }
  for (const button of buttons) {
    button.addEventListener('click', () => {
      chooseNeed(button);
      history.replaceState(history.state,'','#' + button.getAttribute('aria-controls'));
      const decision = needOptions.closest('.decision');
      if (decision.getBoundingClientRect().bottom > innerHeight) {
        scrollToSection(decision, 'nearest');
      }
    });
  }
  needOptions.hidden = false;
  restoreNeed();
  window.addEventListener('load',restoreNeed,{once:true});
  window.addEventListener('hashchange',restoreNeed);
}

// Both versions of the order example remain readable without scripting.
const workflow = $('.flow-switch');
if (workflow) {
  const choices = $$('button',workflow);
  function compare(id) {
    for (const button of choices) {
      const target = byId(button.getAttribute('aria-controls'));
      button.setAttribute('aria-pressed', String(target.id === id));
      target.setAttribute('aria-hidden',String(target.id !== id));
    }
  }
  for (const button of choices) {
    button.addEventListener('click', () => {
      const id = button.getAttribute('aria-controls');
      compare(id);
      rememberChoice('flow',id);
    });
  }
  const restoreFlow = () => compare(restoredChoice('flow') === 'after' ? 'after' : 'before');
  restoreFlow();
  window.addEventListener('popstate',restoreFlow);
  workflow.hidden = false;
}

// Keep each program's exercise and its answer independent.
const exerciseSwitch = $('.exercise-switch');
const exerciseButtons = $$('.exercise-switch button');
function exerciseAnswers() {
  const answers = {};
  for (const task of $$('.exercise[data-key]')) {
    answers[task.dataset.key] = $('.answers [aria-pressed=true]',task)?.value || '';
  }
  return answers;
}
function writeExercise(link,push = false) {
  // File previews can change only the fragment, so retain the choice in this entry.
  const file = location.protocol === 'file:';
  const state = exerciseAnswers();
  if (file) state.exercise = link.dataset.exercise;
  const url = file ? link.hash : link.href;
  if (push) history.pushState(state,'',url);
  else history.replaceState(state,'',url);
}
function selectExercise(id) {
  const selected = exerciseButtons.find(b => b.value === id) || exerciseButtons[0];
  for (const button of exerciseButtons) {
    const active = button === selected;
    button.setAttribute('aria-pressed',String(active));
    byId(button.getAttribute('aria-controls')).hidden = !active;
  }
}
if (exerciseSwitch) {
  for (const button of exerciseButtons) {
    const exercise = byId(button.getAttribute('aria-controls'));
    const answers = $$('.answers button',exercise);
    const retry = $('.retry',exercise);
    const review = $('.review',exercise);
    function mark(selected) {
      for (const option of answers) {
        option.setAttribute('aria-pressed',String(option === selected));
        byId('answer-' + option.value).hidden = option !== selected;
      }
      retry.hidden = !selected;
    }
    button.addEventListener('click', () => {
      selectExercise(button.value);
      writeExercise($('.try-task[data-exercise="' + button.value + '"]'));
    });
    for (const option of answers) {
      option.disabled = false;
      option.addEventListener('click', () => {
        mark(option);
        rememberChoice(exercise.dataset.key,option.value);
        const bounds = review.getBoundingClientRect();
        if (bounds.bottom > innerHeight || bounds.top < header.offsetHeight) {
          scrollToSection(review, 'nearest');
        }
      });
    }
    retry.addEventListener('click', () => {
      mark(null);
      rememberChoice(exercise.dataset.key,'');
      answers[0].focus({preventScroll:true});
    });
    function restoreAnswer() {
      const value = restoredChoice(exercise.dataset.key);
      mark(answers.find(option => option.value === value));
    }
    restoreAnswer();
    window.addEventListener('popstate',restoreAnswer);
  }
  function restoreExercise() {
    selectExercise(restoredChoice('exercise'));
  }
  restoreExercise();
  exerciseSwitch.hidden = false;
  window.addEventListener('popstate',restoreExercise);
}

// Use the same choices for the desktop list, mobile picker and language switch.
const topicPicker = $('.topic-select select');
const topicKey = topicPicker?.dataset.key || 'goal';
let explicitTopic;
if (topicPicker) {
  const choices = $$('.topic-list button');
  const status = $('.plan-status');
  function chooseTopic(choice, explicit = true) {
    for (const button of choices) {
      const active = button === choice;
      button.setAttribute('aria-pressed', String(active));
      byId(button.getAttribute('aria-controls')).setAttribute('aria-hidden', String(!active));
    }
    topicPicker.value = choice.value;
    explicitTopic = explicit ? choice.value : null;
    if (!explicit && topicKey !== 'goal') updateContactLinks();
    if (explicit && topicKey === 'area') updateContactLinks('project',choice.value);
    if (explicit && topicKey === 'workshop') updateContactLinks('event',choice.value);
    status?.replaceChildren();
  }
  function pickTopic(choice) {
    chooseTopic(choice);
    if (location.protocol === 'file:') {
      rememberChoice(topicKey,choice.value);
      return;
    }
    const url = new URL(location.href);
    url.searchParams.set(topicKey,choice.value);
    url.hash = {goal:'plan', area:'areas', workshop:'workshops'}[topicKey];
    history.replaceState(null, '', url);
  }
  for (const button of choices) {
    const label = button.textContent.trim();
    topicPicker.add(new Option(label, button.value));
    button.addEventListener('click', () => pickTopic(button));
  }
  topicPicker.addEventListener('change', () => pickTopic(choices[topicPicker.selectedIndex]));
  function restoreTopic() {
    const id = restoredChoice(topicKey);
    const choice = choices.find(button => button.value === id);
    chooseTopic(choice || choices[0],Boolean(choice));
  }
  restoreTopic();
  window.addEventListener('popstate',restoreTopic);
  topicPicker.closest('.plan-controls, .area-controls, .workshop-controls').hidden = false;
}
if ($('.week-tools')) {
  const status = $('.plan-status');

  // The two languages use the same plan IDs. Only the topic goes into a shared URL.
  for (const plan of $$('.weeks article')) {
    const key = 'hepi.' + plan.id;
    const boxes = $$('input[type="checkbox"]',plan);
    const count = $('output',plan);
    function showCount() {
      const done = boxes.filter(box => box.checked).length;
      count.textContent = local('შესრულებულია ', 'Completed ') + done + ' / ' + boxes.length;
      count.style.setProperty('--done', done / boxes.length);
      count.hidden = false;
    }
    function restoreChecks() {
      try {
        const saved = localStorage.getItem(key) || '';
        boxes.forEach((box,i) => { box.checked = saved[i] === '1'; });
      } catch { /* Checkboxes still work in a browser with storage disabled. */ }
      showCount();
    }
    restoreChecks();
    window.addEventListener('pageshow', event => { if (event.persisted) restoreChecks(); });
    plan.addEventListener('change', () => {
      showCount();
      status.replaceChildren();
      try {
        const ticks = boxes.map(box => box.checked ? '1' : '0').join('');
        if (ticks.includes('1')) localStorage.setItem(key,ticks);
        else localStorage.removeItem(key);
      } catch {
        status.textContent = local('ამ ბრაუზერში მონიშვნები ვერ შეინახება.', 'This browser cannot save your ticks.');
      }
    });
  }
  $('.week-tools').hidden = false;
  byId('print-plan').addEventListener('click', () => window.print());
  byId('copy-plan').addEventListener('click', () => {
    const week = $('.weeks [aria-hidden="false"]');
    const steps = $$('li', week).map(step => {
      const mark = $('input',step).checked ? '[x]' : '[ ]';
      return mark + ' ' + $('.week-day',step).textContent + ' — ' + $('.week-task',step).textContent;
    });
    const heading = 'HEPI — ' + byId('plan-title').textContent + '\n' + $('h3', week).textContent;
    copyText([heading, ...steps].join('\n\n'), status, local('გეგმა დაკოპირდა.', 'Plan copied.'), heading);
  });
}

// The three example limits are illustrative. The selected rate stays out of enquiries.
const discount = byId('discount');
if (discount) {
  const levels = $$('.approval-levels li');
  const steps = $$('.discount-stepper button');
  const examples = $$('.example-instruction button');
  const amount = $('.discount-stepper output');
  const min = Number(discount.min), max = Number(discount.max);
  function showApproval() {
    const rate = discount.valueAsNumber;
    const active = levels.find(level => rate <= Number(level.dataset.limit));
    for (const level of levels) {
      if (level === active) level.setAttribute('aria-current', 'true');
      else level.removeAttribute('aria-current');
    }
    amount.value = rate + '%';
    for (const example of examples) example.setAttribute('aria-pressed', String(Number(example.value) === rate));
    discount.setAttribute('aria-valuetext', amount.value + ' — ' + $('strong',active).textContent);
    discount.style.setProperty('--fill', (rate - min) / (max - min) * 100 + '%');
    for (const button of steps) button.disabled = Number(button.dataset.adjust) < 0 ? rate === min : rate === max;
  }
  for (const button of steps) {
    button.addEventListener('click', () => {
      discount.stepUp(Number(button.dataset.adjust));
      showApproval();
    });
  }
  for (const example of examples) {
    example.addEventListener('click', () => {
      discount.value = example.value;
      showApproval();
    });
  }
  const start = Number(initial.get('discount'));
  if (Number.isInteger(start) && start >= min && start <= max) discount.value = start;
  discount.addEventListener('input',showApproval);
  window.addEventListener('pageshow',showApproval);
  showApproval();
  $('.discount-control').hidden = false;
  $('.example-instruction').hidden = false;
}

// The comparison also contains percentages. Only the raw counts share a scale.
const channelSwitch = $('.channel-switch');
if (channelSwitch) {
  const channels = $$('button', channelSwitch);
  const cells = $$('.sales-chart table:not(#compare-data) tbody td');
  const peak = Math.max(...cells.map(cell => Number(cell.textContent)));
  for (const cell of cells) {
    cell.style.setProperty('--height', Number(cell.textContent) / peak * 100 + '%');
  }
  function selectChannel(selected) {
    for (const button of channels) {
      const active = button === selected;
      button.setAttribute('aria-pressed', String(active));
      for (const id of button.getAttribute('aria-controls').split(' ')) byId(id).hidden = !active;
    }
  }
  for (const button of channels) {
    button.addEventListener('click', () => {
      selectChannel(button);
      if (location.protocol === 'file:') {
        rememberChoice('channel',button.value);
        return;
      }
      const url = new URL(location.href);
      url.searchParams.set('channel',button.value);
      url.hash = 'example';
      history.replaceState({...history.state, channel:button.value},'',url);
    });
  }
  function restoreChannel() {
    const value = restoredChoice('channel');
    selectChannel(channels.find(button => button.value === value) || channels[0]);
  }
  restoreChannel();
  window.addEventListener('popstate',restoreChannel);
  $('.sales-chart').classList.add('interactive');
  channelSwitch.hidden = false;
  const printReview = byId('print-review');
  if (printReview && typeof window.print === 'function') {
    printReview.hidden = false;
    printReview.addEventListener('click', () => window.print());
  }
}

// The unfiltered grid follows the lead story. Searching includes that story too.
const blogFilters = $('.blog-filters');
if (blogFilters) {
  const category = $('select',blogFilters);
  const search = $('input',blogFilters);
  const results = $('.blog-results');
  const heading = byId('articles-title');
  const original = heading.textContent;
  const normalize = text => text.normalize().toLowerCase().replace(/\s+/g,' ').trim();
  const cards = $$('.post-card').map(card => ({
    card, text: normalize($$('h3, p, .post-meta span',card).map(el => el.textContent).join(' '))
  }));
  function filterPosts() {
    const query = normalize(search.value);
    const filtered = category.value !== 'all' || !!query;
    let count = 0;
    for (const {card,text} of cards) {
      const matches = category.value === 'all' || category.value === card.dataset.category;
      card.hidden = filtered ? !(matches && text.includes(query)) : card.hasAttribute('data-featured');
      if (!card.hidden) count++;
    }
    heading.textContent = filtered ? local('შედეგები','Results') : original;
    results.hidden = !filtered;
    $('[role=status]', results).textContent = count
      ? count + local(' სტატია',count === 1 ? ' article' : ' articles')
      : local('სტატია ვერ მოიძებნა. სცადეთ სხვა სიტყვა ან თემა.', 'No articles found. Try another word or topic.');
  }
  function updateCategory() {
    filterPosts();
    if (location.protocol === 'file:') return;
    const url = new URL(location.href);
    if (category.value === 'all') url.searchParams.delete('category');
    else url.searchParams.set('category',category.value);
    history.replaceState(null,'',url);
  }
  category.value = initial.get('category');
  if (category.selectedIndex < 0) category.value = 'all';
  category.addEventListener('change', updateCategory);
  search.addEventListener('input',filterPosts);
  $('button',results).addEventListener('click', () => {
    category.value = 'all';
    search.value = '';
    updateCategory();
    search.focus({preventScroll:true});
  });
  blogFilters.hidden = false;
  filterPosts();
  window.addEventListener('pageshow',filterPosts);
}
const sharePost = $('.copy-post');
if (sharePost) {
  sharePost.hidden = false;
  if (innerWidth <= 900) $('.contents').open = false;
  sharePost.addEventListener('click', () => {
    const url = new URL(location.protocol === 'file:' ? sharePost.dataset.published : location.href);
    url.hash = '';
    url.search = '';
    copyText(url.href, $('.share-status'), local('ბმული დაკოპირდა.', 'Link copied.'), local('სტატიის ბმული','Article link'));
  });
}

// Without JavaScript the four examples remain readable in order.
const letters = $$('.name-letters button');
if (letters.length) {
  const strip = $('.name-letters');
  strip.setAttribute('role','tablist');
  strip.setAttribute('aria-labelledby','meaning-title');
  const storyFor = tab => byId(tab.getAttribute('aria-controls'));
  function selectLetter(selected, updateUrl = false) {
    for (const tab of letters) {
      const active = tab === selected;
      tab.setAttribute('aria-selected',String(active));
      tab.tabIndex = active ? 0 : -1;
      storyFor(tab).setAttribute('aria-hidden',String(!active));
    }
    if (updateUrl && location.protocol === 'file:') rememberChoice('letter',selected.value);
    else if (updateUrl) {
      const url = new URL(location.href);
      url.searchParams.set('letter',selected.value);
      url.hash = 'meaning';
      history.replaceState(null,'',url);
    }
  }
  letters.forEach((tab, index) => {
    tab.setAttribute('role','tab');
    const story = storyFor(tab);
    story.setAttribute('role','tabpanel');
    story.setAttribute('aria-labelledby',tab.id);
    story.tabIndex = 0;
    tab.addEventListener('click', () => selectLetter(tab,true));
    tab.addEventListener('keydown', event => {
      const keys = {ArrowRight:(index+1)%letters.length, ArrowLeft:(index+letters.length-1)%letters.length,
        Home:0, End:letters.length-1};
      if (!Object.hasOwn(keys,event.key)) return;
      event.preventDefault();
      const next = letters[keys[event.key]];
      next.focus({preventScroll:true});
      selectLetter(next,true);
    });
  });
  function restoreLetter() {
    const value = restoredChoice('letter');
    selectLetter(letters.find(tab => tab.value === value) || letters[0]);
  }
  restoreLetter();
  window.addEventListener('popstate',restoreLetter);
}

// Language links carry only the view, never personal form values.
function pageLink(link) {
  const url = new URL(link.getAttribute('href'), location.href);
  const letter = letters.find(tab => tab.getAttribute('aria-selected') === 'true');
  if (letter) url.searchParams.set('letter',letter.value);
  if (blogFilters && $('select', blogFilters).value !== 'all') url.searchParams.set('category', $('select', blogFilters).value);
  if (workflow && byId('after').getAttribute('aria-hidden') === 'false') url.searchParams.set('flow','after');
  if (needOptions) {
    const choice = $('[aria-pressed=true]',needOptions);
    if (choice !== needOptions.firstElementChild) url.searchParams.set('expanded',choice.getAttribute('aria-controls'));
  }
  if (explicitTopic) url.searchParams.set(topicKey,explicitTopic);
  if (discount && discount.value !== discount.defaultValue) url.searchParams.set('discount', discount.value);
  if (channelSwitch) url.searchParams.set('channel', $('[aria-pressed="true"]',channelSwitch).value);
  if (exerciseSwitch) {
    const selected = $('[aria-pressed=true]',exerciseSwitch);
    url.searchParams.set('exercise',selected.value);
    for (const [key,value] of Object.entries(exerciseAnswers())) {
      if (value) url.searchParams.set(key,value);
    }
  }
  if (current) url.searchParams.set('slide',current);
  if (audience !== 'all') url.searchParams.set('for',audience);
  courseFilters.forEach((value,key) => url.searchParams.set(key,value));
  writeCatalogueState(url);
  writeContactState(url);
  const active = services.filter(item => item.open).map(item => item.id).join(',');
  if (services.length && active !== defaultService) url.searchParams.set('expanded',active);
  const top = header.offsetHeight + 40;
  const section = $$('main > section[id], .course-page > section[id], .story, .post-body [id^="part-"]').findLast(node => node.getBoundingClientRect().top < top);
  const focus = byId(location.hash.slice(1));
  // After the fonts load, a linked heading can sit a little below the sticky header.
  // Keep that section when it is still the main content the visitor is reading.
  if (focus?.matches('main > section[id]') && focus.getBoundingClientRect().top < innerHeight / 2 &&
      focus.getBoundingClientRect().bottom > top) {
    url.hash = focus.id;
  } else if (focus && focus.matches('.story, .service[open], .post-body [id^="part-"]') &&
      focus.getBoundingClientRect().bottom > top && focus.getBoundingClientRect().top < innerHeight) {
    url.hash = focus.id;
  } else if (section) url.hash = section.id;
  return url.href;
}

document.addEventListener('click', event => {
  const control = event.target.closest('a, button');
  if (!control || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
  if (control.dataset.locale) {
    event.preventDefault();
    if (control.hasAttribute('aria-current')) return;
    // Only public selections travel with the URL. Keep private fields on this page.
    const entered = $$('.mail-form input, .mail-form textarea:not([readonly])').some(field => field.value.trim());
    if (entered && !window.confirm(local(
      'ენის შეცვლისას შევსებული ველები გასუფთავდება. გსურთ გაგრძელება?',
      'Switching languages will clear the details you entered. Continue?'
    ))) return;
    location.assign(pageLink(control));
    return;
  }
  if (control.dataset.open) {
    event.preventDefault();
    if (control.closest('#nav')) {
      const summary = control.closest('details')?.querySelector('summary');
      (menuSwitch.offsetWidth ? menuSwitch : summary)?.focus({preventScroll:true});
    }
    toggleMenu(false);
    showView(control.dataset.open);
    return;
  }
  if (control.closest('#nav') && control.matches('a')) toggleMenu(false);
  if (control.hash && (control.dataset.exercise || control.getAttribute('href').startsWith('#'))) {
    const target = byId(control.hash.slice(1));
    if (!target) return;
    event.preventDefault();
    navigateTo(target,control);
  }
});

function restoreSection() {
  const target = byId(location.hash.slice(1));
  if (target?.classList.contains('service')) {
    openService(target);
    requestAnimationFrame(() => scrollTarget(target).scrollIntoView());
  }
}
window.addEventListener('hashchange', restoreSection);
if (initial.has('expanded')) {
  const expanded = initial.get('expanded').split(',');
  services.forEach(s => { s.open = expanded.includes(s.id); });
}
restoreSection();
// Older shared links opened these pages in dialogs.
const view = initial.get('view');
const oldAudienceLinks = {owners:'business', managers:'professionals', individuals:'personal'};
const oldViews = {'community-info':'[data-community-link]', article:'[data-article-link]'};
const destination = Object.hasOwn(oldViews, view) ? $(oldViews[view])
  : Object.hasOwn(oldAudienceLinks, view) && byId(oldAudienceLinks[view]);
if (destination) location.replace(destination.href);
else if (view) showView(view);

// When clipboard access is blocked, leave the text selected for manual copying.
async function copyText(text, status, message, label) {
  try {
    await navigator.clipboard.writeText(text);
    status.textContent = message;
  } catch {
    const fallback = document.createElement('textarea');
    fallback.value = text;
    fallback.readOnly = true;
    fallback.setAttribute('aria-label', label);
    status.replaceChildren(fallback);
    fallback.select();
  }
}

// The site is static. Only the mail app can send a message.
document.addEventListener('invalid', event => {
  const field = event.target;
  if (!field.closest('.mail-form')) return;
  if (field.validity.valueMissing) {
    field.setCustomValidity(local('გთხოვთ, შეავსოთ ველი.', 'Please fill out this field.'));
  } else if (field.validity.typeMismatch && field.type === 'email') {
    field.setCustomValidity(local('შეიყვანეთ ელფოსტის სწორი მისამართი.', 'Enter a valid email address.'));
  }
}, true);
document.addEventListener('input', event => {
  const form = event.target.closest('.mail-form');
  if (!form) return;
  form.querySelector('.draft')?.remove();
  if (event.target.setCustomValidity) event.target.setCustomValidity('');
});
document.addEventListener('submit', event => {
  const form = event.target;
  if (!form.matches('.mail-form')) return;
  event.preventDefault();
  for (const field of $$('[required]',form)) {
    if (!field.value.trim()) {
      field.setCustomValidity(local('გთხოვთ, შეავსოთ ველი.', 'Please fill out this field.'));
      field.reportValidity();
      return;
    }
  }
  const values = new FormData(form);
  const program = form.closest('.course-page')?.querySelector('h1')?.textContent;
  const selectedProgram = values.get('program') ? programPicker.selectedOptions[0].textContent : '';
  const selectedArea = values.get('area') ? projectPicker.selectedOptions[0].textContent : '';
  const choice = topics?.selectedOptions[0];
  const selectedEvent = values.get('event') && eventPicker.selectedIndex > 0 ? eventPicker.selectedOptions[0] : null;
  const topic = program || [choice?.textContent, selectedProgram, selectedArea,
    selectedEvent?.closest('optgroup')?.label, selectedEvent?.textContent].filter(Boolean).join(' — ');
  const subject = topic.startsWith('HEPI ') ? topic : 'HEPI — ' + topic;
  let message = values.get('message')?.trim();
  if (program && !message) {
    message = local('გთხოვთ, შემატყობინოთ, როდესაც გამოცხადდება შემდეგი ჯგუფი.', 'Please let me know when dates for the next group are available.');
  }
  const body = [message, '',values.get('name').trim(), values.get('email').trim()].join('\r\n');
  const emailText = subject + '\n\n' + body;
  form.querySelector('.draft')?.remove();
  form.append(byId('draft').content.cloneNode(true));
  const draft = $('.draft',form);
  const preview = document.createElement('p');
  preview.className = 'message-preview';
  preview.textContent = emailText;
  $('h3',draft).after(preview);
  $('.open-draft',draft).href = 'mailto:contact@hepi.ge?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(body);
  const status = $('.copy-status',draft);
  $('.copy',draft).addEventListener('click', () => copyText(emailText, status,
    local('ტექსტი დაკოპირდა.', 'Message copied.'), local('წერილის ტექსტი','Message text')));
  $('h3',draft).focus({preventScroll:true});
  scrollToSection(draft, draft.offsetHeight > innerHeight * .6 ? 'start' : 'nearest');
});

// The no-script course page offers a direct email link instead of a native POST.
const courseEnquiry = $('.course-page .mail-form');
if (courseEnquiry) courseEnquiry.hidden = false;
