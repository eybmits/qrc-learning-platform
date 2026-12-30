/**
 * Fig. 4 — Archival Print Physical Hardware Propagation Figure
 */

import { setupHiDPICanvas } from './math_linalg.js';

const HARDWARE = [
  {
    id: 'superconducting',
    label: 'Superconducting',
    speed: '10–100 ns',
    coherence: '50–300 μs',
    note: '<strong>Superconducting transmons:</strong> Microwave pulses hop across a 2D chip grid in nanoseconds. Fast throughput, traded against frequency drift and periodic recalibration.',
  },
  {
    id: 'rydberg',
    label: 'Neutral atoms',
    speed: '0.5–5 μs',
    coherence: '1–10 ms',
    note: '<strong>Rydberg atom arrays:</strong> Optical-tweezer atoms arranged in custom 2D shapes interact via 1/r⁶ Rydberg forces, naturally implementing analog Ising reservoirs over 100+ qubits.',
  },
  {
    id: 'photonic',
    label: 'Photonic loop',
    speed: 'ps–ns (GHz)',
    coherence: 'Loss-limited',
    note: '<strong>Photonic delay loop:</strong> A single nonlinear optical device paired with a fiber loop turns time slots into virtual nodes circulating at the speed of light.',
  },
  {
    id: 'ions',
    label: 'Trapped ions',
    speed: '20–200 μs',
    coherence: '10 ms–10 s',
    note: '<strong>Trapped ions:</strong> Shared vibrational modes couple every ion to every other ion (all-to-all connectivity) with long quantum coherence.',
  },
];

