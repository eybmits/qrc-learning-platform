/**
 * QRC — Serene Single-Column Chapter Reading View
 * Clean editorial measure, interactive animations embedded inline,
 * optional expandable math disclosures, and gentle spaced-repetition cards.
 */

import { CHAPTERS, getChapter, getChapterIndex } from '../data/chapters.js';
import { getCardsByCheckpoint } from '../data/flashcards.js';
import { formatRichText, mathDisplay } from '../utils/math.js';
import {
  loadState,
  recordChapterProgress,
  unlockCardsBatch,
  computeNextSchedule,
  rateCard,
} from '../utils/storage.js';
import { mountBlochLab } from '../sim/bloch_lab.js';
import { mountQelmQrcLab } from '../sim/qelm_qrc_lab.js';
import { mountEsnLab } from '../sim/esn_lab.js';
import { mountHardwareLab } from '../sim/hardware_lab.js';
import { mountMeasurementLab } from '../sim/measurement_lab.js';

const SIMS = {
  bloch: mountBlochLab,
  'qelm-qrc': mountQelmQrcLab,
  esn: mountEsnLab,
  hardware: mountHardwareLab,
  measurement: mountMeasurementLab,
};

function renderBlock(block) {
  if (block.type === 'p') return `<p>${formatRichText(block.text)}</p>`;
  if (block.type === 'ul') return `<ul>${block.items.map((x) => `<li>${formatRichText(x)}</li>`).join('')}</ul>`;
  if (block.type === 'tip') return `<div class="tip-strip">${formatRichText(block.text)}</div>`;
  if (block.type === 'deeper') {
    return `
      <details class="deeper-box">
        <summary>${block.title}</summary>
        <div class="deeper-body">
          ${block.eq ? `<div class="eq-card" style="margin:0 0 0.85rem">${mathDisplay(block.eq)}</div>` : ''}
          ${block.body ? `<p>${formatRichText(block.body)}</p>` : ''}
        </div>
      </details>
    `;
  }
  if (block.type === 'table') {
    return `
      <div class="table-wrap">
        <table class="data-table">
          <thead><tr>${block.headers.map((h) => `<th>${formatRichText(h)}</th>`).join('')}</tr></thead>
          <tbody>${block.rows.map((r) => `<tr>${r.map((c) => `<td>${formatRichText(c)}</td>`).join('')}</tr>`).join('')}</tbody>
        </table>
      </div>
    `;
  }
  if (block.type === 'sim') return `<div class="sim-mount" data-sim="${block.id}"></div>`;
  if (block.type === 'checkpoint') return `<div class="cp-mount" data-cp="${block.id}" data-title="${block.title}"></div>`;
  return '';
}

function mountCheckpoint(host, cpId, title) {
  const cards = getCardsByCheckpoint(cpId);
  if (!cards.length) return;
  unlockCardsBatch(cards.map((c) => c.id));

  let idx = 0;
  let revealed = false;
  let showExp = false;
  const done = new Set();

  function render() {
    const card = cards[idx];
    const st = loadState().cards[card.id];
    const s1 = computeNextSchedule(st, 1);
    const s2 = computeNextSchedule(st, 2);
    const s3 = computeNextSchedule(st, 3);
    const s4 = computeNextSchedule(st, 4);

    host.innerHTML = `
      <div class="review-card-box">
        <div class="review-top">
          <span class="review-label">${title} · ${idx + 1}/${cards.length}</span>
          <div class="review-dots">
            ${cards
              .map(
                (c, i) => `<button class="review-dot ${i === idx ? 'current' : ''} ${
                  done.has(c.id) || loadState().cards[c.id]?.reps > 0 ? 'done' : ''
                }" data-j="${i}" aria-label="Card ${i + 1}"></button>`
              )
              .join('')}
          </div>
        </div>

        <div class="review-q">${formatRichText(card.q)}</div>

        ${
          !revealed
            ? `
          <div style="display:flex;align-items:center;justify-content:space-between;gap:0.5rem">
            <button class="btn btn-primary btn-sm" data-a="show">Show answer</button>
            <div style="display:flex;gap:0.3rem">
              <button class="btn btn-ghost btn-sm" data-a="prev" ${idx === 0 ? 'disabled' : ''}>←</button>
              <button class="btn btn-ghost btn-sm" data-a="next" ${idx === cards.length - 1 ? 'disabled' : ''}>→</button>
            </div>
          </div>
        `
            : `
          <div class="review-ans">
            <div>${formatRichText(card.core)}</div>
            ${
              showExp
                ? `<div class="review-exp">${formatRichText(card.exp)}</div>`
                : `<button class="btn btn-ghost btn-sm" style="margin-top:0.5rem;padding-left:0" data-a="exp">+ More detail</button>`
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
    `;

    host.querySelectorAll('[data-j]').forEach((b) =>
      b.addEventListener('click', () => { idx = Number(b.dataset.j); revealed = false; showExp = false; render(); })
    );
    host.querySelector('[data-a="show"]')?.addEventListener('click', () => { revealed = true; render(); });
    host.querySelector('[data-a="exp"]')?.addEventListener('click', () => { showExp = true; render(); });
    host.querySelector('[data-a="prev"]')?.addEventListener('click', () => {
      if (idx > 0) { idx--; revealed = false; showExp = false; render(); }
    });
    host.querySelector('[data-a="next"]')?.addEventListener('click', () => {
      if (idx < cards.length - 1) { idx++; revealed = false; showExp = false; render(); }
    });
    host.querySelectorAll('[data-r]').forEach((b) =>
      b.addEventListener('click', () => {
        rateCard(card.id, Number(b.dataset.r));
        done.add(card.id);
        if (idx < cards.length - 1) idx++;
        revealed = false;
        showExp = false;
        render();
      })
    );
  }
  render();
}

