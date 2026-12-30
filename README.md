# Quantum Reservoir Computing — Interactive Book

A calm, modern, visual-first interactive technical book for learning **Quantum Reservoir Computing**, built with zero build dependencies so it deploys straight to GitHub Pages.

## Highlights
- **Calm, uncluttered editorial design**: Airy light paper aesthetic (plus optional dark mode), generous whitespace, clean single-column reading flow, and a zero-overlap slide-over Contents drawer.
- **Short, approachable chapters**: Scannable 2–3 sentence paragraphs with expandable `"Show math"` disclosures so beginners never feel overwhelmed by walls of text or formulas.
- **Six smooth interactive animations**:
  - **Home**: Interactive 5-qubit quantum pond — click anywhere to ripple pulses and toggle Reset vs. Reuse.
  - **Part 1**: Animated 3D Bloch sphere with smooth gate transitions (`H`, `X`, `Z`) and live dephasing.
  - **Part 2**: Live animated 3-qubit QRC (Reuse) vs. QELM (Reset) forecast comparison.
  - **Part 3**: Animated twin-trajectory Edge-of-Chaos viewer + Hilbert scaling slider.
  - **Part 4**: Live excitation pulses traveling across Superconducting, Rydberg, Photonic Loop, and Trapped-Ion hardware.
  - **Part 5**: Live shot-rain accumulation converging onto the expectation curve + Weak vs. Strong collapse toggle.
- **70 integrated spaced-repetition flashcards**: Inline quick checks in every chapter synced with the calm Review view (`#/review`).

## Preview & Deploy
Run locally:
```bash
python3 -m http.server 4173
```
To deploy to GitHub Pages, copy this directory into your `qrc-learning-platform` repository and push—no build step required (`.nojekyll` and relative paths are already configured).