export function mountHardwareLab(container) {
  let active = HARDWARE[0];
  let pulseTime = 0;
  let rafId = null;

  container.innerHTML = `
    <figure class="fig-stage">
      <div class="fig-bar">
        <span class="fig-title"><span class="fig-num">Fig. 4</span>Signal propagation across hardware</span>
        <div class="fig-controls">
          <div class="seg-tabs" role="group" aria-label="Hardware platform">
            ${HARDWARE.map((h, i) => `<button class="seg-btn ${i === 0 ? 'active' : ''}" data-hw="${h.id}">${h.label}</button>`).join('')}
          </div>
          <button class="btn-quiet" data-act="fire">Send pulse</button>
        </div>
      </div>

      <div class="fig-canvas-wrap" style="cursor:crosshair" title="Click to send a fresh pulse">
        <canvas id="p4-canvas" style="height:240px" aria-label="Animated pulse traveling across physical quantum reservoir hardware"></canvas>
      </div>

      <div class="fig-footer">
        <div class="fig-readouts" id="p4-stats"></div>
        <p class="fig-caption" id="p4-note"></p>
      </div>
    </figure>
  `;

  const canvas = container.querySelector('#p4-canvas');
  const statsEl = container.querySelector('#p4-stats');
  const noteEl = container.querySelector('#p4-note');

  function updateInfo() {
    statsEl.innerHTML = `
      <span>Timescale: <strong>${active.speed}</strong></span>
      <span>Coherence: <strong>${active.coherence}</strong></span>
    `;
    noteEl.innerHTML = active.note;
  }

  function buildGeometry(id, w, h) {
    const cx = w * 0.5, cy = h * 0.52;
    const pts = [];
    const edges = [];

    if (id === 'superconducting') {
      const cols = 4, rows = 3, sx = 72, sy = 56;
      const x0 = cx - ((cols - 1) * sx) / 2;
      const y0 = cy - ((rows - 1) * sy) / 2;
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const i = r * cols + c;
          pts.push({ x: x0 + c * sx, y: y0 + r * sy, dist: r + c });
          if (c + 1 < cols) edges.push([i, i + 1]);
          if (r + 1 < rows) edges.push([i, i + cols]);
        }
      }
    } else if (id === 'rydberg') {
      const coords = [
        [-1.3, -0.7], [-0.43, -0.7], [0.43, -0.7], [1.3, -0.7],
        [-0.86, 0.05], [0, 0.05], [0.86, 0.05],
        [-1.3, 0.8], [-0.43, 0.8], [0.43, 0.8], [1.3, 0.8],
      ];
      const sc = 80;
      coords.forEach(([px, py]) => {
        const x = cx + px * sc, y = cy + py * sc * 0.85;
        const dist = Math.hypot(x - (cx - 1.3 * sc), y - (cy - 0.7 * sc * 0.85)) / 62;
        pts.push({ x, y, dist });
      });
      for (let i = 0; i < pts.length; i++) {
        for (let j = i + 1; j < pts.length; j++) {
          if (Math.hypot(pts[i].x - pts[j].x, pts[i].y - pts[j].y) < 102) edges.push([i, j]);
        }
      }
    } else if (id === 'photonic') {
      const n = 12, rx = Math.min(w * 0.34, 175), ry = 70;
      for (let i = 0; i < n; i++) {
        const a = (i / n) * Math.PI * 2 - Math.PI;
        pts.push({ x: cx + Math.cos(a) * rx, y: cy + Math.sin(a) * ry, dist: i * 0.52 });
        edges.push([i, (i + 1) % n]);
      }
    } else {
      const n = 7, span = Math.min(w * 0.72, 420);
      for (let i = 0; i < n; i++) {
        pts.push({ x: cx - span / 2 + (i / (n - 1)) * span, y: cy + 12, dist: i * 0.55 });
      }
      for (let i = 0; i < n; i++) {
        for (let j = i + 1; j < n; j++) edges.push([i, j]);
      }
    }
    return { pts, edges };
  }

  let t = 0;
  function draw() {
    t += 0.04;
    pulseTime += 0.075;
    if (pulseTime > 8.5) pulseTime = 0;

    const { ctx, w, h } = setupHiDPICanvas(canvas, 240);
    ctx.clearRect(0, 0, w, h);

    const { pts, edges } = buildGeometry(active.id, w, h);

    const energies = pts.map((p) => {
      const d = pulseTime - p.dist * 0.75;
      if (d < 0) return 0.06 + 0.03 * Math.sin(t + p.dist);
      return Math.min(1, Math.exp(-d * 0.55) * (0.65 + 0.35 * Math.cos(d * 3.2)));
    });

    edges.forEach(([a, b]) => {
      const e = (energies[a] + energies[b]) * 0.5;
      ctx.strokeStyle = `rgba(177, 74, 22, ${0.14 + e * 0.68})`;
      ctx.lineWidth = 1 + e * 1.6;
      ctx.beginPath();
      if (active.id === 'ions') {
        const midX = (pts[a].x + pts[b].x) * 0.5;
        const arc = Math.abs(b - a) * 18;
        ctx.moveTo(pts[a].x, pts[a].y);
        ctx.quadraticCurveTo(midX, pts[a].y - arc, pts[b].x, pts[b].y);
      } else {
        ctx.moveTo(pts[a].x, pts[a].y);
        ctx.lineTo(pts[b].x, pts[b].y);
      }
      ctx.stroke();
    });

    // Crisp orbiting optical pulse bead for photonic loop
    if (active.id === 'photonic') {
      const ang = (pulseTime / 8.5) * Math.PI * 2 - Math.PI;
      const rx = Math.min(w * 0.34, 175), ry = 70;
      const px = w * 0.5 + Math.cos(ang) * rx;
      const py = h * 0.52 + Math.sin(ang) * ry;
      ctx.strokeStyle = '#2546ba';
      ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.arc(px, py, 14, 0, Math.PI * 2); ctx.stroke();
      ctx.fillStyle = '#2546ba';
      ctx.beginPath(); ctx.arc(px, py, 4.5, 0, Math.PI * 2); ctx.fill();
    }

    pts.forEach((p, idx) => {
      const e = energies[idx];
      if (e > 0.35) {
        ctx.strokeStyle = idx === 0 ? 'rgba(37, 70, 186, 0.35)' : `rgba(177, 74, 22, ${e * 0.38})`;
        ctx.lineWidth = 1;
        ctx.beginPath(); ctx.arc(p.x, p.y, 13 + e * 6, 0, Math.PI * 2); ctx.stroke();
      }

      ctx.fillStyle = '#ffffff';
      ctx.strokeStyle = idx === 0 ? '#2546ba' : (e > 0.45 ? '#b14a16' : '#1a1a1a');
      ctx.lineWidth = 1.3 + e * 0.9;
      ctx.beginPath(); ctx.arc(p.x, p.y, 8.5 + e * 2.2, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

      ctx.fillStyle = idx === 0 ? '#2546ba' : '#b14a16';
      ctx.globalAlpha = 0.2 + e * 0.8;
      ctx.beginPath(); ctx.arc(p.x, p.y, 3.2, 0, Math.PI * 2); ctx.fill();
      ctx.globalAlpha = 1;
    });

    rafId = requestAnimationFrame(draw);
  }

  container.querySelectorAll('[data-hw]').forEach((b) => {
    b.addEventListener('click', () => {
      active = HARDWARE.find((h) => h.id === b.dataset.hw) || HARDWARE[0];
      container.querySelectorAll('[data-hw]').forEach((x) => x.classList.toggle('active', x === b));
      pulseTime = 0;
      updateInfo();
    });
  });

  const fire = () => { pulseTime = 0; };
  container.querySelector('[data-act="fire"]').addEventListener('click', fire);
  canvas.addEventListener('click', fire);

  updateInfo();
  rafId = requestAnimationFrame(draw);
  return () => { if (rafId) cancelAnimationFrame(rafId); };
}
