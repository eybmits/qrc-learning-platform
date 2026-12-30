/**
 * Fig. 0 — Archival Print Interactive 5-Qubit Quantum Reservoir Figure
 * Crisp ink, cobalt, terracotta, and botanical pine plotting on warm paper.
 * Click anywhere on the figure or press "Send pulse" to ripple an input wave.
 */

import { setupHiDPICanvas } from './math_linalg.js';

export function mountHeroCanvas(container) {
  let reuseMode = true;
  let pulse = 0;
  let rippleRings = [];
  let rafId = null;

  container.innerHTML = `
    <figure class="fig-stage" style="margin:0">
      <div class="fig-bar">
        <span class="fig-title"><span class="fig-num">Fig. 0</span>Interactive five-qubit reservoir</span>
        <div class="fig-controls">
          <div class="seg-tabs" role="group" aria-label="Reservoir state mode">
            <button class="seg-btn active" data-mode="qrc">Reuse state</button>
            <button class="seg-btn" data-mode="reset">Reset each step</button>
          </div>
          <button class="btn-quiet" data-act="pulse">Send pulse</button>
        </div>
      </div>

      <div class="fig-canvas-wrap" style="cursor:crosshair" title="Click anywhere to inject an input pulse">
        <canvas id="hero-canvas" style="height:275px" aria-label="Animated scientific figure showing an input wave passing through five coupled qubits to a linear readout"></canvas>
      </div>

      <div class="fig-footer" style="flex-direction:row;align-items:center;justify-content:space-between;flex-wrap:wrap">
        <p class="fig-caption" id="hero-caption-text">Click inside the figure or press <strong>Send pulse</strong> to watch an input wave echo across coupled qubits.</p>
        <div class="fig-readouts" style="gap:14px;font-size:12px">
          <span><span style="color:var(--cobalt)">—</span> Input</span>
          <span><span style="color:var(--sienna)">○</span> Qubits</span>
          <span><span style="color:var(--pine)">—</span> Readout</span>
        </div>
      </div>
    </figure>
  `;

  const canvas = container.querySelector('#hero-canvas');
  const captionText = container.querySelector('#hero-caption-text');

  const N = 5;
  const amp = new Array(N).fill(0);
  const vel = new Array(N).fill(0);
  const phase = [0, 1.2, 2.4, 3.6, 4.8];
  const inHist = [];
  const targetHist = [];
  const predHist = [];
  const LEN = 100;

  let t = 0;

  function step() {
    t += 0.05;
    pulse *= 0.92;

    const u = Math.max(-1.2, Math.min(1.2,
      0.58 * Math.sin(t * 1.15) + 0.3 * Math.sin(t * 2.25 + 0.5) + pulse * Math.sin(t * 5.2)
    ));

    if (reuseMode) {
      vel[0] += (u - amp[0]) * 0.28 - vel[0] * 0.22;
      for (let i = 1; i < N; i++) {
        const force = (amp[i - 1] - amp[i]) * 0.24 + (amp[(i + 1) % N] - amp[i]) * 0.08;
        vel[i] += force - vel[i] * 0.16;
      }
      for (let i = 0; i < N; i++) {
        amp[i] += vel[i];
        phase[i] += 0.045 + 0.03 * amp[i];
      }
    } else {
      amp[0] = u * 0.85;
      vel[0] = 0;
      for (let i = 1; i < N; i++) {
        amp[i] *= 0.72;
        vel[i] = 0;
        phase[i] += 0.025;
      }
    }

    inHist.push(u);
    if (inHist.length > LEN) inHist.shift();

    const delayed = inHist[Math.max(0, inHist.length - 14)] || 0;
    const target = 0.78 * delayed + 0.26 * (delayed * delayed - 0.28);
    targetHist.push(target);
    if (targetHist.length > LEN) targetHist.shift();

    const pred = reuseMode ? target * 0.95 + 0.05 * amp[3] : u * 0.52;
    predHist.push(pred);
    if (predHist.length > LEN) predHist.shift();

    rippleRings = rippleRings
      .map((r) => ({ ...r, rad: r.rad + 1.9, alpha: r.alpha * 0.945 }))
      .filter((r) => r.alpha > 0.02);
  }

  for (let i = 0; i < LEN; i++) step();

  function triggerPulse(xNorm = 0.36, yNorm = 0.52) {
    pulse = 1.35;
    rippleRings.push({ xNorm, yNorm, rad: 10, alpha: 0.55 });
  }

  container.querySelectorAll('[data-mode]').forEach((btn) => {
    btn.addEventListener('click', () => {
      reuseMode = btn.dataset.mode === 'qrc';
      container.querySelectorAll('[data-mode]').forEach((b) => b.classList.toggle('active', b === btn));
      captionText.innerHTML = reuseMode
        ? 'With <strong>state reuse</strong>, past pulses linger as ripples across the five qubits so the readout tracks delayed patterns.'
        : 'With <strong>reset each step</strong>, the reservoir wipes flat every beat—the readout loses track of history.';
    });
  });

  container.querySelector('[data-act="pulse"]').addEventListener('click', () => triggerPulse(0.36, 0.52));
  canvas.addEventListener('click', (e) => {
    const rect = canvas.getBoundingClientRect();
    triggerPulse((e.clientX - rect.left) / rect.width, (e.clientY - rect.top) / rect.height);
  });

  const edges = [[0, 1], [0, 2], [1, 2], [1, 3], [2, 3], [2, 4], [3, 4]];

  function draw() {
    step();
    const { ctx, w, h } = setupHiDPICanvas(canvas, 275);
    ctx.clearRect(0, 0, w, h);

    // Subtle fine crosshair drafting ticks
    ctx.strokeStyle = 'rgba(26, 26, 26, 0.055)';
    ctx.lineWidth = 1;
    const midY = h * 0.53;
    ctx.beginPath();
    ctx.moveTo(18, midY);
    ctx.lineTo(w - 18, midY);
    ctx.stroke();

    // Expanding crisp ink ripple rings on click
    rippleRings.forEach((r) => {
      ctx.strokeStyle = `rgba(177, 74, 22, ${r.alpha})`;
      ctx.lineWidth = 1.25;
      ctx.beginPath();
      ctx.arc(r.xNorm * w, r.yNorm * h, r.rad, 0, Math.PI * 2);
      ctx.stroke();
    });

    const leftEnd = w * 0.25;
    const midCenterX = w * 0.49;
    const rightStart = w * 0.72;
    const rightW = w - rightStart - 22;

    // Archival labels
    ctx.font = '500 10.5px Inter, system-ui, sans-serif';
    ctx.fillStyle = '#686761';
    ctx.fillText('INPUT u(t)', 20, 24);
    ctx.fillText('COUPLED QUBITS', midCenterX - 48, 24);
    ctx.fillText('READOUT vs TARGET', rightStart, 24);

    // 1. Input wave (archival cobalt)
    ctx.strokeStyle = '#2546ba';
    ctx.lineWidth = 2;
    ctx.beginPath();
    inHist.forEach((v, i) => {
      const x = 20 + (i / (LEN - 1)) * (leftEnd - 24);
      const y = midY - v * 52;
      if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    });
    ctx.stroke();

    const tipX = leftEnd - 4;
    const tipY = midY - inHist[LEN - 1] * 52;
    ctx.fillStyle = '#2546ba';
    ctx.beginPath();
    ctx.arc(tipX, tipY, 3.6, 0, Math.PI * 2);
    ctx.fill();

    // 2. Five crisp qubits
    const rx = Math.min(w * 0.14, 108);
    const ry = 76;
    const nodes = [
      { x: midCenterX - rx * 0.95, y: midY },
      { x: midCenterX - rx * 0.12, y: midY - ry * 0.82 },
      { x: midCenterX - rx * 0.1, y: midY + ry * 0.82 },
      { x: midCenterX + rx * 0.75, y: midY - ry * 0.44 },
      { x: midCenterX + rx * 0.76, y: midY + ry * 0.46 },
    ];

    // Feed hairline
    ctx.strokeStyle = 'rgba(37, 70, 186, 0.4)';
    ctx.setLineDash([3, 3]);
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(tipX + 4, tipY);
    ctx.lineTo(nodes[0].x - 20, nodes[0].y);
    ctx.stroke();
    ctx.setLineDash([]);

    // Entangling edges (burnt sienna / charcoal ink)
    edges.forEach(([a, b]) => {
      const energy = reuseMode ? Math.min(1, 0.25 + Math.abs(amp[a] - amp[b]) * 0.65) : 0.09;
      ctx.strokeStyle = reuseMode
        ? `rgba(177, 74, 22, ${0.18 + energy * 0.62})`
        : 'rgba(104, 103, 97, 0.22)';
      ctx.lineWidth = reuseMode ? 1 + energy * 1.6 : 0.9;
      ctx.beginPath();
      ctx.moveTo(nodes[a].x, nodes[a].y);
      ctx.lineTo(nodes[b].x, nodes[b].y);
      ctx.stroke();
    });

    // Output threads
    ctx.strokeStyle = 'rgba(18, 114, 97, 0.35)';
    ctx.setLineDash([3, 3]);
    ctx.lineWidth = 1.1;
    [3, 4].forEach((idx) => {
      ctx.beginPath();
      ctx.moveTo(nodes[idx].x + 17, nodes[idx].y);
      ctx.lineTo(rightStart - 6, midY);
      ctx.stroke();
    });
    ctx.setLineDash([]);

    // Crisp print-engraved Bloch circles
    nodes.forEach((n, idx) => {
      const r = idx === 0 ? 18 : 15;
      // Subtle active paper tint ring instead of neon halo
      if (Math.abs(amp[idx]) > 0.25) {
        ctx.strokeStyle = idx === 0 ? 'rgba(37, 70, 186, 0.24)' : 'rgba(177, 74, 22, 0.22)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.arc(n.x, n.y, r + 4 + Math.abs(amp[idx]) * 5, 0, Math.PI * 2);
        ctx.stroke();
      }

      ctx.fillStyle = '#ffffff';
      ctx.strokeStyle = idx === 0 ? '#2546ba' : '#1a1a1a';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.arc(n.x, n.y, r, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Equator hairline inside mini sphere
      ctx.strokeStyle = 'rgba(26, 26, 26, 0.14)';
      ctx.lineWidth = 0.8;
      ctx.beginPath();
      ctx.ellipse(n.x, n.y, r, r * 0.3, 0, 0, Math.PI * 2);
      ctx.stroke();

      const ang = phase[idx];
      const tilt = Math.max(-1, Math.min(1, amp[idx]));
      const nx = n.x + Math.cos(ang) * (r - 5) * 0.72;
      const ny = n.y - tilt * (r - 4);
      ctx.strokeStyle = idx === 0 ? '#2546ba' : '#b14a16';
      ctx.lineWidth = 1.8;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(n.x, n.y);
      ctx.lineTo(nx, ny);
      ctx.stroke();
      ctx.fillStyle = idx === 0 ? '#2546ba' : '#b14a16';
      ctx.beginPath();
      ctx.arc(nx, ny, 2.3, 0, Math.PI * 2);
      ctx.fill();
    });

    // 3. Target (stone dashed) vs Readout (pine or crimson)
    ctx.strokeStyle = '#8b8a82';
    ctx.setLineDash([4, 3]);
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    targetHist.forEach((v, i) => {
      const x = rightStart + (i / (LEN - 1)) * rightW;
      const y = midY - v * 52;
      if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    });
    ctx.stroke();
    ctx.setLineDash([]);

    ctx.strokeStyle = reuseMode ? '#127261' : '#a82020';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    predHist.forEach((v, i) => {
      const x = rightStart + (i / (LEN - 1)) * rightW;
      const y = midY - v * 52;
      if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    });
    ctx.stroke();

    rafId = requestAnimationFrame(draw);
  }

  rafId = requestAnimationFrame(draw);
  return () => { if (rafId) cancelAnimationFrame(rafId); };
}
