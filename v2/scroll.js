'use strict';

// Animate the real document. Native focus, scroll restoration and sticky positioning
// keep working, including inside the comparison frame.
const scrollToSection = (() => {
  const root = document.documentElement;
  const disabled = () => root.dataset.motion === 'off';
  const clamp = top => Math.max(0, Math.min(top, root.scrollHeight - innerHeight));
  let frame = 0;
  let expected = 0;
  let destination = 0;
  let wheelDirection = 0;

  function stop() {
    cancelAnimationFrame(frame);
    frame = wheelDirection = 0;
  }
  function travel(to, direction = 0) {
    stop();
    const from = scrollY;
    destination = clamp(to);
    const distance = destination - from;
    if (disabled() || Math.abs(distance) < 2) {
      window.scrollTo({top:destination, behavior:'instant'});
      if (!direction) dispatchEvent(new Event('hepi:section'));
      return;
    }
    expected = from;
    wheelDirection = direction;
    const duration = direction ? Math.min(310, 170 + Math.abs(distance) * .32)
      : Math.min(760, 310 + Math.sqrt(Math.abs(distance)) * 7);
    let previous = performance.now();
    let elapsed = 0;
    function advance(now) {
      if (Math.abs(scrollY - expected) > 2) return stop();
      // A busy initial frame (fonts or an iframe load) must not skip the entire transition.
      elapsed += Math.min(50, Math.max(0, now - previous));
      previous = now;
      const t = Math.min(1, elapsed / duration);
      const eased = direction ? 1 - (1 - t) ** 3 : t * t * (3 - 2 * t);
      window.scrollTo({top:from + distance * eased, behavior:'instant'});
      expected = scrollY;
      if (t < 1) frame = requestAnimationFrame(advance);
      else {
        stop();
        if (!direction) dispatchEvent(new Event('hepi:section'));
      }
    }
    frame = requestAnimationFrame(advance);
  }

  function nestedScroll(element) {
    if (!(element instanceof Element)) return false;
    if (element.closest('dialog,textarea,select,input,[contenteditable=true],.menu-open #nav')) return true;
    for (let box = element; box && box !== document.body && box !== root; box = box.parentElement) {
      if (box.scrollHeight > box.clientHeight && /auto|scroll/.test(getComputedStyle(box).overflowY)) return true;
    }
    return false;
  }
  // Keep precise trackpad deltas and momentum native. Only ease discrete wheel steps.
  let preciseUntil = 0;
  window.addEventListener('wheel', event => {
    const {deltaMode:mode, deltaY:dy} = event;
    if (disabled() || event.defaultPrevented || !event.cancelable || !dy || event.deltaX ||
        event.ctrlKey || event.metaKey || event.altKey || event.shiftKey) return stop();
    if (!mode && (Math.abs(dy) < 40 || !Number.isInteger(dy))) preciseUntil = performance.now() + 110;
    if ((!mode && performance.now() < preciseUntil) || nestedScroll(event.target)) return stop();
    const step = dy * (mode === 1 ? parseFloat(getComputedStyle(root).lineHeight) : mode === 2 ? innerHeight : 1);
    const direction = Math.sign(step);
    const from = wheelDirection === direction ? destination : scrollY;
    const to = clamp(from + step);
    if (Math.abs(to - scrollY) < 1) return stop();
    event.preventDefault();
    travel(to, direction);
  }, {passive:false});
  for (const name of ['pointerdown','touchstart','keydown','popstate','pagehide','resize','hepi:motion']) {
    window.addEventListener(name, stop, {passive:true, capture:true});
  }
  return (target, align = 'start') => {
    const padding = parseFloat(getComputedStyle(root).scrollPaddingTop) || 0;
    const margin = parseFloat(getComputedStyle(target).scrollMarginTop) || 0;
    const bounds = target.getBoundingClientRect();
    const start = bounds.top - padding - margin;
    const end = bounds.bottom - innerHeight;
    if (align === 'nearest') {
      if ((start >= 0 && end <= 0) || (start <= 0 && end >= 0)) return;
      travel(scrollY + (Math.abs(start) < Math.abs(end) ? start : end));
    } else travel(scrollY + start);
  };
})();
