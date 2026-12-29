// Safe arithmetic parser without eval() supporting +, -, *, /, %, unary minus, and decimals.

type Token =
  | { type: 'num'; value: number }
  | { type: 'op'; value: '+' | '-' | '*' | '/' };

function tokenize(expr: string): Token[] | null {
  const cleaned = expr.replace(/\s+/g, '');
  if (!cleaned) return null;

  const tokens: Token[] = [];
  let i = 0;

  while (i < cleaned.length) {
    const ch = cleaned[i];

    // Unary minus at start or immediately after an operator
    const prev = tokens[tokens.length - 1];
    const isUnaryMinus = ch === '-' && (!prev || prev.type === 'op');

    if ((ch >= '0' && ch <= '9') || ch === '.' || isUnaryMinus) {
      let numStr = isUnaryMinus ? '-' : '';
      if (isUnaryMinus) i++;

      let dotCount = 0;
      let hasDigit = false;
      while (i < cleaned.length) {
        const c = cleaned[i];
        if (c >= '0' && c <= '9') {
          numStr += c;
          hasDigit = true;
          i++;
        } else if (c === '.' && dotCount === 0) {
          numStr += c;
          dotCount++;
          i++;
        } else {
          break;
        }
      }

      if (!hasDigit) return null;
      let val = Number(numStr);
      if (!Number.isFinite(val)) return null;

      // Optional trailing % converts number to percent
      if (i < cleaned.length && cleaned[i] === '%') {
        val = val / 100;
        i++;
      }

      tokens.push({ type: 'num', value: val });
      continue;
    }

    if (ch === '+' || ch === '-' || ch === '*' || ch === '/') {
      tokens.push({ type: 'op', value: ch });
      i++;
      continue;
    }

    return null;
  }

  return tokens;
}

export function evaluateExpression(raw: string): { ok: true; value: string } | { ok: false; error: string } {
  const trimmed = raw.trim().replace(/[+\-*/]+$/, '');
  if (!trimmed) return { ok: true, value: '0' };

  const tokens = tokenize(trimmed);
  if (!tokens || tokens.length === 0) {
    return { ok: false, error: 'ERR: SYNTAX' };
  }

  // First pass: handle * and /
  const reduced: Token[] = [];
  let idx = 0;
  while (idx < tokens.length) {
    const tok = tokens[idx];
    if (tok.type === 'op' && (tok.value === '*' || tok.value === '/')) {
      const left = reduced.pop();
      const right = tokens[idx + 1];
      if (!left || left.type !== 'num' || !right || right.type !== 'num') {
        return { ok: false, error: 'ERR: SYNTAX' };
      }
      if (tok.value === '/' && right.value === 0) {
        return { ok: false, error: 'ERR: DIV/0' };
      }
      const res = tok.value === '*' ? left.value * right.value : left.value / right.value;
      if (!Number.isFinite(res)) return { ok: false, error: 'ERR: OVERFLOW' };
      reduced.push({ type: 'num', value: res });
      idx += 2;
    } else {
      reduced.push(tok);
      idx += 1;
    }
  }

  // Second pass: handle + and -
  const first = reduced[0];
  if (!first || first.type !== 'num') {
    return { ok: false, error: 'ERR: SYNTAX' };
  }
  let total = first.value;
  for (let i = 1; i < reduced.length; i += 2) {
    const op = reduced[i];
    const rhs = reduced[i + 1];
    if (!op || op.type !== 'op' || !rhs || rhs.type !== 'num') {
      return { ok: false, error: 'ERR: SYNTAX' };
    }
    total = op.value === '+' ? total + rhs.value : total - rhs.value;
  }

  if (!Number.isFinite(total)) {
    return { ok: false, error: 'ERR: OVERFLOW' };
  }

  // Trim floating point artifacts cleanly
  const normalized = Number(total.toPrecision(12));
  const formatted = Math.abs(normalized) >= 1e12 ? normalized.toExponential(6) : String(normalized);
  return { ok: true, value: formatted };
}

let sharedAudioCtx: AudioContext | null = null;

export function playKeyBeep(freq = 1280, durationMs = 14): void {
  try {
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    if (!sharedAudioCtx) {
      sharedAudioCtx = new AudioCtx();
    }
    if (sharedAudioCtx.state === 'suspended') {
      void sharedAudioCtx.resume();
    }
    const osc = sharedAudioCtx.createOscillator();
    const gain = sharedAudioCtx.createGain();
    osc.type = 'square';
    osc.frequency.value = freq;
    gain.gain.value = 0.025;
    osc.connect(gain);
    gain.connect(sharedAudioCtx.destination);
    osc.start();
    osc.stop(sharedAudioCtx.currentTime + durationMs / 1000);
  } catch {
    // Ignore audio restrictions silently on entry-level devices
  }
}
