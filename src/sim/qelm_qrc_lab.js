/**
 * Part 2 — Animated "Reset vs. Reuse" Quantum Reservoir Story
 * Sweeps a live animated playhead over a real 3-qubit Fujii-Nakajima simulation
 * so readers literally WATCH QELM (Reset) lose track while QRC (Reuse) locks on.
 */

import {
  generateBenchmarkTask,
  simulateTFIMReservoir,
  fitRidgeReadout,
  setupHiDPICanvas,
} from './math_linalg.js';

export function mountQelmQrcLab(container) {
  let taskId = 'delayed-memory';
  let mode = 'qrc'; // qrc | qelm | both
  let data = null;
  let cursor = 0;
  let rafId = null;

  container.innerHTML = `
    <div class="anim-card">
      <div class="anim-header">
        <span class="anim-title">
          <span class="pulse-dot"></span>
          <span>Live 3-Qubit Animation: Reset vs. Reuse</span>
        </span>
        <div class="anim-controls-bar">
          <button class="chip active" data-m="qrc">QRC (Reuse)</button>
          <button class="chip" data-m="qelm">QELM (Reset)</button>
          <button class="chip" data-m="both">Compare Both</button>
        </div>
      </div>

      <div class="anim-canvas-wrap">
        <canvas id="p2-canvas" style="height:265px" aria-label="Animated 3-qubit QRC versus QELM prediction wave"></canvas>
      </div>

      <div class="anim-controls-footer">
        <div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:0.65rem">
          <div class="anim-controls-bar">
            <button class="chip active" data-t="delayed-memory">Memory u(t−2)</button>
            <button class="chip" data-t="temporal-parity">Temporal Product</button>
            <button class="chip" data-t="mackey-glass">Chaotic Wave</button>
            <button class="chip" data-t="static-nonlinear">Static (No Memory)</button>
          </div>
          <div class="anim-mini-stats" id="p2-stats"></div>
        </div>
        <p class="anim-note" id="p2-note"></p>
      </div>
    </div>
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
      mq, me, needsMemory: task.needsMemory,
    };
    cursor = 0;

    statsEl.innerHTML = `
      <span>QRC accuracy: <strong style="color:var(--teal)">${Math.max(0, Math.round(mq.r2 * 100))}%</strong></span>
      <span>QELM accuracy: <strong style="color:var(--rose)">${Math.max(0, Math.round(me.r2 * 100))}%</strong></span>
    `;
    noteEl.innerHTML = task.needsMemory
      ? 'Watch the three qubits on the left: when <strong>QRC reuses state</strong>, past ripples stay alive across qubits so the teal readout hugs the dashed target. Switch to <strong>QELM (Reset)</strong> and the memory vanishes every step.'
      : 'On a <strong>static task</strong> with no memory needed, QELM matches QRC—showing why time-dependence is the dividing line.';
  }

  function draw() {
    if (!data) return;
    cursor = (cursor + 0.18) % data.y.length;
    const idx = Math.floor(cursor);

    const { ctx, w, h } = setupHiDPICanvas(canvas, 265);
    const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
    ctx.clearRect(0, 0, w, h);

    const teal = isDark ? '#2dd4bf' : '#0d9488';
    const rose = isDark ? '#fb7185' : '#e11d48';
    const sky = isDark ? '#38bdf8' : '#0284c7';
    const targetCol = isDark ? 'rgba(232,240,248,0.5)' : 'rgba(19,42,66,0.42)';

    // Left mini 3-qubit triangle pulsing with live state
    const leftW = Math.min(185, w * 0.27);
    const cx = leftW * 0.52;
    const cy = h * 0.53;
    const tri = [
      { x: cx - 36, y: cy },
      { x: cx + 28, y: cy - 42 },
      { x: cx + 28, y: cy + 42 },
    ];
    const obsRow = mode === 'qelm' ? data.qelmObs[idx] : data.qrcObs[idx];
    const zVals = [obsRow[0] || 0, obsRow[1] || 0, obsRow[2] || 0];

    ctx.font = '600 10px Inter, sans-serif';
    ctx.fillStyle = isDark ? '#9fb4ca' : '#6c849c';
    ctx.fillText(mode === 'qelm' ? '3 QUBITS (RESET)' : '3 QUBITS (REUSE)', 16, 22);

    // Triangle edges
    [[0, 1], [0, 2], [1, 2]].forEach(([a, b]) => {
      ctx.strokeStyle = mode === 'qelm'
        ? (isDark ? 'rgba(251,113,133,0.22)' : 'rgba(225,29,72,0.2)')
        : (isDark ? 'rgba(45,212,191,0.45)' : 'rgba(13,148,136,0.42)');
      ctx.lineWidth = mode === 'qelm' ? 1.2 : 2.1;
      ctx.beginPath(); ctx.moveTo(tri[a].x, tri[a].y); ctx.lineTo(tri[b].x, tri[b].y); ctx.stroke();
    });

    tri.forEach((pt, k) => {
      const glowR = 20 + Math.abs(zVals[k]) * 12;
      const g = ctx.createRadialGradient(pt.x, pt.y, 2, pt.x, pt.y, glowR);
      g.addColorStop(0, mode === 'qelm' ? 'rgba(225,29,72,0.22)' : 'rgba(13,148,136,0.28)');
      g.addColorStop(1, 'transparent');
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.arc(pt.x, pt.y, glowR, 0, Math.PI * 2); ctx.fill();

      ctx.fillStyle = isDark ? '#121c2d' : '#ffffff';
      ctx.strokeStyle = k === 0 ? sky : (mode === 'qelm' ? rose : teal);
      ctx.lineWidth = 1.8;
      ctx.beginPath(); ctx.arc(pt.x, pt.y, 15, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

      // Needle
      ctx.strokeStyle = k === 0 ? sky : (mode === 'qelm' ? rose : teal);
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(pt.x, pt.y);
      ctx.lineTo(pt.x + Math.sin(zVals[k] * 2) * 8, pt.y - zVals[k] * 10);
      ctx.stroke();
    });

    // Right: Animated scrolling prediction trace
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

    // Soft center gridline
    ctx.strokeStyle = isDark ? 'rgba(148,184,218,0.12)' : 'rgba(37,99,166,0.09)';
    ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(px, yOf(0)); ctx.lineTo(px + pw, yOf(0)); ctx.stroke();

    // Moving playhead line
    const playX = xOf(idx);
    ctx.strokeStyle = isDark ? 'rgba(56,189,248,0.28)' : 'rgba(2,132,199,0.22)';
    ctx.beginPath(); ctx.moveTo(playX, ptTop); ctx.lineTo(playX, ptTop + ph); ctx.stroke();

    const drawSeries = (arr, col, lw, dash = false, limit = arr.length) => {
      ctx.strokeStyle = col;
      ctx.lineWidth = lw;
      ctx.setLineDash(dash ? [5, 4] : []);
      ctx.beginPath();
      for (let i = 0; i < limit; i++) {
        const x = xOf(i), y = yOf(arr[i]);
        if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      }
      ctx.stroke();
      ctx.setLineDash([]);
    };

    // Full faint target + live drawn prediction up to playhead
    drawSeries(data.y, targetCol, 1.7, true, data.y.length);
    if (mode === 'qelm' || mode === 'both') {
      drawSeries(data.qelmPred, isDark ? 'rgba(251,113,133,0.32)' : 'rgba(225,29,72,0.25)', 1.5, false, data.y.length);
      drawSeries(data.qelmPred, rose, 2.3, false, idx + 1);
      ctx.fillStyle = rose;
      ctx.beginPath(); ctx.arc(playX, yOf(data.qelmPred[idx]), 4.2, 0, Math.PI * 2); ctx.fill();
    }
    if (mode === 'qrc' || mode === 'both') {
      drawSeries(data.qrcPred, isDark ? 'rgba(45,212,191,0.3)' : 'rgba(13,148,136,0.25)', 1.5, false, data.y.length);
      drawSeries(data.qrcPred, teal, 2.5, false, idx + 1);
      ctx.fillStyle = teal;
      ctx.beginPath(); ctx.arc(playX, yOf(data.qrcPred[idx]), 4.5, 0, Math.PI * 2); ctx.fill();
    }

    ctx.font = '600 10.5px Inter, sans-serif';
    ctx.fillStyle = isDark ? '#9fb4ca' : '#6c849c';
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
