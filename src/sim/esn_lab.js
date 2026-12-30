/**
 * Fig. 3 — Archival Print Echo State Property & Scaling Figure
 */

import { mulberry32, buildESNWeights, runESN, setupHiDPICanvas } from './math_linalg.js';

export function mountEsnLab(container) {
  let rho = 0.92;
  let nUnits = 6;
  let simData = null;
  let cursor = 0;
  let rafId = null;

  container.innerHTML = `
    <figure class="fig-stage">
      <div class="fig-bar">
        <span class="fig-title"><span class="fig-num">Fig. 3</span>Echo state property: twin trajectories</span>
        <div class="fig-controls">
          <div class="seg-tabs" role="group" aria-label="Spectral radius regime">
            <button class="seg-btn" data-r="0.45">Calm (0.45)</button>
            <button class="seg-btn active" data-r="0.92">Edge (0.92)</button>
            <button class="seg-btn" data-r="1.85">Chaotic (1.85)</button>
          </div>
        </div>
      </div>

      <div class="fig-canvas-wrap">
        <canvas id="p3-canvas" style="height:220px" aria-label="Animated twin ESN trajectories converging or diverging"></canvas>
      </div>

      <div class="fig-footer">
        <div class="slider-row">
          <div class="slider-group">
            <div class="slider-head"><span>Spectral radius ρ</span><span class="slider-val" id="p3-rho-v">0.92</span></div>
            <input type="range" id="p3-rho" min="0.25" max="2.10" step="0.03" value="0.92" />
          </div>
          <div class="slider-group">
            <div class="slider-head"><span>Physical units N</span><span class="slider-val" id="p3-n-v">6 units</span></div>
            <input type="range" id="p3-n" min="2" max="10" step="1" value="6" />
          </div>
        </div>

        <div class="fig-readouts" id="p3-scale-strip"></div>
        <p class="fig-caption" id="p3-note"></p>
      </div>
    </figure>
  `;

  const canvas = container.querySelector('#p3-canvas');
  const rhoSlider = container.querySelector('#p3-rho');
  const nSlider = container.querySelector('#p3-n');
  const noteEl = container.querySelector('#p3-note');
  const scaleEl = container.querySelector('#p3-scale-strip');

  function updateScale() {
    container.querySelector('#p3-n-v').textContent = `${nUnits} units`;
    const hilbert = Math.pow(2, nUnits);
    const paulis = Math.pow(4, nUnits) - 1;
    scaleEl.innerHTML = `
      <span>Classical ESN: <strong>${nUnits}</strong> states</span>
      <span>Hilbert dim: <strong style="color:var(--cobalt)">2<sup>${nUnits}</sup> = ${hilbert.toLocaleString()}</strong></span>
      <span>Pauli operators: <strong style="color:var(--sienna)">${paulis.toLocaleString()}</strong></span>
    `;
  }

  function recompute() {
    const N = 22, T = 140;
    const rng = mulberry32(99);
    const u = Array.from({ length: T }, () => rng() * 2 - 1);
    const h0A = Array.from({ length: N }, () => rng() * 1.4 - 0.7);
    const h0B = Array.from({ length: N }, () => rng() * 1.4 - 0.7);
    const w = buildESNWeights(N, rho, 0.3, 0.35, 108);
    const A = runESN(u, w, 0.95, h0A);
    const B = runESN(u, w, 0.95, h0B);

    const traceA = A.map((s) => (s[0] + s[1] + s[2]) / 3);
    const traceB = B.map((s) => (s[0] + s[1] + s[2]) / 3);
    const finalGap = Math.hypot(...A[T - 1].map((v, i) => v - B[T - 1][i]));
    const holds = finalGap < 0.05;

    simData = { traceA, traceB, holds, finalGap };
    cursor = 0;

    if (!holds) {
      noteEl.innerHTML = `<strong style="color:var(--crimson)">Echo state property broken:</strong> Given the exact same input, the two starting states split apart forever (gap ${finalGap.toFixed(2)}).`;
    } else if (rho < 0.65) {
      noteEl.innerHTML = '<strong>Calm regime:</strong> The two starting states merge immediately—very stable, but past inputs fade quickly.';
    } else {
      noteEl.innerHTML = '<strong style="color:var(--pine)">Edge of chaos:</strong> The two waves merge so initial conditions wash out, while rich ripples persist for memory.';
    }
  }

  function draw() {
    if (!simData) return;
    cursor = Math.min(simData.traceA.length, cursor + 0.9);

    const { ctx, w, h } = setupHiDPICanvas(canvas, 220);
    ctx.clearRect(0, 0, w, h);

    const pad = { l: 24, r: 22, t: 30, b: 22 };
    const pw = w - pad.l - pad.r;
    const ph = h - pad.t - pad.b;
    const len = simData.traceA.length;
    const lim = Math.max(2, Math.floor(cursor));

    const xOf = (i) => pad.l + (i / (len - 1)) * pw;
    const yOf = (v) => pad.t + ph * 0.5 - Math.max(-1, Math.min(1, v * 1.15)) * (ph * 0.44);

    ctx.strokeStyle = 'rgba(26, 26, 26, 0.1)';
    ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(pad.l, yOf(0)); ctx.lineTo(w - pad.r, yOf(0)); ctx.stroke();

    // Subtle shaded difference band
    ctx.fillStyle = simData.holds ? 'rgba(18, 114, 97, 0.11)' : 'rgba(168, 32, 32, 0.13)';
    ctx.beginPath();
    for (let i = 0; i < lim; i++) {
      const x = xOf(i), y = yOf(simData.traceA[i]);
      if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    }
    for (let i = lim - 1; i >= 0; i--) ctx.lineTo(xOf(i), yOf(simData.traceB[i]));
    ctx.closePath();
    ctx.fill();

    const drawCurve = (arr, col) => {
      ctx.strokeStyle = col;
      ctx.lineWidth = 1.9;
      ctx.beginPath();
      for (let i = 0; i < lim; i++) {
        const x = xOf(i), y = yOf(arr[i]);
        if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      }
      ctx.stroke();
    };

    drawCurve(simData.traceA, '#2546ba');
    drawCurve(simData.traceB, '#b14a16');

    ctx.font = '500 10px Inter, sans-serif';
    ctx.fillStyle = '#686761';
    ctx.fillText('TWO STARTING STATES · SAME INPUT STREAM', pad.l, 18);

    ctx.fillStyle = simData.holds ? '#127261' : '#a82020';
    ctx.fillText(simData.holds ? 'Converged (ESP holds)' : 'Diverging (Chaotic)', w - pad.r - 125, 18);

    rafId = requestAnimationFrame(draw);
  }

  container.querySelectorAll('[data-r]').forEach((btn) => {
    btn.addEventListener('click', () => {
      rho = Number(btn.dataset.r);
      rhoSlider.value = String(rho);
      container.querySelector('#p3-rho-v').textContent = rho.toFixed(2);
      container.querySelectorAll('[data-r]').forEach((b) => b.classList.toggle('active', b === btn));
      recompute();
    });
  });

  rhoSlider.addEventListener('input', () => {
    rho = Number(rhoSlider.value);
    container.querySelector('#p3-rho-v').textContent = rho.toFixed(2);
    recompute();
  });
  nSlider.addEventListener('input', () => {
    nUnits = Number(nSlider.value);
    updateScale();
  });

  updateScale();
  recompute();
  rafId = requestAnimationFrame(draw);
  return () => { if (rafId) cancelAnimationFrame(rafId); };
}
