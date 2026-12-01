/**
 * Interactions Module — idea.mp4 Preloader, Crosshair Radar Tracking,
 * Scroll Parallax & Contrast Header, Spotlights, Magnetic Physics,
 * Filter Tabs, Skills Tracing, Build Notes, Contact Form & Liquid Chrome Sculpture
 */

import { renderProjects, renderSkillLinkedProjects } from './render.js';

let activeSkillFilter = null;

/**
 * Precision Crosshair Preloader (idea.mp4 00:09 - 00:10)
 */
export function initPreloader() {
  const curtain = document.getElementById('preloader-curtain');
  const counter = document.getElementById('preloader-counter');
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (!curtain || reduceMotion) {
    document.body.classList.remove('preloader-active');
    document.body.classList.add('is-ready');
    if (curtain) curtain.remove();
    return;
  }

  let progress = 0;
  const duration = 760;
  const start = performance.now();

  function tick(now) {
    const elapsed = now - start;
    const t = Math.min(1, elapsed / duration);
    const eased = 1 - Math.pow(1 - t, 3);
    progress = Math.round(eased * 100);
    if (counter) {
      counter.textContent = `[${String(progress).padStart(2, '0')}%]`;
    }

    if (t < 1) {
      requestAnimationFrame(tick);
    } else {
      setTimeout(() => {
        curtain.classList.add('is-done');
        document.body.classList.remove('preloader-active');
        document.body.classList.add('is-ready');
        setTimeout(() => {
          curtain.remove();
        }, 820);
      }, 110);
    }
  }

  requestAnimationFrame(tick);
}

/**
 * Cursor-tracking subtle parallax on Hero Precision Radar HUD
 */
function initHeroRadarTracking() {
  const hero = document.getElementById('hero');
  const radar = document.getElementById('hero-radar-layer');
  if (
    !hero ||
    !radar ||
    window.matchMedia('(prefers-reduced-motion: reduce)').matches ||
    window.matchMedia('(hover: none)').matches
  ) {
    return;
  }

  let rafId = null;
  let dx = 0;
  let dy = 0;

  hero.addEventListener(
    'mousemove',
    (e) => {
      const rect = hero.getBoundingClientRect();
      dx = ((e.clientX - rect.left) / Math.max(1, rect.width) - 0.5) * 26;
      dy = ((e.clientY - rect.top) / Math.max(1, rect.height) - 0.5) * 18;
      if (!rafId) {
        rafId = requestAnimationFrame(() => {
          rafId = null;
          radar.style.transform = `translate3d(${dx.toFixed(1)}px, ${dy.toFixed(1)}px, 0)`;
        });
      }
    },
    { passive: true }
  );

  hero.addEventListener('mouseleave', () => {
    radar.style.transform = 'translate3d(0px, 0px, 0)';
  });
}

/**
 * Cursor-tracking radial hover spotlight on each project index row
 */
export function bindRowSpotlights() {
  if (window.matchMedia('(hover: none)').matches) return;
  const rows = document.querySelectorAll('.project-index-row');
  rows.forEach((row) => {
    let rect = null;
    let pendingX = 0;
    let pendingY = 0;
    let rafId = null;

    row.addEventListener('mouseenter', () => {
      rect = row.getBoundingClientRect();
    });
    row.addEventListener(
      'mousemove',
      (e) => {
        if (!rect) rect = row.getBoundingClientRect();
        pendingX = e.clientX - rect.left;
        pendingY = e.clientY - rect.top;
        if (!rafId) {
          rafId = requestAnimationFrame(() => {
            rafId = null;
            row.style.setProperty('--mouse-x', `${pendingX}px`);
            row.style.setProperty('--mouse-y', `${pendingY}px`);
          });
        }
      },
      { passive: true }
    );
    row.addEventListener('mouseleave', () => {
      rect = null;
    });
  });
}

/**
 * Position the animated sliding pill behind the active project filter tab
 */
