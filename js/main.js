/* =====================================================================
   Vishwajeet Singh Solanki — Portfolio interactions
   ===================================================================== */
'use strict';

const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const isCoarse = window.matchMedia('(pointer: coarse)').matches;

/* ---------------------------------------------------------------
   1. PRELOADER
--------------------------------------------------------------- */
(function preloader() {
  const loader   = document.getElementById('loader');
  const fill     = document.getElementById('loaderFill');
  const pctLabel = document.getElementById('loaderPct');
  if (!loader) return;

  let pct = 0;
  const tick = setInterval(() => {
    pct += Math.random() * 18;
    if (pct >= 100) { pct = 100; clearInterval(tick); finish(); }
    if (fill) fill.style.width = pct + '%';
    if (pctLabel) pctLabel.textContent = Math.floor(pct) + '%';
  }, 130);

  function finish() {
    setTimeout(() => {
      loader.classList.add('done');
      document.body.style.overflow = '';
      startHeroIntro();
    }, 350);
  }

  document.body.style.overflow = 'hidden';
})();

/* ---------------------------------------------------------------
   2. HERO INTRO (GSAP) — runs after loader
--------------------------------------------------------------- */
function startHeroIntro() {
  const words = document.querySelectorAll('.hero__title .word');
  const ups   = document.querySelectorAll('.reveal-up');

  if (typeof gsap === 'undefined' || prefersReduced) {
    [...words, ...ups].forEach(el => el.classList.add('is-visible'));
    return;
  }
  // Keep intro animation smooth even if the tab janks or under virtual time.
  gsap.ticker.lagSmoothing(0);

  // reveal-up elements start hidden in CSS — make them animatable to a visible end state
  ups.forEach(el => el.style.opacity = 1);

  const tl = gsap.timeline({
    defaults: { ease: 'power4.out' },
    // Safety net: whatever happens, the hero content ends fully visible.
    onComplete: () => [...words, ...ups].forEach(el => el.classList.add('is-visible'))
  });
  tl.from(words, { yPercent: 120, duration: 1, stagger: 0.12 })
    .from(ups,   { y: 30, opacity: 0, duration: 0.8, stagger: 0.1 }, '-=0.5');
}

/* ---------------------------------------------------------------
   3. CUSTOM CURSOR
--------------------------------------------------------------- */
(function cursor() {
  if (isCoarse) return;
  const dot  = document.getElementById('cursorDot');
  const ring = document.getElementById('cursorRing');
  if (!dot || !ring) return;

  let mx = window.innerWidth / 2, my = window.innerHeight / 2;
  let rx = mx, ry = my;

  window.addEventListener('mousemove', e => {
    mx = e.clientX; my = e.clientY;
    dot.style.transform = `translate(${mx}px, ${my}px) translate(-50%,-50%)`;
  });

  (function loop() {
    rx += (mx - rx) * 0.18;
    ry += (my - ry) * 0.18;
    ring.style.transform = `translate(${rx}px, ${ry}px) translate(-50%,-50%)`;
    requestAnimationFrame(loop);
  })();

  document.addEventListener('mouseover', e => {
    if (e.target.closest('[data-cursor="hover"], a, button')) ring.classList.add('hover');
  });
  document.addEventListener('mouseout', e => {
    if (e.target.closest('[data-cursor="hover"], a, button')) ring.classList.remove('hover');
  });
  document.addEventListener('mousedown', () => ring.classList.add('click'));
  document.addEventListener('mouseup',   () => ring.classList.remove('click'));
})();

/* ---------------------------------------------------------------
   4. CLICK RIPPLE (global, on interactive elements)
--------------------------------------------------------------- */
(function ripple() {
  document.addEventListener('click', e => {
    const target = e.target.closest('.btn, .contact__email, .nav__logo, .footer__top');
    if (!target) return;
    const rect = target.getBoundingClientRect();
    const size = Math.max(rect.width, rect.height) * 2.2;
    const span = document.createElement('span');
    span.className = 'ripple';
    span.style.width = span.style.height = size + 'px';
    span.style.left = (e.clientX - rect.left) + 'px';
    span.style.top  = (e.clientY - rect.top)  + 'px';
    target.appendChild(span);
    setTimeout(() => span.remove(), 650);
  });
})();

/* ---------------------------------------------------------------
   5. MAGNETIC BUTTONS
--------------------------------------------------------------- */
(function magnetic() {
  if (isCoarse || prefersReduced) return;
  const strength = 0.35;
  document.querySelectorAll('.magnetic').forEach(el => {
    el.addEventListener('mousemove', e => {
      const r = el.getBoundingClientRect();
      const x = e.clientX - r.left - r.width / 2;
      const y = e.clientY - r.top  - r.height / 2;
      el.style.transform = `translate(${x * strength}px, ${y * strength}px)`;
    });
    el.addEventListener('mouseleave', () => { el.style.transform = ''; });
  });
})();

