/* ============================================================
   KIDO PORTFOLIO — script.js
   Vanilla JS. Features:
   - Hero stat counter animation
   - Scroll reveal (IntersectionObserver)
   - Nav scroll state + active section tracking
   - Mobile menu
   - Magnetic buttons
   - Contact section cursor spotlight
   - Skill card 3D tilt
   - Hero parallax on mousemove
   - Footer year
   ============================================================ */

(function () {
  'use strict';

  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];

  /* ── 1. Footer year ──────────────────────────────────────── */
  const yr = $('#footer-year');
  if (yr) yr.textContent = new Date().getFullYear();

  /* ── 2. Nav scroll state ─────────────────────────────────── */
  const header = $('.site-header');
  let ticking = false;

  function updateHeader() {
    header.classList.toggle('scrolled', window.scrollY > 50);
  }

  window.addEventListener('scroll', () => {
    if (!ticking) {
      requestAnimationFrame(() => { updateHeader(); ticking = false; });
      ticking = true;
    }
  }, { passive: true });

  updateHeader();

  /* ── 3. Mobile menu ──────────────────────────────────────── */
  const toggle = $('.nav__toggle');
  const navLinks = $('.nav__links');

  if (toggle && navLinks) {
    const close = () => {
      navLinks.classList.remove('is-open');
      toggle.setAttribute('aria-expanded', 'false');
      document.body.style.overflow = '';
    };

    toggle.addEventListener('click', () => {
      const open = navLinks.classList.toggle('is-open');
      toggle.setAttribute('aria-expanded', String(open));
      document.body.style.overflow = open ? 'hidden' : '';
    });

    $$('a', navLinks).forEach(a => a.addEventListener('click', close));

    document.addEventListener('keydown', e => {
      if (e.key === 'Escape' && navLinks.classList.contains('is-open')) {
        close(); toggle.focus();
      }
    });

    document.addEventListener('click', e => {
      if (navLinks.classList.contains('is-open') &&
          !navLinks.contains(e.target) && !toggle.contains(e.target)) close();
    });
  }

  /* ── 4. Scroll reveal ────────────────────────────────────── */
  const revealEls = $$('.reveal');

  if ('IntersectionObserver' in window && revealEls.length) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('is-visible');
        io.unobserve(entry.target);
      });
    }, { threshold: 0.1, rootMargin: '0px 0px -48px 0px' });

    revealEls.forEach((el, i) => {
      // Stagger siblings
      const sibs = $$('.reveal', el.parentElement);
      const idx = sibs.indexOf(el);
      if (idx > 0) el.style.transitionDelay = `${idx * 90}ms`;
      io.observe(el);
    });
  } else {
    revealEls.forEach(el => el.classList.add('is-visible'));
  }

  /* ── 5. Active nav section tracking ─────────────────────── */
  const sections = $$('section[id]');
  const navAs = $$('.nav__links a[href^="#"]');

  if (sections.length && navAs.length) {
    const sio = new IntersectionObserver(entries => {
      entries.forEach(e => {
        if (!e.isIntersecting) return;
        const id = e.target.id;
        navAs.forEach(a => {
          a.removeAttribute('aria-current');
          if (a.getAttribute('href') === `#${id}`) a.setAttribute('aria-current', 'page');
        });
      });
    }, { threshold: 0.45 });

    sections.forEach(s => sio.observe(s));
  }

  /* ── 6. Animated stat counters ───────────────────────────── */
  const statEls = $$('[data-count]');

  if (statEls.length && 'IntersectionObserver' in window) {
    const countIO = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        const el = entry.target;
        const target = parseInt(el.dataset.count, 10);
        const duration = 1400;
        const start = performance.now();

        function tick(now) {
          const elapsed = now - start;
          const progress = Math.min(elapsed / duration, 1);
          // Ease out expo
          const eased = 1 - Math.pow(1 - progress, 4);
          el.textContent = Math.round(eased * target);
          if (progress < 1) requestAnimationFrame(tick);
        }

        requestAnimationFrame(tick);
        countIO.unobserve(el);
      });
    }, { threshold: 0.6 });

    statEls.forEach(el => countIO.observe(el));
  }

  /* ── 7. Magnetic buttons ─────────────────────────────────── */
  const magnetics = $$('[data-magnetic]');

  magnetics.forEach(el => {
    const strength = 0.35;

    el.addEventListener('mousemove', e => {
      const rect = el.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      const dx = (e.clientX - cx) * strength;
      const dy = (e.clientY - cy) * strength;
      el.style.transform = `translate(${dx}px, ${dy}px)`;
    });

    el.addEventListener('mouseleave', () => {
      el.style.transform = '';
    });
  });

  /* ── 8. Contact cursor spotlight ────────────────────────── */
  const contactSection = $('.contact');
  const spotlight = $('.contact__spotlight');

  if (contactSection && spotlight) {
    contactSection.addEventListener('mousemove', e => {
      const rect = contactSection.getBoundingClientRect();
      spotlight.style.left = `${e.clientX - rect.left}px`;
      spotlight.style.top  = `${e.clientY - rect.top}px`;
    });
  }

  /* ── 9. Skill card 3D tilt ───────────────────────────────── */
  $$('.skill-group').forEach(card => {
    card.addEventListener('mousemove', e => {
      const r = card.getBoundingClientRect();
      const dx = (e.clientX - r.left - r.width  / 2) / (r.width  / 2);
      const dy = (e.clientY - r.top  - r.height / 2) / (r.height / 2);
      card.style.transform = `translateY(-3px) rotateX(${-dy * 4}deg) rotateY(${dx * 4}deg)`;
      card.style.transition = 'transform 60ms linear, border-color 300ms ease, box-shadow 300ms ease';
    });

    card.addEventListener('mouseleave', () => {
      card.style.transform = '';
      card.style.transition = '';
    });
  });

  /* ── 10. Hero parallax on mouse ──────────────────────────── */
  const heroBg = $('.hero__bg');
  const heroSection = $('.hero');

  if (heroBg && heroSection) {
    heroSection.addEventListener('mousemove', e => {
      const rect = heroSection.getBoundingClientRect();
      const nx = (e.clientX / rect.width  - 0.5) * 2; // -1 to 1
      const ny = (e.clientY / rect.height - 0.5) * 2;
      heroBg.style.transform = `translate(${nx * 10}px, ${ny * 8}px)`;
      heroBg.style.transition = 'transform 0.6s cubic-bezier(0.16,1,0.3,1)';
    });

    heroSection.addEventListener('mouseleave', () => {
      heroBg.style.transform = '';
    });
  }

  /* ── 11. Project card hover — subtle bg wash ─────────────── */
  $$('.project-card').forEach(card => {
    card.addEventListener('mouseenter', () => {
      card.style.background = 'rgba(255,255,255,0.015)';
    });
    card.addEventListener('mouseleave', () => {
      card.style.background = '';
    });
  });

})();