export function renderChapterView(root, slug, anchorId = null) {
  const ch = getChapter(slug);
  if (!ch) {
    window.location.hash = '#/';
    return () => {};
  }

  const chIdx = getChapterIndex(slug);
  const prev = chIdx > 0 ? CHAPTERS[chIdx - 1] : null;
  const next = chIdx < CHAPTERS.length - 1 ? CHAPTERS[chIdx + 1] : null;
  const st = loadState();
  recordChapterProgress(slug, Math.max(15, st.chapterProgress[slug] || 0));

  root.innerHTML = `
    <article class="essay-shell">
      <div class="essay-kicker">
        <a href="#/" style="color:var(--text-muted)">Home</a>
        <span style="color:var(--text-muted)">·</span>
        <span>Part ${ch.number} of ${CHAPTERS.length}</span>
        <span style="color:var(--text-muted)">·</span>
        <span style="color:var(--text-muted)">${ch.readTime}</span>
      </div>
      <h1 class="essay-title">${ch.title}</h1>
      <p class="essay-lead">${ch.subtitle}</p>

      <div class="essay-section-pills" aria-label="Jump to section">
        ${ch.sections.map((s) => `<a href="#/${ch.slug}/${s.id}" class="section-jump-pill" data-jump-sec="${s.id}">${s.heading}</a>`).join('')}
      </div>

      <div class="prose">
        ${ch.sections
          .map(
            (sec) => `
          <section>
            <h2 id="${sec.id}">${sec.heading}</h2>
            ${sec.blocks.map(renderBlock).join('')}
          </section>
        `
          )
          .join('')}
      </div>

      <nav class="essay-footer-nav" aria-label="Chapter navigation">
        ${
          prev
            ? `<a href="#/${prev.slug}" class="essay-nav-link"><span class="essay-nav-dir">← Previous</span><span class="essay-nav-title">${prev.number}. ${prev.title}</span></a>`
            : `<a href="#/" class="essay-nav-link"><span class="essay-nav-dir">← Overview</span><span class="essay-nav-title">All Chapters</span></a>`
        }
        ${
          next
            ? `<a href="#/${next.slug}" class="essay-nav-link next"><span class="essay-nav-dir">Next →</span><span class="essay-nav-title">${next.number}. ${next.title}</span></a>`
            : `<a href="#/review" class="essay-nav-link next"><span class="essay-nav-dir">Finish →</span><span class="essay-nav-title">Review Flashcards</span></a>`
        }
      </nav>
    </article>
  `;

  const cleanups = [];
  root.querySelectorAll('.sim-mount').forEach((el) => {
    const fn = SIMS[el.dataset.sim]?.(el);
    if (typeof fn === 'function') cleanups.push(fn);
  });
  root.querySelectorAll('.cp-mount').forEach((el) => {
    mountCheckpoint(el, el.dataset.cp, el.dataset.title);
  });

  root.querySelectorAll('[data-jump-sec]').forEach((a) => {
    a.addEventListener('click', (e) => {
      e.preventDefault();
      document.getElementById(a.dataset.jumpSec)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  });

  const bar = document.getElementById('reading-progress');
  let savedPct = st.chapterProgress[slug] || 15;
  const onScroll = () => {
    const max = document.documentElement.scrollHeight - window.innerHeight;
    const pct = max > 0 ? Math.min(100, Math.max(0, Math.round((window.scrollY / max) * 100))) : 100;
    if (bar) bar.style.width = `${pct}%`;
    if (pct > savedPct + 6 || pct === 100) {
      savedPct = pct;
      recordChapterProgress(slug, pct);
    }
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  if (anchorId) {
    setTimeout(() => document.getElementById(anchorId)?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 50);
  }

  return () => {
    window.removeEventListener('scroll', onScroll);
    if (bar) bar.style.width = '0%';
    cleanups.forEach((fn) => fn());
  };
}