/* ---------------------------------------------------------------
   6. 3D TILT on project cards
--------------------------------------------------------------- */
(function tilt() {
  if (isCoarse || prefersReduced) return;
  const max = 8;
  document.querySelectorAll('.tilt').forEach(card => {
    card.addEventListener('mousemove', e => {
      const r = card.getBoundingClientRect();
      const px = (e.clientX - r.left) / r.width;
      const py = (e.clientY - r.top)  / r.height;
      const rx = (0.5 - py) * max * 2;
      const ry = (px - 0.5) * max * 2;
      card.style.transform = `perspective(900px) rotateX(${rx}deg) rotateY(${ry}deg) translateY(-4px)`;
      card.style.setProperty('--mx', (px * 100) + '%');
      card.style.setProperty('--my', (py * 100) + '%');
    });
    card.addEventListener('mouseleave', () => { card.style.transform = ''; });
  });
})();

/* ---------------------------------------------------------------
   7. HERO ROLE ROTATOR
--------------------------------------------------------------- */
(function roleRotator() {
  const wrap = document.getElementById('roleRotator');
  if (!wrap) return;
  const items = [...wrap.children];
  let i = 0;
  items.forEach((el, idx) => el.classList.toggle('in', idx === 0));
  if (prefersReduced) return;

  setInterval(() => {
    const cur = items[i];
    i = (i + 1) % items.length;
    const next = items[i];
    cur.classList.remove('in'); cur.classList.add('out');
    next.classList.remove('out'); next.classList.add('in');
    setTimeout(() => cur.classList.remove('out'), 600);
  }, 2600);
})();

/* ---------------------------------------------------------------
   8. SCROLL REVEALS + COUNTERS (IntersectionObserver + GSAP)
   The tween hands off to the .revealed class and clears its inline
   styles on complete, so transform ownership returns to CSS and the
   tilt effect can set/clear inline transforms without the card
   snapping back to the hidden offset.
--------------------------------------------------------------- */
(function reveals() {
  const items = document.querySelectorAll('[data-reveal]');
  const show = el => el.classList.add('revealed');

  if (typeof gsap === 'undefined' || prefersReduced || !('IntersectionObserver' in window)) {
    items.forEach(show);
    runCounters();
    return;
  }

  const io = new IntersectionObserver(entries => {
    entries.forEach(en => {
      if (!en.isIntersecting) return;
      io.unobserve(en.target);
      const el = en.target;
      gsap.fromTo(el,
        { y: 46, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.9, ease: 'power3.out',
          onComplete() {
            show(el);
            gsap.set(el, { clearProps: 'transform,opacity' });
          } }
      );
    });
  }, { rootMargin: '0px 0px -10% 0px' });
  items.forEach(el => io.observe(el));

  const stats = document.querySelector('.stats');
  if (stats) {
    const sio = new IntersectionObserver(ens => {
      if (ens.some(e => e.isIntersecting)) { sio.disconnect(); runCounters(); }
    }, { threshold: 0.3 });
    sio.observe(stats);
  } else {
    runCounters();
  }
})();

function runCounters() {
  document.querySelectorAll('.counter').forEach(el => {
    if (el.dataset.done) return;
    el.dataset.done = '1';
    const target = parseFloat(el.dataset.target);
    const suffix = el.dataset.suffix || '';
    const dur = 1600;
    const t0 = performance.now();
    (function step(now) {
      const p = Math.min((now - t0) / dur, 1);
      const eased = 1 - Math.pow(1 - p, 3);
      el.textContent = Math.floor(eased * target) + suffix;
      if (p < 1) requestAnimationFrame(step);
      else el.textContent = target + suffix;
    })(t0);
  });
}

