'use strict';

const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
const byId = id => document.getElementById(id);
const english = document.documentElement.lang === 'en';
const local = (ka, en) => english ? en : ka;
const initial = new URLSearchParams(location.search);
const narrow = matchMedia('(max-width: 1120px)');
const header = $('.header');
const menuSwitch = $('.burger');
const dropdowns = $$('.dropdown');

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
  if (!open) dropdowns.forEach(item => { item.open = false; });
}
menuSwitch.addEventListener('click', () => {
  const open = !header.classList.contains('menu-open');
  toggleMenu(open);
  if (open) $('#nav .mobile-link').focus({preventScroll:true});
});
narrow.addEventListener('change', () => toggleMenu(false));
dropdowns.forEach(drop => {
  drop.addEventListener('toggle', () => {
    if (drop.open) dropdowns.forEach(other => { if (other !== drop) other.open = false; });
  });
});
document.addEventListener('keydown', event => {
  if (event.key !== 'Escape') return;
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
  else dropdowns.forEach(drop => { if (!drop.contains(event.target)) drop.open = false; });
});
document.addEventListener('click', event => {
  if (!header.contains(event.target)) toggleMenu(false);
});

// Trigger entrances only once. Nothing is hidden while waiting for JS or scrolling.
if ('IntersectionObserver' in window) {
  const entrances = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      const section = entry.target;
      entrances.unobserve(section);
      section.classList.add('arrived');
    }
  }, {rootMargin:'0px 0px 18px'});
  $$('.section-head, .audience-link, .section-intro, .service, ' +
     '.steps li, .filters, .program-list, .story, .decision, .course, .budget-chart, .week-sheet, ' +
     '.area-layout, .approval, .sales-chart, .review-sheet, .review-process li, ' +
     '.event-format, .exercise-book, .post-card, .post-lead, .read-next, .name-letters, ' +
     '.team-layout figure, .team-work li, #contact-form, .foot-grid')
    .forEach(element => entrances.observe(element));
}

