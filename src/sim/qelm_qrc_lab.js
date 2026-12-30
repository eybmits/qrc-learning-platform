/**
 * Fig. 2 — Archival Print 3-Qubit Reset vs. Reuse Live Figure
 * Real Fujii-Nakajima 3-qubit density-matrix evolution with segmented controls
 * and hairline underline task tabs.
 */

import {
  generateBenchmarkTask,
  simulateTFIMReservoir,
  fitRidgeReadout,
  setupHiDPICanvas,
} from './math_linalg.js';

export function mountQelmQrcLab(container) {
  let taskId = 'delayed-memory';
  let mode = 'qrc';
  let data = null;
  let cursor = 0;
  let rafId = null;

  container.innerHTML = `
    <figure class="fig-stage">
      <div class="fig-bar">
        <span class="fig-title"><span class="fig-num">Fig. 2</span>Three-qubit simulation: reset vs. reuse</span>
        <div class="fig-controls">
          <div class="seg-tabs" role="group" aria-label="Comparison mode">
            <button class="seg-btn active" data-m="qrc">QRC (Reuse)</button>
            <button class="seg-btn" data-m="qelm">QELM (Reset)</button>
            <button class="seg-btn" data-m="both">Compare both</button>
          </div>
        </div>
      </div>

      <div class="fig-canvas-wrap">
        <canvas id="p2-canvas" style="height:260px" aria-label="Animated three-qubit QRC versus QELM prediction trace"></canvas>
      </div>

      <div class="fig-footer">
        <div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:10px">
          <div class="tab-line">
            <button class="tab-item active" data-t="delayed-memory">Memory u(t−2)</button>
            <button class="tab-item" data-t="temporal-parity">Temporal product</button>
            <button class="tab-item" data-t="mackey-glass">Chaotic wave</button>
            <button class="tab-item" data-t="static-nonlinear">Static (no memory)</button>
          </div>
          <div class="fig-readouts" id="p2-stats"></div>
        </div>
        <p class="fig-caption" id="p2-note"></p>
      </div>
    </figure>
  `;

  const canvas = container.querySelector('#p2-canvas');
  const statsEl = container.querySelector('#p2-stats');
  const noteEl = container.querySelector('#p2-note');

  function recompute() {
    const T = 165, wash = 25, trainEnd = 115;
    const task = generateBenchmarkTask(taskId, T, 23);
    const qrc = simulateTFIMReservoir(task.u, { nQubits: 3, J: 1.25, hx: 0.9, dt: 1.1, alpha: 0.95, eps: 0.25, fullReset: false, obsMode: 'Z+ZZ' });
    const qelm = simulateTFIMReservoir(task.u, { nQubits: 3, J: 1.25, hx: 0.9, dt: 1.1, alpha: 0.95, eps: 1.0, fullReset: true, obsMode: 'Z+ZZ' });
    const fq = fitRidgeReadout(qrc.features, task.y, wash, trainEnd, 1e-4);
    const fe = fitRidgeReadout(qelm.features, task.y, wash, trainEnd, 1e-4);
    const mq = fq.evalRange(trainEnd, T);
    const me = fe.evalRange(trainEnd, T);

    data = {
      y: task.y.slice(trainEnd, T),
      qrcPred: fq.preds.slice(trainEnd, T),
      qelmPred: fe.preds.slice(trainEnd, T),
      qrcObs: qrc.features.slice(trainEnd, T),
      qelmObs: qelm.features.slice(trainEnd, T),
      mq, me,
    };
    cursor = 0;

    statsEl.innerHTML = `
      <span>QRC R²: <strong style="color:var(--pine)">${Math.max(0, Math.round(mq.r2 * 100))}%</strong></span>
      <span>QELM R²: <strong style="color:var(--crimson)">${Math.max(0, Math.round(me.r2 * 100))}%</strong></span>
    `;
    noteEl.innerHTML = task.needsMemory
      ? 'When <strong>QRC reuses state</strong>, past ripples persist across the three coupled qubits so the green readout tracks the dashed target. Under <strong>QELM (Reset)</strong>, history vanishes at every step.'
      : 'On a <strong>static task</strong> with no memory required, QELM matches QRC—showing why time dependence separates the two models.';
  }

  function draw() {
    if (!data) return;
    cursor = (cursor + 0.18) % data.y.length;
    const idx = Math.floor(cursor);

    const { ctx, w, h } = setupHiDPICanvas(canvas, 260);
    ctx.clearRect(0, 0, w, h);

    const pine = '#127261';
    const crimson = '#a82020';
    const cobalt = '#2546ba';

    // Left: 3-qubit triangle
    const leftW = Math.min(180, w * 0.27);
    const cx = leftW * 0.52;
    const cy = h * 0.53;
    const tri = [
      { x: cx - 34, y: cy },
      { x: cx + 28, y: cy - 42 },
      { x: cx + 28, y: cy + 42 },
    ];
    const obsRow = mode === 'qelm' ? data.qelmObs[idx] : data.qrcObs[idx];
    const zVals = [obsRow[0] || 0, obsRow[1] || 0, obsRow[2] || 0];

    ctx.font = '500 10px Inter, sans-serif';
    ctx.fillStyle = '#686761';
    ctx.fillText(mode === 'qelm' ? '3 QUBITS (RESET)' : '3 QUBITS (REUSE)', 16, 22);

    [[0, 1], [0, 2], [1, 2]].forEach(([a, b]) => {
      ctx.strokeStyle = mode === 'qelm' ? 'rgba(168, 32, 32, 0.24)' : 'rgba(18, 114, 97, 0.45)';
      ctx.lineWidth = mode === 'qelm' ? 1 : 1.7;
      ctx.beginPath(); ctx.moveTo(tri[a].x, tri[a].y); ctx.lineTo(tri[b].x, tri[b].y); ctx.stroke();
    });

    tri.forEach((pt, k) => {
      ctx.fillStyle = '#ffffff';
      ctx.strokeStyle = k === 0 ? cobalt : (mode === 'qelm' ? crimson : '#1a1a1a');
      ctx.lineWidth = 1.4;
      ctx.beginPath(); ctx.arc(pt.x, pt.y, 14, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

      ctx.strokeStyle = k === 0 ? cobalt : (mode === 'qelm' ? crimson : pine);
      ctx.lineWidth = 1.9;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(pt.x, pt.y);
      ctx.lineTo(pt.x + Math.sin(zVals[k] * 2) * 8, pt.y - zVals[k] * 9.5);
      ctx.stroke();
    });

    // Right: Animated prediction trace
    const px = leftW + 12;
    const pw = w - px - 22;
    const ptTop = 34;
    const ph = h - ptTop - 24;

    const all = [...data.y, ...data.qrcPred, ...data.qelmPred];
    const minV = Math.min(-0.85, ...all);
    const maxV = Math.max(0.85, ...all);
    const span = Math.max(0.4, maxV - minV);
    const xOf = (i) => px + (i / (data.y.length - 1)) * pw;
    const yOf = (v) => ptTop + ph - ((v - minV) / span) * ph;

    // Fine baseline
    ctx.strokeStyle = 'rgba(26, 26, 26, 0.1)';
    ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(px, yOf(0)); ctx.lineTo(px + pw, yOf(0)); ctx.stroke();

    // Vertical cursor hairline
    const playX = xOf(idx);
    ctx.strokeStyle = 'rgba(177, 74, 22, 0.35)';
    ctx.beginPath(); ctx.moveTo(playX, ptTop); ctx.lineTo(playX, ptTop + ph); ctx.stroke();

    const drawSeries = (arr, col, lw, dash = false, limit = arr.length) => {
      ctx.strokeStyle = col;
      ctx.lineWidth = lw;
      ctx.setLineDash(dash ? [4, 3] : []);
      ctx.beginPath();
      for (let i = 0; i < limit; i++) {
        const x = xOf(i), y = yOf(arr[i]);
        if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      }
      ctx.stroke();
      ctx.setLineDash([]);
    };

    drawSeries(data.y, '#8b8a82', 1.4, true, data.y.length);
    if (mode === 'qelm' || mode === 'both') {
      drawSeries(data.qelmPred, 'rgba(168, 32, 32, 0.24)', 1.2, false, data.y.length);
      drawSeries(data.qelmPred, crimson, 2.0, false, idx + 1);
      ctx.fillStyle = crimson;
      ctx.beginPath(); ctx.arc(playX, yOf(data.qelmPred[idx]), 3.5, 0, Math.PI * 2); ctx.fill();
    }
    if (mode === 'qrc' || mode === 'both') {
      drawSeries(data.qrcPred, 'rgba(18, 114, 97, 0.24)', 1.2, false, data.y.length);
      drawSeries(data.qrcPred, pine, 2.2, false, idx + 1);
      ctx.fillStyle = pine;
      ctx.beginPath(); ctx.arc(playX, yOf(data.qrcPred[idx]), 3.8, 0, Math.PI * 2); ctx.fill();
    }

    ctx.font = '500 10px Inter, sans-serif';
    ctx.fillStyle = '#686761';
    ctx.fillText('TARGET (dashed)  vs  LIVE READOUT', px, 22);

    rafId = requestAnimationFrame(draw);
  }

  container.querySelectorAll('[data-m]').forEach((b) => {
    b.addEventListener('click', () => {
      mode = b.dataset.m;
      container.querySelectorAll('[data-m]').forEach((x) => x.classList.toggle('active', x === b));
    });
  });
  container.querySelectorAll('[data-t]').forEach((b) => {
    b.addEventListener('click', () => {
      taskId = b.dataset.t;
      container.querySelectorAll('[data-t]').forEach((x) => x.classList.toggle('active', x === b));
      recompute();
    });
  });

  recompute();
  rafId = requestAnimationFrame(draw);
  return () => { if (rafId) cancelAnimationFrame(rafId); };
}