export function positionFilterPill(activeTab) {
  const pill = document.getElementById('filter-active-pill');
  const container = document.getElementById('project-filters');
  if (!pill || !container || !activeTab) return;

  const cRect = container.getBoundingClientRect();
  const tRect = activeTab.getBoundingClientRect();
  pill.style.width = `${tRect.width}px`;
  pill.style.height = `${tRect.height}px`;
  pill.style.left = `${tRect.left - cRect.left}px`;
  pill.style.top = `${tRect.top - cRect.top}px`;
}

function initMagneticButtons() {
  if (
    window.matchMedia('(prefers-reduced-motion: reduce)').matches ||
    window.matchMedia('(hover: none)').matches
  ) {
    return;
  }

  const magneticEls = document.querySelectorAll('[data-magnetic]');
  magneticEls.forEach((el) => {
    let rect = null;
    let pendingDx = 0;
    let pendingDy = 0;
    let rafId = null;

    el.addEventListener('mouseenter', () => {
      rect = el.getBoundingClientRect();
    });
    el.addEventListener(
      'mousemove',
      (e) => {
        if (!rect) rect = el.getBoundingClientRect();
        pendingDx = e.clientX - (rect.left + rect.width / 2);
        pendingDy = e.clientY - (rect.top + rect.height / 2);
        if (!rafId) {
          rafId = requestAnimationFrame(() => {
            rafId = null;
            el.style.transform = `translate(${(pendingDx * 0.18).toFixed(1)}px, ${(pendingDy * 0.22).toFixed(1)}px)`;
          });
        }
      },
      { passive: true }
    );
    el.addEventListener('mouseleave', () => {
      rect = null;
      if (rafId) {
        cancelAnimationFrame(rafId);
        rafId = null;
      }
      el.style.transform = 'translate(0px, 0px)';
    });
  });
}

function initCursorAmbientGlow() {
  const glow = document.getElementById('cursor-ambient-glow');
  if (
    !glow ||
    window.matchMedia('(prefers-reduced-motion: reduce)').matches ||
    window.matchMedia('(hover: none)').matches
  ) {
    return;
  }

  let targetX = window.innerWidth * 0.5;
  let targetY = window.innerHeight * 0.35;
  let currentX = targetX;
  let currentY = targetY;
  let hw = glow.offsetWidth / 2 || 240;
  let hh = glow.offsetHeight / 2 || 240;
  let visible = false;
  let rafId = null;

  function tickGlow() {
    rafId = null;
    const dx = targetX - currentX;
    const dy = targetY - currentY;
    currentX += dx * 0.14;
    currentY += dy * 0.14;
    glow.style.transform = `translate3d(${(currentX - hw).toFixed(1)}px, ${(currentY - hh).toFixed(1)}px, 0)`;
    if (visible && (Math.abs(dx) > 0.3 || Math.abs(dy) > 0.3)) {
      rafId = requestAnimationFrame(tickGlow);
    }
  }

  window.addEventListener(
    'resize',
    () => {
      hw = glow.offsetWidth / 2 || 240;
      hh = glow.offsetHeight / 2 || 240;
    },
    { passive: true }
  );

  window.addEventListener(
    'mousemove',
    (e) => {
      targetX = e.clientX;
      targetY = e.clientY;
      if (!visible) {
        visible = true;
        glow.style.opacity = '1';
      }
      if (!rafId) rafId = requestAnimationFrame(tickGlow);
    },
    { passive: true }
  );

  document.addEventListener('mouseleave', () => {
    visible = false;
    glow.style.opacity = '0';
  });
}

/**
 * Scroll Mechanics: Progress Bar, Header Light/Dark Contrast, Active Nav Pill & Parallax
 */
