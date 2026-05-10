/* ============================================================
   KIDO PORTFOLIO — script.js
   Vanilla JS only. Handles:
   - Scroll-based nav state
   - Mobile menu toggle
   - Intersection Observer reveal animations
   - Footer year
   ============================================================ */

(function () {
  'use strict';

  /* ── Helpers ─────────────────────────────────────────────── */
  const $ = (sel, ctx = document) => ctx.querySelector(sel);
  const $$ = (sel, ctx = document) => [...ctx.querySelectorAll(sel)];

  /* ── 1. Footer year ──────────────────────────────────────── */
  const yearEl = $('#footer-year');
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  /* ── 2. Nav scroll state ─────────────────────────────────── */
  const header = $('.site-header');

  function updateHeader() {
    if (window.scrollY > 40) {
      header.classList.add('scrolled');
    } else {
      header.classList.remove('scrolled');
    }
  }

  // Throttle scroll handler for performance
  let ticking = false;
  window.addEventListener('scroll', () => {
    if (!ticking) {
      requestAnimationFrame(() => {
        updateHeader();
        ticking = false;
      });
      ticking = true;
    }
  }, { passive: true });

  updateHeader(); // run once on load

  /* ── 3. Mobile menu ──────────────────────────────────────── */
  const toggle = $('.nav__toggle');
  const navLinks = $('.nav__links');

  if (toggle && navLinks) {
    toggle.addEventListener('click', () => {
      const isOpen = navLinks.classList.toggle('is-open');
      toggle.setAttribute('aria-expanded', String(isOpen));
      // Prevent body scroll when menu is open
      document.body.style.overflow = isOpen ? 'hidden' : '';
    });

    // Close menu when a link is clicked
    $$('a', navLinks).forEach(link => {
      link.addEventListener('click', () => {
        navLinks.classList.remove('is-open');
        toggle.setAttribute('aria-expanded', 'false');
        document.body.style.overflow = '';
      });
    });

    // Close menu on Escape key
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && navLinks.classList.contains('is-open')) {
        navLinks.classList.remove('is-open');
        toggle.setAttribute('aria-expanded', 'false');
        document.body.style.overflow = '';
        toggle.focus();
      }
    });

    // Close menu when clicking outside
    document.addEventListener('click', (e) => {
      if (
        navLinks.classList.contains('is-open') &&
        !navLinks.contains(e.target) &&
        !toggle.contains(e.target)
      ) {
        navLinks.classList.remove('is-open');
        toggle.setAttribute('aria-expanded', 'false');
        document.body.style.overflow = '';
      }
    });
  }

  /* ── 4. Scroll reveal (IntersectionObserver) ─────────────── */
  const revealEls = $$('.reveal');

  if ('IntersectionObserver' in window && revealEls.length) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            // Unobserve after reveal — no need to re-trigger
            observer.unobserve(entry.target);
          }
        });
      },
      {
        threshold: 0.12,
        rootMargin: '0px 0px -40px 0px',
      }
    );

    revealEls.forEach((el, i) => {
      // Stagger siblings within the same parent
      const siblings = $$('.reveal', el.parentElement);
      const idx = siblings.indexOf(el);
      if (idx > 0) {
        el.style.transitionDelay = `${idx * 80}ms`;
      }
      observer.observe(el);
    });
  } else {
    // Fallback: show everything immediately if IO not supported
    revealEls.forEach(el => el.classList.add('is-visible'));
  }

  /* ── 5. Active nav link on scroll ───────────────────────── */
  const sections = $$('section[id]');
  const navAnchors = $$('.nav__links a[href^="#"]');

  if (sections.length && navAnchors.length) {
    const sectionObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const id = entry.target.getAttribute('id');
            navAnchors.forEach(a => {
              a.removeAttribute('aria-current');
              if (a.getAttribute('href') === `#${id}`) {
                a.setAttribute('aria-current', 'page');
              }
            });
          }
        });
      },
      { threshold: 0.4 }
    );

    sections.forEach(s => sectionObserver.observe(s));
  }

  /* ── 6. Smooth cursor accent on project cards ────────────── */
  // Subtle: track mouse position within each card for a soft highlight
  const cards = $$('.project-card');

  cards.forEach(card => {
    card.addEventListener('mousemove', (e) => {
      const rect = card.getBoundingClientRect();
      const x = ((e.clientX - rect.left) / rect.width) * 100;
      const y = ((e.clientY - rect.top) / rect.height) * 100;
      card.style.setProperty('--mx', `${x}%`);
      card.style.setProperty('--my', `${y}%`);
    });

    card.addEventListener('mouseleave', () => {
      card.style.removeProperty('--mx');
      card.style.removeProperty('--my');
    });
  });

  /* ── 7. Skill group tilt on hover (subtle) ───────────────── */
  const skillGroups = $$('.skill-group');

  skillGroups.forEach(group => {
    group.addEventListener('mousemove', (e) => {
      const rect = group.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      const dx = (e.clientX - cx) / (rect.width / 2);
      const dy = (e.clientY - cy) / (rect.height / 2);
      // Very subtle — max 3deg tilt
      group.style.transform = `translateY(-2px) rotateX(${-dy * 3}deg) rotateY(${dx * 3}deg)`;
      group.style.transition = 'transform 80ms linear, border-color 320ms ease';
    });

    group.addEventListener('mouseleave', () => {
      group.style.transform = '';
      group.style.transition = '';
    });
  });

  /* ── 8. Hero name — subtle letter spacing on load ────────── */
  // Animate the hero name accent in after a short delay
  const heroAccent = $('.hero__name-accent');
  if (heroAccent) {
    heroAccent.style.opacity = '0';
    heroAccent.style.transform = 'translateY(12px)';
    heroAccent.style.transition = 'opacity 800ms cubic-bezier(0.16,1,0.3,1), transform 800ms cubic-bezier(0.16,1,0.3,1)';

    setTimeout(() => {
      heroAccent.style.opacity = '1';
      heroAccent.style.transform = 'translateY(0)';
    }, 200);
  }

})();
