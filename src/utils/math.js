/**
 * QRC Lab — Self-Contained Publication-Grade LaTeX-to-HTML Math Renderer
 * Zero CDN dependencies, instant rendering, supports fractions, matrices,
 * Dirac notation, accents, Greek symbols, operators, sub/superscripts,
 * and automatic light/dark theming.
 */

const SYMBOLS = {
  // Lowercase Greek
  alpha: 'α', beta: 'β', gamma: 'γ', delta: 'δ', epsilon: 'ϵ', varepsilon: 'ε',
  zeta: 'ζ', eta: 'η', theta: 'θ', vartheta: 'ϑ', iota: 'ι', kappa: 'κ',
  lambda: 'λ', mu: 'μ', nu: 'ν', xi: 'ξ', pi: 'π', rho: 'ρ',
  sigma: 'σ', tau: 'τ', upsilon: 'υ', phi: 'ϕ', varphi: 'φ', chi: 'χ',
  psi: 'ψ', omega: 'ω',
  // Uppercase Greek
  Gamma: 'Γ', Delta: 'Δ', Theta: 'Θ', Lambda: 'Λ', Xi: 'Ξ', Pi: 'Π',
  Sigma: 'Σ', Phi: 'Φ', Psi: 'Ψ', Omega: 'Ω',
  // Physics & math symbols
  hbar: 'ℏ', dagger: '†', times: '×', cdot: '·', otimes: '⊗', oplus: '⊕',
  pm: '±', mp: '∓', approx: '≈', neq: '≠', ne: '≠', le: '≤', leq: '≤',
  ge: '≥', geq: '≥', ll: '≪', gg: '≫', to: '→', rightarrow: '→',
  leftarrow: '←', leftrightarrow: '↔', mapsto: '↦', Rightarrow: '⇒',
  Leftarrow: '⇐', infty: '∞', partial: '∂', nabla: '∇', propto: '∝',
  equiv: '≡', sim: '∼', simeq: '≃', in: '∈', notin: '∉', subset: '⊂',
  subseteq: '⊆', forall: '∀', exists: '∃', dots: '…', ldots: '…',
  cdots: '⋯', langle: '⟨', rangle: '⟩', vert: '|', Vert: '‖',
  circ: '∘', star: '⋆', ell: 'ℓ', top: '⊤', bot: '⊥', perp: '⊥',
  degree: '°', prime: '′', mid: '∣',
};

const REL_SYMBOLS = new Set([
  'approx', 'neq', 'ne', 'le', 'leq', 'ge', 'geq', 'll', 'gg',
  'to', 'rightarrow', 'leftarrow', 'leftrightarrow', 'mapsto', 'Rightarrow',
  'Leftarrow', 'propto', 'equiv', 'sim', 'simeq', 'in', 'notin', 'subset', 'subseteq',
]);

const BIN_SYMBOLS = new Set(['times', 'cdot', 'otimes', 'oplus', 'pm', 'mp', 'circ']);

const OPERATORS = new Set([
  'sin', 'cos', 'tan', 'tanh', 'sinh', 'cosh', 'exp', 'log', 'ln',
  'det', 'dim', 'min', 'max', 'arg', 'Tr', 'tr', 'rank', 'lim', 'sup', 'inf', 'Pr', 'Var', 'Cov',
]);

const BB_MAP = {
  C: 'ℂ', R: 'ℝ', N: 'ℕ', Z: 'ℤ', Q: 'ℚ', H: 'ℍ', E: '𝔼', P: 'ℙ', I: '𝕀',
};

