/**
 * NatureFrames — script.js
 * Handles: Custom cursor, navbar scroll, hero parallax,
 *          gallery filtering, scroll animations, lightbox
 */

/* ============================================================
   1. CUSTOM CURSOR
   ============================================================ */
const cursorDot  = document.getElementById('cursorDot');
const cursorRing = document.getElementById('cursorRing');

let mouseX = 0, mouseY = 0;
let ringX  = 0, ringY  = 0;

// Move dot instantly on mousemove
document.addEventListener('mousemove', (e) => {
  mouseX = e.clientX;
  mouseY = e.clientY;
  cursorDot.style.left = mouseX + 'px';
  cursorDot.style.top  = mouseY + 'px';
});

// Animate ring with smooth lag
function animateRing() {
  const ease = 0.12;
  ringX += (mouseX - ringX) * ease;
  ringY += (mouseY - ringY) * ease;
  cursorRing.style.left = ringX + 'px';
  cursorRing.style.top  = ringY + 'px';
  requestAnimationFrame(animateRing);
}
animateRing();

// Scale cursor on hoverable elements
const hoverTargets = 'a, button, .gallery-card, .filter-btn, .social-link';
document.addEventListener('mouseover', (e) => {
  if (e.target.closest(hoverTargets)) {
    document.body.classList.add('cursor-hover');
  }
});
document.addEventListener('mouseout', (e) => {
  if (e.target.closest(hoverTargets)) {
    document.body.classList.remove('cursor-hover');
  }
});


/* ============================================================
   2. NAVBAR — Scroll behaviour + mobile toggle
   ============================================================ */
const navbar    = document.getElementById('navbar');
const navToggle = document.getElementById('navToggle');
const navLinks  = document.querySelector('.nav-links');

// Add .scrolled class on scroll
window.addEventListener('scroll', () => {
  navbar.classList.toggle('scrolled', window.scrollY > 40);
}, { passive: true });

// Mobile menu toggle
navToggle.addEventListener('click', () => {
  navToggle.classList.toggle('open');
  navLinks.classList.toggle('open');
});

// Close mobile menu when a nav link is clicked
navLinks.querySelectorAll('a').forEach(link => {
  link.addEventListener('click', () => {
    navToggle.classList.remove('open');
    navLinks.classList.remove('open');
  });
});


/* ============================================================
   3. HERO — Background Ken Burns + parallax
   ============================================================ */
const heroBg = document.getElementById('heroBg');

// Trigger Ken Burns (scale-in) after load
window.addEventListener('load', () => {
  heroBg.classList.add('loaded');
});

// Subtle parallax on hero background
window.addEventListener('scroll', () => {
  const scrollY = window.scrollY;
  if (scrollY < window.innerHeight * 1.2) {
    heroBg.style.transform = `scale(1) translateY(${scrollY * 0.25}px)`;
  }
}, { passive: true });


/* ============================================================
   4. SCROLL REVEAL — Intersection Observer
   ============================================================ */
const revealObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add('visible');
      // Stagger gallery cards based on their position
      if (entry.target.classList.contains('gallery-card')) {
        const cards = [...document.querySelectorAll('.gallery-card:not(.hidden)')];
        const idx   = cards.indexOf(entry.target);
        entry.target.style.transitionDelay = `${(idx % 4) * 0.08}s`;
      }
      revealObserver.unobserve(entry.target);
    }
  });
}, {
  threshold: 0.1,
  rootMargin: '0px 0px -50px 0px'
});

// Observe all reveal/fade-in elements
document.querySelectorAll('.reveal, .fade-in').forEach(el => {
  revealObserver.observe(el);
});


/* ============================================================
   5. GALLERY FILTERING
   ============================================================ */
const filterBtns  = document.querySelectorAll('.filter-btn');
const galleryCards = document.querySelectorAll('.gallery-card');

let currentFilter = 'all';

function filterGallery(filter) {
  currentFilter = filter;

  galleryCards.forEach((card, i) => {
    const category = card.getAttribute('data-category');
    const match    = filter === 'all' || category === filter;

    if (match) {
      card.classList.remove('hidden');
      // Stagger the re-reveal
      setTimeout(() => {
        card.style.opacity    = '1';
        card.style.transform  = 'translateY(0) scale(1)';
      }, i * 50);
    } else {
      card.style.opacity   = '0';
      card.style.transform = 'translateY(16px) scale(0.94)';
      setTimeout(() => card.classList.add('hidden'), 350);
    }
  });

  // Update lightbox carousel to only include visible cards
  updateLightboxCards();
}

filterBtns.forEach(btn => {
  btn.addEventListener('click', () => {
    filterBtns.forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    filterGallery(btn.getAttribute('data-filter'));
  });
});


/* ============================================================
   6. LIGHTBOX
   ============================================================ */
const lightbox       = document.getElementById('lightbox');
const lightboxImg    = document.getElementById('lightboxImg');
const lightboxCat    = document.getElementById('lightboxCat');
const lightboxTitle  = document.getElementById('lightboxTitle');
const lightboxLocTxt = document.getElementById('lightboxLocText');
const lightboxCurrent = document.getElementById('lightboxCurrent');
const lightboxTotal  = document.getElementById('lightboxTotal');
const lightboxClose  = document.getElementById('lightboxClose');
const lightboxPrev   = document.getElementById('lightboxPrev');
const lightboxNext   = document.getElementById('lightboxNext');

