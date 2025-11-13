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

// --- Scroll suave anchors ---
document.querySelectorAll('a[href^="#"]:not([href="#"])').forEach(link => {
  link.addEventListener('click', function(e) {
    const targetId = this.getAttribute('href').slice(1);
    const target = document.getElementById(targetId);
    if (target) {
      e.preventDefault();
      target.scrollIntoView({ behavior: "smooth", block: "start" });
      // Cierra el menú móvil si venía de ahí
      if (window.innerWidth < 920) {
        const closeMenuBtn = document.getElementById('menuToggle');
        if (closeMenuBtn && closeMenuBtn.getAttribute('aria-expanded') === 'true') {
          closeMenuBtn.click();
        }
      }
    }
  });
});

// --- Reveal sección moderna ---
function revealSectionsOnScroll() {
  document.querySelectorAll('.section-pad, .section-alt').forEach(el => {
    const rect = el.getBoundingClientRect();
    const isVisible = rect.top < window.innerHeight - 80;
    if (isVisible) {
      el.classList.add('section-visible');
    }
  });
}
window.addEventListener('scroll', revealSectionsOnScroll, { passive:true });
window.addEventListener('load', revealSectionsOnScroll);
window.addEventListener('resize', revealSectionsOnScroll);

// --- Scrollspy nav activo ---
window.addEventListener('scroll', () => {
  const sections = document.querySelectorAll('main section[id]');
  const navLinks = document.querySelectorAll('.nav-links a');
  let fromTop = window.scrollY + 95;
  let current = "";
  sections.forEach(section => {
    if(section.offsetTop <= fromTop){
      current = section.getAttribute('id');
    }
  });
  navLinks.forEach(link => {
    link.classList.toggle('active', link.getAttribute('href') === "#" + current);
  });
});

function revealCardsOnScroll() {
  document.querySelectorAll('.section-card, .case-card, .testi-card')
    .forEach((card, i) => {
      const rect = card.getBoundingClientRect();
      if (rect.top < window.innerHeight - 60) {
        setTimeout(() => card.classList.add('card-visible'), i * 110); // delay escalonado
      }
    });
}
window.addEventListener('scroll', revealCardsOnScroll, {passive:true});
window.addEventListener('load', revealCardsOnScroll);

// Llama la atención al botón del demo tras 3 segundos de scroll
setTimeout(() => {
  const demoBtn = document.querySelector('#prueba .cta-button, #prueba .channel-btn.pulsechat');
  if (demoBtn) {
    demoBtn.classList.add('attention');
    setTimeout(() => demoBtn.classList.remove('attention'), 1700);
  }
}, 2500);