const ACCENTS = {
  hat: '^',
  vec: '→',
  bar: '¯',
  tilde: '˜',
  dot: '˙',
};

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function readBraced(src, pos) {
  while (pos < src.length && src[pos] === ' ') pos++;
  if (pos >= src.length) return { content: '', next: pos };
  if (src[pos] !== '{') {
    if (src[pos] === '\\') {
      let end = pos + 1;
      if (end < src.length && /[a-zA-Z]/.test(src[end])) {
        while (end < src.length && /[a-zA-Z]/.test(src[end])) end++;
      } else if (end < src.length) {
        end++;
      }
      return { content: src.slice(pos, end), next: end };
    }
    return { content: src[pos], next: pos + 1 };
  }
  let depth = 0;
  let i = pos;
  for (; i < src.length; i++) {
    if (src[i] === '\\' && i + 1 < src.length) {
      i++;
      continue;
    }
    if (src[i] === '{') depth++;
    else if (src[i] === '}') {
      depth--;
      if (depth === 0) {
        return { content: src.slice(pos + 1, i), next: i + 1 };
      }
    }
  }
  return { content: src.slice(pos + 1), next: src.length };
}

function renderMatrix(body, isSquare) {
  const rows = body.trim().split(/\\\\/).map((r) => r.trim()).filter(Boolean);
  const parsed = rows.map((r) => r.split('&').map((c) => renderTex(c.trim(), false)));
  const cols = Math.max(1, ...parsed.map((r) => r.length));
  const cells = parsed
    .map((r) => r.map((cell) => `<span>${cell}</span>`).join(''))
    .join('');
  const cls = isSquare ? 'square' : '';
  return `<span class="m-matrix-wrap"><span class="m-delim left ${cls}"></span><span class="m-matrix" style="grid-template-columns:repeat(${cols},auto)">${cells}</span><span class="m-delim right ${cls}"></span></span>`;
}

