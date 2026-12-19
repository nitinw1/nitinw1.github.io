(function () {
  'use strict';
  document.documentElement.classList.add('js');
  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if(new URLSearchParams(location.search).get('sent')==='1'){var ft=document.getElementById('formThanks'); if(ft) ft.hidden=false;}
  document.getElementById('year').textContent = new Date().getFullYear();

  var toggle = document.getElementById('themeToggle');
  function syncToggle() {
    var dark = document.documentElement.getAttribute('data-theme') === 'dark';
    toggle.setAttribute('aria-label', dark ? 'Switch to light theme' : 'Switch to dark theme');
    var tc=document.querySelector('meta[name="theme-color"]'); if(tc) tc.setAttribute('content', dark ? '#0d1017' : '#f7f8fb');
  }
  syncToggle();
  toggle.addEventListener('click', function () {
    var dark = document.documentElement.getAttribute('data-theme') === 'dark';
    var next = dark ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', next);
    try { localStorage.setItem('nw-theme', next); } catch (e) {}
    syncToggle();
  });

  var nav = document.getElementById('nav');
  var dockLinks = Array.prototype.slice.call(document.querySelectorAll('.dock a'));
  var sections = Array.prototype.slice.call(document.querySelectorAll('section[id]'));
  var ticking = false;
  function onScroll() {
    nav.classList.toggle('scrolled', window.scrollY > 10);
    var mid = window.scrollY + window.innerHeight / 2;
    var cur = null;
    sections.forEach(function (s) { if (s.offsetTop <= mid) cur = s.id; });
    dockLinks.forEach(function (a) { var on=a.getAttribute('data-sec')===cur; a.classList.toggle('active', on); if(on) a.setAttribute('aria-current','true'); else a.removeAttribute('aria-current'); });
    ticking = false;
  }
  window.addEventListener('scroll', function () {
    if (!ticking) { ticking = true; window.requestAnimationFrame(onScroll); }
  }, { passive: true });
  onScroll();

  var reveals = Array.prototype.slice.call(document.querySelectorAll('.reveal'));
  function showAll() { reveals.forEach(function (el) { el.classList.add('show'); }); }
  if (reduced || !('IntersectionObserver' in window)) {
    showAll();
  } else {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add('show'); io.unobserve(e.target); }
      });
    }, { threshold: 0.08, rootMargin: '0px 0px 12% 0px' });
    reveals.forEach(function (el, i) {
      el.style.transitionDelay = Math.min((i % 3) * 40, 80) + 'ms';
      el.addEventListener('transitionend', function () { el.style.transitionDelay = '0ms'; }, { once: true });
      io.observe(el);
    });
    // Failsafe sweep: nothing stays hidden after it has passed through the viewport.
    var sweep = function () {
      reveals.forEach(function (el) {
        var r = el.getBoundingClientRect();
        if (r.top < window.innerHeight) { el.classList.add('show'); io.unobserve(el); }
      });
    };
    var sweepTick=false; window.addEventListener('scroll', function(){ if(!sweepTick){sweepTick=true;requestAnimationFrame(function(){sweep();sweepTick=false;});} }, { passive: true });
    setTimeout(sweep, 1200);
  }
})();
