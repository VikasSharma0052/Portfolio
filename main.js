import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

/* ============================================================================
   1. UI, Navigation, Auto Theme Adaptation, Hash-Free Scroll & Typing Animation
   ============================================================================ */
const navLinks = document.querySelectorAll('.nav-link');
const drawerLinks = document.querySelectorAll('.drawer-link');
const sections = document.querySelectorAll('.story-section');
const revealEls = document.querySelectorAll('.reveal');
const menuToggleBtn = document.getElementById('menu-toggle');
const drawerCloseBtn = document.getElementById('drawer-close');
const mobileDrawer = document.getElementById('mobile-drawer');

const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

const skillCards = document.querySelectorAll('.skill-card');
const skillsTrack = document.getElementById('skills');
const coverflowCards = document.querySelectorAll('.coverflow-card');
const coverflowDots = document.querySelectorAll('#coverflow-dots .dot');
const carouselTrack = document.querySelector('.projects-carousel-track');
const eduPinTrack = document.getElementById('edu-pin-track');
const eduCard1 = document.getElementById('edu-card-1');
const eduWrap2 = document.getElementById('edu-wrap-2');

// Cache section and track layout metrics to eliminate scroll-time layout thrashing
let cachedSections = [];
let cachedTrackHeights = { skillsMax: 1, carouselMax: 1, eduMax: 1 };

function cacheSectionMetrics() {
  const vh = window.innerHeight;
  cachedSections = Array.from(sections).map((sec) => ({
    el: sec,
    id: sec.id,
    theme: sec.getAttribute('data-theme') || 'dark',
    top: sec.offsetTop,
    height: sec.offsetHeight,
  }));
  cachedTrackHeights.skillsMax = skillsTrack ? Math.max(1, skillsTrack.offsetHeight - vh) : 1;
  cachedTrackHeights.carouselMax = carouselTrack ? Math.max(1, carouselTrack.offsetHeight - vh) : 1;
  cachedTrackHeights.eduMax = eduPinTrack ? Math.max(1, eduPinTrack.offsetHeight - vh) : 1;
}
window.addEventListener('resize', cacheSectionMetrics);
window.addEventListener('load', cacheSectionMetrics);
cacheSectionMetrics();

function setActiveNav(sectionId) {
  navLinks.forEach((link) => {
    link.classList.toggle('active', link.dataset.section === sectionId);
  });
}

// Auto Light / Dark Theme Adaptation on Fixed Navbar + Scroll Spy
function updateNavTheme() {
  const scrollY = window.scrollY;
  const navH = 80;
  let currentSecTheme = 'dark';
  let currentSecId = 'home';

  for (let i = 0; i < cachedSections.length; i++) {
    const sec = cachedSections[i];
    if (scrollY >= sec.top - navH && scrollY < sec.top + sec.height - navH) {
      currentSecTheme = sec.theme;
      currentSecId = sec.id;
      break;
    }
  }

  document.body.setAttribute('data-nav-theme', currentSecTheme);
  if (currentSecId) setActiveNav(currentSecId);
}

window.addEventListener('scroll', updateNavTheme, { passive: true });
updateNavTheme();

// Hash-Free Smooth Navigation for all internal anchor links
document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
  anchor.addEventListener('click', (e) => {
    const href = anchor.getAttribute('href');
    if (!href || href === '#') return;
    const targetEl = document.querySelector(href);
    if (targetEl) {
      e.preventDefault();
      targetEl.scrollIntoView({ behavior: 'smooth' });
      history.replaceState(null, '', window.location.pathname + window.location.search);
      if (mobileDrawer?.classList.contains('open')) closeDrawer();
    }
  });
});

// Reveal animations
if (!prefersReducedMotion) {
  const revealObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          revealObserver.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12, rootMargin: '0px 0px -30px 0px' }
  );
  revealEls.forEach((el) => revealObserver.observe(el));
} else {
  revealEls.forEach((el) => el.classList.add('is-visible'));
}

// Mobile / Drawer menu
function openDrawer() {
  mobileDrawer?.classList.add('open');
  mobileDrawer?.setAttribute('aria-hidden', 'false');
  menuToggleBtn?.setAttribute('aria-expanded', 'true');
}

function closeDrawer() {
  mobileDrawer?.classList.remove('open');
  mobileDrawer?.setAttribute('aria-hidden', 'true');
  menuToggleBtn?.setAttribute('aria-expanded', 'false');
}

menuToggleBtn?.addEventListener('click', openDrawer);
drawerCloseBtn?.addEventListener('click', closeDrawer);
mobileDrawer?.addEventListener('click', (e) => {
  if (e.target === mobileDrawer) closeDrawer();
});
drawerLinks.forEach((link) => {
  link.addEventListener('click', closeDrawer);
});