// The progress animation is the only clock for the homepage carousel.
const deck = $('.slides');
let current = 0;
if (deck) {
  const hero = deck.closest('.hero');
  const slides = $$('.slide', deck);
  const counter = $('.counter', hero);
  const bars = $$('.rail i', hero);
  const slideDuration = 3000;
  const hoverDuration = 6000;
  const hoverSpeed = slideDuration / hoverDuration;
  let speed = matchMedia('(hover:hover)').matches && hero.matches(':hover') ? hoverSpeed : 1;
  let inView = true;
  let swipe = null;
  let cycle;

  function syncPlayback() {
    const hold = document.hidden || !inView || swipe !== null || deck.contains(document.activeElement);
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
      previous.animate([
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
    current = (index + slides.length) % slides.length;
    slides.forEach((slide, i) => {
      slide.inert = i !== current;
      slide.classList.toggle('is-active', i === current);
      slide.setAttribute('aria-hidden', String(i !== current));
      // Keep one native page heading, even when the first slide is inert.
      const heading = $('h1,h2', slide);
      const level = i === current ? 'h1' : 'h2';
      if (heading.localName !== level) {
        const replacement = document.createElement(level);
        replacement.append(...heading.childNodes);
        heading.replaceWith(replacement);
      }
    });
    counter.textContent = String(current + 1).padStart(2, '0');
    counter.animate?.([
      {opacity:0, transform:'translateY(' + direction * 8 + 'px)'},
      {opacity:1, transform:'translateY(0)'}
    ], {duration:280, easing:'ease-out'});
    startCycle();
  }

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
  deck.addEventListener('focusout', syncPlayback);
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
  audiencePicker.addEventListener('change', () => filterPrograms(audiencePicker.value,true));
  audiencePicker.parentElement.hidden = false;
}
const rows = $$('.program');
// Each catalogue exercise travels with its program. Homepage buttons stand alone.
const listings = rows.map(row => row.closest('.catalogue-entry') || row);
const catalogue = byId('catalogue-filters');
const fields = catalogue ? $$('select', catalogue) : [];
let audience = 'all';
function showPrograms(matches, animate) {
  // Measure before and after filtering, so retained programs move to their new slots.
  const previous = animate ? listings.map(item => item.hidden ? null : item.getBoundingClientRect()) : [];
  listings.forEach((item,i) => {
    item.getAnimations?.().forEach(animation => animation.cancel());
    item.hidden = !matches(rows[i]);
  });
  if (!animate) return;
  const positions = listings.map(item => item.getBoundingClientRect());
  listings.forEach((row, i) => {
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
  if (!filters.length || group === audience) return;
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
filters.forEach(b => b.addEventListener('click', () => filterPrograms(b.dataset.filter, true)));

const panel = $('#panel');
const content = $('.panel-body');
const topics = $('#contact-form [name="topic"]');
const programPicker = $('#contact-form [name="program"]');
const projectPicker = $('#contact-form [name="area"]');
const eventPicker = $('#contact-form [name="event"]');
const contactDesk = $('.contact-desk');
const contactLinks = $$('[data-contact-link]');
const contactTarget = contactLinks[0]?.href;
for (const program of $$('template[data-program]')) {
  programPicker?.add(new Option($('h2', program.content).textContent, program.id));
}
const views = new Set($$('[data-open]').map(el => el.dataset.open));

// Only catalogue choices and the open program belong in a shareable catalogue link.
function writeCatalogueState(url) {
  for (const field of fields) {
    if (field.value === 'all') url.searchParams.delete(field.name);
    else url.searchParams.set(field.name, field.value);
  }
  if (panel.open) url.searchParams.set('view', content.dataset.id);
  else url.searchParams.delete('view');
}
function syncCatalogueLink() {
  if (!catalogue || location.protocol === 'file:') return;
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
    const count = listings.filter(item => !item.hidden).length;
    resultCount.textContent = countLabel(count);
    empty.hidden = count > 0;
    renderChoices(active,!count);
    reset.disabled = !active.length;
    $('span', toggle).textContent = active.length ? '(' + active.length + ')' : '';
    if (animate) syncCatalogueLink();
  }
  for (const field of fields) {
    field.value = initial.get(field.name);
    if (field.selectedIndex < 0) field.value = 'all';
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
  applyFilters(false);
}

// Share only the program. Local previews have no public address.
function addProgramShare(id) {
  if (!catalogue || location.protocol === 'file:') return;
  const share = byId('share-program').content.firstElementChild.cloneNode(true);
  const status = $('[role="status"]',share);
  $('button',share).addEventListener('click', () => {
    const url = new URL(location.pathname,location.origin);
    url.searchParams.set('view',id);
    url.hash = 'programs';
    copyText(url.href,status,local('ბმული დაკოპირდა.', 'Link copied.'),local('პროგრამის ბმული','Program link'));
  });
  $('.panel-top').prepend(share);
}
function showView(id) {
  if (!views.has(id)) return;
  const template = byId(id);
  content.replaceChildren(template.content.cloneNode(true));
  content.dataset.id = id;
  const title = $('h2',content);
  title.id = 'panel-title';
  $('.program-share',panel)?.remove();
  if (template.hasAttribute('data-program')) {
    addProgramShare(id);
    content.append(byId('training-request').content.cloneNode(true));
    if (!topics) {
      const url = new URL(contactTarget);
      url.searchParams.set('topic','team');
      url.searchParams.set('program',id);
      url.hash = 'contact';
      $('.request [data-topic="team"]',content).href = url.href;
    }
  }
  if (!panel.open) panel.showModal();
  else content.animate?.([{opacity:0, transform:'translateX(14px)'}, {opacity:1, transform:'none'}],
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
  if (!available && contactDesk) return;
  picker.value = available && [...picker.options].some(o => o.value === id) ? id : picker.options[0].value;
}

// Only the homepage and Contact page have an enquiry form.
function writeContactState(url) {
  if (!topics) return;
  if (topics.selectedIndex > 0) url.searchParams.set('topic',topics.value);
  for (const [picker,key] of [[programPicker,'program'],[projectPicker,'project'],[eventPicker,'event']]) {
    if (picker && !picker.disabled && picker.selectedIndex > 0) url.searchParams.set(key,picker.value);
  }
}
function updateContactLinks(detail, value) {
  if (!contactTarget) return;
  const url = new URL(contactTarget);
  if (detail && value) url.searchParams.set(detail,value);
  else writeContactState(url);
  contactLinks.forEach(link => { link.href = url.href; });
  const detailLink = $('[data-project-link], [data-event-link]');
  if (detailLink) {
    url.hash = 'contact';
    detailLink.href = url.href;
  }
}
topics?.addEventListener('change', () => showContactTopic(topics.value, programPicker?.value, projectPicker?.value, eventPicker?.value));
for (const picker of [programPicker,projectPicker]) {
  picker?.addEventListener('change', () => updateContactLinks());
}
function showContactTopic(value, program, project, eventId) {
  topics.value = [...topics.options].some(opt => opt.value === value) ? value : topics.options[0].value;
  if (programPicker) showPicker(programPicker, ['training', 'team'].includes(topics.value), program);
  if (projectPicker) showPicker(projectPicker, topics.value === 'consulting', project);
  if (eventPicker) showPicker(eventPicker, topics.value === 'community', eventId);
  if (contactDesk) {
    for (const button of $$('.topic-list button', contactDesk)) {
      button.setAttribute('aria-pressed',String(button.value === topics.value));
    }
    contactEditor.refresh();
  } else $('#contact-form .draft')?.remove();
  updateContactLinks();
}

// Keep the enquiry on the Contact page in memory until the visitor opens their mail app.
function setupContactEditor() {
  const form = topics.form;
  const fields = byId('contact-fields');
  const title = byId('write-title');
  const composeTitle = title.textContent;
  const message = form.elements.message;
  const count = $('.message-count',form);
  const example = $('.use-example',form);
  const required = $$('input[required], textarea[required]',fields);
  let inserted = '';
  form.noValidate = true;
  $('.section-intro',contactDesk).hidden = false;
  form.hidden = false;

  function suggestion() {
    const prompts = {
      general: local('გამარჯობა, როგორ შევარჩიო ჩემთვის შესაფერისი სერვისი?', 'Hello, could you help me choose the right service?'),
      training: programPicker.value
        ? local('გამარჯობა, როდის იწყება შემდეგი ჯგუფი და როგორ შემიძლია ჩაწერა?', 'Hello, when does the next group start and how can I join?')
        : local('გამარჯობა, რომელი პროგრამით მირჩევთ დაწყებას?', 'Hello, which program would you recommend starting with?'),
      team: local('გამარჯობა, როგორ შეგვიძლია ტრენინგი ჩვენი გუნდის საჭიროებებს მოვარგოთ?', 'Hello, how could we adapt the training to our team’s needs?'),
      consulting: local('გამარჯობა, რა ინფორმაცია დაგჭირდებათ პირველი კონსულტაციისთვის?', 'Hello, what information would you need for an initial consultation?'),
      diagnostics: local('გამარჯობა, როგორ მოვემზადოთ ბიზნესის დიაგნოსტიკისთვის?', 'Hello, how should we prepare for a business diagnostic?'),
      community: local('გამარჯობა, როდის გაიმართება შეხვედრა და როგორ დავესწრო?', 'Hello, when is the next event and how can I take part?')
    };
    return prompts[topics.value];
  }
  function showLength() {
    count.textContent = message.value.length + ' / ' + message.maxLength;
    if (message.value !== inserted) inserted = '';
    example.hidden = message.value.length > 0;
  }
  function checkField(field) {
    const error = byId(field.getAttribute('aria-describedby'));
    const missing = {
      name:local('მიუთითეთ სახელი და გვარი.', 'Enter your full name.'),
      email:local('მიუთითეთ თქვენი ელფოსტა.', 'Enter your email address.'),
      message:local('დაწერეთ შეტყობინება ან ჩასვით ნიმუში.', 'Write a message or insert the example.')
    };
    const text = !field.value.trim() ? missing[field.name] : field.validity.typeMismatch
      ? local('შეამოწმეთ მისამართი, მაგალითად, name@example.com', 'Check the address, for example name@example.com') : '';
    error.textContent = text;
    error.hidden = !text;
    if (text) field.setAttribute('aria-invalid','true');
    else field.removeAttribute('aria-invalid');
    return !text;
  }
  function validate() {
    const errors = required.filter(field => !checkField(field));
    errors[0]?.focus();
    return errors.length === 0;
  }
  for (const field of required) {
    field.addEventListener('input', () => {
      if (field.hasAttribute('aria-invalid')) checkField(field);
    });
  }
  message.addEventListener('input',showLength);
  example.addEventListener('click', () => {
    if (message.value) return;
    inserted = message.placeholder;
    message.value = inserted;
    message.dispatchEvent(new Event('input',{bubbles:true}));
    message.focus({preventScroll:true});
    message.setSelectionRange(message.value.length,message.value.length);
  });
  function edit() {
    $('.draft',form)?.remove();
    title.textContent = composeTitle;
    fields.hidden = false;
  }
  function refresh() {
    edit();
    message.placeholder = suggestion();
    if (inserted && message.value === inserted) {
      inserted = message.placeholder;
      message.value = inserted;
    }
    showLength();
  }
  function review(draft,subject,body) {
    title.textContent = title.dataset.review;
    fields.hidden = true;
    $('h3',draft).textContent = subject;
    $('.message-preview',draft).textContent = body;
    $('.edit-draft',draft).addEventListener('click', () => {
      edit();
      message.focus({preventScroll:true});
      fields.scrollIntoView({block:'nearest',behavior:'smooth'});
    });
  }

  for (const button of $$('.topic-list button',contactDesk)) {
    button.addEventListener('click', () => {
      if (button.value === topics.value) return;
      topics.value = button.value;
      topics.dispatchEvent(new Event('change'));
    });
  }
  function saveChoices() {
    if (location.protocol === 'file:') return;
    const url = new URL(location.href);
    for (const key of ['topic','program','project','event']) url.searchParams.delete(key);
    writeContactState(url);
    history.replaceState(null,'',url);
  }
  topics.addEventListener('change',saveChoices);
  for (const picker of [programPicker,projectPicker,eventPicker]) {
    picker.addEventListener('change', () => { refresh(); saveChoices(); });
  }
  window.addEventListener('pageshow',showLength);
  if (location.protocol !== 'file:') window.addEventListener('popstate', () => {
    const p = new URLSearchParams(location.search);
    showContactTopic(p.get('topic'),p.get('program'),p.get('project'),p.get('event'));
  });
  return {refresh,validate,review};
}
const contactEditor = contactDesk && setupContactEditor();
if (contactDesk) {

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
  if (target.id === 'programs' && link.dataset.audience) filterPrograms(link.dataset.audience);
  if (link.dataset.exercise) selectExercise(link.dataset.exercise);
  if (target.id === 'contact' && !contactDesk) showContactTopic(link.dataset.topic, panel.open ? content.dataset.id : '');
  if (panel.open) panel.close();
  toggleMenu(false);
  if (link.dataset.exercise && location.protocol !== 'file:') history.pushState(null,'',link.href);
  else if (location.hash !== link.hash) history.pushState(null,'',link.hash);
  const focusTarget = target.matches('details') ? $('summary',target) : target;
  if (!focusTarget.matches('a,button,summary')) focusTarget.tabIndex = -1;
  focusTarget.focus({preventScroll:true});
  scrollTarget(target).scrollIntoView({behavior:'smooth', block:'start'});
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
      history.replaceState(null,'','#' + button.getAttribute('aria-controls'));
      const decision = needOptions.closest('.decision');
      if (decision.getBoundingClientRect().bottom > innerHeight) {
        decision.scrollIntoView({block:'nearest',behavior:'smooth'});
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
  choices.forEach(button => button.addEventListener('click', () => compare(button.getAttribute('aria-controls'))));
  compare(initial.get('flow') === 'after' ? 'after' : 'before');
  workflow.hidden = false;
}

// Keep each program's exercise and its answer independent.
const exerciseSwitch = $('.exercise-switch');
const exerciseButtons = $$('.exercise-switch button');
function selectExercise(id) {
  const selected = exerciseButtons.find(b => b.value === id) || exerciseButtons.find(b => b.value === 'finance');
  for (const button of exerciseButtons) {
    const active = button === selected;
    button.setAttribute('aria-pressed',String(active));
    byId(button.getAttribute('aria-controls')).hidden = !active;
  }
}
// Workshop and training examples use the same selection, feedback and retry behavior.
function setupExercise(exercise, changed) {
  const group = $('.answers',exercise);
  const answers = $$('button',group);
  const retry = $('.retry',exercise);
  const review = $('.review',exercise);
  function mark(selected) {
    for (const option of answers) {
      option.setAttribute('aria-pressed',String(option === selected));
      byId('answer-' + option.value).hidden = option !== selected;
    }
    retry.hidden = !selected;
  }
  for (const option of answers) {
    option.addEventListener('click', () => {
      mark(option);
      changed?.(option.value);
      const bounds = review.getBoundingClientRect();
      if (bounds.bottom > innerHeight || bounds.top < header.offsetHeight) {
        review.scrollIntoView({block:'nearest',behavior:'smooth'});
      }
    });
  }
  retry.addEventListener('click', () => {
    mark(null);
    changed?.('');
    answers[0].focus({preventScroll:!changed});
  });
  function restoreAnswer(params) {
    mark(answers.find(option => option.value === params.get(exercise.dataset.key)));
  }
  group.hidden = false;
  return restoreAnswer;
}
if (exerciseSwitch) {
  for (const button of exerciseButtons) {
    const restoreAnswer = setupExercise(byId(button.getAttribute('aria-controls')));
    restoreAnswer(initial);
    button.addEventListener('click', () => {
      selectExercise(button.value);
      if (location.protocol !== 'file:') {
        const link = $('.try-task[data-exercise="' + button.value + '"]');
        history.replaceState(null,'',link.href);
      }
    });
  }
  selectExercise(initial.get('exercise'));
  exerciseSwitch.hidden = false;
  if (location.protocol !== 'file:') {
    window.addEventListener('popstate', () => {
      if (location.hash === '#practice') selectExercise(new URLSearchParams(location.search).get('exercise'));
    });
  }
}

// Use the same choices for the desktop list, mobile picker and language switch.
const topicPicker = $('.topic-select select');
const topicKey = topicPicker?.dataset.key || 'goal';
const topicSection = {goal:'plan',area:'areas',workshop:'workshops'}[topicKey];
let explicitTopic = false;
if (topicPicker) {
  const choices = $$('.topic-list button');
  const status = $('.plan-status');
  const workshopAnswers = [];
  function chooseTopic(choice, explicit = true) {
    for (const button of choices) {
      const active = button === choice;
      button.setAttribute('aria-pressed', String(active));
      byId(button.getAttribute('aria-controls')).setAttribute('aria-hidden', String(!active));
    }
    topicPicker.value = choice.value;
    explicitTopic = explicit;
    if (topicKey === 'area') updateContactLinks('project',explicit ? choice.value : '');
    if (topicKey === 'workshop') updateContactLinks('event',explicit ? choice.value : '');
    status?.replaceChildren();
  }
  function pickTopic(choice, answerKey, answer) {
    chooseTopic(choice);
    if (!topicSection || location.protocol === 'file:') return;
    const url = new URL(location.href);
    url.searchParams.set(topicKey,choice.value);
    if (answerKey) {
      if (answer) url.searchParams.set(answerKey,answer);
      else url.searchParams.delete(answerKey);
    }
    url.hash = topicSection;
    history.replaceState(null, '', url);
  }
  for (const button of choices) {
    const label = button.textContent.trim();
    topicPicker.add(new Option(label, button.value));
    button.addEventListener('click', () => pickTopic(button));
    if (topicKey === 'workshop') {
      const exercise = byId(button.getAttribute('aria-controls'));
      if (exercise.dataset.key) {
        workshopAnswers.push(setupExercise(exercise,answer => pickTopic(button,exercise.dataset.key,answer)));
      }
    }
  }
  topicPicker.addEventListener('change', () => pickTopic(choices[topicPicker.selectedIndex]));
  function restoreTopic() {
    const params = new URLSearchParams(location.search);
    const selected = choices.find(button => button.value === params.get(topicKey));
    chooseTopic(selected || choices[0], Boolean(selected));
    for (const restore of workshopAnswers) restore(params);
  }
  restoreTopic();
  if (topicSection && location.protocol !== 'file:') {
    window.addEventListener('popstate',restoreTopic);
  }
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
  const presets = $$('.example-instruction button');
  const result = $('.approval-result');
  const amount = $('.discount-stepper output');
  const min = Number(discount.min), max = Number(discount.max);
  function showApproval() {
    const rate = discount.valueAsNumber;
    const active = levels.find(level => rate <= Number(level.dataset.limit));
    for (const level of levels) {
      if (level === active) level.setAttribute('aria-current', 'true');
      else level.removeAttribute('aria-current');
    }
    const approver = $('strong',active).textContent;
    amount.value = rate + '%';
    discount.setAttribute('aria-valuetext', amount.value + ' — ' + approver);
    discount.style.setProperty('--fill', (rate - min) / (max - min) * 100 + '%');
    for (const button of presets) button.setAttribute('aria-pressed', String(Number(button.value) === rate));
    for (const button of steps) button.disabled = Number(button.dataset.adjust) < 0 ? rate === min : rate === max;
    if (result) {
      result.hidden = false;
      const director = active === levels.at(-1);
      const message = local(
        amount.value + '-იან ფასდაკლებას ' + (director ? 'ისევ ' : '') + approver + ' ამტკიცებს.',
        'The ' + approver.toLowerCase() + (director ? ' still needs to approve ' : ' can approve ') + amount.value + '.'
      );
      if (result.textContent !== message) result.textContent = message;
    }
  }
  function saveRate() {
    if (location.protocol === 'file:') return;
    const url = new URL(location.href);
    url.searchParams.set('discount',discount.value);
    url.hash = 'example';
    history.replaceState(null, '', url);
  }
  for (const button of [...steps,...presets]) {
    button.addEventListener('click', () => {
      if (button.dataset.adjust) discount.stepUp(Number(button.dataset.adjust));
      else discount.value = button.value;
      showApproval();
      saveRate();
    });
  }
  function restoreRate() {
    const start = Number(new URLSearchParams(location.search).get('discount'));
    discount.value = Number.isInteger(start) && start >= min && start <= max ? start : discount.defaultValue;
    showApproval();
  }
  discount.addEventListener('input',showApproval);
  discount.addEventListener('change',saveRate);
  if (location.protocol !== 'file:') window.addEventListener('popstate',restoreRate);
  restoreRate();
  $('.discount-control').hidden = false;
  $('.example-instruction').hidden = false;
}

// The two source tables also work on their own, without the chart or switcher.
const channelSwitch = $('.channel-switch');
if (channelSwitch) {
  const channels = $$('button', channelSwitch);
  const chart = $('.sales-chart');
  const sources = [byId('web-data'),byId('phone-data')];
  const cells = sources.flatMap(table => $$('tbody td',table));
  const peak = Math.max(1,...cells.map(cell => Number(cell.textContent)));
  for (const cell of cells) {
    cell.style.setProperty('--height', Number(cell.textContent) / peak * 100 + '%');
  }
  const comparison = byId('compare-data');
  const planChannel = byId('plan-channel');
  if (comparison) {
    const percent = new Intl.NumberFormat(english ? 'en' : 'ka', {style:'percent',maximumFractionDigits:1});
    for (const table of sources) {
      table.classList.add('series');
      const rows = table.tBodies[0].rows;
      // Use all enquiries (or incoming calls), including those that got no reply.
      for (const cell of $$('tfoot td',table)) {
        const total = Number(rows[0].cells[cell.cellIndex].textContent);
        const orders = Number(rows[2].cells[cell.cellIndex].textContent);
        cell.textContent = total > 0 ? percent.format(orders / total) : '—';
      }
      table.tFoot.hidden = false;
      const stages = [...rows,table.tFoot.rows[0]];
      stages.forEach((stage,index) => {
        const change = comparison.tBodies[0].rows[index].insertCell();
        const [,before,after] = stage.cells;
        const previous = document.createElement('span');
        const current = document.createElement('span');
        previous.textContent = before.textContent;
        current.textContent = after.textContent;
        change.append(previous,' → ',current);
      });
    }
    const print = byId('print-review');
    print.hidden = false;
    print.addEventListener('click', () => window.print());
    for (const button of channels) {
      const label = $('.plan-channel',byId(button.value + '-plan'));
      planChannel.add(new Option(label.textContent.trim(),button.value));
    }
    planChannel.addEventListener('change', () => selectChannel(channels[planChannel.selectedIndex],'assessment'));
    planChannel.parentElement.hidden = false;
  }
  function selectChannel(selected, section) {
    for (const button of channels) {
      const active = button === selected;
      button.setAttribute('aria-pressed', String(active));
      for (const id of button.getAttribute('aria-controls').split(' ')) byId(id).hidden = !active;
    }
    if (planChannel) planChannel.value = selected.value;
    if (section && location.protocol !== 'file:') {
      const url = new URL(location.href);
      url.searchParams.set('channel',selected.value);
      url.hash = section;
      history.replaceState(null,'',url);
    }
  }
  function restoreChannel() {
    const value = new URLSearchParams(location.search).get('channel');
    selectChannel(channels.find(button => button.value === value) || channels[0]);
  }
  for (const button of channels) button.addEventListener('click', () => selectChannel(button,'example'));
  restoreChannel();
  if (location.protocol !== 'file:') window.addEventListener('popstate',restoreChannel);
  chart.classList.add('interactive');
  channelSwitch.hidden = false;
}

// Article URLs stay shareable. A search term only lives in this browser tab.
const blogFilters = $('.blog-filters');
const savePosts = $$('.save-post');
let blogParams = initial;
function writeBlogState(url) {
  for (const key of ['category','saved','resume']) {
    if (blogParams.has(key)) url.searchParams.set(key,blogParams.get(key));
    else url.searchParams.delete(key);
  }
  return url.href;
}

if (savePosts.length) {
  const storageKey = 'hepi.savedArticles';
  const saved = new Set();
  const known = blogFilters && new Set(savePosts.map(button => button.dataset.save));
  const savedFilter = $('.saved-filter');
  const category = $('.article-category select');
  const search = $('.article-search input');
  const results = $('.blog-results');
  const reset = $('.blog-results button');
  const normalize = text => text.normalize().toLowerCase().replace(/[^\p{L}\p{N}]+/gu,' ').trim();
  const cards = $$('.post-card').map(card => ({
    card, slug:$('.save-post',card).dataset.save, text:normalize($('.post-index',card).textContent)
  }));
  const savedOnly = () => savedFilter.getAttribute('aria-pressed') === 'true';

  function filterPosts() {
    const terms = normalize(search.value).split(' ').filter(Boolean);
    const filtered = category.value !== 'all' || terms.length > 0 || savedOnly();
    let count = 0;
    for (const {card,slug,text} of cards) {
      const matches = (category.value === 'all' || category.value === card.dataset.category)
        && (!savedOnly() || saved.has(slug)) && terms.every(term => text.includes(term));
      card.hidden = filtered ? !matches : card.hasAttribute('data-featured');
      if (!card.hidden) count++;
    }
    byId('post-list').classList.toggle('is-filtered',filtered);
    reset.hidden = !filtered;
    let message = count + local(' სტატია',count === 1 ? ' article' : ' articles');
    if (!count) message = savedOnly() && !saved.size
      ? local('შენახული სია ცარიელია. სტატიის დასამატებლად დააჭირეთ სანიშნის ხატულას.',
              'Your list is empty. Use the bookmark next to an article to save it.')
      : local('სტატია ვერ მოიძებნა. სცადეთ სხვა სიტყვა ან თემა.', 'No articles found. Try another word or topic.');
    $('[role=status]',results).textContent = filtered ? message : '';
  }

  function refreshSaved() {
    for (const button of savePosts) {
      const selected = saved.has(button.dataset.save);
      button.setAttribute('aria-pressed',String(selected));
      button.title = selected ? local('სიიდან ამოღება','Remove from saved') : local('შენახვა','Save article');
      button.hidden = false;
    }
    if (blogFilters) {
      $('span',savedFilter).textContent = saved.size;
      filterPosts();
    }
  }
  function readSaved() {
    try {
      const items = JSON.parse(localStorage.getItem(storageKey) || '[]');
      saved.clear();
      if (Array.isArray(items)) {
        for (const slug of items) if (typeof slug === 'string' && (!known || known.has(slug))) saved.add(slug);
      }
    } catch { /* Keep the in-page list if storage is blocked. */ }
    refreshSaved();
  }
  for (const button of savePosts) {
    button.addEventListener('click', () => {
      const slug = button.dataset.save;
      const wasSaved = saved.has(slug);
      if (wasSaved) saved.delete(slug);
      else saved.add(slug);
      const note = $('.save-status',button.closest('section, .post-lead'));
      try {
        if (saved.size) localStorage.setItem(storageKey,JSON.stringify([...saved]));
        else localStorage.removeItem(storageKey);
        note.textContent = '';
      } catch {
        note.textContent = local('ბრაუზერმა შენახვა დაბლოკა. სია მხოლოდ ამ გვერდზე იმუშავებს.',
                                 'Storage is blocked. Your changes only apply to this page.');
      }
      refreshSaved();
      if (button.closest('[hidden]')) savedFilter.focus();
    });
  }
  window.addEventListener('storage', e => { if (!e.key || e.key === storageKey) readSaved(); });
  window.addEventListener('pageshow', e => { if (e.persisted) readSaved(); });

  if (blogFilters) {
    const links = $$('.blog-lead .btn, .post-card a');
    const termKey = 'hepi.blogSearch.';
    const searchId = Date.now().toString(36);
    function restoreFilters() {
      blogParams = new URLSearchParams(location.search);
      category.value = blogParams.get('category');
      if (category.selectedIndex < 0) category.value = 'all';
      savedFilter.setAttribute('aria-pressed',String(blogParams.get('saved') === '1'));
      const id = blogParams.get('resume');
      search.value = '';
      if (id) {
        try { search.value = sessionStorage.getItem(termKey + id) || ''; } catch { /* Storage is optional. */ }
      }
      for (const link of links) link.href = writeBlogState(new URL(link.href));
      filterPosts();
    }
    function updateFilters() {
      filterPosts();
      const url = new URL(location.href);
      const params = url.searchParams;
      if (category.value === 'all') params.delete('category');
      else params.set('category',category.value);
      if (savedOnly()) params.set('saved','1');
      else params.delete('saved');
      params.delete('resume');
      try {
        if (search.value) {
          sessionStorage.setItem(termKey + searchId,search.value);
          params.set('resume',searchId);
        } else sessionStorage.removeItem(termKey + searchId);
      } catch { /* Search also works without session storage. */ }
      blogParams = params;
      if (location.protocol !== 'file:' && url.href !== location.href) history.replaceState(null,'',url);
      for (const link of links) link.href = writeBlogState(new URL(link.href));
    }
    savedFilter.addEventListener('click', () => {
      savedFilter.setAttribute('aria-pressed',String(!savedOnly()));
      updateFilters();
    });
    category.addEventListener('change',updateFilters);
    search.addEventListener('input',updateFilters);
    reset.addEventListener('click', () => {
      category.value = 'all';
      search.value = '';
      savedFilter.setAttribute('aria-pressed','false');
      updateFilters();
      search.focus({preventScroll:true});
    });
    blogFilters.hidden = false;
    restoreFilters();
    if (location.protocol !== 'file:') window.addEventListener('popstate',restoreFilters);
  } else {
    for (const link of $$('.return-link, .next-link')) link.href = writeBlogState(new URL(link.href));
  }
  readSaved();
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
  const reader = $('.letter-reader');
  const pager = $('.letter-pager');
  const stories = $('.name-stories');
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
    strip.style.setProperty('--letter',letters.indexOf(selected));
    if (updateUrl && location.protocol !== 'file:') {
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
  function stepLetter(delta) {
    const current = letters.findIndex(tab => tab.tabIndex === 0);
    selectLetter(letters[(current + delta + letters.length) % letters.length],true);
  }
  for (const button of $$('button',pager)) {
    button.addEventListener('click', () => stepLetter(Number(button.value)));
  }

  // Leave vertical scrolling and multi-touch gestures to the browser.
  let start = null;
  reader.addEventListener('touchstart', e => {
    start = e.touches.length === 1 ? {point:e.touches[0], time:e.timeStamp} : null;
  },{passive:true});
  reader.addEventListener('touchcancel', () => { start = null; });
  reader.addEventListener('touchend', e => {
    if (!start) return;
    const dx = e.changedTouches[0].clientX - start.point.clientX;
    const dy = e.changedTouches[0].clientY - start.point.clientY;
    const tap = Math.hypot(dx,dy) < 10 && e.timeStamp - start.time < 500;
    start = null;
    if (Math.abs(dx) > 48 && Math.abs(dx) > 1.5 * Math.abs(dy)) {
      if (e.cancelable) e.preventDefault();
      stepLetter(dx < 0 ? 1 : -1);
    } else if (tap && e.cancelable) {
      // Some touch browsers suppress the first click just after a swipe.
      const tab = e.target.closest('[role=tab]');
      if (!tab) return;
      e.preventDefault();
      tab.focus({preventScroll:true});
      selectLetter(tab,true);
    }
  },{passive:false});

  function restoreLetter() {
    const value = new URLSearchParams(location.search).get('letter');
    const target = byId(location.hash.slice(1));
    const byAnchor = letters.find(tab => tab === target || storyFor(tab) === target);
    selectLetter(byAnchor || letters.find(tab => tab.value === value) || letters[0]);
  }
  restoreLetter();
  pager.hidden = strip.hidden = false;
  stories.setAttribute('aria-live','polite');
  if (location.protocol !== 'file:') window.addEventListener('popstate',restoreLetter);
}

// Language links carry only the view, never personal form values.
function pageLink(link) {
  const url = new URL(link.getAttribute('href'), location.href);
  const letter = letters.find(tab => tab.getAttribute('aria-selected') === 'true');
  if (letter) url.searchParams.set('letter',letter.value);
  if (savePosts.length) writeBlogState(url);
  if (workflow && byId('after').getAttribute('aria-hidden') === 'false') url.searchParams.set('flow','after');
  if (needOptions) {
    const choice = $('[aria-pressed=true]',needOptions);
    if (choice !== needOptions.firstElementChild) url.searchParams.set('expanded',choice.getAttribute('aria-controls'));
  }
  if (topicPicker && (topicPicker.selectedIndex > 0 || explicitTopic)) {
    url.searchParams.set(topicKey, topicPicker.value);
  }
  if (discount && discount.value !== discount.defaultValue) url.searchParams.set('discount', discount.value);
  if (channelSwitch) url.searchParams.set('channel', $('[aria-pressed="true"]',channelSwitch).value);
  if (exerciseSwitch) {
    const selected = $('[aria-pressed=true]',exerciseSwitch);
    url.searchParams.set('exercise',selected.value);
  }
  for (const task of $$('.exercise[data-key]')) {
    const answer = $('.answers [aria-pressed=true]',task);
    if (answer) url.searchParams.set(task.dataset.key,answer.value);
  }
  if (current) url.searchParams.set('slide',current);
  if (audience !== 'all') url.searchParams.set('for',audience);
  writeCatalogueState(url);
  writeContactState(url);
  const active = services.filter(item => item.open).map(item => item.id).join(',');
  if (services.length && active !== defaultService) url.searchParams.set('expanded',active);
  const top = header.offsetHeight + 40;
  const section = $$('main > section[id], .story, .post-body h2[id]').findLast(node => node.getBoundingClientRect().top < top);
  const focus = byId(location.hash.slice(1));
  // Focusing a field or revealing the email draft can move the form away from the header.
  if (focus?.id === 'contact' && focus.getBoundingClientRect().top < innerHeight / 2 &&
      focus.getBoundingClientRect().bottom > top) {
    url.hash = focus.id;
  } else if (focus && (focus.matches('.story') || focus.matches('.service[open]')) &&
      focus.getBoundingClientRect().bottom > top && focus.getBoundingClientRect().top < innerHeight) {
    url.hash = focus.id;
  } else if (section) url.hash = section.id;
  // An immediate language switch can happen before the jump to the example settles.
  else if (letter && (focus?.id === 'meaning' || focus?.id === 'team')) url.hash = focus.id;
  return url.href;
}

document.addEventListener('click', event => {
  const control = event.target.closest('a, button');
  if (!control || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
  if (control.dataset.locale) {
    event.preventDefault();
    if (!control.hasAttribute('aria-current')) location.assign(pageLink(control));
    return;
  }
  if (control.dataset.open) {
    event.preventDefault();
    if (control.closest('#nav')) {
      const summary = control.closest('details')?.querySelector('summary');
      (narrow.matches ? menuSwitch : summary)?.focus({preventScroll:true});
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
filterPrograms(initial.get('for'));
if (topics && (contactDesk || initial.has('topic'))) {
  showContactTopic(initial.get('topic'), initial.get('program'), initial.get('project'), initial.get('event'));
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
  const isDesk = contactEditor && form === topics.form;
  if (isDesk && !contactEditor.validate()) return;
  for (const field of $$('[required]',form)) {
    if (!field.value.trim()) {
      field.setCustomValidity(local('გთხოვთ, შეავსოთ ველი.', 'Please fill out this field.'));
      field.reportValidity();
      return;
    }
  }
  const values = new FormData(form);
  const program = form.closest('.panel-body')?.querySelector('h2')?.textContent;
  const selectedProgram = values.get('program') ? programPicker.selectedOptions[0].textContent : '';
  const selectedArea = values.get('area') ? projectPicker.selectedOptions[0].textContent : '';
  const choice = topics?.selectedOptions[0];
  const selectedEvent = values.get('event') && eventPicker.selectedIndex > 0 ? eventPicker.selectedOptions[0] : null;
  const topic = program || [choice?.textContent, selectedProgram, selectedArea,
    selectedEvent?.closest('optgroup')?.label, selectedEvent?.textContent].filter(Boolean).join(' — ');
  const subject = topic.startsWith('HEPI ') ? topic : 'HEPI — ' + topic;
  let message = values.get('message')?.trim();
  if (program) {
    message = local('გთხოვთ, შემატყობინოთ, როდესაც გამოცხადდება შემდეგი ჯგუფი.', 'Please let me know when dates for the next group are available.');
  }
  const body = [message, '',values.get('name').trim(), values.get('email').trim()].join('\r\n');
  const emailText = subject + '\n\n' + body;
  form.querySelector('.draft')?.remove();
  form.append(byId(isDesk ? 'contact-preview' : 'draft').content.cloneNode(true));
  const draft = $('.draft',form);
  if (isDesk) contactEditor.review(draft,subject,body);
  $('.open-draft',draft).href = 'mailto:contact@hepi.ge?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(body);
  const status = $('.copy-status',draft);
  $('.copy',draft).addEventListener('click', () => copyText(emailText, status,
    local('ტექსტი დაკოპირდა.', 'Message copied.'), local('წერილის ტექსტი','Message text')));
  $('h3',draft).focus({preventScroll:true});
  if (isDesk) draft.closest('.letter-sheet').scrollIntoView({block:'start',behavior:'smooth'});
  else draft.scrollIntoView({block:'nearest', behavior:'smooth'});
});
