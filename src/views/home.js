/**
 * Home View — Warm Print Editorial Monograph Landing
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
        <div class="hero-kicker">Interactive Book · Five Parts</div>
        <h1 class="hero-heading">Introduction to quantum reservoir computing</h1>
        <p class="hero-subtitle">
          Information enters a quantum system, evolves through its natural dynamics, and emerges as features for prediction.
        </p>

        <div class="hero-cta-row">
          <a href="${startHref}" class="btn btn-primary">
            <span>${startLabel}</span>
            <span aria-hidden="true">→</span>
          </a>
          <a href="#/review" class="btn-link">
            Open review cards${deck.due > 0 ? ` (${deck.due} due)` : ''}
          </a>
        </div>

        <div id="hero-anim-host"></div>
      </div>
    </section>

    <section class="editorial-band">
      <div class="wrap-wide">
        <div class="band-header">
          <div class="band-eyebrow">Built to stay with you</div>
          <div>
            <h2 class="band-title">A quiet, interactive guide you can remember</h2>
            <p class="band-copy">
              Short chapters, live physics figures you can nudge directly on the page, and spaced-repetition cards woven beside the ideas—without walls of text.
            </p>
          </div>
        </div>

        <div class="chapter-list">
          ${CHAPTERS.map((ch) => {
            const pct = state.chapterProgress[ch.slug] || 0;
            return `
              <a href="#/${ch.slug}" class="chapter-row">
                <span class="chapter-row-num">${ch.number}</span>
                <div>
                  <div class="chapter-row-title">${ch.title}</div>
                  <div class="chapter-row-sub">${ch.summary}</div>
                </div>
                <div class="chapter-row-meta">
                  ${ch.recommended ? `<em>Start here</em> · ` : ''}${ch.readTime}${pct > 15 ? ` · ${pct}%` : ''}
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