/* ---------------------------------------------------------------
   9. NAV — scrolled state, active link, mobile menu
--------------------------------------------------------------- */
(function nav() {
  const navEl   = document.getElementById('nav');
  const burger  = document.getElementById('navBurger');
  const links   = document.getElementById('navLinks');
  const progress = document.getElementById('scrollProgress');

  const onScroll = () => {
    const y = window.scrollY;
    navEl.classList.toggle('scrolled', y > 40);
    if (progress) {
      const h = document.documentElement.scrollHeight - window.innerHeight;
      progress.style.width = (h > 0 ? (y / h) * 100 : 0) + '%';
    }
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  const backdrop = document.getElementById('navBackdrop');
  function setMenu(open) {
    navEl.classList.toggle('open', open);
    document.body.classList.toggle('menu-open', open);
    if (burger) burger.setAttribute('aria-expanded', String(open));
  }
  if (burger) burger.addEventListener('click', () => setMenu(!navEl.classList.contains('open')));
  if (backdrop) backdrop.addEventListener('click', () => setMenu(false));
  window.addEventListener('keydown', e => { if (e.key === 'Escape') setMenu(false); });
  links.querySelectorAll('a').forEach(a => a.addEventListener('click', () => setMenu(false)));

  // active section highlight
  const sections = [...document.querySelectorAll('section[id]')];
  const map = {};
  links.querySelectorAll('a').forEach(a => { map[a.getAttribute('href').slice(1)] = a; });
  const io = new IntersectionObserver(entries => {
    entries.forEach(en => {
      if (en.isIntersecting) {
        links.querySelectorAll('a').forEach(a => a.classList.remove('active'));
        if (map[en.target.id]) map[en.target.id].classList.add('active');
      }
    });
  }, { rootMargin: '-45% 0px -50% 0px' });
  sections.forEach(s => io.observe(s));
})();

/* ---------------------------------------------------------------
   10. THEME TOGGLE (persisted)
--------------------------------------------------------------- */
(function theme() {
  const root = document.documentElement;
  const btn  = document.getElementById('themeToggle');
  const meta = document.querySelector('meta[name="theme-color"]');
  const saved = localStorage.getItem('vss-theme');
  if (saved) root.setAttribute('data-theme', saved);

  const syncMeta = () => {
    if (meta) meta.content = root.getAttribute('data-theme') === 'dark' ? '#06070c' : '#f4f5f9';
  };
  syncMeta();

  btn && btn.addEventListener('click', () => {
    const next = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
    root.setAttribute('data-theme', next);
    localStorage.setItem('vss-theme', next);
    syncMeta();
  });
})();

/* ---------------------------------------------------------------
   11. SMOOTH ANCHOR SCROLL + back to top
--------------------------------------------------------------- */
(function smoothScroll() {
  document.querySelectorAll('a[href^="#"]').forEach(a => {
    a.addEventListener('click', e => {
      const id = a.getAttribute('href');
      if (id.length < 2) return;
      const el = document.querySelector(id);
      if (!el) return;
      e.preventDefault();
      el.scrollIntoView({ behavior: prefersReduced ? 'auto' : 'smooth' });
    });
  });
  const top = document.getElementById('toTop');
  top && top.addEventListener('click', () =>
    window.scrollTo({ top: 0, behavior: prefersReduced ? 'auto' : 'smooth' }));

  // Deep-link: honor an initial #hash once the page is ready (loader holds scroll).
  if (location.hash.length > 1) {
    const target = document.querySelector(location.hash);
    if (target) {
      window.addEventListener('load', () =>
        setTimeout(() => target.scrollIntoView({ behavior: 'auto' }), 1200));
    }
  }
})();

/* ---------------------------------------------------------------
   12. PARTICLE FIELD (canvas)
--------------------------------------------------------------- */
(function particles() {
  const canvas = document.getElementById('particles');
  if (!canvas || prefersReduced) return;
  const ctx = canvas.getContext('2d');
  let w, h, dots = [];
  const COUNT = window.innerWidth < 768 ? 34 : 68;

  function resize() {
    w = canvas.width  = window.innerWidth;
    h = canvas.height = window.innerHeight;
  }
  function make() {
    dots = Array.from({ length: COUNT }, () => ({
      x: Math.random() * w, y: Math.random() * h,
      vx: (Math.random() - 0.5) * 0.35,
      vy: (Math.random() - 0.5) * 0.35,
      r: Math.random() * 1.6 + 0.4
    }));
  }
  const mouse = { x: -999, y: -999 };
  window.addEventListener('mousemove', e => { mouse.x = e.clientX; mouse.y = e.clientY; });

  function draw() {
    ctx.clearRect(0, 0, w, h);
    const accent = getComputedStyle(document.documentElement).getPropertyValue('--accent').trim() || '#7c5cff';
    dots.forEach((d, i) => {
      d.x += d.vx; d.y += d.vy;
      if (d.x < 0 || d.x > w) d.vx *= -1;
      if (d.y < 0 || d.y > h) d.vy *= -1;

      ctx.beginPath();
      ctx.arc(d.x, d.y, d.r, 0, Math.PI * 2);
      ctx.fillStyle = accent + '99';
      ctx.fill();

      // link nearby dots
      for (let j = i + 1; j < dots.length; j++) {
        const o = dots[j];
        const dist = Math.hypot(d.x - o.x, d.y - o.y);
        if (dist < 120) {
          ctx.beginPath();
          ctx.moveTo(d.x, d.y); ctx.lineTo(o.x, o.y);
          ctx.strokeStyle = accent + Math.floor((1 - dist / 120) * 40).toString(16).padStart(2, '0');
          ctx.lineWidth = 0.6;
          ctx.stroke();
        }
      }
      // link to mouse
      const md = Math.hypot(d.x - mouse.x, d.y - mouse.y);
      if (md < 160) {
        ctx.beginPath();
        ctx.moveTo(d.x, d.y); ctx.lineTo(mouse.x, mouse.y);
        ctx.strokeStyle = accent + '33';
        ctx.lineWidth = 0.6;
        ctx.stroke();
      }
    });
    requestAnimationFrame(draw);
  }
  resize(); make(); draw();
  let rt;
  window.addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(() => { resize(); make(); }, 200); });
})();

/* ---------------------------------------------------------------
   13. FOOTER year
--------------------------------------------------------------- */
document.getElementById('year').textContent = new Date().getFullYear();
