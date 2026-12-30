/**
 * App Shell — Quiet Print Monograph Chrome & Slide-Over Contents
 */

import { CHAPTERS } from './data/chapters.js';
import { FLASHCARDS } from './data/flashcards.js';
import { renderHomeView } from './views/home.js';
import { renderChapterView } from './views/chapter.js';
import { renderReviewView } from './views/review.js';
import { getDeckSummary } from './utils/storage.js';

const app = document.getElementById('app');
let cleanupView = null;

function brandMark() {
  return `
    <svg width="18" height="18" viewBox="0 0 64 64" fill="none" aria-hidden="true">
      <circle cx="32" cy="32" r="23" stroke="#1a1a1a" stroke-width="3.6"/>
      <ellipse cx="32" cy="32" rx="23" ry="8.5" stroke="#b14a16" stroke-opacity="0.55" stroke-width="2.2"/>
      <line x1="32" y1="32" x2="46" y2="16" stroke="#b14a16" stroke-width="4" stroke-linecap="round"/>
      <circle cx="46" cy="16" r="4" fill="#b14a16"/>
    </svg>
  `;
}

function buildShell() {
  app.innerHTML = `
    <header class="topbar">
      <div class="topbar-inner">
        <a href="#/" class="brand">
          ${brandMark()}
          <span>Quantum Reservoir</span>
        </a>

        <nav class="topbar-nav" aria-label="Primary">
          <a href="#/" class="nav-link" data-nav="home">Home</a>
          <a href="#/review" class="nav-link" data-nav="review">
            Review<span class="nav-count zero" id="nav-due-count"></span>
          </a>
          <button class="menu-trigger" id="btn-contents" aria-label="Open contents">Contents</button>
        </nav>
      </div>
    </header>

    <main id="stage" class="main-stage"></main>

    <footer class="site-footer">
      <div class="footer-inner">
        <span>Quantum Reservoir Computing</span>
        <div class="footer-links">
          ${CHAPTERS.map((c) => `<a href="#/${c.slug}">${c.number}</a>`).join('')}
          <a href="#/review">Review</a>
          <a href="https://eybmits.github.io/">Markus Baumann</a>
        </div>
      </div>
    </footer>

    <div class="drawer-backdrop" id="drawer-bg"></div>
    <aside class="contents-drawer" id="drawer-panel" aria-label="Table of contents">
      <div class="drawer-header">
        <span>Contents</span>
        <button class="btn-quiet" id="btn-close-drawer" aria-label="Close contents">Close</button>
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

        <div class="drawer-section-label" style="margin-top:20px">Index</div>
        <a href="#/" class="drawer-item drawer-link" data-drawer-slug="home"><span class="drawer-num">·</span><span>Overview</span></a>
        <a href="#/review" class="drawer-item drawer-link" data-drawer-slug="review"><span class="drawer-num">·</span><span>Review cards</span></a>
      </div>
    </aside>
  `;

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
    el.textContent = sum.due > 0 ? ` (${sum.due})` : '';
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
    document.title = 'Review Cards — Quantum Reservoir Computing';
    cleanupView = renderReviewView(stage);
  } else if (ch) {
    document.querySelector(`[data-drawer-slug="${ch.slug}"]`)?.classList.add('active');
    document.title = `${ch.title} — Quantum Reservoir Computing`;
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
