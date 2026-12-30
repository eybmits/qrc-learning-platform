/**
 * QRC Lab — Real Quantum Reservoir & Classical ESN Numerical Engine
 * Supports 2–4 qubit density-matrix TFIM quantum reservoir dynamics,
 * classical leaky ESNs, Ridge regression, memory capacity, and chaotic benchmarks.
 */

export function mulberry32(seed) {
  let a = seed >>> 0;
  return function () {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function randn(rng) {
  let u = 0;
  let v = 0;
  while (u === 0) u = rng();
  while (v === 0) v = rng();
  return Math.sqrt(-2.0 * Math.log(u)) * Math.cos(2.0 * Math.PI * v);
}

/* ---------- Complex Matrix Utilities (flat Float64Arrays: re, im) ---------- */

function cMatCreate(d) {
  return { d, re: new Float64Array(d * d), im: new Float64Array(d * d) };
}

function cMatIdentity(d) {
  const m = cMatCreate(d);
  for (let i = 0; i < d; i++) m.re[i * d + i] = 1;
  return m;
}

function cMatMul(A, B) {
  const d = A.d;
  const C = cMatCreate(d);
  const are = A.re, aim = A.im, bre = B.re, bim = B.im, cre = C.re, cim = C.im;
  for (let i = 0; i < d; i++) {
    const iOff = i * d;
    for (let k = 0; k < d; k++) {
      const ar = are[iOff + k];
      const ai = aim[iOff + k];
      if (ar === 0 && ai === 0) continue;
      const kOff = k * d;
      for (let j = 0; j < d; j++) {
        const br = bre[kOff + j];
        const bi = bim[kOff + j];
        cre[iOff + j] += ar * br - ai * bi;
        cim[iOff + j] += ar * bi + ai * br;
      }
    }
  }
  return C;
}

function cMatDagger(A) {
  const d = A.d;
  const B = cMatCreate(d);
  for (let i = 0; i < d; i++) {
    for (let j = 0; j < d; j++) {
      B.re[j * d + i] = A.re[i * d + j];
      B.im[j * d + i] = -A.im[i * d + j];
    }
  }
  return B;
}

/**
 * Computes U = exp(-i * H * dt) for real symmetric Hamiltonian H using scaling & squaring.
 */
function unitaryFromRealH(Hre, d, dt) {
  // Estimate 1-norm
  let norm = 0;
  for (let i = 0; i < d; i++) {
    let rowSum = 0;
    for (let j = 0; j < d; j++) rowSum += Math.abs(Hre[i * d + j] * dt);
    if (rowSum > norm) norm = rowSum;
  }
  const s = Math.max(0, Math.ceil(Math.log2(Math.max(1, norm * 2))));
  const scale = dt / Math.pow(2, s);

  // A = -i * H * scale
  const A = cMatCreate(d);
  for (let idx = 0; idx < d * d; idx++) {
    A.im[idx] = -Hre[idx] * scale;
  }

  // Taylor series up to 8th order: I + A + A^2/2! + ...
  let U = cMatIdentity(d);
  let term = cMatIdentity(d);
  for (let k = 1; k <= 8; k++) {
    term = cMatMul(term, A);
    const inv = 1 / k;
    for (let idx = 0; idx < d * d; idx++) {
      term.re[idx] *= inv;
      term.im[idx] *= inv;
      U.re[idx] += term.re[idx];
      U.im[idx] += term.im[idx];
    }
  }

  // Squaring s times
  for (let p = 0; p < s; p++) {
    U = cMatMul(U, U);
  }
  return U;
}

/**
 * Build disordered TFIM Hamiltonian on n qubits (d = 2^n):
 * H = sum_{i<j} J_{ij} Z_i Z_j + sum_i (hx_i X_i + hz_i Z_i)
 * Symmetry-breaking local fields ensure non-degenerate feature modes.
 */
function buildTFIMHamiltonian(nQubits, J, hx, seed = 42) {
  const d = 1 << nQubits;
  const H = new Float64Array(d * d);
  const rng = mulberry32(seed);

  const Jmat = [];
  for (let i = 0; i < nQubits; i++) {
    Jmat[i] = [];
    for (let j = i + 1; j < nQubits; j++) {
      Jmat[i][j] = J * (0.45 + 1.1 * rng());
    }
  }
  const hz = Array.from({ length: nQubits }, (_, i) => (0.25 + 0.35 * i) * (rng() * 1.4 - 0.5));
  const hxLocal = Array.from({ length: nQubits }, () => hx * (0.7 + 0.6 * rng()));

  for (let basis = 0; basis < d; basis++) {
    let diag = 0;
    for (let i = 0; i < nQubits; i++) {
      const zi = ((basis >> (nQubits - 1 - i)) & 1) ? -1 : 1;
      diag += hz[i] * zi;
      for (let j = i + 1; j < nQubits; j++) {
        const zj = ((basis >> (nQubits - 1 - j)) & 1) ? -1 : 1;
        diag += Jmat[i][j] * zi * zj;
      }
    }
    H[basis * d + basis] = diag;

    for (let i = 0; i < nQubits; i++) {
      const flipped = basis ^ (1 << (nQubits - 1 - i));
      H[basis * d + flipped] += hxLocal[i];
    }
  }
  return H;
}

/**
 * Fujii-Nakajima input injection on qubit 0 (MSB) with tunable ancilla fading memory:
 *   rhoB_faded = (1 - eps) * Tr_0(rho) + eps * |0...0><0...0|
 *   rho_next   = rho_in(u_t) \otimes rhoB_faded
 * When eps = 1 (or fullReset = true), ancillas reset completely -> exact QELM limit.
 * When eps in (0, 1), qubit 0 faithfully receives u(t) while ancillas retain fading memory.
 */
function injectInputQubit0(rho, nQubits, u, alpha, eps, fullReset = false) {
  const d = 1 << nQubits;
  const half = d >> 1;
  const clamped = Math.max(-1.15, Math.min(1.15, u * alpha));
  const theta = Math.PI * 0.5 + clamped * 1.18;
  const phi = 0.65 * clamped;
  const c = Math.cos(theta / 2);
  const s = Math.sin(theta / 2);
  const p00 = c * c;
  const p11 = s * s;
  const p01Re = c * s * Math.cos(phi);
  const p01Im = -c * s * Math.sin(phi);

  const retention = fullReset ? 0 : Math.max(0, Math.min(1, 1 - eps));
  const resetWeight = 1 - retention;

  const out = cMatCreate(d);
  for (let a = 0; a < half; a++) {
    for (let b = 0; b < half; b++) {
      let trRe = retention * (rho.re[a * d + b] + rho.re[(a + half) * d + (b + half)]);
      const trIm = retention * (rho.im[a * d + b] + rho.im[(a + half) * d + (b + half)]);
      if (a === 0 && b === 0) trRe += resetWeight;

      if (trRe === 0 && trIm === 0) continue;

      // Block (0,0): p00 * tr
      const i00 = a * d + b;
      out.re[i00] = p00 * trRe;
      out.im[i00] = p00 * trIm;

      // Block (0,1): (p01Re + i p01Im) * (trRe + i trIm)
      const i01 = a * d + (b + half);
      out.re[i01] = p01Re * trRe - p01Im * trIm;
      out.im[i01] = p01Re * trIm + p01Im * trRe;

      // Block (1,0): (p01Re - i p01Im) * (trRe + i trIm)
      const i10 = (a + half) * d + b;
      out.re[i10] = p01Re * trRe + p01Im * trIm;
      out.im[i10] = p01Re * trIm - p01Im * trRe;

      // Block (1,1): p11 * tr
      const i11 = (a + half) * d + (b + half);
      out.re[i11] = p11 * trRe;
      out.im[i11] = p11 * trIm;
    }
  }
  return out;
}

function measureObservables(rho, nQubits, mode = 'Z+ZZ', shots = Infinity, rng = null) {
  const d = 1 << nQubits;
  const feats = [];

  const addNoise = (val) => {
    if (!Number.isFinite(shots) || shots <= 0) return val;
    const clamped = Math.max(-1, Math.min(1, val));
    const sigma = Math.sqrt(Math.max(1e-6, (1 - clamped * clamped) / shots));
    return Math.max(-1, Math.min(1, clamped + sigma * randn(rng)));
  };

  // 1-body <Z_i>
  for (let i = 0; i < nQubits; i++) {
    let expZ = 0;
    const shift = nQubits - 1 - i;
    for (let b = 0; b < d; b++) {
      const sign = ((b >> shift) & 1) ? -1 : 1;
      expZ += sign * rho.re[b * d + b];
    }
    feats.push(addNoise(expZ));
  }

  // 1-body <X_i> if requested
  if (mode === 'X+Z' || mode === 'Z+ZZ+X') {
    for (let i = 0; i < nQubits; i++) {
      let expX = 0;
      const mask = 1 << (nQubits - 1 - i);
      for (let b = 0; b < d; b++) {
        expX += rho.re[b * d + (b ^ mask)];
      }
      feats.push(addNoise(expX));
    }
  }

  // 2-body <Z_i Z_j> if requested
  if (mode === 'Z+ZZ' || mode === 'Z+ZZ+X') {
    for (let i = 0; i < nQubits; i++) {
      const si = nQubits - 1 - i;
      for (let j = i + 1; j < nQubits; j++) {
        const sj = nQubits - 1 - j;
        let expZZ = 0;
        for (let b = 0; b < d; b++) {
          const zi = ((b >> si) & 1) ? -1 : 1;
          const zj = ((b >> sj) & 1) ? -1 : 1;
          expZZ += zi * zj * rho.re[b * d + b];
        }
        feats.push(addNoise(expZZ));
      }
    }
  }

  return feats;
}

/**
 * Full TFIM Quantum Reservoir Simulation returning feature matrix [T][F] and purity trace.
 */
export function simulateTFIMReservoir(inputs, opts = {}) {
  const {
    nQubits = 3,
    J = 1.2,
    hx = 0.85,
    dt = 0.9,
    alpha = 0.9,
    eps = 0.35,
    fullReset = false,
    obsMode = 'Z+ZZ',
    shots = Infinity,
    vMultiplex = 2,
    seed = 42,
  } = opts;

  const d = 1 << nQubits;
  const H = buildTFIMHamiltonian(nQubits, J, hx, seed);
  const subDt = dt / vMultiplex;
  const U = unitaryFromRealH(H, d, subDt);
  const Ud = cMatDagger(U);
  const shotRng = mulberry32(seed + 777);

  let rho = cMatCreate(d);
  rho.re[0] = 1;

  const features = [];
  const purities = [];

  for (let t = 0; t < inputs.length; t++) {
    rho = injectInputQubit0(rho, nQubits, inputs[t], alpha, eps, fullReset);
    const stepFeats = [];

    // Virtual time-multiplexing substeps (Fujii & Nakajima 2017)
    for (let v = 0; v < vMultiplex; v++) {
      const tmp = cMatMul(U, rho);
      rho = cMatMul(tmp, Ud);
      const obs = measureObservables(rho, nQubits, obsMode, shots, shotRng);
      for (let k = 0; k < obs.length; k++) stepFeats.push(obs[k]);
    }

    let pur = 0;
    for (let i = 0; i < d; i++) {
      for (let j = 0; j < d; j++) {
        const re = rho.re[i * d + j];
        const im = rho.im[i * d + j];
        pur += re * re + im * im;
      }
    }
    purities.push(Math.min(1, Math.max(1 / d, pur)));
    features.push(stepFeats);
  }

  return { features, purities, nFeatures: features[0]?.length || 0 };
}

/* ---------- Classical Echo State Network (ESN) Engine ---------- */

export function buildESNWeights(N, spectralRadius, sparsity = 0.25, inputScale = 0.6, seed = 101) {
  const rng = mulberry32(seed);
  const W = new Float64Array(N * N);
  for (let i = 0; i < N * N; i++) {
    if (rng() < sparsity) W[i] = randn(rng);
  }
  // Estimate spectral radius via power iteration (normalized)
  let v = new Float64Array(N);
  for (let i = 0; i < N; i++) v[i] = rng() - 0.5;
  let eig = 1;
  for (let iter = 0; iter < 35; iter++) {
    const next = new Float64Array(N);
    let norm = 0;
    for (let i = 0; i < N; i++) {
      let s = 0;
      const off = i * N;
      for (let j = 0; j < N; j++) s += W[off + j] * v[j];
      next[i] = s;
      norm += s * s;
    }
    eig = Math.sqrt(norm) || 1;
    for (let i = 0; i < N; i++) v[i] = next[i] / eig;
  }
  const scale = spectralRadius / Math.max(1e-6, eig);
  for (let i = 0; i < N * N; i++) W[i] *= scale;

  const Win = new Float64Array(N);
  const bias = new Float64Array(N);
  for (let i = 0; i < N; i++) {
    Win[i] = (rng() * 2 - 1) * inputScale;
    bias[i] = (rng() * 2 - 1) * 0.15;
  }
  return { N, W, Win, bias };
}

export function runESN(inputs, weights, leak = 0.6, initState = null) {
  const { N, W, Win, bias } = weights;
  const h = initState ? Float64Array.from(initState) : new Float64Array(N);
  const states = [];
  for (let t = 0; t < inputs.length; t++) {
    const u = inputs[t];
    const next = new Float64Array(N);
    for (let i = 0; i < N; i++) {
      let rec = Win[i] * u + bias[i];
      const off = i * N;
      for (let j = 0; j < N; j++) rec += W[off + j] * h[j];
      next[i] = (1 - leak) * h[i] + leak * Math.tanh(rec);
    }
    for (let i = 0; i < N; i++) h[i] = next[i];
    states.push(Array.from(h));
  }
  return states;
}

/* ---------- Ridge Regression Linear Readout Solver ---------- */

function solveLinearSystem(A, b) {
  const n = b.length;
  // Augmented matrix
  const M = Array.from({ length: n }, (_, i) => {
    const row = new Float64Array(n + 1);
    for (let j = 0; j < n; j++) row[j] = A[i][j];
    row[n] = b[i];
    return row;
  });

  for (let col = 0; col < n; col++) {
    // Partial pivot
    let maxRow = col;
    let maxVal = Math.abs(M[col][col]);
    for (let r = col + 1; r < n; r++) {
      const v = Math.abs(M[r][col]);
      if (v > maxVal) {
        maxVal = v;
        maxRow = r;
      }
    }
    if (maxRow !== col) {
      const tmp = M[col];
      M[col] = M[maxRow];
      M[maxRow] = tmp;
    }
    const pivot = M[col][col];
    if (Math.abs(pivot) < 1e-12) continue;

    for (let r = col + 1; r < n; r++) {
      const factor = M[r][col] / pivot;
      for (let c = col; c <= n; c++) {
        M[r][c] -= factor * M[col][c];
      }
    }
  }

  const x = new Float64Array(n);
  for (let i = n - 1; i >= 0; i--) {
    let sum = M[i][n];
    for (let j = i + 1; j < n; j++) sum -= M[i][j] * x[j];
    x[i] = Math.abs(M[i][i]) > 1e-12 ? sum / M[i][i] : 0;
  }
  return x;
}

export function fitRidgeReadout(features, targets, trainStart, trainEnd, lambda = 1e-3) {
  const F = features[0].length;
  const D = F + 1; // + bias column
  const XtX = Array.from({ length: D }, () => new Float64Array(D));
  const Xty = new Float64Array(D);

  for (let t = trainStart; t < trainEnd; t++) {
    const row = features[t];
    const y = targets[t];
    for (let i = 0; i < F; i++) {
      const ri = row[i];
      Xty[i] += ri * y;
      for (let j = i; j < F; j++) {
        XtX[i][j] += ri * row[j];
      }
      XtX[i][F] += ri;
    }
    Xty[F] += y;
    XtX[F][F] += 1;
  }

  // Symmetrize + ridge penalty on weights (not bias)
  for (let i = 0; i < D; i++) {
    for (let j = 0; j < i; j++) XtX[i][j] = XtX[j][i];
    if (i < F) XtX[i][i] += lambda;
    else XtX[i][i] += 1e-9;
  }

  const w = solveLinearSystem(XtX, Xty);

  const preds = features.map((row) => {
    let s = w[F];
    for (let i = 0; i < F; i++) s += w[i] * row[i];
    return s;
  });

  const evalRange = (start, end) => {
    let mse = 0;
    let mean = 0;
    const count = Math.max(1, end - start);
    for (let t = start; t < end; t++) mean += targets[t];
    mean /= count;
    let variance = 0;
    for (let t = start; t < end; t++) {
      const err = preds[t] - targets[t];
      mse += err * err;
      const d = targets[t] - mean;
      variance += d * d;
    }
    mse /= count;
    variance /= count;
    const nrmse = Math.sqrt(mse) / Math.max(1e-6, Math.sqrt(variance));
    const r2 = 1 - mse / Math.max(1e-6, variance);
    return { mse, nrmse, r2 };
  };

  return { weights: w, preds, evalRange };
}

export function computeCorrelationR2(a, b, start, end) {
  let ma = 0, mb = 0;
  const n = Math.max(1, end - start);
  for (let i = start; i < end; i++) { ma += a[i]; mb += b[i]; }
  ma /= n; mb /= n;
  let cov = 0, va = 0, vb = 0;
  for (let i = start; i < end; i++) {
    const da = a[i] - ma;
    const db = b[i] - mb;
    cov += da * db;
    va += da * da;
    vb += db * db;
  }
  if (va < 1e-12 || vb < 1e-12) return 0;
  return (cov * cov) / (va * vb);
}

/* ---------- Time-Series Benchmark Task Generators ---------- */

export function generateBenchmarkTask(taskId, length = 180, seed = 17) {
  const rng = mulberry32(seed);
  const u = new Array(length).fill(0);
  const y = new Array(length).fill(0);

  if (taskId === 'delayed-memory') {
    // Smooth + structured random input; target is u(t - 2)
    for (let t = 0; t < length; t++) {
      u[t] = 0.65 * (rng() * 2 - 1) + 0.35 * Math.sin(t * 0.28);
    }
    for (let t = 0; t < length; t++) {
      y[t] = t >= 2 ? u[t - 2] : 0;
    }
    return { u, y, label: 'Delayed Memory u(t − 2)', needsMemory: true };
  }

  if (taskId === 'temporal-parity') {
    // Nonlinear temporal mixing: u(t) * u(t - 1) + 0.5 * u(t - 1)
    for (let t = 0; t < length; t++) {
      u[t] = 0.85 * (rng() * 2 - 1);
    }
    for (let t = 0; t < length; t++) {
      y[t] = t >= 2 ? u[t] * u[t - 1] * 1.45 + 0.45 * u[t - 1] : 0;
    }
    return { u, y, label: 'Nonlinear Temporal Product u(t)·u(t−1)', needsMemory: true };
  }

  if (taskId === 'static-nonlinear') {
    // Purely static nonlinear function of current input u(t)
    for (let t = 0; t < length; t++) {
      u[t] = Math.sin(t * 0.21) * 0.65 + 0.35 * (rng() * 2 - 1);
      y[t] = u[t] * u[t] - 0.35 + 0.25 * Math.cos(2.4 * u[t]);
    }
    return { u, y, label: 'Static Nonlinear Map f(u(t))', needsMemory: false };
  }

  if (taskId === 'narma5') {
    for (let t = 0; t < length; t++) u[t] = 0.5 * rng();
    for (let t = 5; t < length; t++) {
      let sumY = 0;
      for (let k = 0; k < 5; k++) sumY += y[t - 1 - k];
      y[t] = 0.3 * y[t - 1] + 0.05 * y[t - 1] * sumY + 1.5 * u[t - 5] * u[t - 1] + 0.1;
      y[t] = Math.max(-1, Math.min(1, y[t]));
    }
    // Center u into [-1, 1] for quantum encoding
    const uNorm = u.map((v) => (v - 0.25) * 3.2);
    return { u: uNorm, y, label: 'NARMA-5 Nonlinear Benchmark', needsMemory: true };
  }

  if (taskId === 'sine-harmonic') {
    for (let t = 0; t < length; t++) {
      u[t] = Math.sin(t * 0.26);
      y[t] = 0.65 * Math.sin(t * 0.26 + 0.8) + 0.4 * Math.cos(2 * t * 0.26);
    }
    return { u, y, label: 'Phase-Shifted Harmonic Synthesis', needsMemory: true };
  }

  // Default: Mackey-Glass chaotic time series (tau = 17, stride 2, +4 horizon -> genuinely needs memory!)
  const tau = 17;
  const stride = 2;
  const total = (length + 10) * stride + 140;
  const mg = new Array(total).fill(0.9);
  for (let i = 0; i <= tau; i++) mg[i] = 0.9 + 0.09 * Math.sin(i * 0.45);
  for (let t = tau; t < total - 1; t++) {
    const xTau = mg[t - tau];
    const dx = (0.2 * xTau) / (1 + Math.pow(xTau, 10)) - 0.1 * mg[t];
    mg[t + 1] = mg[t] + dx * 0.9;
  }
  const sub = [];
  for (let i = 100; i < total; i += stride) sub.push(mg[i]);
  const mean = sub.reduce((a, b) => a + b, 0) / sub.length;
  const std = Math.sqrt(sub.reduce((a, b) => a + (b - mean) ** 2, 0) / sub.length) || 1;
  const norm = sub.map((v) => Math.max(-1.05, Math.min(1.05, (v - mean) / (std * 1.45))));
  for (let t = 0; t < length; t++) {
    u[t] = norm[t];
    y[t] = norm[t + 4];
  }
  return { u, y, label: 'Mackey-Glass Chaotic (+4 step)', needsMemory: true };
}

/**
 * Helper to size a canvas sharply for HiDPI screens.
 */
export function setupHiDPICanvas(canvas, cssHeight = null) {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const rect = canvas.getBoundingClientRect();
  const w = Math.max(240, Math.round(rect.width || 600));
  const h = Math.max(140, Math.round(cssHeight || rect.height || 300));
  if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
  }
  const ctx = canvas.getContext('2d');
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  return { ctx, w, h };
}
