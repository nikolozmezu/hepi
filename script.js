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

// Both designs share the same elements, forms and listeners. Keep the visible
// section in place when its size or the height of preceding sections changes.
const pageRoot = document.documentElement;
const variants = $$('[data-variant]');
const workbook = pageRoot.dataset.design === '3';
// Directory URLs on Pages, explicit files in the downloadable copy.
if (location.protocol !== 'file:') {
  const routes = workbook ? '[data-route], [data-locale]' : '[data-route]';
  for (const link of $$(routes)) {
    const url = new URL(link.href);
    url.pathname = url.pathname.replace(/index\.html$/, '');
    link.href = url.href;
  }
}
function applyDesign(design) {
  if (workbook) return;
  pageRoot.dataset.design = design;
  variants.forEach(b => b.setAttribute('aria-pressed', String(b.dataset.variant === design)));
  $('meta[name="theme-color"]').content = design === '2' ? '#fcfbf7' : '#070d23';
  for (const link of $$('[data-locale]')) {
    const url = new URL(link.href);
    url.searchParams.set('design', design);
    link.href = url.href;
  }
}
applyDesign(pageRoot.dataset.design);
variants.forEach(button => button.addEventListener('click', () => {
  const design = button.dataset.variant;
  if (design === pageRoot.dataset.design) return;
  const inset = header.offsetHeight;
  const anchor = $$('main > section, .discipline-index, footer')
    .find(item => item.getBoundingClientRect().bottom > inset + 1);
  const offset = anchor?.getBoundingClientRect().top - inset;
  applyDesign(design);
  const url = new URL(location.href);
  url.searchParams.set('design', design);
  history.replaceState(history.state, '', url);
  const destination = anchor?.classList.contains('discipline-index') ? byId('audiences') : anchor;
  if (destination && scrollY > 0) {
    const top = destination.getBoundingClientRect().top - header.offsetHeight;
    scrollBy(0, top - (anchor === destination ? Math.max(offset, -destination.offsetHeight + 80) : 0));
  }
}));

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
    $('summary', opened).focus();
  } else if (header.classList.contains('menu-open')) {
    toggleMenu(false);
    menuSwitch.focus();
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
  $$('.section-head, .portrait, .section-intro, .service, .approach-view, .approach-body, ' +
     '.steps li, .filters, .program-list, .story, .about-copy, #contact-form, .foot-grid')
    .forEach(element => entrances.observe(element));
}

// Manual slideshow. Visitors can take as long as they want to read.
const slides = $$('.slide');
let current = 0;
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
  const counter = $('.counter');
  counter.textContent = String(current + 1).padStart(2, '0');
  counter.animate?.([
    {opacity:0, transform:'translateY(' + direction * 8 + 'px)'},
    {opacity:1, transform:'translateY(0)'}
  ], {duration:280, easing:'ease-out'});
  $('.rail i').style.transform = 'translateX(' + current * 100 + '%)';
}
$$('[data-step]').forEach(button => {
  button.addEventListener('click', () => showSlide(current + Number(button.dataset.step)));
});
$('.hero')?.addEventListener('keydown', event => {
  if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
    const direction = event.key === 'ArrowLeft' ? -1 : 1;
    if (event.target.closest('.slide')) $('.pager button').focus({preventScroll:true});
    showSlide(current + direction);
  }
});
let swipe;
$('.slides')?.addEventListener('touchstart', e => { swipe = e.touches.length === 1 ? e.touches[0] : null; }, {passive:true});
$('.slides')?.addEventListener('touchend', e => {
  if (!swipe || !e.changedTouches.length) return;
  const dx = e.changedTouches[0].clientX - swipe.clientX;
  const dy = e.changedTouches[0].clientY - swipe.clientY;
  if (Math.abs(dx) > 55 && Math.abs(dx) > 1.6 * Math.abs(dy)) showSlide(current + (dx > 0 ? -1 : 1));
  swipe = null;
}, {passive:true});

const filters = $$('.filters button');
const rows = $$('.program');
let audience = 'all';
function filterPrograms(group, animate = false) {
  if (group === audience) return;
  // Measure before and after filtering, so retained programs move to their new slots.
  const previous = animate ? rows.map(row => row.hidden ? null : row.getBoundingClientRect().top) : [];
  audience = filters.some(b => b.dataset.filter === group) ? group : 'all';
  filters.forEach(b => b.setAttribute('aria-pressed', String(b.dataset.filter === audience)));
  rows.forEach(row => {
    row.getAnimations?.().forEach(animation => animation.cancel());
    row.hidden = audience !== 'all' && !row.dataset.groups.split(' ').includes(audience);
  });
  if (!animate) return;
  const positions = rows.map(row => row.getBoundingClientRect().top);
  rows.forEach((row, i) => {
    if (row.hidden) return;
    const entering = previous[i] === null;
    const offset = entering ? 14 : previous[i] - positions[i];
    if (!offset) return;
    row.animate?.([
      {transform:'translateY(' + offset + 'px)', opacity:entering ? 0 : 1},
      {transform:'none', opacity:1}
    ], {duration:340, delay:entering ? 60 + i * 35 : 0, fill:'backwards', easing:'cubic-bezier(.22,.75,.25,1)'});
  });
}
filters.forEach(b => b.addEventListener('click', () => filterPrograms(b.dataset.filter, true)));

const exampleStages = $$('[data-stage]');
exampleStages.forEach(button => button.addEventListener('click', () => {
  exampleStages.forEach(stage => stage.setAttribute('aria-pressed', String(stage === button)));
}));

