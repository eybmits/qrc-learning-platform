/**
 * Part 5 — Animated Live Shot-Sampling & Measurement Backaction Visualizer
 * Watch individual quantum measurement shots (+1 / -1) accumulate in real time
 * so the empirical average locks onto the true expectation wave, and compare
 * Weak Monitoring vs Strong Projective Collapse!
 */

import { mulberry32, setupHiDPICanvas } from './math_linalg.js';

export function mountMeasurementLab(container) {
  let mode = 'weak'; // weak | projective
  let targetShots = 250;
  let currentShots = 1;
  let rafId = null;

  const PTS = 46;
  const trueWave = Array.from({ length: PTS }, (_, i) =>
    0.72 * Math.sin(i * 0.24) + 0.22 * Math.cos(i * 0.55)
  );
  const sumHits = new Float64Array(PTS);
  const recentDrops = [];
  let rng = mulberry32(314);

  container.innerHTML = `
    <div class="anim-card">
      <div class="anim-header">
        <span class="anim-title">
          <span class="pulse-dot"></span>
          <span>Live Shot Accumulation &amp; Collapse</span>
        </span>
        <div class="anim-controls-bar">
          <button class="chip active" data-m="weak">Weak monitoring</button>
          <button class="chip" data-m="projective">Strong collapse</button>
          <button class="chip" data-act="replay">Replay shots</button>
        </div>
      </div>

      <div class="anim-canvas-wrap">
        <canvas id="p5-canvas" style="height:245px" aria-label="Animated quantum shot sampling converging to the true expectation curve"></canvas>
      </div>

      <div class="anim-controls-footer">
        <div class="slider-inline-row">
          <div class="slider-group">
            <div class="slider-head"><span>Shot budget S</span><span class="slider-val" id="p5-s-v">250 shots</span></div>
            <input type="range" id="p5-s" min="20" max="1000" step="20" value="250" />
          </div>
        </div>
        <div class="anim-mini-stats" id="p5-stats"></div>
        <p class="anim-note" id="p5-note"></p>
      </div>
    </div>
  `;

  const canvas = container.querySelector('#p5-canvas');
  const sSlider = container.querySelector('#p5-s');
  const statsEl = container.querySelector('#p5-stats');
  const noteEl = container.querySelector('#p5-note');

  function resetShots() {
    sumHits.fill(0);
    currentShots = 0;
    recentDrops.length = 0;
    rng = mulberry32(314 + targetShots);
    updateCopy();
  }

  function updateCopy() {
    noteEl.innerHTML = mode === 'weak'
      ? '<strong>Weak monitoring:</strong> Each shot extracts a small piece of information while letting the underlying quantum wave continue smoothly across time.'
      : '<strong>Strong projective collapse:</strong> Measurement gives sharp per-step outcomes, but collapses quantum correlations—flattening the memory wave after each readout.';
  }

  function addShots(batch) {
    for (let b = 0; b < batch && currentShots < targetShots; b++) {
      currentShots++;
      for (let i = 0; i < PTS; i++) {
        // Under projective backaction, multi-step temporal memory decays exponentially after early steps
        const ideal = mode === 'projective'
          ? trueWave[i] * (0.28 + 0.72 * Math.exp(-((i % 9) * 0.42)))
          : trueWave[i];
        const pPlus = 0.5 * (1 + Math.max(-0.98, Math.min(0.98, ideal)));
        const outcome = rng() < pPlus ? 1 : -1;
        sumHits[i] += outcome;
        if (b === 0 && i % 4 === (currentShots % 4)) {
          recentDrops.push({ i, outcome, alpha: 0.9 });
        }
      }
    }
    while (recentDrops.length > 55) recentDrops.shift();
  }

  function draw() {
    const speed = Math.max(1, Math.ceil((targetShots - currentShots) / 38));
    if (currentShots < targetShots) addShots(speed);

    for (let k = recentDrops.length - 1; k >= 0; k--) {
      recentDrops[k].alpha *= 0.92;
      if (recentDrops[k].alpha < 0.04) recentDrops.splice(k, 1);
    }

    const sigma = 1 / Math.sqrt(Math.max(1, currentShots));
    statsEl.innerHTML = `
      <span>Shots collected: <strong>${currentShots} / ${targetShots}</strong></span>
      <span>Sampling noise (1/√S): <strong style="color:var(--accent)">±${sigma.toFixed(3)}</strong></span>
      <span>Memory survival: <strong style="color:${mode === 'weak' ? 'var(--teal)' : 'var(--rose)'}">${mode === 'weak' ? 'High (coherent)' : 'Reset by collapse'}</strong></span>
    `;

    const { ctx, w, h } = setupHiDPICanvas(canvas, 245);
    const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
    ctx.clearRect(0, 0, w, h);

    const pad = { l: 30, r: 22, t: 30, b: 24 };
    const pw = w - pad.l - pad.r;
    const ph = h - pad.t - pad.b;
    const xOf = (i) => pad.l + (i / (PTS - 1)) * pw;
    const yOf = (v) => pad.t + ph * 0.5 - Math.max(-1.05, Math.min(1.05, v)) * (ph * 0.43);

    // Zero line
    ctx.strokeStyle = isDark ? 'rgba(148,184,218,0.14)' : 'rgba(37,99,166,0.1)';
    ctx.beginPath(); ctx.moveTo(pad.l, yOf(0)); ctx.lineTo(w - pad.r, yOf(0)); ctx.stroke();

    // ±1σ uncertainty halo
    ctx.fillStyle = isDark ? 'rgba(56,189,248,0.14)' : 'rgba(2,132,199,0.11)';
    ctx.beginPath();
    for (let i = 0; i < PTS; i++) {
      const x = xOf(i), y = yOf(trueWave[i] + sigma);
      if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    }
    for (let i = PTS - 1; i >= 0; i--) ctx.lineTo(xOf(i), yOf(trueWave[i] - sigma));
    ctx.closePath();
    ctx.fill();

    // Individual +1 / -1 shot droplets arriving at top/bottom edges
    recentDrops.forEach((d) => {
      ctx.fillStyle = d.outcome > 0
        ? `rgba(13, 148, 136, ${d.alpha})`
        : `rgba(225, 29, 72, ${d.alpha})`;
      ctx.beginPath();
      ctx.arc(xOf(d.i), yOf(d.outcome * 0.96), 3, 0, Math.PI * 2);
      ctx.fill();
    });

    // True ideal wave (dashed)
    ctx.strokeStyle = isDark ? 'rgba(232,240,248,0.45)' : 'rgba(19,42,66,0.38)';
    ctx.setLineDash([5, 4]);
    ctx.lineWidth = 1.7;
    ctx.beginPath();
    trueWave.forEach((v, i) => {
      const x = xOf(i), y = yOf(v);
      if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    });
    ctx.stroke();
    ctx.setLineDash([]);

    // Empirical running average curve
    if (currentShots > 0) {
      ctx.strokeStyle = mode === 'weak' ? (isDark ? '#38bdf8' : '#2563a6') : (isDark ? '#fb7185' : '#e11d48');
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      for (let i = 0; i < PTS; i++) {
        const est = sumHits[i] / currentShots;
        const x = xOf(i), y = yOf(est);
        if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      }
      ctx.stroke();
    }

    ctx.font = '600 10.5px Inter, sans-serif';
    ctx.fillStyle = isDark ? '#9fb4ca' : '#6c849c';
    ctx.fillText('IDEAL ⟨Z(t)⟩ (dashed)  vs  EMPIRICAL SHOT AVERAGE', pad.l, 18);

    rafId = requestAnimationFrame(draw);
  }

  container.querySelectorAll('[data-m]').forEach((b) => {
    b.addEventListener('click', () => {
      mode = b.dataset.m;
      container.querySelectorAll('[data-m]').forEach((x) => x.classList.toggle('active', x === b));
      resetShots();
    });
  });
  container.querySelector('[data-act="replay"]').addEventListener('click', resetShots);
  sSlider.addEventListener('input', () => {
    targetShots = Number(sSlider.value);
    container.querySelector('#p5-s-v').textContent = `${targetShots} shots`;
    resetShots();
  });

  resetShots();
  rafId = requestAnimationFrame(draw);
  return () => { if (rafId) cancelAnimationFrame(rafId); };
}