function initScrollMechanics() {
  const progressBar = document.getElementById('scroll-progress-bar');
  const siteHeader = document.getElementById('site-header');
  const navPill = document.getElementById('nav-active-pill');
  const desktopNav = document.getElementById('desktop-nav');
  const navLinks = document.querySelectorAll('.nav-link');
  const mobileLinks = document.querySelectorAll('.mobile-nav-link[data-nav-target]');
  const aboutSection = document.getElementById('about');
  const sectionIds = ['hero', 'about', 'work', 'services', 'contact'];
  const parallaxEls = Array.from(document.querySelectorAll('.parallax-el'));
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  let activeId = 'hero';
  let locked = false;
  let lockTimer = null;
  let ticking = false;

  function placePill() {
    if (!navPill || !desktopNav) return;
    const link = activeId ? desktopNav.querySelector(`[data-nav-target="${activeId}"]`) : null;
    const nRect = desktopNav.getBoundingClientRect();
    if (!link || nRect.width === 0) {
      navPill.style.opacity = '0';
      return;
    }
    const lRect = link.getBoundingClientRect();
    navPill.style.opacity = '1';
    navPill.style.width = `${lRect.width}px`;
    navPill.style.height = `${lRect.height}px`;
    navPill.style.top = `${lRect.top - nRect.top}px`;
    navPill.style.left = `${lRect.left - nRect.left}px`;
  }

  function setActive(id) {
    activeId = id;
    navLinks.forEach((l) => l.classList.toggle('is-active', l.dataset.navTarget === id));
    mobileLinks.forEach((l) => l.classList.toggle('is-active', l.dataset.navTarget === id));
    placePill();
  }

  function detectSection(scrollY, winH, docMax) {
    if (docMax > 0 && scrollY >= docMax - 12) return 'contact';
    const probeY = scrollY + winH * 0.3;
    let found = 'hero';
    for (const id of sectionIds) {
      const el = document.getElementById(id);
      if (el && el.offsetTop <= probeY) {
        found = id;
      }
    }
    return found;
  }

  function updateScrollUI() {
    const y = window.scrollY || document.documentElement.scrollTop;
    const winH = window.innerHeight;
    const docMax = Math.max(0, document.documentElement.scrollHeight - winH);
    const ratio = docMax > 0 ? Math.min(1, Math.max(0, y / docMax)) : 0;

    if (progressBar) {
      progressBar.style.transform = `scaleX(${ratio.toFixed(4)})`;
    }

    if (siteHeader) {
      siteHeader.classList.toggle('is-scrolled', y > 24);
      if (aboutSection) {
        const aRect = aboutSection.getBoundingClientRect();
        const headerH = siteHeader.offsetHeight || 64;
        const overLight = aRect.top <= headerH * 0.7 && aRect.bottom >= headerH * 0.5;
        siteHeader.classList.toggle('is-over-light', overLight);
      }
    }

    if (!locked) {
      const nextId = detectSection(y, winH, docMax);
      if (nextId !== activeId) {
        setActive(nextId);
      }
    }

    if (!reduceMotion && parallaxEls.length > 0) {
      for (const el of parallaxEls) {
        const speed = parseFloat(el.dataset.parallax || '0');
        const rect = el.getBoundingClientRect();
        const centerOffset = rect.top + rect.height / 2 - winH / 2;
        const offset = Math.max(-42, Math.min(42, centerOffset * speed));
        el.style.transform = `translate3d(0, ${offset.toFixed(1)}px, 0)`;
      }
    }
  }

  window.addEventListener(
    'scroll',
    () => {
      if (locked) {
        clearTimeout(lockTimer);
        lockTimer = setTimeout(() => {
          locked = false;
          updateScrollUI();
        }, 160);
      }
      if (!ticking) {
        ticking = true;
        requestAnimationFrame(() => {
          ticking = false;
          updateScrollUI();
        });
      }
    },
    { passive: true }
  );

  // Smooth anchor scrolling
  document.addEventListener('click', (e) => {
    const link = e.target.closest('a[href^="#"]');
    if (!link) return;
    const id = link.getAttribute('href').slice(1);
    const target = document.getElementById(id);
    if (!target) return;

    e.preventDefault();
    locked = true;
    clearTimeout(lockTimer);
    lockTimer = setTimeout(() => {
      locked = false;
      updateScrollUI();
    }, 850);

    if (sectionIds.includes(id)) {
      setActive(id);
    }

    const headerOffset = siteHeader ? siteHeader.offsetHeight : 64;
    const targetTop = id === 'hero' ? 0 : Math.max(0, target.offsetTop - headerOffset + 4);
    window.scrollTo({ top: targetTop, behavior: reduceMotion ? 'auto' : 'smooth' });
  });

  window.addEventListener(
    'resize',
    () => {
      placePill();
      updateScrollUI();
      const activeFilter = document.querySelector('.filter-tab[aria-selected="true"]');
      if (activeFilter) positionFilterPill(activeFilter);
    },
    { passive: true }
  );

  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(() => {
      placePill();
      updateScrollUI();
      const activeFilter = document.querySelector('.filter-tab[aria-selected="true"]');
      if (activeFilter) positionFilterPill(activeFilter);
    });
  }

  setActive('hero');
  updateScrollUI();
}

