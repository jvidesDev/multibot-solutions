// Interacciones: header con sombra, menú móvil accesible con overlay, focus trap, top del menú según altura real del header.
(function () {
  const header = document.querySelector('.site-header');
  const menuBtn = document.getElementById('menuToggle');
  const mobileMenu = document.getElementById('mobileMenu');
  const overlay = document.getElementById('overlay');
  let lastFocused = null;
  let focusTrapHandler = null;

  // Actualiza la variable CSS --header-h según altura real del header
  function setHeaderHeightVar() {
    const h = header ? header.offsetHeight : 64;
    document.documentElement.style.setProperty('--header-h', h + 'px');
  }
  window.addEventListener('load', setHeaderHeightVar);
  window.addEventListener('resize', setHeaderHeightVar);
  window.addEventListener('orientationchange', setHeaderHeightVar);

  // Efecto de sombra en header al hacer scroll (con rAF)
  let ticking = false;
  function onScroll() {
    if (!ticking) {
      window.requestAnimationFrame(() => {
        if (window.scrollY > 12) header.classList.add('scrolled');
        else header.classList.remove('scrolled');
        ticking = false;
      });
      ticking = true;
    }
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  // Focus trap simple dentro del menú móvil
  function trapFocus(container) {
    const focusable = container.querySelectorAll('a, button, input, select, textarea, [tabindex]:not([tabindex="-1"])');
    if (!focusable.length) return () => {};
    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    return function (e) {
      if (e.key !== 'Tab') return;
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault(); last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault(); first.focus();
      }
    };
  }

  function openMenu() {
    if (!menuBtn || !mobileMenu || !overlay) return;
    lastFocused = document.activeElement;
    menuBtn.setAttribute('aria-expanded', 'true');
    mobileMenu.removeAttribute('hidden');
    overlay.removeAttribute('hidden');
    overlay.setAttribute('aria-hidden', 'false');
    document.body.classList.add('no-scroll');
    const firstLink = mobileMenu.querySelector('a');
    if (firstLink) firstLink.focus();

    overlay.addEventListener('click', closeMenu, { once: true });
    document.addEventListener('keydown', onKeyDown);
    focusTrapHandler = trapFocus(mobileMenu);
    document.addEventListener('keydown', focusTrapHandler);
  }

  function closeMenu() {
    if (!menuBtn || !mobileMenu || !overlay) return;
    menuBtn.setAttribute('aria-expanded', 'false');
    mobileMenu.setAttribute('hidden', '');
    overlay.setAttribute('hidden', '');
    overlay.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('no-scroll');
    document.removeEventListener('keydown', onKeyDown);
    if (focusTrapHandler) document.removeEventListener('keydown', focusTrapHandler);
    if (lastFocused) menuBtn.focus();
  }

  function toggleMenu() {
    const expanded = menuBtn.getAttribute('aria-expanded') === 'true';
    if (expanded) closeMenu(); else openMenu();
  }

  function onKeyDown(e) {
    if (e.key === 'Escape') closeMenu();
  }

  if (menuBtn) menuBtn.addEventListener('click', toggleMenu);
  if (mobileMenu) {
    mobileMenu.querySelectorAll('a').forEach(a => a.addEventListener('click', closeMenu));
  }
})();

// Función global para abrir Pulse Chat desde el botón externo
window.openPulseWidget = function() {
  const spLiveChat = document.querySelector('sp-live-chat');
  if (spLiveChat && spLiveChat.shadowRoot) {
    const fabBtn = spLiveChat.shadowRoot.querySelector('main > div > button');
    if (fabBtn) {
      fabBtn.click();
      return;
    }
  }
  setTimeout(window.openPulseWidget, 400);
};