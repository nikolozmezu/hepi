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