document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && mobileDrawer?.classList.contains('open')) {
    closeDrawer();
  }
});

// Hero Typewriter Animation: Cycles through 3 exact roles
const typewriterStrings = ['Engineer', 'Python | SQL | PowerBI', 'Data Analyst'];
const typedTextEl = document.getElementById('hero-typed-text');
let strIndex = 0;
let charIndex = 0;
let isDeleting = false;

function typeLoop() {
  if (!typedTextEl) return;
  const currentStr = typewriterStrings[strIndex];

  if (isDeleting) {
    charIndex--;
    typedTextEl.textContent = currentStr.substring(0, charIndex);
  } else {
    charIndex++;
    typedTextEl.textContent = currentStr.substring(0, charIndex);
  }

  let delay = isDeleting ? 45 : 85;

  if (!isDeleting && charIndex === currentStr.length) {
    delay = 1600;
    isDeleting = true;
  } else if (isDeleting && charIndex === 0) {
    isDeleting = false;
    strIndex = (strIndex + 1) % typewriterStrings.length;
    delay = 350;
  }

  setTimeout(typeLoop, delay);
}
typeLoop();

/* ============================================================================
   2. Single Background Video Optimization (Auto-Pause Outside Hero)
   ============================================================================ */
const bgVideo = document.getElementById('bg-video-a');
if (bgVideo) {
  const playPromise = bgVideo.play();
  if (playPromise !== undefined) {
    playPromise.catch(() => {});
  }

  window.addEventListener(
    'scroll',
    () => {
      const isHeroVisible = window.scrollY < window.innerHeight * 1.15;
      if (!isHeroVisible && !bgVideo.paused) {
        bgVideo.pause();
      } else if (isHeroVisible && bgVideo.paused) {
        bgVideo.play().catch(() => {});
      }
    },
    { passive: true }
  );
}

/* ============================================================================
   3. Star Mask & Screen Projection Math (Watermark Concealment)
   ============================================================================ */
const starMaskEl = document.getElementById('star-mask');

function getFrustumHalfSize() {
  const halfH = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) * camera.position.z;
  const halfW = halfH * camera.aspect;
  return { halfW, halfH };
}

function getVideoCoverInfo(px, py) {
  const vw = window.innerWidth;
  const vh = window.innerHeight;
  const srcW = 1920;
  const srcH = 1080;

  const scale = Math.max(vw / srcW, vh / srcH);
  const renderedW = srcW * scale;
  const renderedH = srcH * scale;
  const offsetX = (vw - renderedW) / 2;
  const offsetY = (vh - renderedH) / 2;

  const screenX = offsetX + px * scale;
  const screenY = offsetY + py * scale;

  return { screenX, screenY, scale, vw, vh };
}

function updateStarMaskPosition() {
  if (!starMaskEl) return;
  const { screenX, screenY, scale } = getVideoCoverInfo(1730, 905);
  starMaskEl.style.left = `${screenX}px`;
  starMaskEl.style.top = `${screenY}px`;
  const size = Math.round(95 * scale);
  starMaskEl.style.width = `${size}px`;
  starMaskEl.style.height = `${size}px`;
}

function videoPixelToWorld(px, py) {
  const { screenX, screenY, vw, vh } = getVideoCoverInfo(px, py);

  let clampedX = screenX;
  let clampedY = screenY;
  if (vw < 768) {
    clampedX = Math.min(screenX, vw * 0.8);
    clampedY = Math.min(screenY, vh * 0.86);
  }

  const ndcX = (clampedX / vw) * 2 - 1;
  const ndcY = -(clampedY / vh) * 2 + 1;
  const { halfW, halfH } = getFrustumHalfSize();

  return {
    x: ndcX * halfW,
    y: ndcY * halfH,
    pxToWorldY: (2 * halfH) / vh,
  };
}

function ndcToWorld(ndcX, ndcY) {
  const { halfW, halfH } = getFrustumHalfSize();
  return {
    x: ndcX * halfW,
    y: ndcY * halfH,
  };
}

