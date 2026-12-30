/**
 * Review View — Quiet Spaced-Repetition Index Deck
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
  let activeTab = 'due';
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
        <div class="essay-shell" style="padding-top:38px">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:20px">
            <button class="btn-link" id="r-exit">← Back to deck</button>
            <span class="mono" style="font-size:12.5px;color:var(--ink-muted)">${qIdx + 1} / ${queue.length}</span>
          </div>

          <div class="review-card-box" style="margin:0;padding:26px">
            <div class="review-top">
              <span class="review-label">Part ${ch?.number} · ${ch?.title}</span>
              <span style="font-family:var(--font-sans);font-size:12px;color:var(--ink-muted)">${revealed ? 'Keys 1–4' : 'Space to reveal'}</span>
            </div>
            <div class="review-q" style="font-size:22px">${formatRichText(card.q)}</div>

            ${
              !revealed
                ? `<button class="btn btn-primary" id="r-show">Show answer</button>`
                : `
              <div class="review-ans">
                <div>${formatRichText(card.core)}</div>
                ${
                  showExp
                    ? `<div class="review-exp">${formatRichText(card.exp)}</div>`
                    : `<button class="btn-link" style="margin-top:8px;font-size:13px" id="r-exp">More detail</button>`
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
        <div class="essay-kicker"><strong>Spaced Repetition</strong></div>
        <h1 class="essay-title">Review cards</h1>
        <p class="essay-lead" style="font-size:18px;margin-bottom:22px">
          ${sum.due} due now · ${sum.unlocked} of ${sum.total} unlocked · ${sum.mastered} mastered · ${sum.reviewedToday} reviewed today
        </p>

        <div class="hero-cta-row" style="margin-bottom:32px">
          ${
            dueCards.length > 0
              ? `<button class="btn btn-primary" id="btn-start">Start review (${dueCards.length})</button>`
              : `<button class="btn btn-primary" id="btn-practice">Practice 10 cards</button>`
          }
          ${sum.unlocked === 0 ? `<button class="btn btn-secondary" id="btn-unlock-p1">Unlock Part 1 cards</button>` : ''}
          <a href="#/quantum-primer" class="btn-link">Back to reading</a>
          ${sum.unlocked > 0 ? `<button class="btn-link" id="btn-reset" style="margin-left:auto;color:var(--ink-muted)">Reset progress</button>` : ''}
        </div>

        <div class="tab-line" style="margin-bottom:14px">
          <button class="tab-item ${activeTab === 'due' ? 'active' : ''}" data-tab="due">Due (${sum.due})</button>
          <button class="tab-item ${activeTab === 'all' ? 'active' : ''}" data-tab="all">All (${sum.total})</button>
          <button class="tab-item ${activeTab === 'mastered' ? 'active' : ''}" data-tab="mastered">Mastered (${sum.mastered})</button>
        </div>

        <div style="display:flex;flex-wrap:wrap;gap:6px;margin-bottom:22px">
          <button class="btn-quiet" style="${activeCh === 'all' ? 'background:var(--ink);color:#fff;border-color:var(--ink)' : ''}" data-ch="all">All parts</button>
          ${CHAPTERS.map((c) => `<button class="btn-quiet" style="${activeCh === c.slug ? 'background:var(--ink);color:#fff;border-color:var(--ink)' : ''}" data-ch="${c.slug}">${c.number} · ${c.title.split(' ')[0]}</button>`).join('')}
        </div>

        ${
          visible.length === 0
            ? `
          <div class="review-card-box" style="margin-top:0">
            <p style="margin:0 0 14px;font-family:var(--font-sans);font-size:14.5px;color:var(--ink-soft)">
              ${sum.unlocked === 0 ? 'Cards unlock as you read each chapter—or browse the full 70-card deck right now.' : 'You are caught up on this filter.'}
            </p>
            <button class="btn btn-secondary btn-sm" id="btn-view-all">Browse all 70 cards</button>
          </div>
        `
            : `<div style="border-top:1px solid var(--rule)">
              ${visible
                .map((c) => {
                  const ch = CHAPTERS.find((x) => x.slug === c.chapter);
                  return `
                <div class="deck-item">
                  <div style="flex:1;min-width:0">
                    <div style="font-family:var(--font-sans);font-size:12px;color:var(--ink-muted);margin-bottom:4px">Part ${ch?.number} · ${ch?.title}</div>
                    <div style="font-family:var(--font-serif);font-size:18px;color:var(--ink);margin-bottom:6px">${formatRichText(c.q)}</div>
                    <details class="deeper-box" style="margin:0">
                      <summary style="font-size:13px">Show answer</summary>
                      <div class="deeper-body" style="padding-top:6px"><p>${formatRichText(c.core)}</p></div>
                    </details>
                  </div>
                  <button class="btn-quiet" data-one="${c.id}">Study</button>
                </div>
              `;
                })
                .join('')}
            </div>`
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
