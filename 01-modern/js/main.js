/* Marks Kolesniks · Portfolio v1 · main.js */
(function () {
  'use strict';

  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => Array.from(el.querySelectorAll(s));

  /* ---------- Footer year ---------- */
  $('#year').textContent = new Date().getFullYear();

  /* ---------- Dark / light toggle ---------- */
  const root = document.documentElement;
  const themeBtn = $('#themeToggle');
  const setThemeLabel = () => {
    const dark = root.getAttribute('data-theme') === 'dark';
    themeBtn.setAttribute('aria-label', dark ? 'Switch to light mode' : 'Switch to dark mode');
  };
  setThemeLabel();
  themeBtn.addEventListener('click', () => {
    const next = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
    root.setAttribute('data-theme', next);
    localStorage.setItem('theme', next);
    setThemeLabel();
  });

  /* ---------- Mobile menu ---------- */
  const burger = $('#burger');
  const links = $('#navLinks');
  const closeMenu = () => {
    links.classList.remove('is-open');
    burger.setAttribute('aria-expanded', 'false');
  };
  burger.addEventListener('click', () => {
    const open = links.classList.toggle('is-open');
    burger.setAttribute('aria-expanded', String(open));
  });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeMenu(); });

  /* ---------- Smooth scrolling for in-page links ---------- */
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  $$('a[href^="#"]').forEach((a) => {
    a.addEventListener('click', (e) => {
      const id = a.getAttribute('href');
      if (id === '#' || a.getAttribute('aria-disabled') === 'true') { e.preventDefault(); return; }
      const target = $(id);
      if (!target) return;
      e.preventDefault();
      closeMenu();
      const navH = $('#nav').offsetHeight;
      const y = target.getBoundingClientRect().top + window.scrollY - (id === '#home' ? navH : navH - 1);
      window.scrollTo({ top: Math.max(0, y), behavior: reduceMotion ? 'auto' : 'smooth' });
      history.replaceState(null, '', id);
    });
  });

  /* ---------- Nav shadow, active link, back-to-top ---------- */
  const nav = $('#nav');
  const toTop = $('#toTop');
  const navLinks = $$('.nav__links a');
  const sections = navLinks.map((a) => $(a.getAttribute('href'))).filter(Boolean);

  let ticking = false;
  const onScroll = () => {
    const y = window.scrollY;
    nav.classList.toggle('is-scrolled', y > 10);
    toTop.classList.toggle('is-visible', y > window.innerHeight * 0.6);

    const probe = y + nav.offsetHeight + window.innerHeight * 0.3;
    let current = null;
    sections.forEach((s) => { if (s.offsetTop <= probe) current = s.id; });
    if (window.innerHeight + y >= document.body.scrollHeight - 4) current = sections[sections.length - 1].id;
    navLinks.forEach((a) => a.classList.toggle('is-active', a.getAttribute('href') === '#' + current));
    ticking = false;
  };
  window.addEventListener('scroll', () => {
    if (!ticking) { requestAnimationFrame(onScroll); ticking = true; }
  }, { passive: true });
  onScroll();

  toTop.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' });
  });

  /* ---------- Reveal on scroll ---------- */
  const revealIO = new IntersectionObserver((entries) => {
    entries.forEach((en) => {
      if (en.isIntersecting) {
        en.target.classList.add('is-visible');
        revealIO.unobserve(en.target);
      }
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
  $$('.reveal').forEach((el, i) => {
    el.style.transitionDelay = (i % 3) * 80 + 'ms';
    revealIO.observe(el);
  });

  /* ---------- Animated skill bars ---------- */
  const animateCount = (el, to, ms) => {
    const start = performance.now();
    const step = (t) => {
      const p = Math.min(1, (t - start) / ms);
      const eased = 1 - Math.pow(1 - p, 3);
      el.textContent = Math.round(to * eased) + '%';
      if (p < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  };
  const skillIO = new IntersectionObserver((entries) => {
    entries.forEach((en) => {
      if (!en.isIntersecting) return;
      const s = en.target;
      const lvl = parseInt(s.dataset.level, 10) || 0;
      $('.skill__bar i', s).style.width = lvl + '%';
      animateCount($('.skill__pct', s), lvl, reduceMotion ? 1 : 1400);
      skillIO.unobserve(s);
    });
  }, { threshold: 0.5 });
  $$('.skill').forEach((s) => skillIO.observe(s));

  /* ---------- Project filtering ---------- */
  const filterBtns = $$('.filter');
  const projects = $$('.project');
  filterBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const f = btn.dataset.filter;
      filterBtns.forEach((b) => {
        const on = b === btn;
        b.classList.toggle('is-active', on);
        b.setAttribute('aria-selected', String(on));
      });
      projects.forEach((p) => {
        const show = f === 'all' || p.dataset.category.split(' ').includes(f);
        p.classList.remove('is-entering');
        if (show) {
          p.classList.remove('is-hidden');
          p.classList.add('is-visible');
          void p.offsetWidth; // restart animation
          p.classList.add('is-entering');
        } else {
          p.classList.add('is-hidden');
        }
      });
    });
  });
})();