function easeInOutCubic(t) {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

function lerpAngle(a, b, t) {
  let diff = ((b - a + Math.PI) % (Math.PI * 2)) - Math.PI;
  if (diff < -Math.PI) diff += Math.PI * 2;
  return a + diff * t;
}

/* ============================================================================
   4. Scroll Animations: Skills Peel Deck, 3D Coverflow, Stacking Cards
   ============================================================================ */
let targetCoverflowIdx = 0;
let currentCoverflowIdx = 0;

function updateScrollDrivenComponents() {
  // Batch DOM reads first to eliminate forced synchronous layout thrashing
  const skillsTop = skillsTrack ? skillsTrack.getBoundingClientRect().top : 0;
  const carouselTop = carouselTrack ? carouselTrack.getBoundingClientRect().top : 0;
  const eduTop = eduPinTrack ? eduPinTrack.getBoundingClientRect().top : 0;

  // 1. Skills Fanned Card Deck Peel (Dynamic for 5 Cards)
  if (skillsTrack && skillCards.length > 0) {
    const rawP = THREE.MathUtils.clamp(-skillsTop / cachedTrackHeights.skillsMax, 0, 1);
    const clampedP = THREE.MathUtils.clamp((rawP - 0.05) / 0.90, 0, 1);
    const totalPeels = skillCards.length - 1;
    const exactStep = clampedP * totalPeels;
    const activeIdx = Math.floor(exactStep);

    skillCards.forEach((card, i) => {
      card.style.zIndex = String((skillCards.length - i) * 10);

      if (i < activeIdx) {
        card.style.transform = 'translate3d(-140%, -18%, 0) rotate(-15deg) scale(1)';
        card.style.opacity = '0';
      } else if (i === activeIdx && i < totalPeels) {
        const localP = exactStep - activeIdx;
        const tx = -localP * 135;
        const ty = -localP * 16;
        const rot = -localP * 15;
        const op = Math.max(0, 1 - Math.pow(localP, 1.8));
        card.style.transform = `translate3d(${tx}%, ${ty}%, 0) rotate(${rot}deg) scale(1)`;
        card.style.opacity = String(op);
      } else {
        const depth = i - exactStep;
        const shift = Math.min(Math.max(0, depth), 2) * 6;
        card.style.transform = `translate3d(${shift}px, ${shift}px, 0) rotate(0deg) scale(1)`;
        card.style.opacity = depth <= 1.2 ? '1' : '0';
      }
    });
  }

  // 2. Projects 3D Coverflow Target Calculation
  if (carouselTrack && coverflowCards.length > 0) {
    const rawP = THREE.MathUtils.clamp(-carouselTop / cachedTrackHeights.carouselMax, 0, 1);
    const clampedP = THREE.MathUtils.clamp((rawP - 0.08) / 0.84, 0, 1);
    targetCoverflowIdx = clampedP * (coverflowCards.length - 1);
  }

  // 3. Education Pinned Immediate Card Stack (Card 2 B.Tech slides over Card 1 10th/12th)
  if (eduPinTrack && eduCard1 && eduWrap2) {
    const rawP = THREE.MathUtils.clamp(-eduTop / cachedTrackHeights.eduMax, 0, 1);
    const stackP = easeInOutCubic(THREE.MathUtils.clamp((rawP - 0.12) / 0.72, 0, 1));

    const scale1 = THREE.MathUtils.lerp(1, 0.93, stackP);
    const bright1 = THREE.MathUtils.lerp(1, 0.93, stackP);
    eduCard1.style.transform = `translate3d(0, ${-stackP * 12}px, 0) scale(${scale1.toFixed(3)})`;
    eduCard1.style.filter = `brightness(${bright1.toFixed(3)})`;

    const y2 = THREE.MathUtils.lerp(115, 8, stackP);
    eduWrap2.style.transform = `translate3d(0, ${y2.toFixed(1)}%, 0)`;
    eduWrap2.style.opacity = String(THREE.MathUtils.clamp(stackP * 2.2, 0, 1).toFixed(3));
  }
}

window.addEventListener('scroll', updateScrollDrivenComponents, { passive: true });
updateScrollDrivenComponents();

/* ============================================================================
   5. Interactive Smooth Spring Caret & Formspree Submission with Toast Pop-Up
   ============================================================================ */
const springInputs = document.querySelectorAll('.spring-input');
const resetSpringCarets = [];

springInputs.forEach((input) => {
  const wrap = input.closest('.input-caret-wrap');
  const ruler = wrap?.querySelector('.caret-ruler');
  const caret = wrap?.querySelector('.spring-caret');

  if (!wrap || !ruler || !caret) return;

  function updateCaretPosition() {
    let selStart = input.value.length;
    try {
      if (typeof input.selectionStart === 'number') {
        selStart = input.selectionStart;
      }
    } catch (_) {
      selStart = input.value.length;
    }
    const textBefore = input.value.substring(0, selStart);
    ruler.textContent = textBefore || '';
    const maxOffset = Math.max(0, input.clientWidth - 38);
    const offset = Math.min(Math.max(0, ruler.offsetWidth - input.scrollLeft), maxOffset);
    caret.style.transform = `translate(${offset}px, -50%)`;
  }

  resetSpringCarets.push(() => {
    ruler.textContent = '';
    caret.style.transform = 'translate(0px, -50%)';
  });

  input.addEventListener('focus', () => {
    wrap.classList.add('is-focused');
    updateCaretPosition();
  });

  input.addEventListener('blur', () => {
    wrap.classList.remove('is-focused');
  });

  input.addEventListener('input', updateCaretPosition);
  input.addEventListener('keydown', () => requestAnimationFrame(updateCaretPosition));
  input.addEventListener('click', updateCaretPosition);
  input.addEventListener('keyup', updateCaretPosition);
  input.addEventListener('scroll', updateCaretPosition);
});

// Formspree AJAX Submission + Status Pop-Up
const contactForm = document.getElementById('contact-form');
const formToast = document.getElementById('form-toast');
const formToastTitle = document.getElementById('form-toast-title');
const formToastMsg = document.getElementById('form-toast-msg');
const formToastClose = document.getElementById('form-toast-close');
const formToastIcon = document.getElementById('form-toast-icon');
let toastTimer = null;

function showFormToast(type, title, message) {
  if (!formToast || !formToastTitle || !formToastMsg) return;
  if (toastTimer) clearTimeout(toastTimer);

  formToast.classList.remove('is-success', 'is-error');
  formToast.classList.add(type === 'success' ? 'is-success' : 'is-error', 'is-visible');
  formToast.setAttribute('aria-hidden', 'false');
  formToastTitle.textContent = title;
  formToastMsg.textContent = message;

  if (formToastIcon) {
    formToastIcon.innerHTML =
      type === 'success'
        ? '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>'
        : '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>';
  }

  toastTimer = setTimeout(() => {
    formToast.classList.remove('is-visible');
    formToast.setAttribute('aria-hidden', 'true');
  }, 5000);
}

formToastClose?.addEventListener('click', () => {
  if (toastTimer) clearTimeout(toastTimer);
  formToast?.classList.remove('is-visible');
  formToast?.setAttribute('aria-hidden', 'true');
});

contactForm?.addEventListener('submit', async (e) => {
  e.preventDefault();

  const emailField = contactForm.querySelector('#form-email');
  if (emailField && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailField.value.trim())) {
    emailField.setCustomValidity('Please enter a valid email address.');
    emailField.reportValidity();
    return;
  } else if (emailField) {
    emailField.setCustomValidity('');
  }

  const submitBtn = contactForm.querySelector('.form-submit-btn');
  const submitLabel = submitBtn?.querySelector('span:first-child');
  const originalLabel = submitLabel ? submitLabel.textContent : 'Send Message';

  if (submitBtn) submitBtn.disabled = true;
  if (submitLabel) submitLabel.textContent = 'Sending...';

  try {
    const response = await fetch(contactForm.action || 'https://formspree.io/f/mlgzqqyq', {
      method: 'POST',
      body: new FormData(contactForm),
      headers: { Accept: 'application/json' },
    });

    if (response.ok) {
      showFormToast(
        'success',
        'Message Sent Successfully',
        'Thank you for reaching out! Your message has been sent to Vikas Sharma.'
      );
      contactForm.reset();
      resetSpringCarets.forEach((fn) => fn());
    } else {
      let errorDetail = 'Unable to send your message right now. Please try again.';
      try {
        const payload = await response.json();
        if (payload?.errors?.length) {
          errorDetail = payload.errors.map((err) => err.message).join(', ');
        }
      } catch (_) {}
      showFormToast('error', 'Message Not Sent', errorDetail);
    }
  } catch (_) {
    showFormToast(
      'error',
      'Message Not Sent',
      'Network error occurred. Please check your internet connection and try again.'
    );
  } finally {
    if (submitBtn) submitBtn.disabled = false;
    if (submitLabel) submitLabel.textContent = originalLabel;
  }
});

