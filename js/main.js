(() => {
  'use strict';

  document.documentElement.classList.add('js-ready');

  // 1. Mobile navigation toggle
  const navToggle = document.querySelector('.nav-toggle');
  const siteNav = document.getElementById('nav-principal');

  if (navToggle && siteNav) {
    const closeNav = () => {
      siteNav.classList.remove('is-open');
      navToggle.setAttribute('aria-expanded', 'false');
      navToggle.setAttribute('aria-label', 'Abrir menú de navegación');
    };

    navToggle.addEventListener('click', () => {
      const isOpen = siteNav.classList.toggle('is-open');
      navToggle.setAttribute('aria-expanded', String(isOpen));
      navToggle.setAttribute(
        'aria-label',
        isOpen ? 'Cerrar menú de navegación' : 'Abrir menú de navegación'
      );
    });

    siteNav.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', closeNav);
    });

    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && siteNav.classList.contains('is-open')) {
        closeNav();
        navToggle.focus();
      }
    });
  }

  // 2. Menu category filter tabs (click + keyboard navigation)
  const tabButtons = Array.from(document.querySelectorAll('.tab-btn'));
  const menuItems = Array.from(document.querySelectorAll('.menu-item'));

  const filterMenu = (category) => {
    tabButtons.forEach((btn) => {
      const isActive = btn.dataset.category === category;
      btn.classList.toggle('is-active', isActive);
      btn.setAttribute('aria-selected', String(isActive));
    });

    menuItems.forEach((item) => {
      const matches = category === 'all' || item.dataset.category === category;
      item.hidden = !matches;
      if (matches) {
        item.classList.add('is-visible');
      }
    });
  };

  tabButtons.forEach((btn, index) => {
    btn.addEventListener('click', () => {
      filterMenu(btn.dataset.category || 'all');
    });

    btn.addEventListener('keydown', (event) => {
      let nextIndex = null;
      if (event.key === 'ArrowRight') nextIndex = (index + 1) % tabButtons.length;
      if (event.key === 'ArrowLeft') nextIndex = (index - 1 + tabButtons.length) % tabButtons.length;
      if (event.key === 'Home') nextIndex = 0;
      if (event.key === 'End') nextIndex = tabButtons.length - 1;

      if (nextIndex !== null) {
        event.preventDefault();
        tabButtons[nextIndex].focus();
        filterMenu(tabButtons[nextIndex].dataset.category || 'all');
      }
    });
  });

  // 3. Live open/closed status in Montevideo timezone
  const statusPill = document.getElementById('open-status');
  const statusText = document.getElementById('open-status-text');

  if (statusPill && statusText) {
    const updateOpenStatus = () => {
      const now = new Date();
      const parts = new Intl.DateTimeFormat('en-US', {
        timeZone: 'America/Montevideo',
        weekday: 'short',
        hour: '2-digit',
        minute: '2-digit',
        hour12: false
      }).formatToParts(now);

      const getPart = (type) => parts.find((p) => p.type === type)?.value || '';
      const weekday = getPart('weekday'); // Mon, Tue, Wed, Thu, Fri, Sat, Sun
      const hour = parseInt(getPart('hour'), 10);
      const minute = parseInt(getPart('minute'), 10);
      const currentMinutes = hour * 60 + minute;

      // Tuesday to Friday: 8:00 (480) to 19:30 (1170)
      // Saturday and Sunday: 9:00 (540) to 20:00 (1200)
      // Monday: closed for roasting
      let isOpen = false;
      let label = '';

      if (weekday === 'Mon') {
        label = 'Cerrado hoy por tueste · Abrimos el martes 8:00 hs';
      } else if (weekday === 'Sat' || weekday === 'Sun') {
        if (currentMinutes >= 540 && currentMinutes < 1200) {
          isOpen = true;
          label = 'Abierto ahora · Hoy hasta las 20:00 hs';
        } else if (currentMinutes < 540) {
          label = 'Cerrado ahora · Abre hoy a las 9:00 hs';
        } else {
          label =
            weekday === 'Sun'
              ? 'Cerrado ahora · Lunes cerrado por tueste'
              : 'Cerrado ahora · Abre mañana a las 9:00 hs';
        }
      } else {
        // Tue-Fri
        if (currentMinutes >= 480 && currentMinutes < 1170) {
          isOpen = true;
          label = 'Abierto ahora · Hoy hasta las 19:30 hs';
        } else if (currentMinutes < 480) {
          label = 'Cerrado ahora · Abre hoy a las 8:00 hs';
        } else {
          label =
            weekday === 'Fri'
              ? 'Cerrado ahora · Sábado abre a las 9:00 hs'
              : 'Cerrado ahora · Abre mañana a las 8:00 hs';
        }
      }

      statusPill.classList.toggle('is-closed', !isOpen);
      statusText.textContent = label;
    };

    updateOpenStatus();
    setInterval(updateOpenStatus, 60000);
  }

  // 4. Optional gallery photo lightbox on user click
  const lightbox = document.getElementById('lightbox');
  const lightboxImg = document.getElementById('lightbox-img');
  const lightboxCaption = document.getElementById('lightbox-caption');
  const lightboxClose = document.getElementById('lightbox-close');

  if (lightbox && lightboxImg && lightboxCaption && lightboxClose) {
    document.querySelectorAll('.gallery-trigger').forEach((trigger) => {
      trigger.addEventListener('click', () => {
        const img = trigger.querySelector('img');
        lightboxImg.src = trigger.dataset.full || (img ? img.src : '');
        lightboxImg.alt = img ? img.alt : '';
        lightboxCaption.textContent = trigger.dataset.caption || '';
        lightbox.showModal();
      });
    });

    lightboxClose.addEventListener('click', () => lightbox.close());

    lightbox.addEventListener('click', (event) => {
      if (event.target === lightbox) {
        lightbox.close();
      }
    });
  }

  // 5. Scroll reveal animations: animate on reload + progressively on scroll
  const revealTargets = Array.from(document.querySelectorAll('[data-reveal]'));
  if (revealTargets.length > 0) {
    const revealVisibleOrPassed = () => {
      const viewportBottom = window.innerHeight * 0.96;
      revealTargets.forEach((el) => {
        const rect = el.getBoundingClientRect();
        if (rect.top <= viewportBottom) {
          el.classList.add('is-visible');
        }
      });
    };

    if ('IntersectionObserver' in window) {
      const observer = new IntersectionObserver(
        (entries, obs) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              entry.target.classList.add('is-visible');
              obs.unobserve(entry.target);
            }
          });
        },
        {
          threshold: 0.08,
          rootMargin: '0px 0px -24px 0px'
        }
      );

      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          revealVisibleOrPassed();
          revealTargets.forEach((el) => {
            if (!el.classList.contains('is-visible')) {
              observer.observe(el);
            }
          });
        });
      });
    } else {
      revealTargets.forEach((el) => el.classList.add('is-visible'));
    }
  }
})();