const panel = $('#panel');
const content = $('.panel-body');
const topics = $('#contact-form select');
const programs = rows.map(row => row.dataset.open);
const views = new Set($$('[data-open]').map(el => el.dataset.open));
function showView(id) {
  if (!views.has(id)) return;
  content.replaceChildren(byId(id).content.cloneNode(true));
  content.dataset.id = id;
  const title = $('h2',content);
  title.id = 'panel-title';
  if (programs.includes(id)) content.append(byId('training-request').content.cloneNode(true));
  if (!panel.open) panel.showModal();
  else content.animate?.([{opacity:0, transform:'translateX(14px)'}, {opacity:1, transform:'none'}],
    {duration:260, easing:'ease-out'});
  panel.scrollTop = 0;
  $('.panel-close').focus({preventScroll:true});
}
$('.panel-close').addEventListener('click', () => panel.close());
panel.addEventListener('click', event => {
  const bounds = panel.getBoundingClientRect();
  if (event.target === panel && (event.clientX < bounds.left || event.clientX > bounds.right ||
      event.clientY < bounds.top || event.clientY > bounds.bottom)) panel.close();
});
panel.addEventListener('close', async () => {
  // Leave the panel intact until its visual exit, including a native Escape close.
  if (panel.getAnimations) await Promise.allSettled(panel.getAnimations().map(a => a.finished));
  if (!panel.open) content.replaceChildren();
});

const services = $$('.service');
function openService(service) {
  // Close preceding rows before the browser calculates the anchor's scroll position.
  const list = service.parentElement;
  list.classList.add('positioning');
  services.forEach(item => { item.open = item === service; });
  requestAnimationFrame(() => list.classList.remove('positioning'));
}
function scrollTarget(target) {
  if (target.classList.contains('service') && innerWidth > 900) return byId('services');
  return target;
}
function showContactTopic(value) {
  topics.value = [...topics.options].some(opt => opt.value === value) ? value : 'general';
  $('#contact-form .draft')?.remove();
}
function navigateTo(target, link) {
  if (target.classList.contains('service')) openService(target);
  if (target.id === 'programs') filterPrograms(link.dataset.audience);
  if (target.id === 'contact') showContactTopic(link.dataset.topic);
  if (panel.open) panel.close();
  toggleMenu(false);
  if (location.hash !== link.hash) history.pushState(null,'',link.hash);
  const focusTarget = target.matches('details') ? $('summary',target) : target;
  if (!focusTarget.matches('a,button,summary')) focusTarget.tabIndex = -1;
  focusTarget.focus({preventScroll:true});
  scrollTarget(target).scrollIntoView({behavior:'smooth', block:'start'});
}

// Locale links carry only the view, never personal form values.
function localeLink(link) {
  const url = new URL(link.getAttribute('href'), location.href);
  if (!workbook) url.searchParams.set('design', pageRoot.dataset.design);
  if ($('#flow-after')?.checked) url.searchParams.set('flow','after');
  if (current) url.searchParams.set('slide',current);
  if (audience !== 'all') url.searchParams.set('for',audience);
  if (panel.open) url.searchParams.set('view',content.dataset.id);
  if (topics.value !== 'general') url.searchParams.set('topic',topics.value);
  const active = services.filter(item => item.open).map(item => item.id).join(',');
  if (!workbook && active !== 'education') url.searchParams.set('expanded',active);
  const top = header.offsetHeight + 40;
  const section = $$('main > section[id], .story').findLast(node => node.getBoundingClientRect().top < top);
  const focus = byId(location.hash.slice(1));
  if (focus && (focus.matches('.story') || focus.matches('.service[open]')) &&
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
    if (control.dataset.locale !== document.documentElement.lang) location.assign(localeLink(control));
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
  if (control.hash && control.getAttribute('href').startsWith('#')) {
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
window.addEventListener('popstate', () => {
  applyDesign(new URLSearchParams(location.search).get('design') === '1' ? '1' : '2');
});
if (initial.has('expanded')) {
  const expanded = initial.get('expanded').split(',');
  services.forEach(s => { s.open = expanded.includes(s.id); });
}
if (slides.length && /^[0-2]$/.test(initial.get('slide'))) showSlide(+initial.get('slide'));
if (workbook && initial.get('flow') === 'after') byId('flow-after').checked = true;
filterPrograms(initial.get('for'));
if (initial.has('topic')) showContactTopic(initial.get('topic'));
restoreSection();
if (initial.has('view')) showView(initial.get('view'));

// The homepage is static. Only the mail app can send a message.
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
  const program = form.closest('.panel-body')?.querySelector('h2')?.textContent;
  const topic = program || topics.selectedOptions[0].textContent;
  const message = program
    ? local('გთხოვთ, შემატყობინოთ, როდესაც გამოცხადდება შემდეგი ჯგუფი.', 'Please let me know when dates for the next group are available.')
    : values.get('message').trim();
  const subject = 'HEPI — ' + topic;
  const body = [message, '',values.get('name').trim(), values.get('email').trim()].join('\r\n');
  const emailText = subject + '\n\n' + body;
  form.querySelector('.draft')?.remove();
  form.append(byId('draft').content.cloneNode(true));
  const draft = $('.draft',form);
  $('.open-draft',draft).href = 'mailto:contact@hepi.ge?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(body);
  const status = $('.copy-status',draft);
  $('.copy',draft).addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(emailText);
      status.textContent = local('ტექსტი დაკოპირდა.', 'Message copied.');
    } catch {
      const fallback = document.createElement('textarea');
      fallback.value = emailText;
      fallback.readOnly = true;
      fallback.setAttribute('aria-label',local('წერილის ტექსტი','Message text'));
      status.replaceChildren(fallback);
      fallback.select();
    }
  });
  $('h3',draft).focus({preventScroll:true});
  draft.scrollIntoView({block:'nearest', behavior:'smooth'});
});
