/**
 * QRC — Serene Editorial Landing Page
 * Inspired by the original webpage's calm, open aesthetic—upgraded with
 * crisp modern typography, an interactive quantum pond animation, and a clean 01–05 path.
 */

import { CHAPTERS } from '../data/chapters.js';
import { FLASHCARDS } from '../data/flashcards.js';
import { mountHeroCanvas } from '../sim/hero_canvas.js';
import { loadState, getDeckSummary } from '../utils/storage.js';

export function renderHomeView(root) {
  const state = loadState();
  const deck = getDeckSummary(FLASHCARDS);
  const resumeCh = state.lastChapter ? CHAPTERS.find((c) => c.slug === state.lastChapter) : null;
  const startHref = resumeCh ? `#/${resumeCh.slug}` : '#/quantum-primer';
  const startLabel = resumeCh ? `Continue Part ${resumeCh.number}` : 'Start reading';

  root.innerHTML = `
    <section class="hero-editorial">
      <div class="wrap-wide">
        <div class="hero-kicker">Interactive Technical Book</div>
        <h1 class="hero-heading">Introduction to quantum reservoir computing</h1>
        <p class="hero-subtitle">
          Information enters a quantum system, evolves through its natural dynamics, and emerges as features for prediction.
        </p>

        <div class="hero-cta-row">
          <a href="${startHref}" class="btn btn-primary">
            <span>${startLabel}</span>
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14"/><path d="m12 5 7 7-7 7"/></svg>
          </a>
          <a href="#/review" class="btn btn-secondary">
            Review cards${deck.due > 0 ? ` (${deck.due} due)` : ''}
          </a>
        </div>

        <div id="hero-anim-host"></div>
      </div>
    </section>

    <section class="editorial-band">
      <div class="wrap-wide">
        <div class="band-eyebrow">Built to stay with you</div>
        <h2 class="band-title">A calm, visual guide you can actually remember</h2>
        <p class="band-copy">
          Short explanations, interactive animations in every chapter, and spaced-repetition flashcards woven right alongside the ideas—so you build real intuition without drowning in walls of text.
        </p>

        <div class="chapter-list">
          ${CHAPTERS.map((ch) => {
            const pct = state.chapterProgress[ch.slug] || 0;
            return `
              <a href="#/${ch.slug}" class="chapter-row">
                <div class="chapter-row-num">${ch.number}</div>
                <div>
                  <div class="chapter-row-title">${ch.title}</div>
                  <div class="chapter-row-sub">${ch.summary}</div>
                </div>
                <div class="chapter-row-meta">
                  ${ch.recommended ? `<span class="pill-soft teal">${ch.tag}</span>` : `<span class="pill-soft">${ch.tag}</span>`}
                  <span>${ch.readTime}${pct > 15 ? ` · ${pct}% read` : ''}</span>
                </div>
              </a>
            `;
          }).join('')}
        </div>
      </div>
    </section>
  `;

  const cleanup = mountHeroCanvas(root.querySelector('#hero-anim-host'));
  return () => cleanup();
}
