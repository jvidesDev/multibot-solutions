// Interacciones mejoradas: header con sombra, menú móvil accesible con overlay, cierre por ESC y clic fuera.
(function () {
  const header = document.querySelector('.site-header');
  const menuBtn = document.getElementById('menuToggle');
  const mobileMenu = document.getElementById('mobileMenu');
  const overlay = document.getElementById('overlay');
  let lastFocused = null;

  // 1) Efecto de sombra en header al hacer scroll (con throttle simple)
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

  // 2) Toggle menú móvil
  function openMenu() {
    lastFocused = document.activeElement;
    menuBtn.setAttribute('aria-expanded', 'true');
    mobileMenu.removeAttribute('hidden');
    overlay.removeAttribute('hidden');
    document.body.classList.add('no-scroll');
    // Enfocar primer link
    const firstLink = mobileMenu.querySelector('a');
    if (firstLink) firstLink.focus();
    // Cerrar si hace clic en overlay
    overlay.addEventListener('click', closeMenu, { once: true });
    document.addEventListener('keydown', onKeyDown);
  }
  function closeMenu() {
    menuBtn.setAttribute('aria-expanded', 'false');
    mobileMenu.setAttribute('hidden', '');
    overlay.setAttribute('hidden', '');
    document.body.classList.remove('no-scroll');
    document.removeEventListener('keydown', onKeyDown);
    if (lastFocused) menuBtn.focus();
  }
  function toggleMenu() {
    const expanded = menuBtn.getAttribute('aria-expanded') === 'true';
    if (expanded) closeMenu(); else openMenu();
  }
  function onKeyDown(e) {
    if (e.key === 'Escape') closeMenu();
  }
  menuBtn.addEventListener('click', toggleMenu);

  // 3) Cerrar menú móvil al navegar
  mobileMenu.querySelectorAll('a').forEach(a => {
    a.addEventListener('click', closeMenu);
  });
})();