/* ============================================================================
   6. Extended 7-Section 3D Bee Flight Choreography
   ============================================================================ */
function getFlightKeyframes() {
  const heroPos = videoPixelToWorld(1730, 905);
  const mobScale = window.innerWidth < 640 ? 0.68 : 1.0;

  const pAbout = ndcToWorld(0.36 * 2, 0.22 * 2);
  const pSkills = ndcToWorld(-0.36 * 2, 0.05 * 2);
  const pExp = ndcToWorld(0.34 * 2, -0.08 * 2);
  const pProjects = ndcToWorld(-0.35 * 2, 0.28 * 2);
  const pEdu = ndcToWorld(0.38 * 2, 0.04 * 2);
  const pContact = ndcToWorld(-0.38 * 2, 0.24 * 2);

  return [
    {
      t: 0.0,
      x: heroPos.x,
      y: heroPos.y,
      z: 0,
      yaw: THREE.MathUtils.degToRad(135),
      pitch: THREE.MathUtils.degToRad(8),
      roll: THREE.MathUtils.degToRad(-4),
      scale: 0.85 * mobScale,
    },
    {
      t: 0.16,
      x: pAbout.x,
      y: pAbout.y,
      z: 0.22,
      yaw: THREE.MathUtils.degToRad(45),
      pitch: THREE.MathUtils.degToRad(6),
      roll: THREE.MathUtils.degToRad(5),
      scale: 0.90 * mobScale,
    },
    {
      t: 0.33,
      x: pSkills.x,
      y: pSkills.y,
      z: 0.25,
      yaw: THREE.MathUtils.degToRad(140),
      pitch: THREE.MathUtils.degToRad(6),
      roll: THREE.MathUtils.degToRad(-6),
      scale: 0.95 * mobScale,
    },
    {
      t: 0.50,
      x: pExp.x,
      y: pExp.y,
      z: 0.18,
      yaw: THREE.MathUtils.degToRad(50),
      pitch: THREE.MathUtils.degToRad(5),
      roll: THREE.MathUtils.degToRad(6),
      scale: 0.92 * mobScale,
    },
    {
      t: 0.68,
      x: pProjects.x,
      y: pProjects.y,
      z: 0.24,
      yaw: THREE.MathUtils.degToRad(130),
      pitch: THREE.MathUtils.degToRad(7),
      roll: THREE.MathUtils.degToRad(-5),
      scale: 0.85 * mobScale,
    },
    {
      t: 0.84,
      x: pEdu.x,
      y: pEdu.y,
      z: 0.20,
      yaw: THREE.MathUtils.degToRad(40),
      pitch: THREE.MathUtils.degToRad(5),
      roll: THREE.MathUtils.degToRad(4),
      scale: 0.90 * mobScale,
    },
    {
      t: 1.0,
      x: pContact.x,
      y: pContact.y,
      z: 0.25,
      yaw: THREE.MathUtils.degToRad(125),
      pitch: THREE.MathUtils.degToRad(6),
      roll: THREE.MathUtils.degToRad(0),
      scale: 0.82 * mobScale,
    },
  ];
}