let lightboxCards = [];
let lightboxIndex = 0;

// Build array of currently visible gallery cards
function updateLightboxCards() {
  lightboxCards = [...document.querySelectorAll('.gallery-card:not(.hidden)')];
}

// Open lightbox
function openLightbox(card) {
  updateLightboxCards();
  lightboxIndex = lightboxCards.indexOf(card);
  loadLightboxSlide(lightboxIndex);
  lightbox.classList.add('open');
  document.body.style.overflow = 'hidden';
}

// Load a specific slide
function loadLightboxSlide(index) {
  const card     = lightboxCards[index];
  const imgEl    = card.querySelector('img');
  const category = card.getAttribute('data-category');
  const title    = card.getAttribute('data-title');
  const location = card.getAttribute('data-location');

  // High-res version by replacing width param
  lightboxImg.src   = imgEl.src.replace(/w=\d+/, 'w=1200');
  lightboxImg.alt   = imgEl.alt;
  lightboxCat.textContent   = category.charAt(0).toUpperCase() + category.slice(1);
  lightboxTitle.textContent = title;
  lightboxLocTxt.textContent = location;
  lightboxCurrent.textContent = index + 1;
  lightboxTotal.textContent   = lightboxCards.length;
}

// Close lightbox
function closeLightbox() {
  lightbox.classList.remove('open');
  document.body.style.overflow = '';
  setTimeout(() => {
    lightboxImg.src = '';
  }, 350);
}

// Navigate prev/next
function prevSlide() {
  lightboxIndex = (lightboxIndex - 1 + lightboxCards.length) % lightboxCards.length;
  loadLightboxSlide(lightboxIndex);
}
function nextSlide() {
  lightboxIndex = (lightboxIndex + 1) % lightboxCards.length;
  loadLightboxSlide(lightboxIndex);
}

// Attach zoom button click listeners
document.querySelectorAll('.card-zoom').forEach(btn => {
  btn.addEventListener('click', (e) => {
    e.stopPropagation();
    openLightbox(btn.closest('.gallery-card'));
  });
});

// Click card image also opens lightbox
document.querySelectorAll('.card-img-wrap').forEach(wrap => {
  wrap.addEventListener('click', () => {
    openLightbox(wrap.closest('.gallery-card'));
  });
});

lightboxClose.addEventListener('click', closeLightbox);
lightboxPrev.addEventListener('click',  prevSlide);
lightboxNext.addEventListener('click',  nextSlide);

// Click backdrop to close
lightbox.addEventListener('click', (e) => {
  if (e.target === lightbox) closeLightbox();
});

// Keyboard navigation
document.addEventListener('keydown', (e) => {
  if (!lightbox.classList.contains('open')) return;
  if (e.key === 'Escape')       closeLightbox();
  if (e.key === 'ArrowLeft')    prevSlide();
  if (e.key === 'ArrowRight')   nextSlide();
});

// Touch swipe in lightbox
let touchStartX = 0;
lightbox.addEventListener('touchstart', (e) => {
  touchStartX = e.changedTouches[0].clientX;
}, { passive: true });
lightbox.addEventListener('touchend', (e) => {
  const deltaX = e.changedTouches[0].clientX - touchStartX;
  if (Math.abs(deltaX) > 50) {
    if (deltaX < 0) nextSlide();
    else            prevSlide();
  }
});


/* ============================================================
   7. SMOOTH SCROLL — for anchor links
   ============================================================ */
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
  anchor.addEventListener('click', (e) => {
    const target = document.querySelector(anchor.getAttribute('href'));
    if (target) {
      e.preventDefault();
      const offset = navbar.offsetHeight + 16;
      window.scrollTo({
        top: target.getBoundingClientRect().top + window.scrollY - offset,
        behavior: 'smooth'
      });
    }
  });
});


/* ============================================================
   8. GALLERY CARD STAGGER — Initial page load
   ============================================================ */
window.addEventListener('load', () => {
  updateLightboxCards();

  // Initial stagger entrance for gallery cards
  const cards = document.querySelectorAll('.gallery-card');
  cards.forEach((card, i) => {
    card.style.opacity   = '0';
    card.style.transform = 'translateY(24px)';
    card.style.transition = `opacity 0.6s ease ${i * 0.06}s, transform 0.6s ease ${i * 0.06}s`;
  });

  // Trigger after a short delay
  setTimeout(() => {
    cards.forEach(card => {
      if (!card.classList.contains('hidden')) {
        card.style.opacity   = '1';
        card.style.transform = 'translateY(0)';
      }
    });
  }, 300);
});


/* ============================================================
   9. ACTIVE NAV LINK — highlight based on scroll position
   ============================================================ */
const sections  = document.querySelectorAll('section[id], footer[id]');
const navAnchors = document.querySelectorAll('.nav-links a');

const sectionObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      const id = entry.target.getAttribute('id');
      navAnchors.forEach(a => {
        a.style.color = a.getAttribute('href') === `#${id}`
          ? 'var(--white)'
          : '';
      });
    }
  });
}, { threshold: 0.4 });

sections.forEach(sec => sectionObserver.observe(sec));
