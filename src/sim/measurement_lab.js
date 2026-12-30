/**
 * Fig. 5 — Archival Print Live Shot Accumulation & Collapse Figure
 */

import { mulberry32, setupHiDPICanvas } from './math_linalg.js';

export function mountMeasurementLab(container) {
  let mode = 'weak';
  let targetShots = 250;
  let currentShots = 0;
  let rafId = null;

  const PTS = 46;
  const trueWave = Array.from({ length: PTS }, (_, i) =>
    0.72 * Math.sin(i * 0.24) + 0.22 * Math.cos(i * 0.55)
  );
  const sumHits = new Float64Array(PTS);
  const recentDrops = [];
  let rng = mulberry32(314);

  container.innerHTML = `
    <figure class="fig-stage">
      <div class="fig-bar">
        <span class="fig-title"><span class="fig-num">Fig. 5</span>Shot accumulation and backaction</span>
        <div class="fig-controls">
          <div class="seg-tabs" role="group" aria-label="Measurement strength">
            <button class="seg-btn active" data-m="weak">Weak monitoring</button>
            <button class="seg-btn" data-m="projective">Strong collapse</button>
          </div>
          <button class="btn-quiet" data-act="replay">Replay</button>
        </div>
      </div>

      <div class="fig-canvas-wrap">
        <canvas id="p5-canvas" style="height:240px" aria-label="Animated quantum shot sampling converging to the true expectation curve"></canvas>
      </div>

      <div class="fig-footer">
        <div class="slider-row">
          <div class="slider-group">
            <div class="slider-head"><span>Shot budget S</span><span class="slider-val" id="p5-s-v">250 shots</span></div>
            <input type="range" id="p5-s" min="20" max="1000" step="20" value="250" />
          </div>
        </div>
        <div class="fig-readouts" id="p5-stats"></div>
        <p class="fig-caption" id="p5-note"></p>
      </div>
    </figure>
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
    noteEl.innerHTML = mode === 'weak'
      ? '<strong>Weak monitoring:</strong> Each shot extracts gentle information while letting the underlying quantum wave continue smoothly across time.'
      : '<strong>Strong projective collapse:</strong> Sharp single-step outcomes come at the cost of collapsing correlations—flattening the memory wave after each readout.';
  }

  function addShots(batch) {
    for (let b = 0; b < batch && currentShots < targetShots; b++) {
      currentShots++;
      for (let i = 0; i < PTS; i++) {
        const ideal = mode === 'projective'
          ? trueWave[i] * (0.28 + 0.72 * Math.exp(-((i % 9) * 0.42)))
          : trueWave[i];
        const pPlus = 0.5 * (1 + Math.max(-0.98, Math.min(0.98, ideal)));
        const outcome = rng() < pPlus ? 1 : -1;
        sumHits[i] += outcome;
        if (b === 0 && i % 4 === (currentShots % 4)) {
          recentDrops.push({ i, outcome, alpha: 0.85 });
        }
      }
    }
    while (recentDrops.length > 55) recentDrops.shift();
  }

  function draw() {
    const speed = Math.max(1, Math.ceil((targetShots - currentShots) / 38));
    if (currentShots < targetShots) addShots(speed);

    for (let k = recentDrops.length - 1; k >= 0; k--) {
      recentDrops[k].alpha *= 0.91;
      if (recentDrops[k].alpha < 0.04) recentDrops.splice(k, 1);
    }

    const sigma = 1 / Math.sqrt(Math.max(1, currentShots));
    statsEl.innerHTML = `
      <span>Shots: <strong>${currentShots} / ${targetShots}</strong></span>
      <span>Error 1/√S: <strong style="color:var(--cobalt)">±${sigma.toFixed(3)}</strong></span>
      <span>Memory: <strong style="color:${mode === 'weak' ? 'var(--pine)' : 'var(--crimson)'}">${mode === 'weak' ? 'Preserved' : 'Collapsed'}</strong></span>
    `;

    const { ctx, w, h } = setupHiDPICanvas(canvas, 240);
    ctx.clearRect(0, 0, w, h);

    const pad = { l: 28, r: 22, t: 30, b: 22 };
    const pw = w - pad.l - pad.r;
    const ph = h - pad.t - pad.b;
    const xOf = (i) => pad.l + (i / (PTS - 1)) * pw;
    const yOf = (v) => pad.t + ph * 0.5 - Math.max(-1.05, Math.min(1.05, v)) * (ph * 0.43);

    ctx.strokeStyle = 'rgba(26, 26, 26, 0.1)';
    ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(pad.l, yOf(0)); ctx.lineTo(w - pad.r, yOf(0)); ctx.stroke();

    // ±1σ pale cobalt confidence band
    ctx.fillStyle = 'rgba(37, 70, 186, 0.09)';
    ctx.beginPath();
    for (let i = 0; i < PTS; i++) {
      const x = xOf(i), y = yOf(trueWave[i] + sigma);
      if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    }
    for (let i = PTS - 1; i >= 0; i--) ctx.lineTo(xOf(i), yOf(trueWave[i] - sigma));
    ctx.closePath();
    ctx.fill();

    // Discrete +1 / -1 measurement ticks
    recentDrops.forEach((d) => {
      ctx.fillStyle = d.outcome > 0
        ? `rgba(18, 114, 97, ${d.alpha})`
        : `rgba(168, 32, 32, ${d.alpha})`;
      ctx.fillRect(xOf(d.i) - 1.5, yOf(d.outcome * 0.96) - 3, 3, 6);
    });

    // Ideal dashed reference
    ctx.strokeStyle = '#8b8a82';
    ctx.setLineDash([4, 3]);
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    trueWave.forEach((v, i) => {
      const x = xOf(i), y = yOf(v);
      if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    });
    ctx.stroke();
    ctx.setLineDash([]);

    // Running empirical average
    if (currentShots > 0) {
      ctx.strokeStyle = mode === 'weak' ? '#2546ba' : '#a82020';
      ctx.lineWidth = 2.1;
      ctx.beginPath();
      for (let i = 0; i < PTS; i++) {
        const est = sumHits[i] / currentShots;
        const x = xOf(i), y = yOf(est);
        if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      }
      ctx.stroke();
    }

    ctx.font = '500 10px Inter, sans-serif';
    ctx.fillStyle = '#686761';
    ctx.fillText('IDEAL ⟨Z(t)⟩ (dashed)  vs  EMPIRICAL SHOT MEAN', pad.l, 18);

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