/* ============================================================================
   7. Three.js 3D Bee Engine & 60fps Optimization
   ============================================================================ */
const canvas = document.getElementById('bee-canvas');
const renderer = new THREE.WebGLRenderer({
  canvas,
  alpha: true,
  antialias: true,
  powerPreference: 'high-performance',
});

renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.25));
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.shadowMap.enabled = false;
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.28;

const scene = new THREE.Scene();

const camera = new THREE.PerspectiveCamera(
  40,
  window.innerWidth / window.innerHeight,
  0.1,
  100
);
camera.position.set(0, 0, 5);

window.addEventListener('resize', updateStarMaskPosition);
updateStarMaskPosition();

const pmremGenerator = new THREE.PMREMGenerator(renderer);
const envTexture = pmremGenerator.fromScene(new RoomEnvironment(), 0.04).texture;
scene.environment = envTexture;
scene.environmentIntensity = 0.85;

const ambientLight = new THREE.AmbientLight(0xd8b4fe, 0.45);
scene.add(ambientLight);

const goldenKeyLight = new THREE.DirectionalLight(0xffd580, 2.6);
goldenKeyLight.position.set(3.2, 4.0, 4.5);
scene.add(goldenKeyLight);

const violetRimLight = new THREE.DirectionalLight(0xa855f7, 2.8);
violetRimLight.position.set(-4.0, 2.2, -2.5);
scene.add(violetRimLight);

const nectarUnderLight = new THREE.PointLight(0xfbbf24, 1.4, 10);
nectarUnderLight.position.set(1.5, -1.5, 2.5);
scene.add(nectarUnderLight);

const beeRig = new THREE.Group();
const beeTrickGroup = new THREE.Group();
beeRig.add(beeTrickGroup);
scene.add(beeRig);

const hitboxGeo = new THREE.SphereGeometry(0.65, 8, 8);
const hitboxMat = new THREE.MeshBasicMaterial({ visible: false });
const beeHitbox = new THREE.Mesh(hitboxGeo, hitboxMat);
beeHitbox.name = 'beeHitbox';
beeTrickGroup.add(beeHitbox);

let mixer = null;
let hoverAction = null;
let beeLoaded = false;

const raycaster = new THREE.Raycaster();
const pointerNDC = new THREE.Vector2(0, 0);
let pointerMoved = false;
let isPointerOverBee = false;

let lastScrollY = window.scrollY;
let scrollVelocity = 0;

/* ============================================================================
   8. Randomized Multi-Motion Hover Choreography Controller
   ============================================================================ */
let isPerformingTrick = false;
let currentTrickIndex = -1;
let lastMoveIndex = -1;
let trickElapsed = 0;
let trickDuration = 1.0;

const TRICK_NAMES = [
  '360_barrel_roll',
  '180_pirouette_lookback',
  '360_tornado_yaw',
  'acrobatic_loop_de_loop',
  'figure8_dash_bank',
];