/**
 * Scroll-Triggered Reveal Observer for .reveal-item
 */
function initRevealObserver() {
  const items = document.querySelectorAll('.reveal-item');
  if (items.length === 0) return;

  if (!('IntersectionObserver' in window) || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    items.forEach((el) => el.classList.add('is-revealed'));
    return;
  }

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-revealed');
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.08, rootMargin: '0px 0px -6% 0px' }
  );

  items.forEach((el) => observer.observe(el));
}

function initMobileMenu() {
  const btn = document.getElementById('mobile-menu-btn');
  const menu = document.getElementById('mobile-menu');
  const openIcon = document.getElementById('menu-open-icon');
  const closeIcon = document.getElementById('menu-close-icon');
  if (!btn || !menu) return;

  function closeMenu() {
    menu.classList.add('hidden');
    btn.setAttribute('aria-expanded', 'false');
    if (openIcon) openIcon.classList.remove('hidden');
    if (closeIcon) closeIcon.classList.add('hidden');
  }

  function toggleMenu() {
    const isHidden = menu.classList.contains('hidden');
    if (isHidden) {
      menu.classList.remove('hidden');
      btn.setAttribute('aria-expanded', 'true');
      if (openIcon) openIcon.classList.add('hidden');
      if (closeIcon) closeIcon.classList.remove('hidden');
    } else {
      closeMenu();
    }
  }

  btn.addEventListener('click', toggleMenu);
  menu.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', closeMenu);
  });

  document.addEventListener('click', (e) => {
    if (!menu.classList.contains('hidden') && !menu.contains(e.target) && !btn.contains(e.target)) {
      closeMenu();
    }
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !menu.classList.contains('hidden')) {
      closeMenu();
      btn.focus({ preventScroll: true });
    }
  });
}

function selectSkill(skillName) {
  const drawer = document.getElementById('skill-linked-drawer');
  const pills = document.querySelectorAll('.skill-pill');

  if (activeSkillFilter === skillName) {
    clearSelectedSkill();
    return;
  }

  activeSkillFilter = skillName;
  pills.forEach((pill) => {
    const match = pill.getAttribute('data-skill') === skillName;
    pill.classList.toggle('is-selected', match);
    pill.classList.toggle('skill-pill-active', match);
  });

  renderSkillLinkedProjects(skillName);
  if (drawer) drawer.classList.add('open');
}

function clearSelectedSkill() {
  activeSkillFilter = null;
  const drawer = document.getElementById('skill-linked-drawer');
  document.querySelectorAll('.skill-pill').forEach((pill) => {
    pill.classList.remove('is-selected', 'skill-pill-active');
  });
  if (drawer) drawer.classList.remove('open');
}

function toggleNote(idx) {
  const body = document.getElementById(`note-body-${idx}`);
  const chevron = document.getElementById(`note-chevron-${idx}`);
  if (!body || !chevron) return;

  const isOpen = body.classList.contains('open');
  const trigger = body.previousElementSibling;

  body.classList.toggle('open', !isOpen);
  chevron.classList.toggle('is-open', !isOpen);
  const noteItem = body.closest('.note-item');
  if (noteItem) noteItem.classList.toggle('is-open', !isOpen);
  if (trigger) {
    trigger.setAttribute('aria-expanded', String(!isOpen));
  }
}