export function renderTex(tex, display = false) {
  let out = '';
  let i = 0;
  const s = String(tex).trim();

  while (i < s.length) {
    const ch = s[i];

    // Skip raw whitespace
    if (/\s/.test(ch)) {
      i++;
      continue;
    }

    // Matrix environments
    if (s.startsWith('\\begin{pmatrix}', i) || s.startsWith('\\begin{bmatrix}', i)) {
      const isSquare = s.startsWith('\\begin{bmatrix}', i);
      const env = isSquare ? 'bmatrix' : 'pmatrix';
      const start = i + `\\begin{${env}}`.length;
      const endTag = `\\end{${env}}`;
      const endIdx = s.indexOf(endTag, start);
      if (endIdx !== -1) {
        out += renderMatrix(s.slice(start, endIdx), isSquare);
        i = endIdx + endTag.length;
        continue;
      }
    }

    // Backslash commands
    if (ch === '\\') {
      // Escaped special single chars
      const nextCh = s[i + 1];
      if (!nextCh) { i++; continue; }
      if (nextCh === '{' || nextCh === '}' || nextCh === '%' || nextCh === '$') {
        out += `<span class="m-up">${escapeHtml(nextCh)}</span>`;
        i += 2;
        continue;
      }
      if (nextCh === '|') {
        out += '<span class="m-up">‖</span>';
        i += 2;
        continue;
      }
      if (nextCh === ',' || nextCh === ';' || nextCh === ' ') {
        out += '<span style="display:inline-block;width:0.22em"></span>';
        i += 2;
        continue;
      }
      if (nextCh === '!') {
        i += 2;
        continue;
      }

      let j = i + 1;
      while (j < s.length && /[a-zA-Z]/.test(s[j])) j++;
      const cmd = s.slice(i + 1, j);
      i = j;

      if (
        cmd === 'left' || cmd === 'right' || cmd === 'middle' ||
        cmd === 'big' || cmd === 'Big' || cmd === 'bigg' || cmd === 'Bigg' ||
        cmd === 'bigl' || cmd === 'bigr' || cmd === 'Bigl' || cmd === 'Bigr' ||
        cmd === 'biggl' || cmd === 'biggr' || cmd === 'displaystyle'
      ) {
        // Consume optional "." invisible delimiter
        while (i < s.length && s[i] === ' ') i++;
        if (s[i] === '.') i++;
        continue;
      }
      if (cmd === 'quad') {
        out += '<span style="display:inline-block;width:0.9em"></span>';
        continue;
      }
      if (cmd === 'qquad') {
        out += '<span style="display:inline-block;width:1.6em"></span>';
        continue;
      }
      if (cmd === 'frac' || cmd === 'dfrac' || cmd === 'tfrac') {
        const num = readBraced(s, i);
        const den = readBraced(s, num.next);
        i = den.next;
        out += `<span class="m-frac"><span class="m-frac-num">${renderTex(num.content, false)}</span><span class="m-frac-den">${renderTex(den.content, false)}</span></span>`;
        continue;
      }
      if (cmd === 'sqrt') {
        const arg = readBraced(s, i);
        i = arg.next;
        out += `<span class="m-sqrt"><span class="m-sqrt-rad">√</span><span class="m-sqrt-body">${renderTex(arg.content, false)}</span></span>`;
        continue;
      }
      if (cmd === 'text' || cmd === 'mathrm' || cmd === 'operatorname') {
        const arg = readBraced(s, i);
        i = arg.next;
        out += `<span class="m-text">${escapeHtml(arg.content)}</span>`;
        continue;
      }
      if (cmd === 'mathbf' || cmd === 'boldsymbol' || cmd === 'bm') {
        const arg = readBraced(s, i);
        i = arg.next;
        out += `<span class="m-bold">${renderTex(arg.content, false)}</span>`;
        continue;
      }
      if (cmd === 'mathbb') {
        const arg = readBraced(s, i);
        i = arg.next;
        const mapped = arg.content.split('').map((c) => BB_MAP[c] || escapeHtml(c)).join('');
        out += `<span class="m-bb">${mapped}</span>`;
        continue;
      }
      if (cmd === 'mathcal') {
        const arg = readBraced(s, i);
        i = arg.next;
        out += `<span class="m-cal">${escapeHtml(arg.content)}</span>`;
        continue;
      }
      if (cmd === 'overline') {
        const arg = readBraced(s, i);
        i = arg.next;
        out += `<span style="text-decoration:overline">${renderTex(arg.content, false)}</span>`;
        continue;
      }
      if (ACCENTS[cmd]) {
        const arg = readBraced(s, i);
        i = arg.next;
        out += `<span class="m-accent">${renderTex(arg.content, false)}<span class="m-accent-mark">${ACCENTS[cmd]}</span></span>`;
        continue;
      }
      if (cmd === 'sum' || cmd === 'prod' || cmd === 'int') {
        const sym = cmd === 'sum' ? '∑' : cmd === 'prod' ? '∏' : '∫';
        // Check for optional _ and ^ limits
        let sub = null;
        let sup = null;
        let guard = 0;
        while (guard++ < 2) {
          while (i < s.length && s[i] === ' ') i++;
          if (s[i] === '_') {
            const r = readBraced(s, i + 1);
            sub = renderTex(r.content, false);
            i = r.next;
          } else if (s[i] === '^') {
            const r = readBraced(s, i + 1);
            sup = renderTex(r.content, false);
            i = r.next;
          }
        }
        if (display && (sub || sup) && cmd !== 'int') {
          out += `<span class="m-bigop-wrap">${sup ? `<span class="m-bigop-lim">${sup}</span>` : ''}<span class="m-bigop-sym">${sym}</span>${sub ? `<span class="m-bigop-lim">${sub}</span>` : ''}</span>`;
        } else {
          out += `<span class="m-op" style="font-size:1.18em">${sym}</span>`;
          if (sub && sup) out += `<span class="m-subsup"><span>${sup}</span><span>${sub}</span></span>`;
          else if (sub) out += `<sub class="m-sub">${sub}</sub>`;
          else if (sup) out += `<sup class="m-sup">${sup}</sup>`;
        }
        continue;
      }
      if (OPERATORS.has(cmd)) {
        out += `<span class="m-op">${cmd}</span>`;
        continue;
      }
      if (SYMBOLS[cmd]) {
        const cls = REL_SYMBOLS.has(cmd) ? 'm-rel' : BIN_SYMBOLS.has(cmd) ? 'm-bin' : 'm-up';
        out += `<span class="${cls}">${SYMBOLS[cmd]}</span>`;
        continue;
      }
      // Fallback unknown command
      out += `<span class="m-up">${escapeHtml(cmd)}</span>`;
      continue;
    }

    // Group braces { ... }
    if (ch === '{') {
      const grp = readBraced(s, i);
      i = grp.next;
      out += renderTex(grp.content, false);
      continue;
    }

    // Subscript / Superscript (including stacked pairs)
    if (ch === '_' || ch === '^') {
      let sub = null;
      let sup = null;
      let guard = 0;
      while (guard++ < 2 && i < s.length && (s[i] === '_' || s[i] === '^')) {
        const kind = s[i];
        const r = readBraced(s, i + 1);
        i = r.next;
        if (kind === '_') sub = renderTex(r.content, false);
        else sup = renderTex(r.content, false);
        while (i < s.length && s[i] === ' ') i++;
      }
      if (sub && sup) {
        out += `<span class="m-subsup"><span>${sup}</span><span>${sub}</span></span>`;
      } else if (sub) {
        out += `<sub class="m-sub">${sub}</sub>`;
      } else if (sup) {
        out += `<sup class="m-sup">${sup}</sup>`;
      }
      continue;
    }

    // Relations & binary operators
    if (ch === '=' || ch === '<' || ch === '>') {
      out += `<span class="m-rel">${escapeHtml(ch)}</span>`;
      i++;
      continue;
    }
    if (ch === '+' || ch === '-') {
      out += `<span class="m-bin">${ch === '-' ? '−' : '+'}</span>`;
      i++;
      continue;
    }

    // Prime
    if (ch === "'") {
      out += '<span class="m-up">′</span>';
      i++;
      continue;
    }

    // Latin letters -> math italic
    if (/[a-zA-Z]/.test(ch)) {
      out += `<span class="m-var">${ch}</span>`;
      i++;
      continue;
    }

    // Numbers
    if (/[0-9.]/.test(ch)) {
      let j = i;
      while (j < s.length && /[0-9.]/.test(s[j])) j++;
      out += `<span class="m-num">${s.slice(i, j)}</span>`;
      i = j;
      continue;
    }

    // Punctuation & brackets
    out += `<span class="m-up">${escapeHtml(ch)}</span>`;
    i++;
  }

  return out;
}

