'use strict';

(function () {
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const root = document.documentElement;

  /* ========================================================================
     1. Film-Countdown Loader (< 2 seconds, skippable)
     ======================================================================== */
  const loader = document.getElementById('loader');
  const loaderCount = document.getElementById('loader-count');
  const loaderSkip = document.getElementById('loader-skip');

  function dismissLoader() {
    if (!loader || loader.classList.contains('is-hidden')) return;
    loader.classList.add('is-hidden');
    document.body.classList.remove('is-loading');
  }

  if (loader) {
    if (prefersReducedMotion) {
      dismissLoader();
    } else {
      document.body.classList.add('is-loading');
      let count = 3;
      const stepMs = 450; // 3 * 450ms = 1.35s total

      const timer = window.setInterval(() => {
        count -= 1;
        if (count >= 1 && loaderCount) {
          loaderCount.textContent = String(count);
        } else {
          window.clearInterval(timer);
          dismissLoader();
        }
      }, stepMs);

      const skipNow = () => {
        window.clearInterval(timer);
        dismissLoader();
      };

      if (loaderSkip) {
        loaderSkip.addEventListener('click', skipNow);
      }

      document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && !loader.classList.contains('is-hidden')) {
          skipNow();
        }
      });
    }
  }

  /* ========================================================================
     2. Dark / Light Theme Toggle
     ======================================================================== */
  const themeToggle = document.getElementById('theme-toggle');
  const themeLabel = themeToggle ? themeToggle.querySelector('.theme-label') : null;
  const themeMeta = document.querySelector('meta[name="theme-color"]');

  function applyTheme(theme) {
    const isLight = theme === 'light';
    root.setAttribute('data-theme', theme);
    if (themeToggle) {
      themeToggle.setAttribute('aria-pressed', String(isLight));
      themeToggle.setAttribute(
        'aria-label',
        isLight ? 'Switch to dark mode' : 'Switch to light mode'
      );
    }
    if (themeLabel) {
      themeLabel.textContent = isLight ? 'DARK' : 'LIGHT';
    }
    if (themeMeta) {
      themeMeta.setAttribute('content', isLight ? '#F5F2EB' : '#0A0A0A');
    }
  }

  const savedTheme = localStorage.getItem('portfolio-theme');
  applyTheme(savedTheme === 'light' ? 'light' : 'dark');

  if (themeToggle) {
    themeToggle.addEventListener('click', () => {
      const next = root.getAttribute('data-theme') === 'light' ? 'dark' : 'light';
      applyTheme(next);
      localStorage.setItem('portfolio-theme', next);
    });
  }

  /* ========================================================================
     3. Mobile Navigation Toggle
     ======================================================================== */
  const navToggle = document.getElementById('nav-toggle');
  const primaryNav = document.getElementById('primary-nav');

  function closeNav() {
    if (!navToggle || !primaryNav) return;
    primaryNav.classList.remove('is-open');
    navToggle.setAttribute('aria-expanded', 'false');
    navToggle.setAttribute('aria-label', 'Open navigation menu');
  }

  if (navToggle && primaryNav) {
    navToggle.addEventListener('click', () => {
      const isOpen = primaryNav.classList.toggle('is-open');
      navToggle.setAttribute('aria-expanded', String(isOpen));
      navToggle.setAttribute('aria-label', isOpen ? 'Close navigation menu' : 'Open navigation menu');
    });

    primaryNav.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', closeNav);
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && primaryNav.classList.contains('is-open')) {
        closeNav();
        navToggle.focus();
      }
    });
  }

  /* ========================================================================
     4. Animated Hero Canvas (Subtle Film Dust & Light Particles)
     ======================================================================== */
  const canvas = document.getElementById('hero-canvas');
  if (canvas && canvas.getContext) {
    const ctx = canvas.getContext('2d');
    const particleCount = 42;
    let width = 0;
    let height = 0;
    let particles = [];

    function resizeCanvas() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = canvas.clientWidth;
      height = canvas.clientHeight;
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    function initParticles() {
      particles = Array.from({ length: particleCount }, (_, i) => ({
        x: Math.random() * width,
        y: Math.random() * height,
        r: Math.random() * 1.8 + 0.6,
        vx: (Math.random() - 0.5) * 0.25,
        vy: -Math.random() * 0.28 - 0.08,
        accent: i % 4 === 0,
        alpha: Math.random() * 0.45 + 0.15,
      }));
    }

    function drawParticles() {
      ctx.clearRect(0, 0, width, height);
      const isLight = root.getAttribute('data-theme') === 'light';
      const baseColor = isLight ? '20, 20, 20' : '237, 234, 227';
      const accentColor = isLight ? '154, 93, 18' : '224, 164, 88';

      for (const p of particles) {
        if (!prefersReducedMotion) {
          p.x += p.vx;
          p.y += p.vy;
          if (p.y < -10) p.y = height + 10;
          if (p.x < -10) p.x = width + 10;
          if (p.x > width + 10) p.x = -10;
        }

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${p.accent ? accentColor : baseColor}, ${p.alpha})`;
        ctx.fill();
      }

      if (!prefersReducedMotion) {
        window.requestAnimationFrame(drawParticles);
      }
    }

    resizeCanvas();
    initParticles();
    drawParticles();

    window.addEventListener('resize', () => {
      resizeCanvas();
      initParticles();
      if (prefersReducedMotion) drawParticles();
    });
  }

  /* ========================================================================
     5. Scroll Reveals (IntersectionObserver)
     ======================================================================== */
  const revealItems = document.querySelectorAll('.reveal');
  if (prefersReducedMotion || !('IntersectionObserver' in window)) {
    revealItems.forEach((el) => el.classList.add('is-visible'));
  } else {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.14, rootMargin: '0px 0px -40px 0px' }
    );

    revealItems.forEach((el) => observer.observe(el));
  }

  /* ========================================================================
     6. Gentle Scroll Parallax
     ======================================================================== */
  if (!prefersReducedMotion) {
    const parallaxEls = document.querySelectorAll('[data-parallax]');
    let ticking = false;

    const updateParallax = () => {
      const scrollY = window.scrollY;
      parallaxEls.forEach((el) => {
        const speed = parseFloat(el.getAttribute('data-parallax')) || 0;
        const rect = el.getBoundingClientRect();
        // Keep hero elements anchored near 0 at top of page, subtle drift elsewhere
        const offset = rect.top + scrollY < window.innerHeight
          ? scrollY * speed * -0.35
          : (rect.top - window.innerHeight * 0.5) * speed * -0.18;
        el.style.transform = `translate3d(0, ${offset.toFixed(1)}px, 0)`;
      });
      ticking = false;
    };

    window.addEventListener(
      'scroll',
      () => {
        if (!ticking) {
          window.requestAnimationFrame(updateParallax);
          ticking = true;
        }
      },
      { passive: true }
    );
  }

  /* ========================================================================
     7. Custom Cursor (Desktop Pointer Only)
     ======================================================================== */
  const supportsFinePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  const cursor = document.getElementById('custom-cursor');

  if (supportsFinePointer && !prefersReducedMotion && cursor) {
    const dot = cursor.querySelector('.cursor-dot');
    const ring = cursor.querySelector('.cursor-ring');
    document.body.classList.add('has-custom-cursor');

    let mouseX = 0;
    let mouseY = 0;
    let ringX = 0;
    let ringY = 0;

    document.addEventListener('mousemove', (e) => {
      mouseX = e.clientX;
      mouseY = e.clientY;
      cursor.classList.add('is-visible');
      if (dot) {
        dot.style.left = `${mouseX}px`;
        dot.style.top = `${mouseY}px`;
      }
    });

    document.addEventListener('mouseleave', () => {
      cursor.classList.remove('is-visible');
    });

    function animateCursor() {
      ringX += (mouseX - ringX) * 0.18;
      ringY += (mouseY - ringY) * 0.18;
      if (ring) {
        ring.style.left = `${ringX}px`;
        ring.style.top = `${ringY}px`;
      }
      window.requestAnimationFrame(animateCursor);
    }
    animateCursor();

    const hoverTargets = document.querySelectorAll('a, button, [data-cursor="hover"]');
    hoverTargets.forEach((el) => {
      el.addEventListener('mouseenter', () => cursor.classList.add('is-hover'));
      el.addEventListener('mouseleave', () => cursor.classList.remove('is-hover'));
    });
  }
})();
