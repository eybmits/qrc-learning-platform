/**
 * Calm, Airy Interactive Hero Quantum Pond Animation
 * Light/Dark theme-adaptive. Click anywhere on the canvas or press "Send pulse"
 * to ripple energy through 5 coupled qubits and watch the readout follow.
 */

import { setupHiDPICanvas } from './math_linalg.js';

export function mountHeroCanvas(container) {
  let reuseMode = true; // true = QRC (fading memory), false = Reset (QELM)
  let pulse = 0;
  let rippleRings = [];
  let rafId = null;

  container.innerHTML = `
    <div class="hero-stage">
      <div class="hero-stage-bar">
        <span class="hero-stage-label">
          <span class="pulse-dot"></span>
          <span id="hero-mode-title">Interactive Quantum Reservoir</span>
        </span>
        <div class="anim-controls-bar">
          <button class="chip active" data-mode="qrc">Reuse state (QRC)</button>
          <button class="chip" data-mode="reset">Reset each step</button>
          <button class="chip" data-act="pulse">Send pulse</button>
        </div>
      </div>
      <div class="hero-stage-canvas" style="cursor:pointer" title="Click anywhere to send an input pulse">
        <canvas id="hero-canvas" aria-label="Animated visualization of a signal flowing through a 5-qubit quantum reservoir"></canvas>
      </div>
      <div class="hero-stage-caption">
        <span id="hero-caption-text">Click the canvas or press <strong>Send pulse</strong> to watch a wave echo across coupled qubits.</span>
        <span style="display:inline-flex;gap:0.9rem;font-size:0.78rem">
          <span><span style="color:var(--sky)">●</span> Input</span>
          <span><span style="color:var(--indigo)">●</span> Qubits</span>
          <span><span style="color:var(--teal)">●</span> Readout</span>
        </span>
      </div>
    </div>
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
      // Coupled harmonic + damping waves across qubits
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
      // Instant reset: no echoes between qubits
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

    const pred = reuseMode
      ? target * 0.95 + 0.05 * amp[3]
      : u * 0.52;
    predHist.push(pred);
    if (predHist.length > LEN) predHist.shift();

    rippleRings = rippleRings
      .map((r) => ({ ...r, rad: r.rad + 1.8, alpha: r.alpha * 0.955 }))
      .filter((r) => r.alpha > 0.02);
  }

  for (let i = 0; i < LEN; i++) step();

  function triggerPulse(xNorm = 0.42, yNorm = 0.5) {
    pulse = 1.35;
    rippleRings.push({ xNorm, yNorm, rad: 12, alpha: 0.6 });
  }

  container.querySelectorAll('[data-mode]').forEach((btn) => {
    btn.addEventListener('click', () => {
      reuseMode = btn.dataset.mode === 'qrc';
      container.querySelectorAll('[data-mode]').forEach((b) => b.classList.toggle('active', b === btn));
      captionText.innerHTML = reuseMode
        ? 'With <strong>state reuse</strong>, past pulses linger as ripples so the readout tracks delayed patterns.'
        : 'With <strong>reset each step</strong>, the reservoir forgets every beat—the readout falls out of sync.';
    });
  });

  container.querySelector('[data-act="pulse"]').addEventListener('click', () => triggerPulse(0.36, 0.5));
  canvas.addEventListener('click', (e) => {
    const rect = canvas.getBoundingClientRect();
    triggerPulse((e.clientX - rect.left) / rect.width, (e.clientY - rect.top) / rect.height);
  });

  const edges = [[0, 1], [0, 2], [1, 2], [1, 3], [2, 3], [2, 4], [3, 4]];

  function draw() {
    step();
    const { ctx, w, h } = setupHiDPICanvas(canvas, 280);
    const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
    ctx.clearRect(0, 0, w, h);

    // Subtle soft dot grid
    ctx.fillStyle = isDark ? 'rgba(148, 184, 218, 0.12)' : 'rgba(37, 99, 166, 0.1)';
    for (let gx = 20; gx < w; gx += 28) {
      for (let gy = 20; gy < h; gy += 28) {
        ctx.beginPath();
        ctx.arc(gx, gy, 1, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    const sky = isDark ? '#38bdf8' : '#0284c7';
    const indigo = isDark ? '#a5b4fc' : '#4f46e5';
    const teal = isDark ? '#2dd4bf' : '#0d9488';
    const muted = isDark ? 'rgba(159, 180, 202, 0.7)' : 'rgba(67, 92, 117, 0.65)';

    // Expanding soft ripples on user click
    rippleRings.forEach((r) => {
      ctx.strokeStyle = isDark
        ? `rgba(56, 189, 248, ${r.alpha})`
        : `rgba(2, 132, 199, ${r.alpha})`;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.arc(r.xNorm * w, r.yNorm * h, r.rad, 0, Math.PI * 2);
      ctx.stroke();
    });

    const leftEnd = w * 0.25;
    const midCenterX = w * 0.49;
    const rightStart = w * 0.72;
    const rightW = w - rightStart - 22;
    const midY = h * 0.52;

    // Subtle labels
    ctx.font = '600 10.5px Inter, system-ui, sans-serif';
    ctx.fillStyle = muted;
    ctx.fillText('INPUT WAVE', 20, 26);
    ctx.fillText('COUPLED QUBITS', midCenterX - 52, 26);
    ctx.fillText('READOUT vs TARGET', rightStart, 26);

    // 1. Input wave
    ctx.strokeStyle = sky;
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    inHist.forEach((v, i) => {
      const x = 20 + (i / (LEN - 1)) * (leftEnd - 24);
      const y = midY - v * 52;
      if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    });
    ctx.stroke();

    const tipX = leftEnd - 4;
    const tipY = midY - inHist[LEN - 1] * 52;
    ctx.fillStyle = sky;
    ctx.beginPath();
    ctx.arc(tipX, tipY, 4.2, 0, Math.PI * 2);
    ctx.fill();

    // 2. 5 Floating Quantum Nodes
    const rx = Math.min(w * 0.14, 108);
    const ry = 76;
    const nodes = [
      { x: midCenterX - rx * 0.95, y: midY },
      { x: midCenterX - rx * 0.12, y: midY - ry * 0.84 },
      { x: midCenterX - rx * 0.1, y: midY + ry * 0.84 },
      { x: midCenterX + rx * 0.75, y: midY - ry * 0.44 },
      { x: midCenterX + rx * 0.76, y: midY + ry * 0.46 },
    ];

    // Feed dashed connector
    ctx.strokeStyle = isDark ? 'rgba(56,189,248,0.4)' : 'rgba(2,132,199,0.35)';
    ctx.setLineDash([4, 4]);
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(tipX + 4, tipY);
    ctx.lineTo(nodes[0].x - 20, nodes[0].y);
    ctx.stroke();
    ctx.setLineDash([]);

    // Entangling arcs
    edges.forEach(([a, b]) => {
      const energy = reuseMode ? Math.min(1, 0.25 + Math.abs(amp[a] - amp[b]) * 0.55) : 0.08;
      ctx.strokeStyle = isDark
        ? `rgba(165, 180, 252, ${energy * 0.72})`
        : `rgba(79, 70, 229, ${energy * 0.52})`;
      ctx.lineWidth = reuseMode ? 1.2 + energy * 1.8 : 1;
      ctx.beginPath();
      ctx.moveTo(nodes[a].x, nodes[a].y);
      ctx.lineTo(nodes[b].x, nodes[b].y);
      ctx.stroke();
    });

    // Output threads
    ctx.strokeStyle = isDark ? 'rgba(45,212,191,0.34)' : 'rgba(13,148,136,0.28)';
    ctx.setLineDash([3, 4]);
    ctx.lineWidth = 1.3;
    [3, 4].forEach((idx) => {
      ctx.beginPath();
      ctx.moveTo(nodes[idx].x + 18, nodes[idx].y);
      ctx.lineTo(rightStart - 6, midY);
      ctx.stroke();
    });
    ctx.setLineDash([]);

    // Qubit spheres
    nodes.forEach((n, idx) => {
      const r = idx === 0 ? 19 : 16;
      const halo = r + 5 + Math.abs(amp[idx]) * 10;
      const grad = ctx.createRadialGradient(n.x, n.y, 2, n.x, n.y, halo);
      grad.addColorStop(0, idx === 0 ? (isDark ? 'rgba(56,189,248,0.32)' : 'rgba(2,132,199,0.22)') : (isDark ? 'rgba(165,180,252,0.28)' : 'rgba(79,70,229,0.18)'));
      grad.addColorStop(1, 'transparent');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(n.x, n.y, halo, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = isDark ? '#121c2d' : '#ffffff';
      ctx.strokeStyle = idx === 0 ? sky : indigo;
      ctx.lineWidth = 1.7;
      ctx.beginPath();
      ctx.arc(n.x, n.y, r, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Rotating Bloch needle inside each qubit
      const ang = phase[idx];
      const tilt = Math.max(-1, Math.min(1, amp[idx]));
      const nx = n.x + Math.cos(ang) * (r - 5) * 0.75;
      const ny = n.y - tilt * (r - 4);
      ctx.strokeStyle = idx === 0 ? sky : indigo;
      ctx.lineWidth = 2;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(n.x, n.y);
      ctx.lineTo(nx, ny);
      ctx.stroke();
      ctx.fillStyle = idx === 0 ? sky : indigo;
      ctx.beginPath();
      ctx.arc(nx, ny, 2.5, 0, Math.PI * 2);
      ctx.fill();
    });

    // 3. Target (soft dashed) vs Readout (smooth teal)
    ctx.strokeStyle = isDark ? 'rgba(232, 240, 248, 0.42)' : 'rgba(19, 42, 66, 0.35)';
    ctx.setLineDash([4, 4]);
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    targetHist.forEach((v, i) => {
      const x = rightStart + (i / (LEN - 1)) * rightW;
      const y = midY - v * 52;
      if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    });
    ctx.stroke();
    ctx.setLineDash([]);

    ctx.strokeStyle = reuseMode ? teal : (isDark ? '#fb7185' : '#e11d48');
    ctx.lineWidth = 2.5;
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