/**
 * Renders an inline LaTeX string directly into a styled HTML span.
 */
export function mathInline(tex) {
  return `<span class="math-inline">${renderTex(tex, false)}</span>`;
}

/**
 * Renders a display LaTeX string directly into a styled HTML span.
 */
export function mathDisplay(tex) {
  return `<span class="math-display">${renderTex(tex, true)}</span>`;
}

/**
 * Transforms text containing `$...$` inline math, `**bold**`, and `` `code` ``
 * into crisp safe HTML with properly spaced inline equations.
 */
export function formatRichText(text) {
  if (!text) return '';
  const mathTokens = [];
  let tokenized = '';
  let i = 0;

  while (i < text.length) {
    const start = text.indexOf('$', i);
    if (start === -1) {
      tokenized += text.slice(i);
      break;
    }
    tokenized += text.slice(i, start);

    if (text[start + 1] === '$') {
      const end = text.indexOf('$$', start + 2);
      if (end !== -1) {
        const idx = mathTokens.length;
        mathTokens.push(mathDisplay(text.slice(start + 2, end)));
        tokenized += `@@QRC_MATH_${idx}@@`;
        i = end + 2;
        continue;
      }
    }
    const end = text.indexOf('$', start + 1);
    if (end === -1) {
      tokenized += text.slice(start);
      break;
    }
    const idx = mathTokens.length;
    mathTokens.push(mathInline(text.slice(start + 1, end)));
    tokenized += `@@QRC_MATH_${idx}@@`;
    i = end + 1;
  }

  let html = escapeHtml(tokenized);
  html = html.replace(/\*\*([\s\S]+?)\*\*/g, '<strong>$1</strong>');
  html = html.replace(/`([^`]+)`/g, '<code style="font-size:0.88em;padding:0.12em 0.35em;border-radius:5px;background:var(--bg-code);border:1px solid var(--border-subtle)">$1</code>');
  html = html.replace(/(?<!\*)\*([^*]+)\*(?!\*)/g, '<em>$1</em>');

  return html.replace(/@@QRC_MATH_(\d+)@@/g, (_, idx) => mathTokens[Number(idx)] || '');
}