function triggerRandomTrick() {
  if (isPerformingTrick || prefersReducedMotion) return;

  let nextIndex;
  do {
    nextIndex = Math.floor(Math.random() * TRICK_NAMES.length);
  } while (nextIndex === lastMoveIndex && TRICK_NAMES.length > 1);

  lastMoveIndex = nextIndex;
  currentTrickIndex = nextIndex;
  isPerformingTrick = true;
  trickElapsed = 0;

  switch (nextIndex) {
    case 0: trickDuration = 0.95; break;
    case 1: trickDuration = 1.15; break;
    case 2: trickDuration = 0.92; break;
    case 3: trickDuration = 1.10; break;
    case 4: trickDuration = 1.18; break;
    default: trickDuration = 1.0;
  }
}

function updateTrickAnimation(delta) {
  if (!isPerformingTrick) {
    beeTrickGroup.position.set(0, 0, 0);
    beeTrickGroup.rotation.set(0, 0, 0);
    return;
  }

  trickElapsed += delta;
  const progress = Math.min(trickElapsed / trickDuration, 1);
  const eased = easeInOutCubic(progress);

  beeTrickGroup.position.set(0, 0, 0);
  beeTrickGroup.rotation.set(0, 0, 0);

  switch (currentTrickIndex) {
    case 0: {
      beeTrickGroup.rotation.z = eased * Math.PI * 2;
      beeTrickGroup.position.y = Math.sin(progress * Math.PI) * 0.08;
      break;
    }
    case 1: {
      let yawOffset = 0;
      if (progress < 0.4) {
        yawOffset = easeInOutCubic(progress / 0.4) * Math.PI;
      } else if (progress < 0.65) {
        yawOffset = Math.PI;
      } else {
        const snapT = easeInOutCubic((progress - 0.65) / 0.35);
        yawOffset = Math.PI * (1 - snapT);
      }
      beeTrickGroup.rotation.y = yawOffset;
      beeTrickGroup.position.z = Math.sin(progress * Math.PI) * 0.06;
      break;
    }
    case 2: {
      beeTrickGroup.rotation.y = eased * Math.PI * 2;
      beeTrickGroup.position.y = Math.sin(progress * Math.PI) * 0.05;
      break;
    }
    case 3: {
      const angle = eased * Math.PI * 2;
      beeTrickGroup.rotation.x = -angle;
      beeTrickGroup.position.y = (1 - Math.cos(angle)) * 0.12;
      beeTrickGroup.position.z = -Math.sin(angle) * 0.12;
      break;
    }
    case 4: {
      const tAngle = progress * Math.PI * 2;
      const dashX = Math.sin(tAngle) * 0.14;
      const dashY = Math.sin(tAngle * 2) * 0.05;
      const bankRoll = -Math.cos(tAngle) * THREE.MathUtils.degToRad(35);

      beeTrickGroup.position.x = dashX;
      beeTrickGroup.position.y = dashY;
      beeTrickGroup.rotation.z = bankRoll;
      break;
    }
  }

  if (progress >= 1) {
    beeTrickGroup.position.set(0, 0, 0);
    beeTrickGroup.rotation.set(0, 0, 0);
    isPerformingTrick = false;
    trickElapsed = 0;
  }
}

/* ============================================================================
   9. Non-Blocking Async Load of Bee 2 enhanced.glb (Zero First-Paint Delay)
   ============================================================================ */
function loadBeeDataAsync() {
  return new Promise((resolve) => {
    if (window.BEE_GLB_DATA_URI) {
      resolve(window.BEE_GLB_DATA_URI);
      return;
    }
    const script = document.createElement('script');
    script.src = './bee-data.js';
    script.async = true;
    script.onload = () => resolve(window.BEE_GLB_DATA_URI || './Bee%202%20enhanced.glb');
    script.onerror = () => resolve('./Bee%202%20enhanced.glb');
    document.body.appendChild(script);
  });
}