/**
 * Contact Form Handler (Validation + Toast + Mailto Draft)
 */
function initContactForm(onCopyText) {
  const form = document.getElementById('contact-form');
  const statusEl = document.getElementById('contact-form-status');
  if (!form) return;

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const data = new FormData(form);
    const name = String(data.get('name') || '').trim();
    const email = String(data.get('email') || '').trim();
    const project = String(data.get('project') || '').trim();
    const scope = String(data.get('scope') || '').trim();
    const details = String(data.get('details') || '').trim();

    if (!name || !email || !project || !details) {
      if (statusEl) statusEl.textContent = 'Please complete all required fields (*)';
      return;
    }

    const summaryText = `Project Inquiry: ${project} (${scope}) from ${name} <${email}>\n\n${details}`;
    if (onCopyText) {
      onCopyText(summaryText, 'Inquiry copied & ready to email');
    }
    if (statusEl) {
      statusEl.textContent = `Prepared for ${name} — opening mail client...`;
    }

    const subject = encodeURIComponent(`[Portfolio Inquiry] ${project} — ${name}`);
    const body = encodeURIComponent(`From: ${name} (${email})\nScope: ${scope}\n\n${details}`);
    window.location.href = `mailto:josh.corpuz@ciit.edu.ph?subject=${subject}&body=${body}`;
    form.reset();
  });
}

/**
 * Interactive Liquid Purple-Chrome Metaball/Ribbon Sculpture (Inside Crosshair Stage)
 */
