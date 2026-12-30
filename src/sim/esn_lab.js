/**
 * Part 3 — Animated Echo State Property (Calm <-> Edge of Chaos <-> Chaotic)
 * Two twin trajectories start apart and sweep across the screen in real time,
 * plus an intuitive visual scaling bar for N qubits vs N classical nodes.
 */

import { mulberry32, buildESNWeights, runESN, setupHiDPICanvas } from './math_linalg.js';

export function mountEsnLab(container) {
  let rho = 0.92;
  let nUnits = 6;
  let simData = null;
  let cursor = 0;
  let rafId = null;

  container.innerHTML = `
    <div class="anim-card">
      <div class="anim-header">
        <span class="anim-title">
          <span class="pulse-dot"></span>
          <span>Echo State Property: Twin Trajectories</span>
        </span>
        <div class="anim-controls-bar">
          <button class="chip" data-r="0.45">Calm (0.45)</button>
          <button class="chip active" data-r="0.92">Edge of Chaos (0.92)</button>
          <button class="chip" data-r="1.85">Chaotic (1.85)</button>
        </div>
      </div>

      <div class="anim-canvas-wrap">
        <canvas id="p3-canvas" style="height:225px" aria-label="Animated twin ESN trajectories converging or diverging"></canvas>
      </div>

      <div class="anim-controls-footer">
        <div class="slider-inline-row">
          <div class="slider-group">
            <div class="slider-head"><span>Spectral radius ρ</span><span class="slider-val" id="p3-rho-v">0.92</span></div>
            <input type="range" id="p3-rho" min="0.25" max="2.10" step="0.03" value="0.92" />
          </div>
          <div class="slider-group">
            <div class="slider-head"><span>Scaling: N physical units</span><span class="slider-val" id="p3-n-v">6 units</span></div>
            <input type="range" id="p3-n" min="2" max="10" step="1" value="6" />
          </div>
        </div>

        <div class="anim-mini-stats" id="p3-scale-strip"></div>
        <p class="anim-note" id="p3-note"></p>
      </div>
    </div>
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
      <span>Quantum Hilbert dim: <strong style="color:var(--accent)">2<sup>${nUnits}</sup> = ${hilbert.toLocaleString()}</strong></span>
      <span>Pauli operators: <strong style="color:var(--indigo)">${paulis.toLocaleString()}</strong></span>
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
      noteEl.innerHTML = `<strong style="color:var(--rose)">Echo State Property broken:</strong> Even given the exact same input, the two starting states split apart forever (gap ${finalGap.toFixed(2)}).`;
    } else if (rho < 0.65) {
      noteEl.innerHTML = '<strong>Calm / overdamped:</strong> The two starting states merge immediately—very stable, but past inputs fade away quickly.';
    } else {
      noteEl.innerHTML = '<strong style="color:var(--teal)">Edge of chaos sweet spot:</strong> The two waves merge cleanly so initial state washes out, while rich ripples persist for memory.';
    }
  }

  function draw() {
    if (!simData) return;
    cursor = Math.min(simData.traceA.length, cursor + 0.9);
    if (cursor >= simData.traceA.length) cursor = simData.traceA.length;

    const { ctx, w, h } = setupHiDPICanvas(canvas, 225);
    const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
    ctx.clearRect(0, 0, w, h);

    const pad = { l: 24, r: 22, t: 30, b: 22 };
    const pw = w - pad.l - pad.r;
    const ph = h - pad.t - pad.b;
    const len = simData.traceA.length;
    const lim = Math.max(2, Math.floor(cursor));

    const xOf = (i) => pad.l + (i / (len - 1)) * pw;
    const yOf = (v) => pad.t + ph * 0.5 - Math.max(-1, Math.min(1, v * 1.15)) * (ph * 0.44);

    // Zero line
    ctx.strokeStyle = isDark ? 'rgba(148,184,218,0.14)' : 'rgba(37,99,166,0.1)';
    ctx.beginPath(); ctx.moveTo(pad.l, yOf(0)); ctx.lineTo(w - pad.r, yOf(0)); ctx.stroke();

    // Shaded difference ribbon between the two trajectories
    ctx.fillStyle = simData.holds
      ? (isDark ? 'rgba(45,212,191,0.14)' : 'rgba(13,148,136,0.12)')
      : (isDark ? 'rgba(251,113,133,0.18)' : 'rgba(225,29,72,0.14)');
    ctx.beginPath();
    for (let i = 0; i < lim; i++) {
      const x = xOf(i), y = yOf(simData.traceA[i]);
      if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    }
    for (let i = lim - 1; i >= 0; i--) {
      ctx.lineTo(xOf(i), yOf(simData.traceB[i]));
    }
    ctx.closePath();
    ctx.fill();

    const drawCurve = (arr, col) => {
      ctx.strokeStyle = col;
      ctx.lineWidth = 2.1;
      ctx.beginPath();
      for (let i = 0; i < lim; i++) {
        const x = xOf(i), y = yOf(arr[i]);
        if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      }
      ctx.stroke();
    };

    drawCurve(simData.traceA, isDark ? '#38bdf8' : '#2563a6');
    drawCurve(simData.traceB, isDark ? '#fbbf24' : '#d97706');

    ctx.font = '600 10.5px Inter, sans-serif';
    ctx.fillStyle = isDark ? '#9fb4ca' : '#6c849c';
    ctx.fillText('TWO DIFFERENT INITIAL STATES · SAME INPUT STREAM', pad.l, 18);

    ctx.fillStyle = simData.holds ? (isDark ? '#2dd4bf' : '#0d9488') : (isDark ? '#fb7185' : '#e11d48');
    ctx.fillText(simData.holds ? '● Converged (ESP holds)' : '● Diverging (Chaotic)', w - pad.r - 145, 18);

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
