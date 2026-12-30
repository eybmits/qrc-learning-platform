/**
 * Part 1 — Calm, Smoothly Animated 3D Bloch Sphere
 * Spring-animates quantum gates along the sphere, gently animates Lindblad dephasing,
 * and keeps readouts crisp and minimal with optional expandable density matrix.
 */

import { setupHiDPICanvas } from './math_linalg.js';
import { mathInline } from '../utils/math.js';

export function mountBlochLab(container) {
  let x = 0.56, y = 0.35, z = 0.75;
  const n0 = Math.hypot(x, y, z);
  x /= n0; y /= n0; z /= n0;

  // Target vector for smooth spring interpolation when pressing gate buttons
  let tx = x, ty = y, tz = z;
  let animatingGate = false;

  let camYaw = 0.6;
  let camPitch = 0.34;
  let autoSpin = false;
  let dephaseOn = false;
  let trail = [];
  let dragging = false;
  let lastPtr = { x: 0, y: 0 };
  let rafId = null;

  container.innerHTML = `
    <div class="anim-card">
      <div class="anim-header">
        <span class="anim-title">
          <span class="pulse-dot"></span>
          <span>Interactive Bloch Sphere</span>
        </span>
        <div class="anim-controls-bar">
          <button class="chip" data-gate="0">|0⟩</button>
          <button class="chip" data-gate="H">Hadamard H</button>
          <button class="chip" data-gate="X">Flip X</button>
          <button class="chip" data-gate="Z">Phase Z</button>
          <button class="chip" data-toggle="dephase">Dephase</button>
          <button class="chip" data-toggle="spin">Spin</button>
        </div>
      </div>

      <div class="anim-canvas-wrap" style="cursor:grab">
        <canvas class="bloch-canvas" style="height:310px" aria-label="Interactive animated 3D Bloch sphere"></canvas>
        <div style="position:absolute;top:10px;right:14px;font-size:11px;color:var(--text-muted);pointer-events:none">Drag to rotate</div>
      </div>

      <div class="anim-controls-footer">
        <div class="slider-inline-row">
          <div class="slider-group">
            <div class="slider-head"><span>Polar angle θ</span><span class="slider-val" id="b-th-v">41°</span></div>
            <input type="range" id="b-th" min="0" max="180" step="1" value="41" />
          </div>
          <div class="slider-group">
            <div class="slider-head"><span>Phase angle φ</span><span class="slider-val" id="b-ph-v">32°</span></div>
            <input type="range" id="b-ph" min="-180" max="180" step="1" value="32" />
          </div>
        </div>

        <div class="anim-mini-stats" id="b-stats"></div>

        <details class="deeper-box" style="margin:0">
          <summary>Show density matrix ρ</summary>
          <div class="deeper-body" id="b-rho-box" style="text-align:center"></div>
        </details>
      </div>
    </div>
  `;

  const canvas = container.querySelector('.bloch-canvas');
  const thSlider = container.querySelector('#b-th');
  const phSlider = container.querySelector('#b-ph');
  const thVal = container.querySelector('#b-th-v');
  const phVal = container.querySelector('#b-ph-v');
  const statsEl = container.querySelector('#b-stats');
  const rhoBox = container.querySelector('#b-rho-box');

  function syncUI() {
    const r = Math.min(1, Math.hypot(x, y, z));
    const th = r > 1e-4 ? Math.acos(Math.max(-1, Math.min(1, z / r))) : 0;
    const ph = Math.atan2(y, x);
    const thDeg = Math.round((th * 180) / Math.PI);
    const phDeg = Math.round((ph * 180) / Math.PI);
    thSlider.value = String(thDeg);
    phSlider.value = String(phDeg);
    thVal.textContent = `${thDeg}°`;
    phVal.textContent = `${phDeg}°`;

    const p0 = Math.round(50 * (1 + z));
    const p1 = 100 - p0;
    const purity = 0.5 * (1 + r * r);
    const c = Math.cos(th / 2).toFixed(2);
    const s = Math.sin(th / 2).toFixed(2);

    const stateStr = r > 0.98
      ? mathInline(`|\\psi\\rangle \\approx ${c}|0\\rangle + e^{i${phDeg}^\\circ}${s}|1\\rangle`)
      : `<span style="color:var(--amber);font-weight:600">Mixed state (r = ${r.toFixed(2)})</span>`;

    statsEl.innerHTML = `
      <span>State: ${stateStr}</span>
      <span>P(0) = <strong>${p0}%</strong> · P(1) = <strong>${p1}%</strong></span>
      <span>Purity = <strong>${purity.toFixed(2)}</strong></span>
    `;

    const r00 = (0.5 * (1 + z)).toFixed(2);
    const r11 = (0.5 * (1 - z)).toFixed(2);
    const re = (0.5 * x).toFixed(2);
    const im = (-0.5 * y).toFixed(2);
    const s1 = Number(im) >= 0 ? '+' : '-';
    const s2 = Number(im) >= 0 ? '-' : '+';
    const aim = Math.abs(Number(im)).toFixed(2);
    rhoBox.innerHTML = mathInline(`\\rho = \\begin{pmatrix} ${r00} & ${re} ${s1} ${aim}i \\\\ ${re} ${s2} ${aim}i & ${r11} \\end{pmatrix}`);
  }

  function setFromSliders() {
    animatingGate = false;
    const r = Math.max(0.05, Math.min(1, Math.hypot(x, y, z)));
    const th = (Number(thSlider.value) * Math.PI) / 180;
    const ph = (Number(phSlider.value) * Math.PI) / 180;
    x = r * Math.sin(th) * Math.cos(ph);
    y = r * Math.sin(th) * Math.sin(ph);
    z = r * Math.cos(th);
    tx = x; ty = y; tz = z;
    trail.push([x, y, z]);
    if (trail.length > 60) trail.shift();
    syncUI();
  }

  thSlider.addEventListener('input', setFromSliders);
  phSlider.addEventListener('input', setFromSliders);

  container.querySelectorAll('[data-gate]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const g = btn.dataset.gate;
      if (g === '0') { tx = 0; ty = 0; tz = 1; dephaseOn = false; container.querySelector('[data-toggle="dephase"]').classList.remove('active'); }
      else if (g === 'H') { const ox = tx, oy = ty, oz = tz; tx = oz; ty = -oy; tz = ox; }
      else if (g === 'X') { ty = -ty; tz = -tz; }
      else if (g === 'Z') { tx = -tx; ty = -ty; }
      animatingGate = true;
    });
  });

  container.querySelector('[data-toggle="dephase"]').addEventListener('click', (e) => {
    dephaseOn = !dephaseOn;
    e.currentTarget.classList.toggle('active', dephaseOn);
  });
  container.querySelector('[data-toggle="spin"]').addEventListener('click', (e) => {
    autoSpin = !autoSpin;
    e.currentTarget.classList.toggle('active', autoSpin);
  });

  canvas.addEventListener('pointerdown', (e) => {
    dragging = true;
    lastPtr = { x: e.clientX, y: e.clientY };
    canvas.setPointerCapture(e.pointerId);
  });
  canvas.addEventListener('pointermove', (e) => {
    if (!dragging) return;
    camYaw += (e.clientX - lastPtr.x) * 0.008;
    camPitch = Math.max(-1.1, Math.min(1.1, camPitch + (e.clientY - lastPtr.y) * 0.008));
    lastPtr = { x: e.clientX, y: e.clientY };
  });
  canvas.addEventListener('pointerup', () => { dragging = false; });

  function project(px, py, pz, cx, cy, R) {
    const rx = px * Math.cos(camYaw) - py * Math.sin(camYaw);
    const ry = px * Math.sin(camYaw) + py * Math.cos(camYaw);
    const ry2 = ry * Math.cos(camPitch) - pz * Math.sin(camPitch);
    const rz2 = ry * Math.sin(camPitch) + pz * Math.cos(camPitch);
    const p = 3.8 / (3.8 - ry2 * 0.5);
    return { sx: cx + rx * R * p, sy: cy - rz2 * R * p };
  }

  let frame = 0;
  function draw() {
    frame++;
    let dirty = false;

    if (animatingGate) {
      x += (tx - x) * 0.14;
      y += (ty - y) * 0.14;
      z += (tz - z) * 0.14;
      if (Math.hypot(tx - x, ty - y, tz - z) < 0.004) {
        x = tx; y = ty; z = tz;
        animatingGate = false;
      }
      dirty = true;
    }

    if (autoSpin) {
      const a = 0.022;
      const nx = x * Math.cos(a) - y * Math.sin(a);
      const ny = x * Math.sin(a) + y * Math.cos(a);
      x = nx; y = ny; tx = x; ty = y;
      dirty = true;
    }

    if (dephaseOn) {
      x *= 0.986; y *= 0.986;
      tx = x; ty = y;
      dirty = true;
    }

    if (dirty && frame % 2 === 0) {
      trail.push([x, y, z]);
      if (trail.length > 65) trail.shift();
      syncUI();
    }

    const { ctx, w, h } = setupHiDPICanvas(canvas, 310);
    const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
    ctx.clearRect(0, 0, w, h);

    const cx = w * 0.5;
    const cy = h * 0.51;
    const R = Math.min(w, h) * 0.36;

    // Soft glass sphere shading
    const grad = ctx.createRadialGradient(cx - R * 0.32, cy - R * 0.32, R * 0.08, cx, cy, R);
    grad.addColorStop(0, isDark ? 'rgba(96, 165, 250, 0.14)' : 'rgba(255, 255, 255, 0.95)');
    grad.addColorStop(1, isDark ? 'rgba(18, 28, 45, 0.6)' : 'rgba(219, 234, 254, 0.45)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(cx, cy, R, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = isDark ? 'rgba(148,184,218,0.34)' : 'rgba(37,99,166,0.28)';
    ctx.lineWidth = 1.4;
    ctx.stroke();

    const drawRing = (fn, col, dash = false) => {
      ctx.strokeStyle = col;
      ctx.lineWidth = 1;
      ctx.setLineDash(dash ? [4, 4] : []);
      ctx.beginPath();
      for (let i = 0; i <= 64; i++) {
        const a = (i / 64) * Math.PI * 2;
        const [px, py, pz] = fn(a);
        const pt = project(px, py, pz, cx, cy, R);
        if (i === 0) ctx.moveTo(pt.sx, pt.sy); else ctx.lineTo(pt.sx, pt.sy);
      }
      ctx.stroke();
      ctx.setLineDash([]);
    };

    drawRing((a) => [Math.cos(a), Math.sin(a), 0], isDark ? 'rgba(56,189,248,0.32)' : 'rgba(2,132,199,0.28)');
    drawRing((a) => [Math.cos(a), 0, Math.sin(a)], isDark ? 'rgba(148,184,218,0.14)' : 'rgba(37,99,166,0.12)', true);

    // Axes
    const axes = [
      { v: [0, 0, 1.14], n: [0, 0, -1.14], l1: '|0⟩', l2: '|1⟩' },
      { v: [1.16, 0, 0], n: [-1.16, 0, 0], l1: '|+⟩', l2: '|−⟩' },
      { v: [0, 1.16, 0], n: [0, -1.16, 0], l1: '|+i⟩', l2: '' },
    ];
    ctx.font = '600 12px Inter, sans-serif';
    axes.forEach((ax) => {
      const p1 = project(...ax.v, cx, cy, R);
      const p2 = project(...ax.n, cx, cy, R);
      ctx.strokeStyle = isDark ? 'rgba(148,184,218,0.22)' : 'rgba(37,99,166,0.18)';
      ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(p2.sx, p2.sy); ctx.lineTo(p1.sx, p1.sy); ctx.stroke();
      ctx.fillStyle = isDark ? '#93c5fd' : '#1e4e8c';
      ctx.fillText(ax.l1, p1.sx + 5, p1.sy + 4);
      if (ax.l2) {
        ctx.fillStyle = isDark ? '#6e86a0' : '#6c849c';
        ctx.fillText(ax.l2, p2.sx - 14, p2.sy + 12);
      }
    });

    // Motion trail
    if (trail.length > 1) {
      ctx.strokeStyle = isDark ? 'rgba(56,189,248,0.45)' : 'rgba(2,132,199,0.4)';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      trail.forEach((pt, idx) => {
        const p = project(pt[0], pt[1], pt[2], cx, cy, R);
        if (idx === 0) ctx.moveTo(p.sx, p.sy); else ctx.lineTo(p.sx, p.sy);
      });
      ctx.stroke();
    }

    // Vector arrow
    const o = project(0, 0, 0, cx, cy, R);
    const tip = project(x, y, z, cx, cy, R);
    const eq = project(x, y, 0, cx, cy, R);

    ctx.strokeStyle = isDark ? 'rgba(251,191,36,0.35)' : 'rgba(217,119,6,0.35)';
    ctx.setLineDash([3, 3]);
    ctx.lineWidth = 1.2;
    ctx.beginPath(); ctx.moveTo(o.sx, o.sy); ctx.lineTo(eq.sx, eq.sy); ctx.lineTo(tip.sx, tip.sy); ctx.stroke();
    ctx.setLineDash([]);

    const vecCol = isDark ? '#38bdf8' : '#2563a6';
    ctx.strokeStyle = vecCol;
    ctx.lineWidth = 3;
    ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(o.sx, o.sy); ctx.lineTo(tip.sx, tip.sy); ctx.stroke();

    ctx.fillStyle = vecCol;
    ctx.beginPath(); ctx.arc(tip.sx, tip.sy, 5.2, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = isDark ? '#ffffff' : '#ffffff';
    ctx.beginPath(); ctx.arc(tip.sx, tip.sy, 2, 0, Math.PI * 2); ctx.fill();

    rafId = requestAnimationFrame(draw);
  }

  syncUI();
  rafId = requestAnimationFrame(draw);
  return () => { if (rafId) cancelAnimationFrame(rafId); };
}