function initLiquidChromeSculpture() {
  const container = document.getElementById('chrome-sculpture-container');
  const canvas = document.getElementById('chrome-sculpture-canvas');
  if (!container || !canvas) return;

  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const isCoarse = window.matchMedia('(pointer: coarse)').matches;
  const slices = isCoarse ? 22 : 40;
  let containerWidth = 0;
  let containerHeight = 0;
  let canvasWidth = 0;
  let canvasHeight = 0;
  let containerRect = null;
  let canvasRect = null;
  let dpr = Math.min(window.devicePixelRatio || 1, isCoarse ? 1 : 1.5);
  let inViewport = true;
  let rafId = null;

  const GRAD_BUCKETS = 13;
  const SPRITE_SIZE = 64;
  const SPRITE_HALF = SPRITE_SIZE / 2;
  const SPRITE_R = SPRITE_HALF - 1;
  const discSprites = Array.from({ length: GRAD_BUCKETS }, (_, b) => {
    const off = document.createElement('canvas');
    off.width = SPRITE_SIZE;
    off.height = SPRITE_SIZE;
    const octx = off.getContext('2d');
    const specPos = 0.2 + (b / (GRAD_BUCKETS - 1)) * 0.6;
    const g = octx.createLinearGradient(0, 0, SPRITE_SIZE, SPRITE_SIZE);
    g.addColorStop(0, '#1e0e3a');
    g.addColorStop(Math.max(0.05, specPos - 0.22), '#5b21b6');
    g.addColorStop(Math.max(0.08, specPos - 0.1), '#c084fc');
    g.addColorStop(Math.max(0.1, specPos - 0.045), '#f5e8ff');
    g.addColorStop(specPos, '#ffffff');
    g.addColorStop(Math.min(0.92, specPos + 0.065), '#f3e8ff');
    g.addColorStop(Math.min(0.95, specPos + 0.14), '#a855f7');
    g.addColorStop(Math.min(0.98, specPos + 0.26), '#4c1d95');
    g.addColorStop(1, '#241245');
    octx.fillStyle = g;
    octx.beginPath();
    octx.arc(SPRITE_HALF, SPRITE_HALF, SPRITE_R, 0, Math.PI * 2);
    octx.fill();
    if (!isCoarse) {
      octx.strokeStyle = 'rgba(255, 255, 255, 0.55)';
      octx.lineWidth = 1.3;
      octx.stroke();
    }
    return off;
  });

  const BLOOM_SIZE = 128;
  const BLOOM_HALF = BLOOM_SIZE / 2;
  const bloomSprite = document.createElement('canvas');
  bloomSprite.width = BLOOM_SIZE;
  bloomSprite.height = BLOOM_SIZE;
  const bctx = bloomSprite.getContext('2d');
  const bg = bctx.createRadialGradient(BLOOM_HALF, BLOOM_HALF, 4, BLOOM_HALF, BLOOM_HALF, BLOOM_HALF);
  bg.addColorStop(0, 'rgba(243, 232, 255, 0.45)');
  bg.addColorStop(0.45, 'rgba(192, 132, 252, 0.24)');
  bg.addColorStop(1, 'rgba(20, 7, 40, 0)');
  bctx.fillStyle = bg;
  bctx.fillRect(0, 0, BLOOM_SIZE, BLOOM_SIZE);

  const pointer = {
    x: 0.25,
    y: -0.25,
    targetX: 0.25,
    targetY: -0.25,
    lastClientX: null,
    lastClientY: null,
    velocity: 0,
  };

  const ripples = [];

  function refreshRects() {
    containerRect = container.getBoundingClientRect();
    canvasRect = canvas.getBoundingClientRect();
  }

  function resizeCanvas() {
    refreshRects();
    containerWidth = Math.max(1, containerRect.width);
    containerHeight = Math.max(1, containerRect.height);
    canvasWidth = Math.max(1, canvasRect.width);
    canvasHeight = Math.max(1, canvasRect.height);
    dpr = Math.min(window.devicePixelRatio || 1, isCoarse ? 1 : 1.5);
    canvas.width = Math.floor(canvasWidth * dpr);
    canvas.height = Math.floor(canvasHeight * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function updatePointer(clientX, clientY) {
    if (!containerRect) refreshRects();
    const nx = ((clientX - containerRect.left) / Math.max(1, containerRect.width)) * 2 - 1;
    const ny = ((clientY - containerRect.top) / Math.max(1, containerRect.height)) * 2 - 1;
    pointer.targetX = Math.max(-1, Math.min(1, nx));
    pointer.targetY = Math.max(-1, Math.min(1, ny));

    if (pointer.lastClientX !== null && pointer.lastClientY !== null) {
      const speed = Math.min(36, Math.hypot(clientX - pointer.lastClientX, clientY - pointer.lastClientY));
      pointer.velocity = Math.min(1.6, pointer.velocity + speed * 0.025);
    }
    pointer.lastClientX = clientX;
    pointer.lastClientY = clientY;
  }

  function spawnShockwave(clientX, clientY) {
    if (!canvasRect) refreshRects();
    ripples.push({
      x: clientX - canvasRect.left,
      y: clientY - canvasRect.top,
      radius: 10,
      maxRadius: Math.min(canvasWidth, canvasHeight) * 0.44,
      alpha: 0.95,
    });
    pointer.velocity = Math.min(1.8, pointer.velocity + 0.95);
  }

  container.addEventListener('mousemove', (e) => updatePointer(e.clientX, e.clientY));
  container.addEventListener('mouseleave', () => {
    pointer.targetX = 0.25;
    pointer.targetY = -0.25;
    pointer.lastClientX = null;
    pointer.lastClientY = null;
  });
  container.addEventListener('click', (e) => spawnShockwave(e.clientX, e.clientY));

  window.addEventListener('resize', resizeCanvas, { passive: true });
  if ('ResizeObserver' in window) {
    new ResizeObserver(() => resizeCanvas()).observe(container);
  }
  resizeCanvas();

  let time = 0;
  function animate() {
    rafId = null;
    if (!inViewport || document.hidden || document.body.classList.contains('modal-open')) return;

    if (!prefersReducedMotion) {
      time += 0.012 + pointer.velocity * 0.012;
    }
    pointer.x += (pointer.targetX - pointer.x) * 0.09;
    pointer.y += (pointer.targetY - pointer.y) * 0.09;
    pointer.velocity *= 0.93;

    ctx.clearRect(0, 0, canvasWidth, canvasHeight);

    const cx = canvasWidth * 0.5 + pointer.x * 12;
    const cy = canvasHeight * 0.5 + pointer.y * 12;
    const scale = Math.min(containerWidth, containerHeight) * 0.28;
    const bloomR = Math.min(canvasWidth * 0.45, scale * (1.42 + pointer.velocity * 0.14));

    ctx.globalAlpha = Math.min(1, 0.78 + pointer.velocity * 0.22);
    ctx.drawImage(bloomSprite, cx + pointer.x * 14 - bloomR, cy + pointer.y * 14 - bloomR, bloomR * 2, bloomR * 2);
    ctx.globalAlpha = 1;

    let rippleDeform = 0;
    for (let r = ripples.length - 1; r >= 0; r--) {
      const rip = ripples[r];
      rip.radius += 7.5;
      rip.alpha *= 0.945;
      rippleDeform += rip.alpha * Math.sin(rip.radius * 0.06);
      if (rip.radius >= rip.maxRadius || rip.alpha < 0.02) ripples.splice(r, 1);
    }

    for (let i = 0; i < slices; i++) {
      const u = (i / slices) * Math.PI * 2;
      const phase = u + time * 0.52;
      const velStretch = 1 + pointer.velocity * 0.14 + rippleDeform * 0.08;

      const px = cx + Math.cos(phase) * scale * 0.78 * velStretch + Math.sin(phase * 2.0 - time * 0.7) * scale * 0.25;
      const py = cy + Math.sin(phase) * scale * 0.66 + Math.cos(phase * 3.0 + time * 0.5) * scale * 0.16;

      const nextPhase = phase + 0.06;
      const nx = cx + Math.cos(nextPhase) * scale * 0.78 * velStretch + Math.sin(nextPhase * 2.0 - time * 0.7) * scale * 0.25;
      const ny = cy + Math.sin(nextPhase) * scale * 0.66 + Math.cos(nextPhase * 3.0 + time * 0.5) * scale * 0.16;

      const angle = Math.atan2(ny - py, nx - px) + Math.sin(phase * 2.0 + time) * 0.56;
      const ribbonWidth = scale * (0.42 + 0.18 * Math.sin(phase * 3.0 - time * 0.8) + pointer.velocity * 0.06);
      const ribbonThickness = scale * ((isCoarse ? 0.16 : 0.14) + Math.abs(rippleDeform) * 0.025);

      const lightOffset = pointer.x * ribbonWidth * 0.48 + Math.sin(phase * 2 + pointer.y * 2) * ribbonWidth * 0.22;
      const specPos = Math.max(0.2, Math.min(0.8, 0.5 + lightOffset / (ribbonWidth * 2.2)));
      const bucket = Math.min(GRAD_BUCKETS - 1, Math.max(0, Math.round(((specPos - 0.2) / 0.6) * (GRAD_BUCKETS - 1))));

      ctx.save();
      ctx.translate(px, py);
      ctx.rotate(angle);
      ctx.drawImage(discSprites[bucket], -ribbonWidth, -ribbonThickness, ribbonWidth * 2, ribbonThickness * 2);
      ctx.restore();
    }

    ripples.forEach((rip) => {
      ctx.save();
      ctx.beginPath();
      ctx.arc(rip.x, rip.y, rip.radius, 0, Math.PI * 2);
      ctx.strokeStyle = `rgba(243, 232, 255, ${rip.alpha * 0.8})`;
      ctx.lineWidth = 1.8;
      ctx.stroke();
      ctx.restore();
    });

    if (!prefersReducedMotion && inViewport && !document.hidden && !document.body.classList.contains('modal-open')) {
      rafId = requestAnimationFrame(animate);
    }
  }

  function startSculpture() {
    if (!rafId && !prefersReducedMotion && inViewport && !document.hidden && !document.body.classList.contains('modal-open')) {
      rafId = requestAnimationFrame(animate);
    }
  }

  if ('IntersectionObserver' in window) {
    new IntersectionObserver(
      (entries) => {
        inViewport = entries[0] ? entries[0].isIntersecting : true;
        if (inViewport) startSculpture();
        else if (rafId) {
          cancelAnimationFrame(rafId);
          rafId = null;
        }
      },
      { rootMargin: '120px 0px' }
    ).observe(container);
  }

  animate();
}

export function initInteractions({ onOpenProject, onOpenCv, onCopyText }) {
  initHeroRadarTracking();
  bindRowSpotlights();
  initMagneticButtons();
  initCursorAmbientGlow();
  initLiquidChromeSculpture();
  initScrollMechanics();
  initRevealObserver();
  initMobileMenu();
  initContactForm(onCopyText);

  const initialActiveTab = document.querySelector('.filter-tab[aria-selected="true"]');
  if (initialActiveTab) {
    requestAnimationFrame(() => positionFilterPill(initialActiveTab));
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(() => {
        const currentTab = document.querySelector('.filter-tab[aria-selected="true"]');
        if (currentTab) positionFilterPill(currentTab);
      });
    }
  }

  const filterBar = document.getElementById('project-filters');
  if (filterBar) {
    function applyCategoryFilter(category) {
      let activeTab = null;
      filterBar.querySelectorAll('.filter-tab').forEach((t) => {
        const match = t.getAttribute('data-category') === category;
        t.setAttribute('aria-selected', match ? 'true' : 'false');
        if (match) activeTab = t;
      });
      const selectEl = filterBar.querySelector('#project-filter-select');
      if (selectEl && selectEl.value !== category) {
        selectEl.value = category;
      }

      if (activeTab) positionFilterPill(activeTab);
      renderProjects(category);
      bindRowSpotlights();
    }

    filterBar.addEventListener('click', (e) => {
      const tab = e.target.closest('.filter-tab');
      if (!tab) return;
      applyCategoryFilter(tab.getAttribute('data-category'));
    });

    filterBar.addEventListener('change', (e) => {
      const select = e.target.closest('#project-filter-select');
      if (!select) return;
      applyCategoryFilter(select.value);
    });
  }

  document.addEventListener('click', (e) => {
    const previewTrigger = e.target.closest('[data-open-preview]');
    if (previewTrigger) {
      e.stopPropagation();
      const idx = previewTrigger.getAttribute('data-open-preview');
      if (onOpenProject) onOpenProject(idx, 'preview');
      return;
    }

    const directAnchor = e.target.closest('[data-stop-row] a');
    if (directAnchor) return;

    const projectTrigger = e.target.closest('[data-open-project]');
    if (projectTrigger) {
      const idx = projectTrigger.getAttribute('data-open-project');
      if (onOpenProject) onOpenProject(idx, 'overview');
      return;
    }

    const skillPill = e.target.closest('[data-skill]');
    if (skillPill) {
      selectSkill(skillPill.getAttribute('data-skill'));
      return;
    }

    if (e.target.closest('#clear-skill-btn')) {
      clearSelectedSkill();
      return;
    }

    const noteBtn = e.target.closest('[data-note-toggle]');
    if (noteBtn) {
      toggleNote(noteBtn.getAttribute('data-note-toggle'));
      return;
    }

    if (e.target.closest('[data-open-cv]')) {
      if (onOpenCv) onOpenCv();
      return;
    }

    const copyBtn = e.target.closest('[data-copy-text]');
    if (copyBtn) {
      const value = copyBtn.getAttribute('data-copy-text');
      const label = copyBtn.getAttribute('data-copy-label') || 'Copied to clipboard';
      if (onCopyText) onCopyText(value, label);
    }
  });

  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Enter' && e.key !== ' ') return;
    const previewCard = e.target.closest('[role="button"][data-open-preview]');
    if (previewCard && e.target === previewCard) {
      e.preventDefault();
      if (onOpenProject) onOpenProject(previewCard.getAttribute('data-open-preview'), 'preview');
      return;
    }
    const row = e.target.closest('[role="button"][data-open-project]');
    if (row && e.target === row) {
      e.preventDefault();
      if (onOpenProject) onOpenProject(row.getAttribute('data-open-project'), 'overview');
    }
  });
}
