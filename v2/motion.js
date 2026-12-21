(() => {
  'use strict';

  const root = document.documentElement;
  const preference = 'hepi:motion';
  const off = () => root.dataset.motion === 'off';
  const controls = document.querySelectorAll('.motion-toggle');
  const labels = root.lang === 'ka'
    ? {on: 'ანიმაციების გამორთვა', off: 'ანიმაციების ჩართვა'}
    : {on: 'Turn off animations', off: 'Turn on animations'};

  function showChoice() {
    for (const control of controls) {
      control.textContent = labels[root.dataset.motion];
      control.hidden = false;
    }
  }

  function applyChoice(value) {
    const mode = value === 'off' ? 'off' : 'on';
    if (mode === root.dataset.motion) return;
    root.dataset.motion = mode;
    showChoice();
    window.dispatchEvent(new Event('hepi:motion'));
  }

  showChoice();
  for (const control of controls) {
    control.addEventListener('click', () => {
      const mode = off() ? 'on' : 'off';
      try { localStorage.setItem(preference, mode); } catch {}
      applyChoice(mode);
    });
  }
  window.addEventListener('storage', event => {
    if (event.key === preference || event.key === null) applyChoice(event.newValue);
  });
  window.addEventListener('pageshow', event => {
    if (event.persisted) {
      try { applyChoice(localStorage.getItem(preference)); } catch {}
    }
  });
  // Each passage enters once. The page is fully readable if observation fails.
  const passages = document.querySelectorAll(
    'main section, .course-edition, .post-card, .read-next, .site-footer, .post-body > h2'
  );
  const drawings = document.querySelectorAll('.service-visual,.unanswered');
  if ('IntersectionObserver' in window) {
    const reveal = (entries, observer) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        entry.target.classList.add('in-view');
        observer.unobserve(entry.target);
      }
    };
    const observer = new IntersectionObserver(reveal, {rootMargin: '0px 0px -28px'});
    passages.forEach(passage => observer.observe(passage));
    // Start when the drawing itself has entered, even on a long mobile page.
    const illustration = new IntersectionObserver(reveal, {rootMargin: '0px 0px -100px'});
    drawings.forEach(drawing => illustration.observe(drawing));
  } else {
    passages.forEach(passage => passage.classList.add('in-view'));
    drawings.forEach(drawing => drawing.classList.add('in-view'));
  }

  // The illustration follows the reading position. It never represents sending a message.
  const envelope = document.querySelector('.contact-address .envelope');
  if (envelope) {
    const address = envelope.closest('.contact-address');
    const stack = envelope.closest('.address-stack');
    const header = document.querySelector('.header');
    const compact = matchMedia('(max-width: 840px)');
    const clamp = t => Math.min(1, Math.max(t, 0));
    const ease = t => t * t * (3 - 2 * t);
    let start = 0, distance = 1, pending = 0, previous = -1;

    function fold() {
      pending = 0;
      const progress = off() ? 0 : clamp((scrollY - start) / distance);
      if (progress === previous) return;
      previous = progress;
      // Level the page as it slips into the pocket, before the flap passes edge-on.
      const insert = ease(clamp(progress / .55));
      const angle = Math.PI * ease(clamp((progress - .46) / .54));
      const face = Math.cos(angle);
      const style = envelope.style;
      style.setProperty('--fold-progress', progress.toFixed(4));
      style.setProperty('--paper-drop', (102 * insert).toFixed(2) + 'px');
      style.setProperty('--paper-tilt', (-7.3 * (1 - ease(clamp(progress / .44)))).toFixed(2) + 'deg');
      style.setProperty('--flap-back', Math.max(0, face).toFixed(4));
      style.setProperty('--flap-front', Math.max(0, -face).toFixed(4));
      style.setProperty('--fold-shade', (Math.sin(angle) * 19).toFixed(1) + '%');
    }
    function requestFold() {
      if (!pending) pending = requestAnimationFrame(fold);
    }
    function measureFold() {
      // Measure the unpinned position so resizing the page midway does not change the hinge.
      const top = address.getBoundingClientRect().top + scrollY + parseFloat(getComputedStyle(address).paddingTop);
      const bottom = top + stack.offsetHeight;
      const height = envelope.getBoundingClientRect().height;
      start = Math.max(0, bottom - height * .28 - innerHeight);
      const clear = bottom - height - header.offsetHeight - start;
      const available = root.scrollHeight - innerHeight - start;
      distance = Math.max(1, Math.min(available * .8, clear * .83, compact.matches ? 152 : 340));
      requestFold();
    }
    window.addEventListener('scroll', requestFold, {passive:true});
    for (const event of ['resize','pageshow','hepi:motion']) window.addEventListener(event, measureFold);
    if ('ResizeObserver' in window) {
      const sizing = new ResizeObserver(measureFold);
      for (const region of [stack,address,header,document.body]) sizing.observe(region);
    }
    measureFold();
  }

  // Move the photograph a few pixels behind the fixed H cutout.
  const deck = document.querySelector('.slides');
  if (deck && matchMedia('(any-hover: hover) and (any-pointer: fine)').matches) {
    let pending = 0;
    let x, y;
    function centre() {
      cancelAnimationFrame(pending);
      pending = 0;
      deck.style.removeProperty('--pan');
    }
    function move() {
      pending = 0;
      if (off()) return;
      const rect = deck.getBoundingClientRect();
      const offset = (position, edge, span) => ((.5 - (position - edge) / span) * 3.4).toFixed(3) + '%';
      deck.style.setProperty('--pan', offset(x, rect.left, rect.width) + ' ' + offset(y, rect.top, rect.height));
    }
    deck.addEventListener('pointermove', event => {
      if (off() || event.pointerType === 'touch') return;
      x = event.clientX;
      y = event.clientY;
      if (!pending) pending = requestAnimationFrame(move);
    }, {passive: true});
    deck.addEventListener('pointerleave', centre);
    deck.addEventListener('pointercancel', centre);
    window.addEventListener('hepi:motion', centre);
  }
})();
