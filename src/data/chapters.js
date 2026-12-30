/**
 * QRC — Concise, Airy 5-Part Technical Book Content
 * Short, scannable paragraphs paired with fluid interactive animations,
 * expandable math disclosures ("Go deeper"), and inline review cards.
 */

export const CHAPTERS = [
  /* ========================================================================
     PART 1: QUANTUM MECHANICS BASICS
     ======================================================================== */
  {
    slug: 'quantum-primer',
    number: '01',
    tag: 'Recommended first',
    recommended: true,
    title: 'Quantum Mechanics Basics',
    subtitle: 'Qubits, the Bloch sphere, entanglement, and why gentle noise gives a quantum system fading memory.',
    summary: 'A visual intuition for qubits, gates, density matrices, and open dynamics—with a live 3D Bloch sphere.',
    readTime: '6 min',
    sections: [
      {
        id: 'qubits',
        heading: 'From Bits to Qubits',
        blocks: [
          {
            type: 'p',
            text: 'A classical bit is either $0$ or $1$. A **qubit** can sit in any complex blend of both—a **superposition** $|\\psi\\rangle = \\alpha|0\\rangle + \\beta|1\\rangle$ with $|\\alpha|^2 + |\\beta|^2 = 1$.',
          },
          {
            type: 'p',
            text: 'Because $\\alpha$ and $\\beta$ carry a **relative phase**, different paths through a quantum system can reinforce or cancel each other—something classical coin flips cannot do.',
          },
        ],
      },
      {
        id: 'bloch-sphere',
        heading: 'Play with the Bloch Sphere',
        blocks: [
          {
            type: 'p',
            text: 'Any single-qubit state lives on or inside a unit sphere. The poles are $|0\\rangle$ and $|1\\rangle$, the equator holds equal superpositions, and **moving inside the sphere** means noise has mixed the state.',
          },
          { type: 'sim', id: 'bloch' },
          {
            type: 'deeper',
            title: 'Show Bloch & gate math',
            eq: '|\\psi\\rangle = \\cos\\frac{\\theta}{2}|0\\rangle + e^{i\\phi}\\sin\\frac{\\theta}{2}|1\\rangle, \\qquad U^\\dagger U = I',
            body: 'Quantum gates are unitary rotations on the sphere: $X, Y, Z$ rotate $180^\\circ$ around their axes, while Hadamard $H$ swaps the $Z$ and $X$ axes. Measuring in the $Z$ basis returns $0$ with probability $\\cos^2(\\theta/2)$ and $1$ with probability $\\sin^2(\\theta/2)$.',
          },
        ],
      },
      {
        id: 'entanglement',
        heading: 'Entanglement & Density Matrices',
        blocks: [
          {
            type: 'p',
            text: 'One qubit alone is just a spinning arrow. Coupling $n$ qubits with entangling interactions (like $\\text{CNOT}$ or Ising $Z_i Z_j$) links them inside a $2^n$-dimensional joint space where a single input spreads across all qubits at once.',
          },
          {
            type: 'p',
            text: 'Once qubits interact with each other or with an environment, we describe the system using a **density matrix** $\\rho$ instead of a single arrow $|\\psi\\rangle$. Any measurable feature is simply the average $\\langle\\hat{O}\\rangle = \\operatorname{Tr}(\\hat{O}\\rho)$.',
          },
          { type: 'checkpoint', id: 'p1-cp1', title: 'Quick Check · States & Gates' },
        ],
      },
      {
        id: 'open-systems',
        heading: 'Why Open-System Noise Helps Reservoirs',
        blocks: [
          {
            type: 'p',
            text: 'In standard quantum computing, noise is purely the enemy. In **Quantum Reservoir Computing**, gentle interaction with the environment plays a vital role: it makes old inputs **fade away** so the system never gets stuck in its starting state.',
          },
          {
            type: 'tip',
            text: '**The four-piece bridge to QRC:** Density matrix $\\rho(t)$ = reservoir memory; Hamiltonian $\\hat{H}$ = internal mixing; Lindblad noise / partial reset = fading memory; $\\operatorname{Tr}(\\hat{O}_k\\rho)$ = readout features.',
          },
          {
            type: 'deeper',
            title: 'Show Schrödinger & Lindblad equations',
            eq: '\\frac{d\\rho}{dt} = -\\frac{i}{\\hbar}[\\hat{H}, \\rho] + \\sum_k \\gamma_k \\left( L_k \\rho L_k^\\dagger - \\frac{1}{2}\\{L_k^\\dagger L_k, \\rho\\} \\right)',
            body: 'The first term is coherent unitary mixing ($U = e^{-i\\hat{H}t/\\hbar}$). The sum over jump operators $L_k$ models amplitude damping ($T_1$), pure dephasing ($T_2$), and depolarization—shrinking the Bloch vector inward and creating contractive fading memory.',
          },
          { type: 'checkpoint', id: 'p1-cp2', title: 'Quick Check · Density Matrices & Open Dynamics' },
        ],
      },
    ],
  },

  /* ========================================================================
     PART 2: WHAT IS QUANTUM RESERVOIR COMPUTING
     ======================================================================== */
  {
    slug: 'qrc',
    number: '02',
    tag: 'Core idea',
    title: 'What is Quantum Reservoir Computing?',
    subtitle: 'Keep the quantum physics fixed, reuse the state across time, and train only a simple linear readout.',
    summary: 'See why feature maps work, how QELM differs from QRC, and watch a live 3-qubit animation compare Reset vs. Reuse.',
    readTime: '6 min',
    sections: [
      {
        id: 'big-idea',
        heading: 'The Core Idea in Three Steps',
        blocks: [
          {
            type: 'p',
            text: 'Training a deep quantum circuit is hard because gradients vanish and hardware is noisy. **Quantum Reservoir Computing** skips training the quantum system altogether.',
          },
          {
            type: 'ul',
            items: [
              '**1. Drive:** Feed your input stream $u(t)$ into a fixed, coupled quantum system.',
              '**2. Measure:** Read out expectation values $z(t) = [\\langle O_1\\rangle, \\langle O_2\\rangle, \\dots]$ as features.',
              '**3. Fit a line:** Train only a simple classical linear readout $\\hat{y}(t) = w^\\top z(t) + b$.',
            ],
          },
          {
            type: 'tip',
            text: '**Think of an optical prism:** A prism never learns or changes shape—it simply fans white light into clean colors so a simple downstream rule can pick out what it needs.',
          },
        ],
      },
      {
        id: 'qelm-vs-qrc',
        heading: 'Watch the Difference: Reset vs. Reuse',
        blocks: [
          {
            type: 'p',
            text: 'If you **reset** the quantum system after every input, you get a **Quantum Extreme Learning Machine (QELM)**—great for independent static examples, but blind to the past.',
          },
          {
            type: 'p',
            text: 'If you **reuse** the evolving state $\\rho(t-1)$ when the next input $u(t)$ arrives, echoes of recent inputs linger and mix. That single change turns QELM into **Quantum Reservoir Computing**.',
          },
          { type: 'sim', id: 'qelm-qrc' },
          { type: 'checkpoint', id: 'p2-cp1', title: 'Quick Check · Feature Maps & QELM' },
        ],
      },
      {
        id: 'fading-memory',
        heading: 'Fading Memory & Washout',
        blocks: [
          {
            type: 'p',
            text: 'A useful reservoir needs **fading memory**: recent inputs leave a clear imprint on $\\rho(t)$, while very old inputs gradually dissolve. At the start of a sequence, we also discard a short **washout** window so the arbitrary initial state $\\rho(0)$ disappears before fitting weights.',
          },
          {
            type: 'deeper',
            title: 'Show QRC update equations',
            eq: '\\rho(t) = \\mathcal{F}\\bigl(\\rho(t-1), u(t)\\bigr), \\qquad z(t) = m\\bigl(\\rho(t)\\bigr), \\qquad \\hat{u}(t+1) = w^\\top z(t) + b',
            body: 'In the Fujii–Nakajima protocol, only qubit $0$ is refreshed with $u(t)$ while the remaining qubits preserve entangled history under fixed Ising evolution $U = e^{-i\\hat{H}\\Delta t}$.',
          },
          { type: 'checkpoint', id: 'p2-cp2', title: 'Quick Check · State Reuse & Fading Memory' },
        ],
      },
      {
        id: 'comparison',
        heading: 'QELM vs. QRC at a Glance',
        blocks: [
          {
            type: 'table',
            headers: ['', 'QELM (Static)', 'QRC (Temporal)'],
            rows: [
              ['Between inputs', 'Full reset to $|0\\dots 0\\rangle$', 'State $\\rho(t-1)$ carries forward'],
              ['Memory', 'None', 'Fading memory window'],
              ['Best for', 'Independent examples', 'Time series & sequences'],
              ['Training', 'Linear readout only', 'Linear readout only'],
              ['Mental image', 'Optical prism', 'Rippling quantum pond'],
            ],
          },
          { type: 'checkpoint', id: 'p2-cp3', title: 'Quick Check · QELM vs. QRC' },
        ],
      },
    ],
  },

  /* ========================================================================
     PART 3: WHY GO QUANTUM? FROM CLASSICAL TO QUANTUM RESERVOIRS
     ======================================================================== */
  {
    slug: 'echo-state',
    number: '03',
    tag: 'Classical vs Quantum',
    title: 'Why Go Quantum?',
    subtitle: 'What classical Echo State Networks already do well, where the edge of chaos lives, and where quantum dynamics actually stand out.',
    summary: 'Watch two twin reservoirs converge or split apart at the edge of chaos, then compare classical vs. quantum scaling honestly.',
    readTime: '6 min',
    sections: [
      {
        id: 'esn-idea',
        heading: 'The Classical Baseline: Echo State Networks',
        blocks: [
          {
            type: 'p',
            text: 'Before going quantum, meet the classical benchmark: an **Echo State Network (ESN)**. It feeds inputs into a fixed random web of $N$ artificial neurons and trains only the linear output weights via ridge regression.',
          },
          {
            type: 'p',
            text: 'To behave reliably, any reservoir needs the **Echo State Property (ESP)**: if you start two identical copies from different random states and feed them the same signal, their difference must shrink to zero.',
          },
        ],
      },
      {
        id: 'edge-of-chaos',
        heading: 'Explore the Edge of Chaos',
        blocks: [
          {
            type: 'p',
            text: 'A single dial—the **spectral radius** $\\rho$—steers the whole system. Too small and memories vanish instantly; too large and chaos tears identical inputs apart. Peak performance sits right at the **edge of chaos**.',
          },
          { type: 'sim', id: 'esn' },
          {
            type: 'deeper',
            title: 'Show ESN update & ridge readout equations',
            eq: 'h(t) = (1-\\alpha)h(t-1) + \\alpha\\tanh\\bigl(W_{\\text{in}}x(t) + W_{\\text{res}}h(t-1) + b\\bigr)',
            body: 'After washout, the linear readout solves closed-form ridge regression $W_{\\text{out}} = Y H^\\top (H H^\\top + \\beta I)^{-1}$. Checking singular values of $H$ and closed-loop rollouts diagnoses whether the reservoir truly carries rich modes.',
          },
          { type: 'checkpoint', id: 'p3-cp1', title: 'Quick Check · ESNs & Echo State Property' },
        ],
      },
      {
        id: 'why-quantum',
        heading: 'So When Does Quantum Actually Help?',
        blocks: [
          {
            type: 'p',
            text: '$N$ classical neurons live in an $N$-dimensional space. $N$ coupled qubits evolve inside a $2^N$-dimensional Hilbert space with $4^N - 1$ Pauli correlations—packing rich nonlinear mixing into very few physical units.',
          },
          {
            type: 'ul',
            items: [
              '**Where quantum shines:** Compact physical density, native analog speed, and **quantum-native data** (quantum sensors or optical states) that classical machines cannot read without tomography.',
              '**The honest catch:** Deeply scrambling large quantum systems suffer **exponential concentration**—expectation values flatten near $0$ and get buried under finite-shot noise.',
            ],
          },
          { type: 'checkpoint', id: 'p3-cp2', title: 'Quick Check · Scaling & Reality Check' },
        ],
      },
    ],
  },

  /* ========================================================================
     PART 4: PHYSICAL QUANTUM RESERVOIRS
     ======================================================================== */
  {
    slug: 'physical-reservoirs',
    number: '04',
    tag: 'Hardware',
    title: 'Physical Quantum Reservoirs',
    subtitle: 'Letting real physical hardware—photons, superconducting circuits, neutral atoms, and trapped ions—compute directly at native speeds.',
    summary: 'Watch pulses travel through four real hardware substrates and learn how drift and recalibration work in practice.',
    readTime: '5 min',
    sections: [
      {
        id: 'why-hardware',
        heading: 'Letting Nature Run the Simulation',
        blocks: [
          {
            type: 'p',
            text: 'Simulating dozens of entangled qubits on a digital computer is slow and memory-hungry. A **physical reservoir** skips the simulation completely: it feeds your signal directly into real matter or light and lets physics evolve it in nanoseconds.',
          },
          {
            type: 'p',
            text: 'Classical analog precursors—**photonic fiber loops**, **spintronic oscillators**, and **compliant mechanical bodies**—proved this paradigm works long before quantum chips matured.',
          },
        ],
      },
      {
        id: 'platforms',
        heading: 'Watch Signals Flow Across Four Platforms',
        blocks: [
          {
            type: 'p',
            text: 'Click a hardware platform below (or tap the canvas to send a fresh pulse) to see how connectivity and timescales differ across today’s leading reservoirs.',
          },
          { type: 'sim', id: 'hardware' },
          {
            type: 'deeper',
            title: 'Show photonic, spintronic & superconducting equations',
            eq: '\\hat{H} = \\sum_i \\omega_i \\hat{a}_i^\\dagger \\hat{a}_i + \\sum_i \\frac{\\delta_i}{2}\\hat{a}_i^\\dagger\\hat{a}_i^\\dagger\\hat{a}_i\\hat{a}_i + \\sum_{\\langle i,j\\rangle} g_{ij}(\\hat{a}_i^\\dagger\\hat{a}_j + \\hat{a}_j^\\dagger\\hat{a}_i)',
            body: 'Photonic loops create virtual nodes via $x_i(n+1) = f(\\eta x_{i-1}(n+1) + \\gamma x_i(n) + \\xi u_i(n))$; spintronics obey Landau–Lifshitz–Gilbert damping $\\frac{dM}{dt} = -\\gamma_0 M \\times H_{\\text{eff}} + \\frac{\\alpha}{M_s} M \\times \\frac{dM}{dt}$; NMR ensembles measure $\\sim 10^{20}$ molecules simultaneously without single-shot collapse.',
          },
          { type: 'checkpoint', id: 'p4-cp1', title: 'Quick Check · Analog & Photonic Substrates' },
        ],
      },
      {
        id: 'drift-reality',
        heading: 'Drift & Easy Recalibration',
        blocks: [
          {
            type: 'p',
            text: 'Real hardware slowly drifts as temperatures, laser powers, or qubit frequencies shift over hours. Even when the chip stays expressive, drift nudges its features out of alignment with old readout weights.',
          },
          {
            type: 'tip',
            text: '**A built-in advantage of QRC:** Because only the linear readout $W_{\\text{out}}$ is trained, refitting it on a brief probe sequence restores accuracy in milliseconds—without recalibrating every gate on the chip.',
          },
          { type: 'checkpoint', id: 'p4-cp2', title: 'Quick Check · Quantum Platforms & Calibration' },
        ],
      },
    ],
  },

  /* ========================================================================
     PART 5: MEASUREMENT AND READOUT
     ======================================================================== */
  {
    slug: 'measurement',
    number: '05',
    tag: 'Readout',
    title: 'Measurement and Readout',
    subtitle: 'How quantum states become classical numbers—balancing finite-shot noise, multi-qubit correlators, and measurement collapse.',
    summary: 'Watch individual quantum shots rain in and average out in real time, and see how strong collapse trades off against memory.',
    readTime: '5 min',
    sections: [
      {
        id: 'interface',
        heading: 'Measurement Defines the Features',
        blocks: [
          {
            type: 'p',
            text: 'Nothing inside a quantum state $\\rho(t)$ reaches your linear readout until you measure it. Each single shot only outputs a noisy binary click ($+1$ or $-1$), so you repeat the run $S$ times to estimate smooth expectation values like $\\langle Z_i \\rangle$ and pairwise correlators $\\langle Z_i Z_j \\rangle$.',
          },
          {
            type: 'tip',
            text: '**Free extra features:** From the exact same $Z$-basis bitstrings, classical post-processing extracts both single-qubit averages $\\langle Z_i \\rangle$ and two-body correlations $\\langle Z_i Z_j \\rangle$ at zero extra shot cost.',
          },
        ],
      },
      {
        id: 'shots-animation',
        heading: 'Watch Shots Accumulate & Collapse',
        blocks: [
          {
            type: 'p',
            text: 'Sampling error shrinks slowly as $1/\\sqrt{S}$—cutting noise by 10× takes 100× more shots. Meanwhile, **how strongly you measure** decides whether the quantum memory survives to the next step.',
          },
          { type: 'sim', id: 'measurement' },
          {
            type: 'deeper',
            title: 'Show POVM, shot-noise & backaction formulas',
            eq: '\\sigma(\\hat{\\mu}) = \\sqrt{\\frac{1 - \\langle O\\rangle^2}{S}}, \\qquad \\rho_m = \\frac{M_m \\rho M_m^\\dagger}{\\operatorname{Tr}(M_m \\rho M_m^\\dagger)}',
            body: 'Generalized measurements (POVMs $\\{E_m\\}$ with $\\sum_m E_m = I$, $p(m)=\\operatorname{Tr}(\\rho E_m)$) enable weak continuous monitoring or randomized classical shadows. Sequential protocols choose between **rewind/restart** (exact but slow), **subset mid-circuit readout** (doubles as fading memory), or **weak monitoring** (preserves coherence).',
          },
          { type: 'checkpoint', id: 'p5-cp1', title: 'Quick Check · Shots & Backaction' },
        ],
      },
      {
        id: 'reporting',
        heading: 'A Clean Checklist for Real Experiments',
        blocks: [
          {
            type: 'p',
            text: 'Whenever you read or run a QRC experiment, five details separate real hardware viability from noiseless simulation:',
          },
          {
            type: 'ul',
            items: [
              '**Observables & bases:** Which $\\langle Z_i\\rangle$, $\\langle Z_i Z_j\\rangle$, or POVMs form $z_t$.',
              '**Shot budget $S$:** Exact shots per step and ridge regularization $\\lambda$.',
              '**Readout timing:** Terminal rewind, mid-circuit subset, or weak continuous monitoring.',
              '**Latency & uncertainty:** Total runtime and error bars across finite-shot trials.',
            ],
          },
          { type: 'checkpoint', id: 'p5-cp2', title: 'Quick Check · Correlators & Measurement Design' },
        ],
      },
    ],
  },
];

export function getChapter(slug) {
  return CHAPTERS.find((c) => c.slug === slug);
}

export function getChapterIndex(slug) {
  return CHAPTERS.findIndex((c) => c.slug === slug);
}