function initBeeModel() {
  loadBeeDataAsync().then((beeModelUrl) => {
    const loader = new GLTFLoader();
    loader.load(
      beeModelUrl,
      async (gltf) => {
        const model = gltf.scene;

        const box = new THREE.Box3().setFromObject(model);
        const size = box.getSize(new THREE.Vector3());
        const center = box.getCenter(new THREE.Vector3());
        const maxDim = Math.max(size.x, size.y, size.z) || 1;
        const normScale = 0.95 / maxDim;

        model.scale.setScalar(normScale);
        model.position.set(
          -center.x * normScale,
          -center.y * normScale,
          -center.z * normScale
        );

        try {
          const parser = gltf.parser;
          const [diffuseTex, , normalTex, occlusionTex] = await Promise.all([
            parser.getDependency('texture', 0).catch(() => null),
            Promise.resolve(null),
            parser.getDependency('texture', 2).catch(() => null),
            parser.getDependency('texture', 3).catch(() => null),
          ]);

          if (diffuseTex) {
            diffuseTex.colorSpace = THREE.SRGBColorSpace;
            diffuseTex.flipY = false;
            diffuseTex.needsUpdate = true;
          }
          if (normalTex) {
            normalTex.flipY = false;
            normalTex.needsUpdate = true;
          }
          if (occlusionTex) {
            occlusionTex.flipY = false;
            occlusionTex.needsUpdate = true;
          }

          const upgradedMaterial = new THREE.MeshStandardMaterial({
            color: 0xffffff,
            map: diffuseTex || null,
            normalMap: normalTex || null,
            aoMap: occlusionTex || null,
            roughness: 0.35,
            metalness: 0.25,
            envMapIntensity: 1.4,
            side: THREE.DoubleSide,
          });
          upgradedMaterial.needsUpdate = true;

          model.traverse((child) => {
            if (child.isMesh) {
              child.material = upgradedMaterial;
            }
          });
        } catch (err) {
          console.warn('Fallback texture loading:', err);
        }

        beeTrickGroup.add(model);

        if (gltf.animations && gltf.animations.length > 0) {
          mixer = new THREE.AnimationMixer(model);
          const hoverClip =
            THREE.AnimationClip.findByName(gltf.animations, '_bee_hover') ||
            gltf.animations[0];
          hoverAction = mixer.clipAction(hoverClip);
          hoverAction.setLoop(THREE.LoopRepeat, Infinity);
          hoverAction.play();
        }

        beeLoaded = true;
      },
      undefined,
      (err) => {
        console.error('Failed to load Bee 2 enhanced.glb:', err);
      }
    );
  });
}

// Start async bee load immediately after first paint frame so hero & video appear instantaneously
requestAnimationFrame(() => initBeeModel());

/* ============================================================================
   10. Pointer Tracking (Throttled Coordinates + Dirty Flag)
   ============================================================================ */
window.addEventListener(
  'pointermove',
  (e) => {
    pointerNDC.x = (e.clientX / window.innerWidth) * 2 - 1;
    pointerNDC.y = -(e.clientY / window.innerHeight) * 2 + 1;
    pointerMoved = true;
  },
  { passive: true }
);

/* ============================================================================
   11. Resize Handler
   ============================================================================ */
window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.25));
  cacheSectionMetrics();
  updateStarMaskPosition();
  updateScrollDrivenComponents();
  updateNavTheme();
});

/* ============================================================================
   12. Render & Choreography Loop (Locked 60fps)
   ============================================================================ */
const clock = new THREE.Clock();

