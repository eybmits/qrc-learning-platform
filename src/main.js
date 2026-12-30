/**
 * QRC — Minimalist Editorial Book Shell, Theme Toggle & Slide-Over Contents Drawer
 */

import { CHAPTERS } from './data/chapters.js';
import { FLASHCARDS } from './data/flashcards.js';
import { renderHomeView } from './views/home.js';
import { renderChapterView } from './views/chapter.js';
import { renderReviewView } from './views/review.js';
import { getTheme, toggleTheme, getDeckSummary } from './utils/storage.js';

const app = document.getElementById('app');
let cleanupView = null;

function brandMark() {
  return `
    <svg width="16" height="16" viewBox="0 0 64 64" fill="none" aria-hidden="true">
      <circle cx="32" cy="32" r="22" stroke="var(--accent)" stroke-width="4.2"/>
      <ellipse cx="32" cy="32" rx="22" ry="8.5" stroke="var(--sky)" stroke-opacity="0.7" stroke-width="2.5"/>
      <line x1="32" y1="32" x2="46" y2="16" stroke="var(--text-primary)" stroke-width="4" stroke-linecap="round"/>
      <circle cx="46" cy="16" r="4.5" fill="var(--sky)"/>
    </svg>
  `;
}

function themeSvg(theme) {
  return theme === 'dark'
    ? `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/></svg>`
    : `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/></svg>`;
}

function buildShell() {
  app.innerHTML = `
    <header class="topbar">
      <div class="topbar-inner">
        <a href="#/" class="brand">
          <span class="brand-mark">${brandMark()}</span>
          <span>Quantum Reservoir</span>
        </a>

        <div class="topbar-right">
          <a href="#/" class="nav-link" data-nav="home">Home</a>
          <a href="#/review" class="nav-link" data-nav="review">
            <span>Review</span>
            <span class="nav-pill-count zero" id="nav-due-count">0</span>
          </a>
          <button class="icon-btn" id="btn-theme" aria-label="Toggle theme" title="Toggle light or dark mode">
            ${themeSvg(getTheme())}
          </button>
          <button class="icon-btn" id="btn-contents" aria-label="Open contents" title="Contents">
            <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round"><line x1="4" y1="7" x2="20" y2="7"/><line x1="4" y1="12" x2="20" y2="12"/><line x1="4" y1="17" x2="20" y2="17"/></svg>
          </button>
        </div>
      </div>
    </header>

    <main id="stage" class="main-stage"></main>

    <footer class="site-footer">
      <div class="footer-inner">
        <span>Quantum Reservoir Computing — Interactive Book</span>
        <div class="footer-links">
          ${CHAPTERS.map((c) => `<a href="#/${c.slug}">Part ${c.number}</a>`).join('')}
          <a href="#/review">Review</a>
        </div>
      </div>
    </footer>

    <!-- Clean Slide-Over Contents Drawer (Zero Overlap) -->
    <div class="drawer-backdrop" id="drawer-bg"></div>
    <aside class="contents-drawer" id="drawer-panel" aria-label="Table of contents">
      <div class="drawer-header">
        <a href="#/" class="brand drawer-link" style="font-size:1rem">
          <span class="brand-mark">${brandMark()}</span>
          <span>Contents</span>
        </a>
        <button class="icon-btn" id="btn-close-drawer" aria-label="Close contents">
          <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>
        </button>
      </div>
      <div class="drawer-body">
        <div class="drawer-section-label">Chapters</div>
        ${CHAPTERS.map(
          (c) => `
          <a href="#/${c.slug}" class="drawer-item drawer-link" data-drawer-slug="${c.slug}">
            <span class="drawer-num">${c.number}</span>
            <span>${c.title}</span>
          </a>
        `
        ).join('')}

        <div class="drawer-section-label" style="margin-top:1.25rem">Pages</div>
        <a href="#/" class="drawer-item drawer-link" data-drawer-slug="home"><span class="drawer-num">·</span><span>Home</span></a>
        <a href="#/review" class="drawer-item drawer-link" data-drawer-slug="review"><span class="drawer-num">·</span><span>Review cards</span></a>
      </div>
    </aside>
  `;

  const themeBtn = document.getElementById('btn-theme');
  themeBtn.addEventListener('click', () => {
    themeBtn.innerHTML = themeSvg(toggleTheme());
  });

  const panel = document.getElementById('drawer-panel');
  const bg = document.getElementById('drawer-bg');
  const close = () => { panel.classList.remove('open'); bg.classList.remove('open'); };
  document.getElementById('btn-contents').addEventListener('click', () => {
    panel.classList.add('open');
    bg.classList.add('open');
  });
  document.getElementById('btn-close-drawer').addEventListener('click', close);
  bg.addEventListener('click', close);
  panel.querySelectorAll('.drawer-link').forEach((el) => el.addEventListener('click', close));
}

function updateBadge() {
  const sum = getDeckSummary(FLASHCARDS);
  const el = document.getElementById('nav-due-count');
  if (el) {
    el.textContent = String(sum.due);
    el.classList.toggle('zero', sum.due === 0);
  }
}

function renderRoute() {
  if (typeof cleanupView === 'function') {
    cleanupView();
    cleanupView = null;
  }

  const stage = document.getElementById('stage');
  const raw = (window.location.hash || '#/').replace(/^#\/?/, '');
  const [route = '', sub = null] = raw.split('/').filter(Boolean);

  document.querySelectorAll('.nav-link').forEach((l) => l.classList.remove('active'));
  document.querySelectorAll('[data-drawer-slug]').forEach((l) => l.classList.remove('active'));

  const ch = CHAPTERS.find((c) => c.slug === route);
  if (!route) {
    document.querySelector('[data-nav="home"]')?.classList.add('active');
    document.querySelector('[data-drawer-slug="home"]')?.classList.add('active');
    document.title = 'Quantum Reservoir Computing';
    cleanupView = renderHomeView(stage);
  } else if (route === 'review') {
    document.querySelector('[data-nav="review"]')?.classList.add('active');
    document.querySelector('[data-drawer-slug="review"]')?.classList.add('active');
    document.title = 'Review Cards — Quantum Reservoir';
    cleanupView = renderReviewView(stage);
  } else if (ch) {
    document.querySelector(`[data-drawer-slug="${ch.slug}"]`)?.classList.add('active');
    document.title = `${ch.title} — Quantum Reservoir`;
    cleanupView = renderChapterView(stage, ch.slug, sub);
  } else {
    document.querySelector('[data-nav="home"]')?.classList.add('active');
    cleanupView = renderHomeView(stage);
  }

  if (!sub) window.scrollTo({ top: 0, behavior: 'instant' });
  updateBadge();
}

buildShell();
updateBadge();
window.addEventListener('hashchange', renderRoute);
window.addEventListener('qrc:state-changed', updateBadge);
renderRoute();
