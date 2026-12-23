/* Back to top: appears once the visitor has scrolled. */
(function () {
  var button = document.querySelector('.totop');
  if (!button) return;
  function sync() { button.classList.toggle('show', scrollY > 300); }
  addEventListener('scroll', sync, { passive: true });
  button.addEventListener('click', function () {
    var calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
    scrollTo({ top: 0, behavior: calm ? 'instant' : 'smooth' });
  });
  sync();
})();

/* Poster name: split into letters that jump away from the pointer. */
(function () {
  var letters = [];
  document.querySelectorAll('.poster-title span').forEach(function (line, row) {
    var text = line.textContent;
    line.textContent = '';
    Array.from(text).forEach(function (ch, i) {
      var b = line.appendChild(document.createElement('b'));
      b.textContent = ch;
      b.style.setProperty('--i', row * 9 + i);
      b.style.setProperty('--t', (i % 2 ? 11 : -11) + 'deg');
      letters.push(b);
    });
  });
  if (!letters.length || matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  var hero = document.querySelector('.hero');
  hero.addEventListener('pointermove', function (e) {
    letters.forEach(function (b) {
      var line = b.parentNode.getBoundingClientRect();
      var x = line.left + b.offsetLeft - b.parentNode.offsetLeft + b.offsetWidth / 2;
      var d = Math.hypot(e.clientX - x, e.clientY - (line.top + line.height / 2));
      b.style.setProperty('--p', Math.max(0, 1 - d / 200).toFixed(2));
    });
  });
  hero.addEventListener('pointerleave', function () {
    letters.forEach(function (b) { b.style.removeProperty('--p'); });
  });
})();

/* Homepage audience switch: remembers the choice in the URL (?for=recruiters)
   and floods the page with the new colour from the word that was picked. */
(function () {
  var who = document.querySelector('.who');
  if (!who) return;

  function pick(value) {
    var input = who.querySelector('[value="' + CSS.escape(value) + '"]');
    if (input) input.checked = true;
    sync();
  }
  function current() { return who.querySelector(':checked').value; }
  function sync() {
    document.querySelector('meta[name="theme-color"]').content =
      getComputedStyle(document.documentElement).getPropertyValue('--bg').trim();
  }

  // Links such as #testimonials open the audience that holds that section.
  function openHash() {
    var target = location.hash.length > 1 && document.getElementById(location.hash.slice(1));
    var lens = target && target.closest('.lens');
    if (lens && current() !== 'everything') pick(lens.dataset.for);
    if (target) target.scrollIntoView({ behavior: 'instant' });
  }

  var shown = 'students';

  // A refresh goes back to the start: default audience, top of the page.
  // A first visit to a shared link such as ?for=recruiters still opens that view.
  // Must be set on the page being left, so the browser does not restore scroll.
  history.scrollRestoration = 'manual';
  var entry = performance.getEntriesByType('navigation')[0];
  if (entry && entry.type === 'reload') {
    history.replaceState(null, '', location.pathname);
    addEventListener('load', function () { scrollTo({ top: 0, behavior: 'instant' }); });
  }
  who.addEventListener('change', function (event) {
    var next = event.target.value;
    var calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
    history.replaceState(null, '', '?for=' + next);
    if (!document.startViewTransition || calm) { shown = next; return sync(); }

    var box = event.target.getBoundingClientRect();
    var root = document.documentElement;
    root.style.setProperty('--fx', box.left + box.width / 2 + 'px');
    root.style.setProperty('--fy', box.top + box.height / 2 + 'px');
    // Step back so the browser captures the old state, then apply the new one.
    pick(shown);
    shown = next;
    document.startViewTransition(function () { pick(next); });
  });

  // The same four choices again at the foot of the page.
  document.querySelector('.again').addEventListener('click', function (event) {
    var button = event.target.closest('[data-pick]');
    if (!button) return;
    shown = button.dataset.pick;
    pick(shown);
    history.replaceState(null, '', '?for=' + shown);
    document.querySelector('.sheet').scrollIntoView();
  });

  // Deferred so the browser has restored any remembered radio choice first.
  setTimeout(function () {
    pick(new URLSearchParams(location.search).get('for') || 'students');
    openHash();
    shown = current();
  });
  addEventListener('hashchange', function () { openHash(); shown = current(); });
})();

/* "Catch another": close this note before opening the next, so they don't stack. */
document.addEventListener('click', function (event) {
  var next = event.target.closest('[data-next]');
  if (!next) return;
  event.preventDefault();
  next.closest('[popover]').hidePopover();
  document.getElementById(next.getAttribute('popovertarget')).showPopover();
});
