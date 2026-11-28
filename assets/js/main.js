/* ==========================================================================
   Dante Fernandez — Portfolio
   GSAP 3.13 (ScrollTrigger, SplitText) + Lenis 1.3
   Everything animates transform / opacity (plus clip-path on the plate swap
   and stroke-dashoffset on the small schematic SVGs).
   ========================================================================== */
(function () {
  'use strict';

  const doc = document.documentElement;
  const body = document.body;
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePointer = window.matchMedia('(pointer: fine)').matches;
  const $ = (s, c) => (c || document).querySelector(s);
  const $$ = (s, c) => Array.from((c || document).querySelectorAll(s));

  document.getElementById('year').textContent = new Date().getFullYear();

  // If the CDN failed, show everything and bail out gracefully.
  if (!window.gsap || !window.ScrollTrigger) {
    doc.classList.remove('js');
    const pre = $('#pre'); if (pre) pre.remove();
    return;
  }

  gsap.registerPlugin(ScrollTrigger);
  if (window.SplitText) gsap.registerPlugin(SplitText);
  gsap.defaults({ ease: 'expo.out', duration: 1.1 });

  if (reduced) doc.classList.add('reduced');
  if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
  window.scrollTo(0, 0);

  /* ---------------------------------------------------------------------- */
  /* Smooth scroll                                                           */
  /* ---------------------------------------------------------------------- */
  let lenis = null;
  if (!reduced && window.Lenis) {
    lenis = new Lenis({ lerp: 0.1, smoothWheel: true, wheelMultiplier: 1, touchMultiplier: 1.4 });
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add((t) => lenis.raf(t * 1000));
    gsap.ticker.lagSmoothing(0);
  }

  const NAV_H = 72;
  function scrollToTarget(target) {
    const el = typeof target === 'string' ? $(target) : target;
    if (!el) return;
    if (lenis) {
      lenis.scrollTo(el, { offset: el.id === 'top' ? 0 : -NAV_H + 1, duration: 1.5, easing: (t) => 1 - Math.pow(1 - t, 4) });
    } else {
      const top = el.getBoundingClientRect().top + window.pageYOffset - (el.id === 'top' ? 0 : NAV_H - 1);
      window.scrollTo({ top, behavior: reduced ? 'auto' : 'smooth' });
    }
  }
  $$('[data-scroll]').forEach((a) => {
    a.addEventListener('click', (e) => {
      const href = a.getAttribute('href');
      if (!href || href.charAt(0) !== '#') return;
      e.preventDefault();
      closeMenu();
      scrollToTarget(href);
      history.replaceState(null, '', href);
    });
  });

  /* ---------------------------------------------------------------------- */
  /* Nav                                                                     */
  /* ---------------------------------------------------------------------- */
  const nav = $('#nav');
  let lastY = 0;
  ScrollTrigger.create({
    start: 0,
    end: 'max',
    onUpdate(self) {
      const y = self.scroll();
      nav.classList.toggle('is-scrolled', y > 24);
      if (y > 160 && y > lastY + 4 && !menuOpen) nav.classList.add('is-hidden');
      else if (y < lastY - 4 || y < 160) nav.classList.remove('is-hidden');
      lastY = y;
    }
  });
  // Active link
  const navLinks = $$('.nav__links a');
  ['about', 'work', 'experience', 'skills', 'contact'].forEach((id) => {
    const sec = document.getElementById(id);
    if (!sec) return;
    ScrollTrigger.create({
      trigger: sec, start: 'top 55%', end: 'bottom 55%',
      onToggle(self) {
        navLinks.forEach((l) => l.classList.toggle('is-active', self.isActive && l.getAttribute('href') === '#' + id));
      }
    });
  });

  // Mobile menu
  const menu = $('#menu');
  const menuBtn = $('#menuBtn');
  let menuOpen = false;
  const menuLinks = $$('.menu__links a span');
  function openMenu() {
    menuOpen = true;
    menu.classList.add('is-open');
    menu.setAttribute('aria-hidden', 'false');
    menuBtn.setAttribute('aria-expanded', 'true');
    menuBtn.textContent = 'Close';
    nav.classList.remove('is-hidden');
    if (lenis) lenis.stop();
    body.style.overflow = 'hidden';
    if (!reduced) {
      gsap.fromTo(menu, { autoAlpha: 0 }, { autoAlpha: 1, duration: .5, ease: 'power2.out' });
      gsap.fromTo(menuLinks, { yPercent: 110 }, { yPercent: 0, duration: 1, stagger: .06, ease: 'expo.out', delay: .1 });
      gsap.fromTo('.menu__foot a', { autoAlpha: 0, y: 10 }, { autoAlpha: 1, y: 0, duration: .8, stagger: .05, delay: .4 });
    }
  }
  function closeMenu() {
    if (!menuOpen) return;
    menuOpen = false;
    menuBtn.setAttribute('aria-expanded', 'false');
    menuBtn.textContent = 'Menu';
    body.style.overflow = '';
    if (lenis) lenis.start();
    const done = () => { menu.classList.remove('is-open'); menu.setAttribute('aria-hidden', 'true'); };
    if (reduced) done();
    else gsap.to(menu, { autoAlpha: 0, duration: .4, ease: 'power2.in', onComplete: () => { done(); gsap.set(menu, { clearProps: 'opacity,visibility' }); } });
  }
  menuBtn.addEventListener('click', () => (menuOpen ? closeMenu() : openMenu()));
  window.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeMenu(); });
  $$('.menu__links a').forEach((a) => a.style.overflow = 'hidden');

  /* ---------------------------------------------------------------------- */
  /* Cursor, glow, magnetic                                                  */
  /* ---------------------------------------------------------------------- */
  const cursor = $('#cursor');
  const glow = $('#glow');
  if (finePointer && !reduced) {
    body.classList.add('has-cursor');
    const cx = gsap.quickTo(cursor, 'x', { duration: .18, ease: 'power3.out' });
    const cy = gsap.quickTo(cursor, 'y', { duration: .18, ease: 'power3.out' });
    const gx = gsap.quickTo(glow, 'x', { duration: 1.4, ease: 'power2.out' });
    const gy = gsap.quickTo(glow, 'y', { duration: 1.4, ease: 'power2.out' });
    let shown = false;
    window.addEventListener('mousemove', (e) => {
      cx(e.clientX); cy(e.clientY); gx(e.clientX); gy(e.clientY);
      if (!shown) { shown = true; gsap.to(cursor, { opacity: 1, duration: .4 }); gsap.to(glow, { opacity: 1, duration: 1.2 }); }
    }, { passive: true });
    document.addEventListener('mouseleave', () => gsap.to(cursor, { opacity: 0, duration: .3 }));
    document.addEventListener('mouseenter', () => gsap.to(cursor, { opacity: 1, duration: .3 }));
    window.addEventListener('mousedown', () => cursor.classList.add('is-down'));
    window.addEventListener('mouseup', () => cursor.classList.remove('is-down'));

    const label = $('.cursor__label');
    const hoverables = 'a, button, [data-magnetic]';
    document.addEventListener('mouseover', (e) => {
      const t = e.target.closest(hoverables);
      if (!t) return;
      cursor.classList.add('is-hover');
      const txt = t.getAttribute('data-cursor');
      if (txt) { label.textContent = txt; cursor.classList.add('is-label'); }
    });
    document.addEventListener('mouseout', (e) => {
      const t = e.target.closest(hoverables);
      if (!t) return;
      cursor.classList.remove('is-hover', 'is-label');
    });

    // Magnetic
    $$('[data-magnetic]').forEach((el) => {
      const strength = el.classList.contains('btn') ? .35 : .28;
      const mx = gsap.quickTo(el, 'x', { duration: .6, ease: 'power3.out' });
      const my = gsap.quickTo(el, 'y', { duration: .6, ease: 'power3.out' });
      el.addEventListener('mousemove', (e) => {
        const r = el.getBoundingClientRect();
        mx((e.clientX - (r.left + r.width / 2)) * strength);
        my((e.clientY - (r.top + r.height / 2)) * strength);
      });
      el.addEventListener('mouseleave', () => {
        gsap.to(el, { x: 0, y: 0, duration: 1, ease: 'elastic.out(1, .45)' });
      });
    });
  }

  /* ---------------------------------------------------------------------- */
  /* Ticker (scroll-velocity aware)                                          */
  /* ---------------------------------------------------------------------- */
  (function ticker() {
    const track = $('#ticker');
    if (!track) return;
    const group = track.firstElementChild;
    track.appendChild(group.cloneNode(true));
    if (reduced) return;
    let W = group.offsetWidth;
    let pos = 0, extra = 0, target = 0;
    const base = 42; // px per second
    const wrap = gsap.utils.wrap(-W, 0);
    window.addEventListener('resize', () => { W = group.offsetWidth; });
    gsap.ticker.add((time, dt) => {
      const s = dt / 1000;
      extra += (target - extra) * Math.min(1, s * 6);
      target *= Math.max(0, 1 - s * 2.4);
      pos = gsap.utils.wrap(-W, 0, pos - (base + extra) * s);
      track.style.transform = 'translate3d(' + pos + 'px,0,0)';
    });
    ScrollTrigger.create({
      onUpdate(self) {
        const v = self.getVelocity();
        target = gsap.utils.clamp(-900, 900, v * .35);
      }
    });
  })();

  /* ---------------------------------------------------------------------- */
  /* Schematic draw-on                                                       */
  /* ---------------------------------------------------------------------- */
  function drawSchem(svg, delay, instant) {
    const strokes = $$('.d', svg);
    const fades = $$('text, .dot, .dash, .hmrect', svg);
    if (instant || reduced) {
      gsap.set(strokes, { strokeDasharray: 'none', strokeDashoffset: 0 });
      gsap.set(fades, { opacity: 1 });
      return;
    }
    strokes.forEach((el) => {
      let L = 0;
      try { L = el.getTotalLength(); } catch (e) { L = 0; }
      if (!L) L = 600;
      el.style.strokeDasharray = L;
      el.style.strokeDashoffset = L;
    });
    gsap.set(fades, { opacity: 0 });
    gsap.killTweensOf(strokes); gsap.killTweensOf(fades);
    gsap.to(strokes, { strokeDashoffset: 0, duration: 1.3, stagger: { each: .012 }, ease: 'power2.inOut', delay: delay || 0 });
    gsap.to(fades, { opacity: 1, duration: .7, stagger: { each: .014 }, ease: 'power2.out', delay: (delay || 0) + .45 });
  }

  /* ---------------------------------------------------------------------- */
  /* Work: viewer plates + rows                                              */
  /* ---------------------------------------------------------------------- */
  const rows = $$('[data-row]');
  const plate = $('#plate');
  const viewerOn = () => window.innerWidth >= 1024;
  let active = -1;
  let plates = [];

  (function buildPlates() {
    if (!plate) return;
    const total = rows.length;
    rows.forEach((row, i) => {
      const item = document.createElement('div');
      item.className = 'plate__item';
      const title = row.getAttribute('data-title');
      const date = $('.row__date', row).textContent;
      const svg = $('.row__figure svg', row).cloneNode(true);
      // unique pattern ids per clone
      $$('pattern', svg).forEach((p) => {
        const id = p.id + '-' + i;
        $$('[style*="url(#' + p.id + ')"]', svg).forEach((u) => { u.style.fill = 'url(#' + id + ')'; });
        p.id = id;
      });
      const mk = (tag, cls, text) => { const n = document.createElement(tag); n.className = cls; if (text != null) n.textContent = text; return n; };
      const head = mk('div', 'plate__head');
      head.appendChild(mk('span', 'plate__title', title));
      head.appendChild(mk('span', 'mono', date));
      const fig = mk('div', 'plate__fig');
      fig.appendChild(svg);
      const foot = mk('div', 'plate__foot');
      foot.appendChild(mk('span', 'mono', row.getAttribute('data-tag') ? 'Live' : 'Private build'));
      foot.appendChild(mk('span', 'mono', String(i + 1).padStart(2, '0') + ' / ' + String(total).padStart(2, '0')));
      item.appendChild(head); item.appendChild(fig); item.appendChild(foot);
      plate.appendChild(item);
      plates.push(item);
    });
  })();

  function setActive(i, fromScroll) {
    if (i === active || i < 0 || i >= rows.length) return;
    const prev = active;
    active = i;
    rows.forEach((r, k) => r.classList.toggle('is-active', k === i));
    if (!viewerOn() || !plates.length) return;
    const dir = prev < 0 ? 1 : (i > prev ? 1 : -1);
    const item = plates[i];
    plates.forEach((p, k) => { if (k !== i && k !== prev) { p.classList.remove('is-active'); gsap.set(p, { clipPath: 'inset(0 0 100% 0)', zIndex: 0 }); } });
    if (reduced) {
      plates.forEach((p, k) => { p.classList.toggle('is-active', k === i); gsap.set(p, { clipPath: k === i ? 'inset(0 0 0 0)' : 'inset(0 0 100% 0)' }); });
      drawSchem($('svg', item), 0, true);
      return;
    }
    gsap.killTweensOf(item);
    gsap.set(item, { zIndex: 3, clipPath: dir > 0 ? 'inset(100% 0 0 0)' : 'inset(0 0 100% 0)' });
    item.classList.add('is-active');
    gsap.to(item, {
      clipPath: 'inset(0% 0 0% 0)', duration: .9, ease: 'expo.inOut',
      onComplete() {
        plates.forEach((p, k) => { if (k !== i) { p.classList.remove('is-active'); gsap.set(p, { clipPath: 'inset(0 0 100% 0)', zIndex: 0 }); } });
        gsap.set(item, { zIndex: 2 });
      }
    });
    if (prev >= 0) gsap.set(plates[prev], { zIndex: 1 });
    const fig = $('.plate__fig', item);
    gsap.fromTo(fig, { yPercent: dir * 6 }, { yPercent: 0, duration: 1.2, ease: 'expo.out' });
    drawSchem($('svg', item), .25, false);
  }

  // Hover wins while the pointer is over the list; scroll position drives it otherwise.
  let hovering = false;
  const rowAtLine = () => {
    const line = window.innerHeight * .55;
    let best = -1;
    rows.forEach((r, k) => { const b = r.getBoundingClientRect(); if (b.top <= line && b.bottom >= line) best = k; });
    return best;
  };
  rows.forEach((row, i) => {
    if (finePointer) row.addEventListener('mouseenter', () => { hovering = true; setActive(i); });
    ScrollTrigger.create({
      trigger: row, start: 'top 55%', end: 'bottom 55%',
      onToggle(self) { if (self.isActive && !hovering) setActive(i, true); }
    });
  });
  const rowsEl = $('#rows');
  if (rowsEl && finePointer) rowsEl.addEventListener('mouseleave', () => { hovering = false; const k = rowAtLine(); if (k >= 0) setActive(k, true); });
  // First plate visible as soon as the viewer scrolls into view
  if (plate) {
    ScrollTrigger.create({ trigger: '#work', start: 'top 70%', once: true, onEnter() { if (active < 0) setActive(0); } });
    window.addEventListener('resize', () => { if (viewerOn() && active >= 0 && !plates[active].classList.contains('is-active')) { const a = active; active = -1; setActive(a); } });
  }
  // Inline figures on small screens: draw once when in view
  rows.forEach((row) => {
    const fig = $('.row__figure', row);
    ScrollTrigger.create({
      trigger: fig, start: 'top 85%', once: true,
      onEnter() { if (!viewerOn()) drawSchem($('svg', fig), .1, false); }
    });
  });

  /* ---------------------------------------------------------------------- */
  /* Reveal helpers                                                          */
  /* ---------------------------------------------------------------------- */
  const show = (els) => gsap.set(els, { visibility: 'visible' });

  function revealAll() {
    // Section heads: rule draws, then label/meta drift in
    $$('[data-sechead]').forEach((head) => {
      const parts = $$('.wr', head);
      if (reduced) { head.classList.add('is-in'); show(parts); return; }
      ScrollTrigger.create({
        trigger: head, start: 'top 88%', once: true,
        onEnter() {
          head.classList.add('is-in');
          gsap.fromTo(parts, { autoAlpha: 0, y: 14 }, { autoAlpha: 1, y: 0, duration: 1, stagger: .12, delay: .25 });
        }
      });
    });

    // Line-masked serif paragraphs
    $$('[data-lines]').forEach((p) => {
      if (reduced || !window.SplitText) { show(p); return; }
      SplitText.create(p, {
        type: 'lines', mask: 'lines', autoSplit: true, linesClass: 'sl',
        onSplit(self) {
          show(p);
          return gsap.from(self.lines, {
            yPercent: 105, duration: 1.4, stagger: .1, ease: 'expo.out',
            scrollTrigger: { trigger: p, start: 'top 85%', once: true }
          });
        }
      });
    });

    // Generic fades, grouped by their nearest container so staggers feel intentional
    const groups = new Map();
    $$('[data-fade]').forEach((el) => {
      const key = el.closest('[data-row], [data-xp], [data-skills], .about__body, .contact, .hero') || el.parentElement;
      if (!groups.has(key)) groups.set(key, []);
      groups.get(key).push(el);
    });
    groups.forEach((els, key) => {
      if (reduced) { show(els); return; }
      // Rows and experience entries have their own choreography below.
      if (key.hasAttribute && (key.hasAttribute('data-row') || key.hasAttribute('data-xp'))) return;
      gsap.fromTo(els, { autoAlpha: 0, y: 22 }, {
        autoAlpha: 1, y: 0, duration: 1.1, stagger: .09, ease: 'expo.out',
        scrollTrigger: { trigger: els[0], start: 'top 88%', once: true }
      });
    });

    // Facts ledger: wipe from the left
    const slides = $$('[data-slide]');
    if (reduced) show(slides);
    else gsap.fromTo(slides, { clipPath: 'inset(0 100% 0 0)', visibility: 'visible' }, {
      clipPath: 'inset(0 0% 0 0)', duration: 1.2, stagger: .1, ease: 'expo.inOut',
      scrollTrigger: { trigger: slides[0], start: 'top 88%', once: true }
    });

    // Work rows
    rows.forEach((row) => {
      const rule = $('.row__rule', row);
      const title = $('.row__title .wr', row);
      const fades = $$('[data-fade]', row);
      if (reduced) { show([title].concat(fades)); return; }
      const tl = gsap.timeline({ scrollTrigger: { trigger: row, start: 'top 82%', once: true } });
      tl.fromTo(rule, { scaleX: 0 }, { scaleX: 1, duration: 1.4, ease: 'expo.inOut' }, 0)
        .fromTo(title, { yPercent: 110, visibility: 'visible' }, { yPercent: 0, duration: 1.2, ease: 'expo.out' }, .15)
        .fromTo(fades, { autoAlpha: 0, y: 16 }, { autoAlpha: 1, y: 0, duration: 1, stagger: .07, ease: 'expo.out' }, .35)
        .to(rule, { autoAlpha: 0, duration: .8, ease: 'power2.inOut' }, 1.4);
    });

    // Experience rows + education: title rises, date drifts from the left, bullets settle
    $$('[data-xp]').forEach((xp) => {
      const title = $('.mask .wr', xp);
      const date = $('.xp__date, .edu > .mono', xp);
      const rest = $$('[data-fade]', xp).filter((e) => e !== date);
      if (reduced) { show([title, date].concat(rest)); return; }
      const tl = gsap.timeline({ scrollTrigger: { trigger: xp, start: 'top 84%', once: true } });
      tl.fromTo(date, { autoAlpha: 0, x: -18 }, { autoAlpha: 1, x: 0, duration: 1, ease: 'expo.out' }, 0)
        .fromTo(title, { yPercent: 110, visibility: 'visible' }, { yPercent: 0, duration: 1.2, ease: 'expo.out' }, .05)
        .fromTo(rest, { autoAlpha: 0, y: 14 }, { autoAlpha: 1, y: 0, duration: .9, stagger: .08, ease: 'expo.out' }, .3);
    });

    // Skills: items populate like cells filling a sheet
    $$('[data-skills]').forEach((g) => {
      const label = $('.skills__label', g);
      const items = $$('.skills__list li', g);
      if (reduced) { show([label].concat(items)); return; }
      const tl = gsap.timeline({ scrollTrigger: { trigger: g, start: 'top 85%', once: true } });
      tl.fromTo(label, { autoAlpha: 0, y: 10 }, { autoAlpha: 1, y: 0, duration: .9 }, 0)
        .fromTo(items, { autoAlpha: 0, x: -10 }, { autoAlpha: 1, x: 0, duration: .9, stagger: { each: .04, from: 'start' }, ease: 'expo.out' }, .1);
    });

    // Contact: email rises character by character
    const mail = $('#mail');
    if (mail) {
      if (reduced || !window.SplitText) show(mail);
      else {
        SplitText.create(mail, {
          type: 'chars', mask: 'chars', charsClass: 'ch',
          onSplit(self) {
            show(mail);
            return gsap.from(self.chars, {
              yPercent: 110, duration: 1.2, stagger: { each: .018, from: 'start' }, ease: 'expo.out',
              scrollTrigger: { trigger: mail, start: 'top 88%', once: true }
            });
          }
        });
        // gentle drift as the section scrolls through
        gsap.fromTo(mail, { x: 18 }, { x: -18, ease: 'none', scrollTrigger: { trigger: '#contact', start: 'top bottom', end: 'bottom top', scrub: 1.2 } });
      }
    }
  }

  /* ---------------------------------------------------------------------- */
  /* Hero intro + preloader                                                  */
  /* ---------------------------------------------------------------------- */
  function heroIntro() {
    const name = $('#heroName');
    const lines = $$('.line', name);
    const role = $('#heroRole');
    const rule = $('#heroRule');
    const hook = $('#heroHook');
    const actions = $('#heroActions');
    const foot = $('#heroFoot');
    const navEl = $('#nav');
    const tl = gsap.timeline();

    if (reduced) {
      show([role, hook, actions, foot]);
      gsap.set(rule, { scaleX: 1 });
      return tl;
    }

    lines.forEach((l) => { l.style.overflow = 'hidden'; });
    let chars = null;
    if (window.SplitText) {
      const split = new SplitText(lines, { type: 'chars', charsClass: 'hc' });
      chars = split.chars;
    }
    tl.fromTo(navEl, { y: -16, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 1.2 }, 0);
    if (chars) tl.from(chars, { yPercent: 108, duration: 1.5, stagger: { each: .028, from: 'start' }, ease: 'expo.out' }, 0);
    else tl.from(lines, { yPercent: 108, duration: 1.4, stagger: .1 }, 0);
    tl.to(rule, { scaleX: 1, duration: 1.1, ease: 'expo.inOut' }, .5)
      .fromTo(role, { yPercent: 110, visibility: 'visible' }, { yPercent: 0, duration: 1.2 }, .85);

    if (window.SplitText) {
      const hs = new SplitText(hook, { type: 'lines', mask: 'lines' });
      show(hook);
      tl.from(hs.lines, { yPercent: 105, duration: 1.2, stagger: .08 }, 1);
    } else {
      tl.fromTo(hook, { autoAlpha: 0, y: 16 }, { autoAlpha: 1, y: 0 }, 1);
    }
    tl.fromTo(actions, { autoAlpha: 0, y: 14 }, { autoAlpha: 1, y: 0, duration: 1 }, 1.25)
      .fromTo(foot, { autoAlpha: 0 }, { autoAlpha: 1, duration: 1.2 }, 1.45);

    // Parallax on the way out: layers drift at different rates, transform-only.
    const st = { trigger: '#hero', start: 'top top', end: 'bottom top', scrub: true };
    gsap.to(name, { yPercent: 18, ease: 'none', scrollTrigger: st });
    gsap.to('.hero__role', { yPercent: 60, ease: 'none', scrollTrigger: st });
    gsap.to(hook, { yPercent: 90, ease: 'none', scrollTrigger: st });
    gsap.to(actions, { yPercent: 120, ease: 'none', scrollTrigger: st });
    gsap.to('.hero__grid', { opacity: 0, ease: 'none', scrollTrigger: { trigger: '#hero', start: '40% top', end: 'bottom top', scrub: true } });
    return tl;
  }

  function preloader(onDone) {
    const pre = $('#pre');
    if (!pre || reduced) { if (pre) pre.remove(); onDone(0); return; }
    if (lenis) lenis.stop();
    body.style.overflow = 'hidden';
    const words = $$('.pre__word, .pre__meta', pre);
    const line = $('.pre__line', pre);
    const tl = gsap.timeline({
      onComplete() { pre.remove(); }
    });
    tl.to(line, { scaleX: 1, duration: 1, ease: 'expo.inOut' }, .1)
      .from(words, { yPercent: 110, duration: 1.1, stagger: .09, ease: 'expo.out' }, .35)
      .to(words, { yPercent: -110, duration: .7, stagger: .05, ease: 'expo.in' }, '+=.55')
      .to(line, { scaleX: 0, transformOrigin: 'right center', duration: .6, ease: 'expo.inOut' }, '<.1')
      .add(() => { body.style.overflow = ''; if (lenis) lenis.start(); onDone(0); }, '-=.05')
      .to(pre, { yPercent: -100, duration: 1.15, ease: 'expo.inOut' }, '<');
  }

  /* ---------------------------------------------------------------------- */
  /* Boot                                                                    */
  /* ---------------------------------------------------------------------- */
  function boot() {
    revealAll();
    preloader(() => {
      heroIntro();
      ScrollTrigger.refresh();
    });
  }

  const fontsReady = (document.fonts && document.fonts.ready) ? document.fonts.ready : Promise.resolve();
  Promise.race([fontsReady, new Promise((r) => setTimeout(r, 2500))]).then(boot);

  window.addEventListener('load', () => ScrollTrigger.refresh());
})();
