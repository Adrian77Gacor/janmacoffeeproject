document.addEventListener('DOMContentLoaded', function () {

  /* ---- Mobile nav toggle ---- */
  var toggle = document.querySelector('.nav-toggle');
  var nav = document.querySelector('.main-nav');
  if (toggle && nav) {
    toggle.addEventListener('click', function () {
      var isOpen = nav.classList.toggle('open');
      toggle.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
    });
  }

  /* ---- Header gets a shadow once you scroll ---- */
  var header = document.querySelector('.site-header');
  if (header) {
    var onScroll = function () {
      header.classList.toggle('is-scrolled', window.scrollY > 12);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }

  /* ---- Reveal-on-scroll: auto-tag common blocks so no HTML edits needed ---- */
  var autoRevealSelectors = [
    '.section-head', '.highlights', '.story-media', '.story > div',
    '.info-card', '.gallery figure', '.menu-group', '.page-hero > .wrap > *',
    '.philosophy blockquote', '.philosophy figure'
  ];

  autoRevealSelectors.forEach(function (sel) {
    document.querySelectorAll(sel).forEach(function (el) {
      if (!el.classList.contains('reveal')) el.classList.add('reveal');
    });
  });

  // Stagger children of the highlights grid and menu groups
  document.querySelectorAll('.highlights, .menu-columns').forEach(function (parent) {
    parent.classList.add('reveal-stagger');
  });

  var io = ('IntersectionObserver' in window) ? new IntersectionObserver(function (entries, obs) {
    entries.forEach(function (entry) {
      if (entry.isIntersecting) {
        entry.target.classList.add('in-view');
        obs.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }) : null;

  function observeReveals(root) {
    var scope = root || document;
    scope.querySelectorAll('.reveal:not(.in-view)').forEach(function (el) {
      if (io) {
        io.observe(el);
      } else {
        el.classList.add('in-view'); // fallback: no IO support
      }
    });
  }

  observeReveals();

  /* ---- Hero slideshow: cross-fade + Ken Burns pan through the photos ---- */
  var heroSlides = document.querySelectorAll('.hero-media .hero-slide');
  if (heroSlides.length > 1) {
    var heroIndex = 0;
    setInterval(function () {
      heroSlides[heroIndex].classList.remove('is-active');
      heroIndex = (heroIndex + 1) % heroSlides.length;
      heroSlides[heroIndex].classList.add('is-active');
    }, 5000);
  }

  /* ---- Button ripple on click ---- */
  document.addEventListener('click', function (e) {
    var btn = e.target.closest('.btn');
    if (!btn) return;
    var rect = btn.getBoundingClientRect();
    var size = Math.max(rect.width, rect.height) * 1.2;
    var ripple = document.createElement('span');
    ripple.className = 'ripple';
    ripple.style.width = ripple.style.height = size + 'px';
    ripple.style.left = (e.clientX - rect.left - size / 2) + 'px';
    ripple.style.top = (e.clientY - rect.top - size / 2) + 'px';
    btn.appendChild(ripple);
    ripple.addEventListener('animationend', function () { ripple.remove(); });
  });

  /* Expose observeReveals for SPA-style pages that swap sections in place */
  window.__janmaObserveReveals = observeReveals;
});