function animate() {
  requestAnimationFrame(animate);

  const delta = Math.min(clock.getDelta(), 0.05);
  const elapsed = clock.getElapsedTime();

  const maxScroll = Math.max(
    1,
    document.documentElement.scrollHeight - window.innerHeight
  );
  const currentScrollY = window.scrollY;
  const scrollProgress = THREE.MathUtils.clamp(currentScrollY / maxScroll, 0, 1);

  const instantVel = Math.abs(currentScrollY - lastScrollY) / Math.max(delta, 0.008);
  lastScrollY = currentScrollY;
  scrollVelocity = THREE.MathUtils.lerp(scrollVelocity, instantVel, 0.12);

  if (beeLoaded) {
    if (pointerMoved) {
      raycaster.setFromCamera(pointerNDC, camera);
      const hits = raycaster.intersectObject(beeHitbox, false);
      const hitNow = hits.length > 0;

      if (hitNow && !isPointerOverBee) {
        document.body.style.cursor = 'pointer';
        if (!isPerformingTrick) {
          triggerRandomTrick();
        }
      } else if (!hitNow && isPointerOverBee) {
        document.body.style.cursor = '';
      }
      isPointerOverBee = hitNow;
      pointerMoved = false;
    }

    const keyframes = getFlightKeyframes();

    let k0 = keyframes[0];
    let k1 = keyframes[keyframes.length - 1];
    for (let i = 0; i < keyframes.length - 1; i++) {
      if (scrollProgress >= keyframes[i].t && scrollProgress <= keyframes[i + 1].t) {
        k0 = keyframes[i];
        k1 = keyframes[i + 1];
        break;
      }
    }

    const segSpan = Math.max(0.0001, k1.t - k0.t);
    const localT = THREE.MathUtils.clamp((scrollProgress - k0.t) / segSpan, 0, 1);
    const easedT = easeInOutCubic(localT);

    let targetX = THREE.MathUtils.lerp(k0.x, k1.x, easedT);
    let targetY = THREE.MathUtils.lerp(k0.y, k1.y, easedT);
    const targetZ = THREE.MathUtils.lerp(k0.z, k1.z, easedT);
    const targetScale = THREE.MathUtils.lerp(k0.scale, k1.scale, easedT);

    let targetYaw = lerpAngle(k0.yaw, k1.yaw, easedT);
    let targetPitch = THREE.MathUtils.lerp(k0.pitch, k1.pitch, easedT);
    let targetRoll = THREE.MathUtils.lerp(k0.roll, k1.roll, easedT);

    const { halfH } = getFrustumHalfSize();
    if (scrollProgress > 0.002 && scrollProgress < 0.998) {
      const diveArc = Math.sin(localT * Math.PI) * -0.16 * halfH * 2;
      targetY += diveArc;
      targetPitch += Math.sin(localT * Math.PI) * THREE.MathUtils.degToRad(10);
      targetRoll += (k1.x - k0.x) * 0.12;
    }

    if (!prefersReducedMotion) {
      const pxToWorldY = (2 * halfH) / window.innerHeight;
      const bobAmplitude = currentScrollY <= 2 ? 6 * pxToWorldY : 9 * pxToWorldY;
      targetY += Math.sin(elapsed * 2.4) * bobAmplitude;
    }

    const followStrength = currentScrollY <= 2 ? 0.08 : 0.15;
    targetYaw += pointerNDC.x * followStrength;
    targetPitch += -pointerNDC.y * followStrength * 0.6;
    targetRoll += -pointerNDC.x * followStrength * 0.4;

    const damp = 1 - Math.exp(-8 * delta);
    beeRig.position.x = THREE.MathUtils.lerp(beeRig.position.x, targetX, damp);
    beeRig.position.y = THREE.MathUtils.lerp(beeRig.position.y, targetY, damp);
    beeRig.position.z = THREE.MathUtils.lerp(beeRig.position.z, targetZ, damp);

    const currentScale = beeRig.scale.x;
    beeRig.scale.setScalar(THREE.MathUtils.lerp(currentScale, targetScale, damp));

    beeRig.rotation.order = 'YXZ';
    beeRig.rotation.y = lerpAngle(beeRig.rotation.y, targetYaw, damp);
    beeRig.rotation.x = THREE.MathUtils.lerp(beeRig.rotation.x, targetPitch, damp);
    beeRig.rotation.z = THREE.MathUtils.lerp(beeRig.rotation.z, targetRoll, damp);

    updateTrickAnimation(delta);

    const isMovingFast = scrollVelocity > 60;
    const desiredTimeScale = isPerformingTrick ? 2.4 : isMovingFast ? 1.85 : 1.15;
    if (mixer) {
      mixer.timeScale = THREE.MathUtils.lerp(mixer.timeScale, desiredTimeScale, 0.1);
      mixer.update(delta);
    }

    const targetGoldenIntensity = isPerformingTrick || isPointerOverBee ? 3.8 : 2.6;
    goldenKeyLight.intensity = THREE.MathUtils.lerp(
      goldenKeyLight.intensity,
      targetGoldenIntensity,
      0.1
    );
  }

  // Smooth, rock-solid coverflow interpolation inside animation loop
  if (coverflowCards.length > 0) {
    if (Math.abs(targetCoverflowIdx - currentCoverflowIdx) < 0.002) {
      currentCoverflowIdx = targetCoverflowIdx;
    } else {
      currentCoverflowIdx = THREE.MathUtils.lerp(currentCoverflowIdx, targetCoverflowIdx, 0.12);
    }

    const activeDot = Math.round(currentCoverflowIdx);
    coverflowDots.forEach((dot, idx) => {
      dot.classList.toggle('active', idx === activeDot);
    });

    const vw = window.innerWidth;
    const xSpread = vw < 480 ? 185 : vw < 768 ? 230 : 310;
    const zDepth = vw < 640 ? 130 : 165;
    coverflowCards.forEach((card, i) => {
      const offset = i - currentCoverflowIdx;
      const absOffset = Math.abs(offset);
      const tx = offset * xSpread;
      const tz = -absOffset * zDepth;
      const ry = THREE.MathUtils.clamp(offset * -36, -48, 48);
      const scale = Math.max(0.78, 1 - absOffset * 0.1);
      const opacity = Math.max(0.25, 1 - absOffset * 0.35);
      const zIndex = Math.round(100 - absOffset * 10);
      card.style.transform = `translate3d(${tx.toFixed(1)}px, 0, ${tz.toFixed(1)}px) rotateY(${ry.toFixed(2)}deg) scale(${scale.toFixed(3)})`;
      card.style.opacity = `${opacity.toFixed(2)}`;
      card.style.zIndex = `${zIndex}`;
    });
  }

  renderer.render(scene, camera);
}

animate();
