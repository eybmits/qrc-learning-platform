/**
 * QRC — Calm, Focused Spaced-Repetition Review View
 */

import { CHAPTERS } from '../data/chapters.js';
import { FLASHCARDS, getCardsByChapter } from '../data/flashcards.js';
import { formatRichText } from '../utils/math.js';
import {
  loadState,
  getDeckSummary,
  unlockCardsBatch,
  computeNextSchedule,
  rateCard,
  resetAllProgress,
} from '../utils/storage.js';

export function renderReviewView(root) {
  let activeCh = 'all';
  let activeTab = 'due'; // due | all | mastered
  let queue = null;
  let qIdx = 0;
  let revealed = false;
  let showExp = false;

  function startSession(cards) {
    if (!cards.length) return;
    unlockCardsBatch(cards.map((c) => c.id));
    queue = [...cards];
    qIdx = 0;
    revealed = false;
    showExp = false;
    render();
  }

  function submitRating(r) {
    const card = queue[qIdx];
    rateCard(card.id, r);
    if (r === 1) queue.push(card);
    qIdx++;
    revealed = false;
    showExp = false;
    if (qIdx >= queue.length) queue = null;
    render();
  }

  function onKey(e) {
    if (!queue) return;
    if (e.code === 'Space' && !revealed) { e.preventDefault(); revealed = true; render(); }
    else if (revealed && ['1', '2', '3', '4'].includes(e.key)) { e.preventDefault(); submitRating(Number(e.key)); }
  }

  function render() {
    const state = loadState();
    const sum = getDeckSummary(FLASHCARDS);
    const now = Date.now();

    if (queue) {
      const card = queue[qIdx];
      const ch = CHAPTERS.find((c) => c.slug === card.chapter);
      const st = state.cards[card.id];
      const s1 = computeNextSchedule(st, 1);
      const s2 = computeNextSchedule(st, 2);
      const s3 = computeNextSchedule(st, 3);
      const s4 = computeNextSchedule(st, 4);

      root.innerHTML = `
        <div class="essay-shell" style="padding-top:2.5rem">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:1.25rem">
            <button class="btn btn-ghost btn-sm" id="r-exit">← Back to deck</button>
            <span class="mono" style="font-size:0.8rem;color:var(--text-muted)">${qIdx + 1} / ${queue.length}</span>
          </div>

          <div class="review-card-box" style="margin:0;padding:1.85rem">
            <div class="review-top">
              <span class="review-label">Part ${ch?.number} · ${ch?.title}</span>
              <span style="font-size:0.75rem;color:var(--text-muted)">${revealed ? 'Keys 1–4' : 'Space to reveal'}</span>
            </div>
            <div class="review-q" style="font-size:1.3rem">${formatRichText(card.q)}</div>

            ${
              !revealed
                ? `<button class="btn btn-primary" id="r-show">Show answer</button>`
                : `
              <div class="review-ans">
                <div>${formatRichText(card.core)}</div>
                ${
                  showExp
                    ? `<div class="review-exp">${formatRichText(card.exp)}</div>`
                    : `<button class="btn btn-ghost btn-sm" style="margin-top:0.5rem;padding-left:0" id="r-exp">+ More detail</button>`
                }
              </div>
              <div class="rate-row">
                <button class="rate-btn again" data-r="1">Again<small>${s1.label}</small></button>
                <button class="rate-btn hard" data-r="2">Hard<small>${s2.label}</small></button>
                <button class="rate-btn good" data-r="3">Good<small>${s3.label}</small></button>
                <button class="rate-btn easy" data-r="4">Easy<small>${s4.label}</small></button>
              </div>
            `
            }
          </div>
        </div>
      `;

      root.querySelector('#r-exit').addEventListener('click', () => { queue = null; render(); });
      root.querySelector('#r-show')?.addEventListener('click', () => { revealed = true; render(); });
      root.querySelector('#r-exp')?.addEventListener('click', () => { showExp = true; render(); });
      root.querySelectorAll('[data-r]').forEach((b) => b.addEventListener('click', () => submitRating(Number(b.dataset.r))));
      return;
    }

    const dueCards = FLASHCARDS.filter((c) => {
      const st = state.cards[c.id];
      return st && st.unlocked && st.dueAt <= now;
    });

    const visible = FLASHCARDS.filter((c) => {
      if (activeCh !== 'all' && c.chapter !== activeCh) return false;
      const st = state.cards[c.id];
      if (activeTab === 'due') return st && st.unlocked && st.dueAt <= now;
      if (activeTab === 'mastered') return st && st.status === 'mastered';
      return true;
    });

    root.innerHTML = `
      <div class="essay-shell" style="max-width:740px">
        <div class="essay-kicker">Spaced Repetition</div>
        <h1 class="essay-title">Review cards</h1>
        <p class="essay-lead" style="margin-bottom:1.4rem">
          ${sum.due} due now · ${sum.unlocked} of ${sum.total} unlocked · ${sum.mastered} mastered · ${sum.reviewedToday} reviewed today
        </p>

        <div class="hero-cta-row" style="margin-bottom:2rem">
          ${
            dueCards.length > 0
              ? `<button class="btn btn-primary" id="btn-start">Start review (${dueCards.length})</button>`
              : `<button class="btn btn-primary" id="btn-practice">Practice 10 cards</button>`
          }
          ${sum.unlocked === 0 ? `<button class="btn btn-secondary" id="btn-unlock-p1">Unlock Part 1 cards</button>` : ''}
          <a href="#/quantum-primer" class="btn btn-ghost">Back to reading</a>
          ${sum.unlocked > 0 ? `<button class="btn btn-ghost btn-sm" id="btn-reset" style="margin-left:auto">Reset</button>` : ''}
        </div>

        <div style="display:flex;flex-wrap:wrap;gap:0.4rem;margin-bottom:0.85rem">
          <button class="chip ${activeTab === 'due' ? 'active' : ''}" data-tab="due">Due (${sum.due})</button>
          <button class="chip ${activeTab === 'all' ? 'active' : ''}" data-tab="all">All (${sum.total})</button>
          <button class="chip ${activeTab === 'mastered' ? 'active' : ''}" data-tab="mastered">Mastered (${sum.mastered})</button>
        </div>

        <div style="display:flex;flex-wrap:wrap;gap:0.35rem;margin-bottom:1.6rem">
          <button class="chip ${activeCh === 'all' ? 'active' : ''}" data-ch="all">All parts</button>
          ${CHAPTERS.map((c) => `<button class="chip ${activeCh === c.slug ? 'active' : ''}" data-ch="${c.slug}">${c.number} · ${c.title.split(' ')[0]}</button>`).join('')}
        </div>

        ${
          visible.length === 0
            ? `
          <div class="review-card-box" style="text-align:center;margin-top:0">
            <p style="margin:0 0 1rem;color:var(--text-secondary)">
              ${sum.unlocked === 0 ? 'Cards unlock automatically as you read chapters—or browse all 70 cards right now.' : 'You are all caught up on this filter.'}
            </p>
            <button class="btn btn-secondary btn-sm" id="btn-view-all">Browse all 70 cards</button>
          </div>
        `
            : visible
                .map((c) => {
                  const ch = CHAPTERS.find((x) => x.slug === c.chapter);
                  return `
                <div class="deck-item">
                  <div style="flex:1;min-width:0">
                    <div style="font-size:0.74rem;color:var(--text-muted);margin-bottom:0.2rem">Part ${ch?.number} · ${ch?.title}</div>
                    <div style="font-family:var(--font-serif);font-size:1.05rem;color:var(--text-primary);margin-bottom:0.3rem">${formatRichText(c.q)}</div>
                    <details style="font-size:0.85rem;color:var(--text-secondary)">
                      <summary style="cursor:pointer;color:var(--accent);font-weight:500">Show answer</summary>
                      <div style="margin-top:0.45rem">${formatRichText(c.core)}</div>
                    </details>
                  </div>
                  <button class="btn btn-ghost btn-sm" data-one="${c.id}">Study</button>
                </div>
              `;
                })
                .join('')
        }
      </div>
    `;

    root.querySelector('#btn-start')?.addEventListener('click', () => startSession(dueCards));
    root.querySelector('#btn-practice')?.addEventListener('click', () => {
      const pool = activeCh === 'all' ? FLASHCARDS : getCardsByChapter(activeCh);
      startSession(pool.slice(0, 10));
    });
    root.querySelector('#btn-unlock-p1')?.addEventListener('click', () => {
      unlockCardsBatch(getCardsByChapter('quantum-primer').map((c) => c.id));
      activeTab = 'due';
      render();
    });
    root.querySelector('#btn-view-all')?.addEventListener('click', () => { activeTab = 'all'; render(); });
    root.querySelector('#btn-reset')?.addEventListener('click', () => {
      if (window.confirm('Reset all reading progress and review history?')) { resetAllProgress(); render(); }
    });
    root.querySelectorAll('[data-tab]').forEach((b) => b.addEventListener('click', () => { activeTab = b.dataset.tab; render(); }));
    root.querySelectorAll('[data-ch]').forEach((b) => b.addEventListener('click', () => { activeCh = b.dataset.ch; render(); }));
    root.querySelectorAll('[data-one]').forEach((b) =>
      b.addEventListener('click', () => {
        const card = FLASHCARDS.find((x) => x.id === b.dataset.one);
        if (card) startSession([card]);
      })
    );
  }

  window.addEventListener('keydown', onKey);
  render();
  return () => window.removeEventListener('keydown', onKey);
}
