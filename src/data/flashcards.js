/**
 * QRC Lab — Complete 70-Card Spaced-Repetition Deck across All 5 Chapters
 * Part 1: 14 cards (p1-cp1: 6, p1-cp2: 8)
 * Part 2: 20 cards (p2-cp1: 7, p2-cp2: 7, p2-cp3: 6)
 * Part 3: 14 cards (p3-cp1: 7, p3-cp2: 7)
 * Part 4: 14 cards (p4-cp1: 5, p4-cp2: 9)
 * Part 5:  8 cards (p5-cp1: 4, p5-cp2: 4)
 */

export const FLASHCARDS = [
  /* ===================== PART 1: QUANTUM PRIMER (14) ===================== */
  {
    id: 'p1-01', chapter: 'quantum-primer', checkpoint: 'p1-cp1',
    q: 'What is quantum superposition, and how does it differ from a classical bit?',
    core: 'A qubit exists as a complex linear combination $|\\psi\\rangle = \\alpha|0\\rangle + \\beta|1\\rangle$ with $|\\alpha|^2 + |\\beta|^2 = 1$, carrying both amplitude magnitudes and relative phase.',
    exp: 'Unlike a classical bit restricted to $0$ or $1$—or even a classical probabilistic coin flip with real non-negative weights—complex amplitudes allow constructive and destructive interference during unitary evolution.',
  },
  {
    id: 'p1-02', chapter: 'quantum-primer', checkpoint: 'p1-cp1',
    q: 'What do the polar angle $\\theta$, azimuth $\\phi$, and radius $r$ represent on the Bloch sphere?',
    core: '$\\theta$ controls computational-basis probabilities, $\\phi$ encodes relative quantum phase, and $r \\in [0,1]$ measures state purity ($r=1$ pure, $r<1$ mixed).',
    exp: 'Specifically, $P(0) = \\cos^2(\\theta/2)$ and $P(1) = \\sin^2(\\theta/2)$, while $\\phi$ sets the phase $e^{i\\phi}$ invisible to $Z$-measurement alone yet decisive after $H$ or $X/Y$ rotations. Decoherence shrinks $r$ inside the sphere.',
  },
  {
    id: 'p1-03', chapter: 'quantum-primer', checkpoint: 'p1-cp1',
    q: 'Why must closed-system quantum gates be unitary ($U^\\dagger U = I$)?',
    core: 'Unitarity preserves inner products and state normalization ($\\langle\\psi|\\psi\\rangle = 1$), guaranteeing total measurement probability always sums to $1$.',
    exp: 'Geometrically, single-qubit unitaries act as rigid rotations of the Bloch sphere (elements of $SU(2)$ mapping to $SO(3)$). Because $U^{-1} = U^\\dagger$, ideal unitary gates are reversible.',
  },
  {
    id: 'p1-04', chapter: 'quantum-primer', checkpoint: 'p1-cp1',
    q: 'What is the geometric effect of the Hadamard gate $H$ on $|0\\rangle$ and $|1\\rangle$?',
    core: '$H$ rotates $|0\\rangle \\mapsto |+\\rangle = (|0\\rangle+|1\\rangle)/\\sqrt{2}$ and $|1\\rangle \\mapsto |-\\rangle = (|0\\rangle-|1\\rangle)/\\sqrt{2}$, swapping the $Z$ and $X$ axes.',
    exp: 'On the Bloch sphere, $H$ is a $180^\\circ$ rotation about the diagonal axis $(X+Z)/\\sqrt{2}$. It turns computational basis states into equal superpositions and converts phase differences into measurable population differences.',
  },
  {
    id: 'p1-05', chapter: 'quantum-primer', checkpoint: 'p1-cp1',
    q: 'How does the Born rule connect a state $|\\psi\\rangle = \\alpha|0\\rangle + \\beta|1\\rangle$ to measurement outcomes?',
    core: 'Measuring in the computational basis returns $0$ with probability $P(0) = |\\alpha|^2$ and $1$ with probability $P(1) = |\\beta|^2$, projecting the state onto the observed outcome.',
    exp: 'For any Hermitian observable $\\hat{O}$, the average across repeated measurements is the expectation value $\\langle\\hat{O}\\rangle = \\langle\\psi|\\hat{O}|\\psi\\rangle = \\operatorname{Tr}(\\hat{O}\\rho)$.',
  },
  {
    id: 'p1-06', chapter: 'quantum-primer', checkpoint: 'p1-cp1',
    q: 'Why is an entangling gate like CNOT required alongside single-qubit rotations for universality?',
    core: 'Single-qubit gates can only evolve product states independently; a two-qubit entangling gate couples qubits so the joint state accesses the full $2^n$-dimensional Hilbert space.',
    exp: 'Without entanglement, an $n$-qubit reservoir behaves like $n$ independent 1-qubit processors. Interactions ($J_{ij} Z_i Z_j$ or CNOTs) allow input encoded on one qubit to propagate and mix across the whole system.',
  },
  {
    id: 'p1-07', chapter: 'quantum-primer', checkpoint: 'p1-cp2',
    q: 'What is a density matrix $\\rho$, and when is it strictly needed instead of a state vector $|\\psi\\rangle$?',
    core: '$\\rho = \\sum_k p_k |\\psi_k\\rangle\\langle\\psi_k|$ describes statistical mixtures, open noisy systems, and subsystems of entangled states—none of which can be written as a single ket.',
    exp: 'A valid density matrix is Hermitian, positive semi-definite ($\\rho \\ge 0$), and unit-trace ($\\operatorname{Tr}(\\rho)=1$). Pure states satisfy $\\operatorname{Tr}(\\rho^2)=1$, whereas mixed states have $\\operatorname{Tr}(\\rho^2) < 1$.',
  },
  {
    id: 'p1-08', chapter: 'quantum-primer', checkpoint: 'p1-cp2',
    q: 'What does the partial trace $\\rho_A = \\operatorname{Tr}_B(\\rho_{AB})$ compute?',
    core: 'It yields the reduced density matrix describing all local measurement statistics on subsystem $A$ when subsystem $B$ is ignored or unobserved.',
    exp: 'Even if $\\rho_{AB}$ is a pure entangled Bell state, $\\rho_A = I/2$ is maximally mixed. In QRC, partial trace also models tracing out the environment or refreshing an input qubit while retaining reservoir memory.',
  },
  {
    id: 'p1-09', chapter: 'quantum-primer', checkpoint: 'p1-cp2',
    q: 'What defines an entangled multi-qubit state mathematically?',
    core: 'A pure state $|\\Psi_{AB}\\rangle$ is entangled if it cannot be factored into a tensor product $|\\psi_A\\rangle \\otimes |\\psi_B\\rangle$.',
    exp: 'For example, $|\\Phi^+\\rangle = (|00\\rangle + |11\\rangle)/\\sqrt{2}$ has perfectly correlated outcomes even though each qubit individually looks completely random ($\\langle Z_0\\rangle = \\langle Z_1\\rangle = 0$, yet $\\langle Z_0 Z_1\\rangle = +1$).',
  },
  {
    id: 'p1-10', chapter: 'quantum-primer', checkpoint: 'p1-cp2',
    q: 'How does a time-independent Hamiltonian $\\hat{H}$ generate closed quantum dynamics?',
    core: 'Through the Schrödinger equation, giving unitary evolution $U(t) = e^{-i\\hat{H}t/\\hbar}$ and density-matrix evolution $\\rho(t) = U(t)\\rho(0)U^\\dagger(t)$.',
    exp: 'In analog QRC, engineers choose or tune natural hardware Hamiltonians (such as the transverse-field Ising model) so natural time evolution mixes input signals nonlinearly without gate-by-gate circuit compilation.',
  },
  {
    id: 'p1-11', chapter: 'quantum-primer', checkpoint: 'p1-cp2',
    q: 'What are the two competing terms in the Lindblad master equation?',
    core: 'A coherent unitary commutator $-\\frac{i}{\\hbar}[\\hat{H},\\rho]$ and a dissipative jump term $\\sum_k \\gamma_k (L_k \\rho L_k^\\dagger - \\frac{1}{2}\\{L_k^\\dagger L_k, \\rho\\})$.',
    exp: 'Coherent evolution spreads and interferes information across qubits, while dissipation models energy loss ($T_1$), dephasing ($T_2$), or partial reset—contracting state space so older inputs eventually fade.',
  },
  {
    id: 'p1-12', chapter: 'quantum-primer', checkpoint: 'p1-cp2',
    q: 'How do amplitude damping ($T_1$) and pure dephasing ($T_2$) differ geometrically on the Bloch sphere?',
    core: 'Amplitude damping pulls the Bloch vector toward the ground state $|0\\rangle$ (north pole), whereas pure dephasing shrinks $x$ and $y$ toward the $z$-axis without changing populations.',
    exp: 'Dephasing erases relative phases (off-diagonal density matrix entries $\\rho_{01}$) while leaving diagonal probabilities intact; amplitude damping changes both populations and coherences.',
  },
  {
    id: 'p1-13', chapter: 'quantum-primer', checkpoint: 'p1-cp2',
    q: 'Why can controlled dissipation be helpful rather than purely harmful in Quantum Reservoir Computing?',
    core: 'Purely unitary evolution is reversible and never forgets initial transients; dissipation introduces contraction that supplies the fading memory required for temporal processing.',
    exp: 'Too little dissipation violates the Echo State Property (initial state never washes out), while too much dissipation erases recent inputs before the readout can use them. Useful QRC lives in the middle.',
  },
  {
    id: 'p1-14', chapter: 'quantum-primer', checkpoint: 'p1-cp2',
    q: 'Map the four core ingredients of open quantum physics directly to Quantum Reservoir Computing.',
    core: 'Density matrix $\\rho(t) \\to$ reservoir state; Hamiltonian $\\hat{H}(t) \\to$ internal dynamics; Lindblad/reset channels $L_k \\to$ fading memory; $\\operatorname{Tr}(\\hat{O}_k\\rho) \\to$ readout features.',
    exp: 'This dictionary bridges physics and machine learning: rather than training circuit parameters inside $\\hat{H}$, QRC fixes the physical dynamics and fits only a classical linear layer on the measured expectations.',
  },

  /* ===================== PART 2: WHAT IS QRC (20) ===================== */
  {
    id: 'p2-01', chapter: 'qrc', checkpoint: 'p2-cp1',
    q: 'What is the core purpose of a nonlinear feature map $x \\mapsto z(x)$ before a linear model?',
    core: 'It embeds raw inputs into a richer coordinate representation where patterns that were entangled or curved in raw space become linearly separable.',
    exp: 'Once transformed into $z(x)$, a simple convex linear readout $y = w^\\top z(x) + b$ can solve nonlinear regression or classification tasks without non-convex deep backpropagation.',
  },
  {
    id: 'p2-02', chapter: 'qrc', checkpoint: 'p2-cp1',
    q: 'What is a Quantum Extreme Learning Machine (QELM)?',
    core: 'A static quantum model that encodes each input into a fixed (untrained) quantum evolution, measures expectation values $z(x)$, and trains only a classical linear readout.',
    exp: 'QELM follows four steps per independent example: Encode $\\to$ Fixed Quantum Transform $\\to$ Measure Expectations $\\to$ Fit Linear Readout. Crucially, the quantum system is reset between examples.',
  },
  {
    id: 'p2-03', chapter: 'qrc', checkpoint: 'p2-cp1',
    q: 'Why does training only the classical readout avoid barren plateaus in QELM and QRC?',
    core: 'Because no variational gradients are computed through the quantum circuit—the quantum dynamics stay fixed, and training reduces to convex linear/ridge regression.',
    exp: 'Variational Quantum Algorithms (VQAs) often suffer from exponentially vanishing gradients and noisy optimization loops; reservoir methods sidestep quantum-parameter optimization entirely.',
  },
  {
    id: 'p2-04', chapter: 'qrc', checkpoint: 'p2-cp1',
    q: 'How are numerical features extracted from a quantum state for the classical readout?',
    core: 'By estimating expectation values $z_k(x) = \\langle \\hat{O}_k \\rangle = \\operatorname{Tr}(\\hat{O}_k \\rho(x))$ across repeated measurement shots.',
    exp: 'A single shot produces a binary eigenvalue (e.g., $+1$ or $-1$ for Pauli $Z$). Averaging $S$ shots estimates the smooth continuous feature—for instance, $68$ outcomes of $+1$ and $32$ of $-1$ give $\\hat{z} = (68-32)/100 = 0.36$.',
  },
  {
    id: 'p2-05', chapter: 'qrc', checkpoint: 'p2-cp1',
    q: 'What is the "common beginner trap" when thinking about linear separation via feature maps?',
    core: 'Thinking the feature map alters the ground-truth labels—in fact labels stay fixed while the map warps the coordinate geometry so a hyperplane can separate them.',
    exp: 'The quantum evolution never sees the target labels during feature generation; it acts purely as an unsupervised coordinate lift from low-dimensional inputs to high-dimensional observable expectations.',
  },
  {
    id: 'p2-06', chapter: 'qrc', checkpoint: 'p2-cp1',
    q: 'How does the prism analogy explain fixed quantum feature generation?',
    core: 'Just as a fixed glass prism fans white light into distinct spectral components without adapting to the viewer, a fixed quantum system spreads input structure across many observables.',
    exp: 'Downstream, the classical linear readout simply weights whichever observable channels correlate most strongly with the target prediction.',
  },
  {
    id: 'p2-07', chapter: 'qrc', checkpoint: 'p2-cp1',
    q: 'When is a QELM completely sufficient compared to full QRC?',
    core: 'When inputs are independent, identically distributed (i.i.d.) static examples where predicting $y(t)$ requires zero memory of earlier steps $u(t-1), u(t-2), \\dots$.',
    exp: 'On static classification or memoryless nonlinear regression $y = f(u)$, QELM serves as the natural zero-memory baseline against which any claimed temporal QRC benefit should be checked.',
  },
  {
    id: 'p2-08', chapter: 'qrc', checkpoint: 'p2-cp2',
    q: 'What single architectural change turns a static QELM into a Quantum Reservoir Computer (QRC)?',
    core: 'State reuse across time: instead of resetting the entire quantum system between inputs, the evolved state $\\rho(t-1)$ persists and interacts with the next input $u(t)$.',
    exp: 'Formally, the state obeys a recurrent quantum map $\\rho(t) = \\mathcal{F}(\\rho(t-1), u(t))$, so current observables $z(t) = m(\\rho(t))$ implicitly encode recent input history.',
  },
  {
    id: 'p2-09', chapter: 'qrc', checkpoint: 'p2-cp2',
    q: 'Why does resetting the quantum state at every step break temporal forecasting tasks?',
    core: 'Resetting erases all trace of past inputs $u(t-1), u(t-2)$, making identical current inputs $u(t)$ map to identical features even when their histories require different predictions.',
    exp: 'For example, knowing a sine wave is currently at $0.4$ cannot tell you whether it is rising or falling unless the reservoir retains memory of the previous value.',
  },
  {
    id: 'p2-10', chapter: 'qrc', checkpoint: 'p2-cp2',
    q: 'What is "fading memory" in Quantum Reservoir Computing?',
    core: 'The property that the current reservoir state $\\rho(t)$ strongly reflects recent inputs while the influence of arbitrarily distant inputs decays toward zero.',
    exp: 'Fading memory guarantees the reservoir does not stay trapped by its initial state $\\rho(0)$ and remains responsive to fresh incoming data rather than saturating.',
  },
  {
    id: 'p2-11', chapter: 'qrc', checkpoint: 'p2-cp2',
    q: 'In the Fujii-Nakajima QRC protocol, how is a new scalar input $u(t)$ injected without erasing all memory?',
    core: 'Only the input qubit(s) are reset/refreshed to $|\\psi(u(t))\\rangle$ while the remaining reservoir qubits keep their correlated state before joint Hamiltonian evolution.',
    exp: 'Mathematically, $\\rho \\mapsto \\rho_{\\text{in}}(u_t) \\otimes \\operatorname{Tr}_{\\text{in}}(\\rho)$ (or a partial blend controlled by rate $\\epsilon$), followed by unitary mixing $U \\rho U^\\dagger$ that distributes the new input across all qubits.',
  },
  {
    id: 'p2-12', chapter: 'qrc', checkpoint: 'p2-cp2',
    q: 'What happens in a coupled multi-qubit QRC if inter-qubit coupling $J = 0$?',
    core: 'Information injected into the input qubit can never spread to the other qubits, collapsing multi-step memory and eliminating inter-qubit correlator features.',
    exp: 'Entangling interactions ($J_{ij} Z_i Z_j$ or similar) act as the recurrent wiring of a quantum reservoir, playing the same role as the recurrent weight matrix $W_{\\text{res}}$ in classical ESNs.',
  },
  {
    id: 'p2-13', chapter: 'qrc', checkpoint: 'p2-cp2',
    q: 'Write the two core equations of a Quantum Reservoir Computer.',
    core: 'State recursion $\\rho(t) = \\mathcal{F}(\\rho(t-1), u(t))$ and observable feature readout $z(t) = m(\\rho(t))$ feeding $\\hat{y}(t) = w^\\top z(t) + b$.',
    exp: 'All temporal complexity and nonlinearity live inside the fixed physical map $\\mathcal{F}$ and measurement bank $m$, keeping optimization strictly linear in $(w, b)$.',
  },
  {
    id: 'p2-14', chapter: 'qrc', checkpoint: 'p2-cp2',
    q: 'Why must a QRC discard an initial "washout" window before fitting readout weights?',
    core: 'Early time steps are contaminated by the arbitrary initial state $\\rho(0)$; washout waits until fading memory lets the dynamics settle onto the input-driven trajectory.',
    exp: 'Fitting weights on pre-washout transient states biases the linear regression and hurts out-of-sample test generalization.',
  },
  {
    id: 'p2-15', chapter: 'qrc', checkpoint: 'p2-cp3',
    q: 'Compare QELM and QRC along three key axes: state between inputs, memory, and natural task.',
    core: 'QELM resets every step (no memory, static/i.i.d. tasks); QRC carries state forward (fading memory, sequential/time-series tasks).',
    exp: 'Both keep the quantum body fixed and train only a classical linear readout, which is why QELM is cleanly viewed as the $\\epsilon = 1$ zero-memory limit of QRC.',
  },
  {
    id: 'p2-16', chapter: 'qrc', checkpoint: 'p2-cp3',
    q: 'Why is a static nonlinear task like $y(t) = u(t)^2$ a poor standalone benchmark for QRC?',
    core: 'Because a memoryless QELM or tiny classical basis can solve it without temporal recurrence, hiding whether the reservoir actually carries useful fading memory.',
    exp: 'Good QRC benchmarks include explicit temporal dependencies such as delayed memory $u(t-\\tau)$, temporal parity $u(t-1)u(t-2)$, NARMA, or chaotic Mackey-Glass forecasting.',
  },
  {
    id: 'p2-17', chapter: 'qrc', checkpoint: 'p2-cp3',
    q: 'What two capabilities must a QRC balance to solve tasks like temporal XOR or NARMA?',
    core: 'Linear memory (retaining past input values over multiple steps) and nonlinear mixing (forming products and higher-order functions of past and current inputs).',
    exp: 'Pure linear delay lines remember well but cannot compute $u(t-1)\\cdot u(t-2)$; overly chaotic systems mix strongly but forget past lags too quickly.',
  },
  {
    id: 'p2-18', chapter: 'qrc', checkpoint: 'p2-cp3',
    q: 'What does Normalized Root Mean Square Error (NRMSE) measure in reservoir forecasting?',
    core: 'Prediction RMSE divided by the standard deviation of the target signal: $\\text{NRMSE} = 0$ is exact, while $\\text{NRMSE} \\approx 1$ is no better than predicting the constant mean.',
    exp: 'Normalizing by target variance makes errors comparable across tasks with different amplitudes (such as Mackey-Glass vs NARMA-5).',
  },
  {
    id: 'p2-19', chapter: 'qrc', checkpoint: 'p2-cp3',
    q: 'Why is QRC especially attractive for noisy intermediate-scale quantum (NISQ) hardware?',
    core: 'It tolerates imperfect, uncalibrated native Hamiltonians and moderate noise—turning fixed analog hardware dynamics directly into a feature generator without fault-tolerant gate error correction.',
    exp: 'Provided the hardware dynamics remain reasonably repeatable between training and inference (or are periodically recalibrated), exact knowledge of every microscopic coupling $J_{ij}$ is unnecessary.',
  },
  {
    id: 'p2-20', chapter: 'qrc', checkpoint: 'p2-cp3',
    q: 'Summarize the entire QRC workflow in three concrete mental steps.',
    core: '1) Drive an open coupled quantum system sequentially with $u(t)$; 2) Read out expectation features $z(t)$; 3) Fit a single classical ridge regression $w^\\top z(t) + b$.',
    exp: 'Keeping those three boxes distinct clarifies where physics happens (step 1), where sampling statistics enter (step 2), and where learning happens (step 3).',
  },

  /* ===================== PART 3: WHY GO QUANTUM / ESN (14) ===================== */
  {
    id: 'p3-01', chapter: 'echo-state', checkpoint: 'p3-cp1',
    q: 'Write the leaky Echo State Network (ESN) state update equation and explain $\\alpha$.',
    core: '$h(t) = (1-\\alpha)h(t-1) + \\alpha\\tanh(W_{\\text{in}}x(t) + W_{\\text{res}}h(t-1) + b)$, where leak rate $\\alpha \\in (0,1]$ sets the timescale of state updates.',
    exp: 'Small $\\alpha$ acts like a low-pass filter that slows state evolution and extends smooth memory; $\\alpha = 1$ gives a standard discrete-time recurrent update.',
  },
  {
    id: 'p3-02', chapter: 'echo-state', checkpoint: 'p3-cp1',
    q: 'What is the Echo State Property (ESP), and how do you test it numerically?',
    core: 'ESP holds when two copies of the same reservoir started from different initial states $h_1(0) \\neq h_2(0)$ converge under the same input: $\\|h_1(t) - h_2(t)\\| \\to 0$.',
    exp: 'Running twin trajectories and plotting $\\log_{10}\\|h_1(t)-h_2(t)\\|$ immediately reveals whether the reservoir is asymptotically contractive (ESP holds) or chaotic (ESP fails).',
  },
  {
    id: 'p3-03', chapter: 'echo-state', checkpoint: 'p3-cp1',
    q: 'What is the spectral radius $\\rho(W_{\\text{res}})$, and how is a random reservoir rescaled to a target $\\rho_{\\text{target}}$?',
    core: '$\\rho(W_{\\text{res}})$ is the largest absolute eigenvalue of $W_{\\text{res}}$; rescaling sets $W_{\\text{res}} \\leftarrow \\frac{\\rho_{\\text{target}}}{\\rho(W_{\\text{raw}})} W_{\\text{raw}}$.',
    exp: 'Although $\\rho < 1$ is neither strictly necessary nor strictly sufficient for ESP with strong input driving, tuning $\\rho$ near $0.8\\text{–}1.05$ typically places the ESN near the productive edge of chaos.',
  },
  {
    id: 'p3-04', chapter: 'echo-state', checkpoint: 'p3-cp1',
    q: 'What happens to an ESN when $\\rho(W_{\\text{res}})$ is too small versus too large?',
    core: 'Too small ($\\rho \\ll 1$): overdamped dynamics forget inputs rapidly. Too large ($\\rho \\gg 1$): autonomous oscillations or chaos break ESP and destroy readout reliability.',
    exp: 'Peak temporal processing usually arises right below the instability threshold—the "edge of chaos"—where past perturbations decay slowly without exploding.',
  },
  {
    id: 'p3-05', chapter: 'echo-state', checkpoint: 'p3-cp1',
    q: 'How does input scaling govern the memory-versus-nonlinearity tradeoff in an ESN?',
    core: 'Small input scaling keeps neurons in the linear region of $\\tanh$ (high linear memory, weak nonlinearity); large input scaling saturates $\\tanh$ (strong nonlinearity, shorter linear memory).',
    exp: 'This mirrors the input rotation amplitude $\\alpha$ in a quantum reservoir: small angles preserve linear fidelity while larger angles generate higher harmonic terms $\\cos(k\\alpha u)$ and $\\sin(k\\alpha u)$.',
  },
  {
    id: 'p3-06', chapter: 'echo-state', checkpoint: 'p3-cp1',
    q: 'How is linear Memory Capacity (MC) defined quantitatively?',
    core: '$\\text{MC} = \\sum_{\\tau=1}^{\\infty} r^2(u(t-\\tau), \\hat{y}_\\tau(t))$, summing squared correlation of optimal linear reconstructions across all past lags $\\tau$.',
    exp: 'For an i.i.d. input driving an $N$-node classical ESN, Jaeger proved $\\text{MC} \\le N$ (bounded by the number of linearly independent state dimensions).',
  },
  {
    id: 'p3-07', chapter: 'echo-state', checkpoint: 'p3-cp1',
    q: 'What are the five main design knobs of a classical Echo State Network?',
    core: 'Reservoir size $N$, sparsity of $W_{\\text{res}}$, spectral radius $\\rho(W_{\\text{res}})$, input scaling, and leak rate $\\alpha$.',
    exp: 'Understanding these five classical knobs provides a rigorous checklist when evaluating quantum reservoirs—preventing unfair comparisons against poorly tuned ESN baselines.',
  },
  {
    id: 'p3-08', chapter: 'echo-state', checkpoint: 'p3-cp2',
    q: 'Write the closed-form Ridge Regression solution for the linear readout $W_{\\text{out}}$.',
    core: '$W_{\\text{out}} = Y H^\\top (H H^\\top + \\beta I)^{-1}$, where $H$ collects post-washout reservoir states and $\\beta > 0$ is the Tikhonov regularization parameter.',
    exp: 'Regularization $\\beta I$ stabilizes matrix inversion when reservoir features are correlated or noisy (especially crucial under finite quantum shot noise).',
  },
  {
    id: 'p3-09', chapter: 'echo-state', checkpoint: 'p3-cp2',
    q: 'What diagnostic information do the singular values of the state matrix $H$ reveal?',
    core: 'They reveal the effective rank of the reservoir—how many genuinely independent feature directions exist versus redundant, collapsed, or collinear observables.',
    exp: 'A reservoir with $100$ features whose singular values drop to zero after mode $5$ only has effective dimension $5$, regardless of nominal Hilbert-space size.',
  },
  {
    id: 'p3-10', chapter: 'echo-state', checkpoint: 'p3-cp2',
    q: 'Why can a quantum reservoir in principle pack vastly more dynamical degrees of freedom per physical unit than a classical ESN?',
    core: '$N$ classical neurons span an $N$-dimensional real state space, while $N$ coupled qubits evolve in a $2^N$-dimensional Hilbert space with $4^N - 1$ Pauli operator components.',
    exp: 'Even when only $O(N^2)$ 1-body and 2-body observables are measured, the hidden internal evolution mixes information through exponentially many entangled amplitudes.',
  },
  {
    id: 'p3-11', chapter: 'echo-state', checkpoint: 'p3-cp2',
    q: 'What is the most compelling native advantage case for QRC over classical ESNs?',
    core: 'Processing quantum-native sequential inputs (e.g., coherent optical modes, quantum sensor streams, or quantum states) directly without costly full state tomography.',
    exp: 'For classical scalar time series, QRC must compete head-to-head against cheap digital ESNs on GPUs; for quantum data streams, classical machines cannot even read the input without destroying quantum correlations.',
  },
  {
    id: 'p3-12', chapter: 'echo-state', checkpoint: 'p3-cp2',
    q: 'What is "exponential concentration" in large quantum reservoirs, and why is it a key challenge?',
    core: 'In deeply scrambling or heavily depolarized $N$-qubit systems, expectation values $\\langle O_k \\rangle$ concentrate exponentially close to $0$, requiring exponentially many shots to distinguish inputs.',
    exp: 'This is the reservoir counterpart to barren plateaus: raw Hilbert-space dimension ($2^N$) does not automatically produce usable features unless observables stay resolvable above $S^{-1/2}$ shot noise!',
  },
  {
    id: 'p3-13', chapter: 'echo-state', checkpoint: 'p3-cp2',
    q: 'Why is comparing one-step teacher-forced error alone insufficient when benchmarking ESNs or QRCs?',
    core: 'A model with low one-step error can still diverge rapidly in closed-loop free-run autonomous generation when its own noisy predictions feed back as inputs.',
    exp: 'Rigorous benchmarks report both one-step NRMSE and multi-step / free-run rollout horizon, alongside sensitivity across random reservoir seeds.',
  },
  {
    id: 'p3-14', chapter: 'echo-state', checkpoint: 'p3-cp2',
    q: 'What is the fundamental limitation shared by both classical ESNs and QRC?',
    core: 'Because internal reservoir dynamics are fixed rather than task-trained, performance depends heavily on whether the physical timescales and nonlinearities match the target problem.',
    exp: 'When the reservoir timescale is mismatched to the data, linear readout alone cannot manufacture missing long-range correlations.',
  },

  /* ===================== PART 4: PHYSICAL RESERVOIRS (14) ===================== */
  {
    id: 'p4-01', chapter: 'physical-reservoirs', checkpoint: 'p4-cp1',
    q: 'Why build physical (analog) reservoirs instead of simulating everything digitally on CPUs/GPUs?',
    core: 'Physical substrates exploit native parallel dynamics, intrinsic nonlinearity, and ultra-fast optical/microwave/magnetic timescales with potentially far lower energy per step.',
    exp: 'Instead of emulating differential equations in floating-point arithmetic, a physical reservoir lets nature integrate the dynamics directly in real time.',
  },
  {
    id: 'p4-02', chapter: 'physical-reservoirs', checkpoint: 'p4-cp1',
    q: 'How does a photonic delay-line reservoir create many nodes using only a single nonlinear optical device?',
    core: 'Via time-multiplexing: feeding the optical output through a fiber delay loop of length $\\tau$ and sampling at intervals $\\theta = \\tau / N$ defines $N$ virtual nodes along the loop.',
    exp: 'The virtual nodes satisfy $x_i(n+1) = f(\\eta x_{i-1}(n+1) + \\gamma x_i(n) + \\xi u_i(n))$, trading spatial hardware complexity for gigahertz temporal bandwidth.',
  },
  {
    id: 'p4-03', chapter: 'physical-reservoirs', checkpoint: 'p4-cp1',
    q: 'What physical equation governs magnetization dynamics in spintronic reservoirs?',
    core: 'The Landau-Lifshitz-Gilbert (LLG) equation: $\\frac{dM}{dt} = -\\gamma_0 M \\times H_{\\text{eff}} + \\frac{\\alpha}{M_s} M \\times \\frac{dM}{dt}$.',
    exp: 'The first term drives nonlinear gyromagnetic precession around the effective magnetic field, while the Gilbert damping term ($\\alpha$) supplies intrinsic dissipation and fading memory.',
  },
  {
    id: 'p4-04', chapter: 'physical-reservoirs', checkpoint: 'p4-cp1',
    q: 'What role do mechanical and soft-body physical reservoirs play in robotics?',
    core: 'Coupled elastic, spring-mass, or compliant soft-robotic bodies naturally filter sensory-motor vibrations and offload low-level reflex preprocessing from digital controllers.',
    exp: 'This concept—morphological computation—shows that reservoir computing is a universal systems principle spanning mechanics, optics, spintronics, and quantum matter.',
  },
  {
    id: 'p4-05', chapter: 'physical-reservoirs', checkpoint: 'p4-cp1',
    q: 'Why does a hardware-first view of QRC focus on calibration, drift, and I/O latency—not just Hilbert dimension?',
    core: 'End-to-end utility is bottlenecked by input encoding bandwidth, readout acquisition time, thermal/frequency drift, and shot repetition overhead.',
    exp: 'A 100-qubit processor that takes seconds of classical electronics latency to stream data and recalibrate may lose to a millisecond classical solver unless system interfaces match the workload.',
  },
  {
    id: 'p4-06', chapter: 'physical-reservoirs', checkpoint: 'p4-cp2',
    q: 'Write the coupled anharmonic oscillator Hamiltonian modeling superconducting transmon circuits.',
    core: '$\\hat{H} = \\sum_i \\omega_i \\hat{a}_i^\\dagger \\hat{a}_i + \\sum_i \\frac{\\delta_i}{2}\\hat{a}_i^\\dagger\\hat{a}_i^\\dagger\\hat{a}_i\\hat{a}_i + \\sum_{\\langle i,j\\rangle} g_{ij}(\\hat{a}_i^\\dagger\\hat{a}_j + \\hat{a}_j^\\dagger\\hat{a}_i)$.',
    exp: 'Here $\\omega_i$ are resonator frequencies, $\\delta_i$ is Josephson anharmonicity (making the $|0\\rangle\\leftrightarrow|1\\rangle$ transition uniquely addressable), and $g_{ij}$ couples neighboring transmons.',
  },
  {
    id: 'p4-07', chapter: 'physical-reservoirs', checkpoint: 'p4-cp2',
    q: 'Why are neutral-atom (Rydberg) optical-tweezer arrays especially well suited for analog QRC?',
    core: 'They scale to $50\\text{–}256+$ qubits in programmable 2D/3D geometries and naturally realize analog Ising-like Hamiltonians via van der Waals $1/r^6$ Rydberg interactions.',
    exp: 'Tuning global laser detuning $\\Delta(t)$ and Rabi drive $\\Omega(t)$ injects time-series inputs directly into many-body dynamics without compiling deep gate circuits.',
  },
  {
    id: 'p4-08', chapter: 'physical-reservoirs', checkpoint: 'p4-cp2',
    q: 'What is the main tradeoff of trapped-ion hardware as a quantum reservoir?',
    core: 'Exceptional coherence ($10\\text{ ms–}10\\text{ s}$) and native all-to-all spin connectivity via shared motional modes, traded against slower microsecond-to-millisecond cycle rates.',
    exp: 'Trapped ions excel in high-fidelity proof-of-principle studies of entanglement-enhanced memory, while superconducting and photonic platforms offer much higher clock throughput.',
  },
  {
    id: 'p4-09', chapter: 'physical-reservoirs', checkpoint: 'p4-cp2',
    q: 'Why was Nuclear Magnetic Resonance (NMR) historically prominent in early QRC demonstrations, and what limits its scaling?',
    core: 'NMR probes $\\sim 10^{20}$ spin ensembles simultaneously—directly yielding expectation values in one run without collapse—but thermal pseudo-pure signal decays exponentially with qubit count $N$.',
    exp: 'Because ensemble measurement avoids single-shot backaction, NMR cleanly demonstrated Fujii-Nakajima QRC early on, though scaling beyond $\\sim 10\\text{–}12$ spins becomes signal-starved.',
  },
  {
    id: 'p4-10', chapter: 'physical-reservoirs', checkpoint: 'p4-cp2',
    q: 'How does parameter drift degrade a trained physical reservoir over hours of operation?',
    core: 'Even if the reservoir stays internally expressive, drifting qubit frequencies or laser powers shift the mapping $u(t) \\mapsto z(t)$ so previously fitted readout weights $w$ become misaligned.',
    exp: 'Because $W_{\\text{out}}$ is linear and cheap to refit, practical systems monitor drift on probe sequences and periodically recalibrate $W_{\\text{out}}$ (online ridge updates) without redesigning the hardware.',
  },
  {
    id: 'p4-11', chapter: 'physical-reservoirs', checkpoint: 'p4-cp2',
    q: 'What distinguishes gate-based (digital) QRC from analog Hamiltonian QRC?',
    core: 'Digital QRC applies discrete parameterized quantum circuits per time step; analog QRC modulates continuous physical control fields directly in the native hardware Hamiltonian.',
    exp: 'Analog QRC avoids gate-compilation overhead and exploits richer native many-body interactions, though digital circuits offer easier portability across standardized cloud backends.',
  },
  {
    id: 'p4-12', chapter: 'physical-reservoirs', checkpoint: 'p4-cp2',
    q: 'What essential operational metrics should every hardware QRC benchmark report alongside accuracy?',
    core: 'Wall-clock throughput (samples/sec), shot count per step, calibration cadence, run-to-run variance across days, and comparison to a matched-runtime classical baseline.',
    exp: 'Reporting NRMSE alone without shot cost or wall-clock overhead obscures whether a hardware demonstration is actually competitive in practice.',
  },
  {
    id: 'p4-13', chapter: 'physical-reservoirs', checkpoint: 'p4-cp2',
    q: 'How do hybrid physics + digital software pipelines improve physical reservoir reliability?',
    core: 'Digital preprocessing handles normalization and windowing, the physical core generates fast high-dimensional dynamics, and digital postprocessing performs drift-aware ridge regression.',
    exp: 'This division of labor lets each layer play to its strengths rather than forcing analog hardware to handle bookkeeping or forcing digital chips to simulate quantum dynamics.',
  },
  {
    id: 'p4-14', chapter: 'physical-reservoirs', checkpoint: 'p4-cp2',
    q: 'Why can two physically identical chips or different random initializations exhibit noticeably different reservoir quality?',
    core: 'Microscopic fabrication variations (disorder in $\\omega_i, g_{ij}$) alter the eigenvalue spectrum and dynamical regime, making seed/device reproducibility an active engineering requirement.',
    exp: 'Interestingly, controlled disorder in couplings can actually break symmetries and increase effective feature rank—turning fabrication imperfections into useful diversity.',
  },

  /* ===================== PART 5: MEASUREMENT & READOUT (8) ===================== */
  {
    id: 'p5-01', chapter: 'measurement', checkpoint: 'p5-cp1',
    q: 'How does a general POVM $\\{E_m\\}$ generalize standard projective measurements?',
    core: 'A POVM consists of positive operators $E_m \\ge 0$ summing to $\\sum_m E_m = I$ with outcome probabilities $p(m) = \\operatorname{Tr}(\\rho E_m)$, allowing non-orthogonal, overcomplete, or weak measurements.',
    exp: 'Informationally complete POVMs and classical shadows can estimate many non-commuting observables simultaneously from randomized measurement bases, expanding QRC feature banks.',
  },
  {
    id: 'p5-02', chapter: 'measurement', checkpoint: 'p5-cp1',
    q: 'How does statistical estimation error scale with the shot budget $S$?',
    core: 'For an empirical mean $\\hat{\\mu} = \\frac{1}{S}\\sum_{s=1}^S x_s$ of a Pauli observable, standard error shrinks as $\\sigma = \\sqrt{(1 - \\langle O\\rangle^2)/S} \\propto S^{-1/2}$.',
    exp: 'Cutting shot noise by a factor of $10$ requires $100\\times$ more measurement shots—making shot efficiency a central design constraint in every physical QRC architecture.',
  },
  {
    id: 'p5-03', chapter: 'measurement', checkpoint: 'p5-cp1',
    q: 'What is measurement backaction, and how does it affect sequential quantum reservoirs?',
    core: 'Measuring outcome $m$ transforms the state to $\\rho_m = \\frac{M_m \\rho M_m^\\dagger}{\\operatorname{Tr}(M_m \\rho M_m^\\dagger)}$, disturbing coherences and potentially erasing stored temporal memory.',
    exp: 'Strong projective measurements on all qubits yield clean single-step samples but destroy memory for future steps—creating a fundamental information-extraction vs memory-preservation tradeoff.',
  },
  {
    id: 'p5-04', chapter: 'measurement', checkpoint: 'p5-cp1',
    q: 'Compare three readout protocols for extracting sequential features from a quantum reservoir.',
    core: '1) Rewind/restart (exact but $O(L)$ replay cost); 2) Mid-circuit projective readout on ancilla/subset qubits (fast, doubles as engineered fading memory); 3) Weak/continuous monitoring (preserves coherence at higher shot noise).',
    exp: 'Choosing among these protocols determines whether a QRC can operate in true real-time streaming mode or only offline on buffered windows.',
  },
  {
    id: 'p5-05', chapter: 'measurement', checkpoint: 'p5-cp2',
    q: 'Why does adding two-body correlators $\\langle Z_i Z_j \\rangle$ to single-qubit readouts $\\langle Z_i \\rangle$ often improve QRC accuracy?',
    core: 'Single-qubit expectations only see local marginals and miss entangled correlations; two-body correlators capture pairwise quantum correlations using the exact same $Z$-basis bitstrings at zero extra shot cost.',
    exp: 'From a single $Z$-basis bitstring measurement of $N$ qubits, you get all $N$ values of $\\langle Z_i \\rangle$ AND all $\\binom{N}{2}$ values of $\\langle Z_i Z_j \\rangle$ simultaneously by classical postprocessing!',
  },
  {
    id: 'p5-06', chapter: 'measurement', checkpoint: 'p5-cp2',
    q: 'How does finite-shot noise interact with Ridge Regression regularization $\\lambda$?',
    core: 'Zero-mean shot noise adds an isotropic variance floor $\\approx \\sigma^2 I$ to $Z^\\top Z$, acting like implicit regularization—while increasing $\\lambda$ prevents readout weights from overfitting noisy high-order features.',
    exp: 'Under tight shot budgets ($S \\sim 50\\text{–}200$), tuning $\\lambda$ upward or pruning low-SNR observables consistently lowers held-out test NRMSE.',
  },
  {
    id: 'p5-07', chapter: 'measurement', checkpoint: 'p5-cp2',
    q: 'Why should measurement be designed as the "model interface" rather than post-processing bookkeeping?',
    core: 'The choice of observables, bases, shot budget, and measurement strength directly defines the feature space geometry, SNR floor, and effective fading-memory decay rate.',
    exp: 'Changing from projective to weak measurement—or from local $\\langle Z_i\\rangle$ to multi-basis shadows—changes the dynamical map itself, not merely how outputs are logged.',
  },
  {
    id: 'p5-08', chapter: 'measurement', checkpoint: 'p5-cp2',
    q: 'What five details constitute a reproducible measurement-first specification in a QRC study?',
    core: 'Exact observable set $\\{O_k\\}$, measurement bases/POVM, shot count $S$ per step, timing protocol (terminal vs interleaved/weak), and total sampling latency + error bars.',
    exp: 'Specifying all five lets readers verify whether reported performance survives finite-shot reality or only holds in noiseless $S=\\infty$ statevector simulation.',
  },
];

export function getCardsByChapter(slug) {
  return FLASHCARDS.filter((c) => c.chapter === slug);
}

export function getCardsByCheckpoint(checkpointId) {
  return FLASHCARDS.filter((c) => c.checkpoint === checkpointId);
}
