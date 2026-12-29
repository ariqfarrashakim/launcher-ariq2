import { useEffect, useState } from 'react';
import { evaluateExpression } from '../utils/calcEngine';

interface CalculatorModalProps {
  onClose: () => void;
  onBeep: (freq?: number) => void;
}

const KEY_ROWS = [
  ['C', 'DEL', '%', '/'],
  ['7', '8', '9', '*'],
  ['4', '5', '6', '-'],
  ['1', '2', '3', '+'],
  ['+/-', '0', '.', '='],
];

export function CalculatorModal({ onClose, onBeep }: CalculatorModalProps) {
  const [expr, setExpr] = useState('');
  const [historyLine, setHistoryLine] = useState('');
  const [hasError, setHasError] = useState(false);

  const handleKey = (key: string) => {
    onBeep(key === '=' ? 1520 : key === 'C' ? 880 : 1280);

    if (key === 'C') {
      setExpr('');
      setHistoryLine('');
      setHasError(false);
      return;
    }

    if (key === 'DEL') {
      if (hasError) {
        setExpr('');
        setHasError(false);
        return;
      }
      setExpr((prev) => prev.slice(0, -1));
      return;
    }

    if (key === '+/-') {
      if (hasError) return;
      setExpr((prev) => {
        if (!prev) return '-';
        if (prev.startsWith('-')) return prev.slice(1);
        return `-${prev}`;
      });
      return;
    }

    if (key === '=') {
      if (!expr) return;
      const result = evaluateExpression(expr);
      if (result.ok) {
        setHistoryLine(`${expr} =`);
        setExpr(result.value);
        setHasError(false);
      } else {
        setHistoryLine(expr);
        setExpr(result.error);
        setHasError(true);
      }
      return;
    }

    setHasError(false);
    setExpr((prev) => {
      const base = hasError ? '' : prev;
      const isOp = key === '+' || key === '-' || key === '*' || key === '/';
      if (isOp) {
        if (!base) return key === '-' ? '-' : '0' + key;
        const last = base[base.length - 1];
        if (last === '+' || last === '-' || last === '*' || last === '/') {
          return base.slice(0, -1) + key;
        }
      }
      if (key === '.') {
        const lastSegment = base.split(/[+\-*/]/).pop() ?? '';
        if (lastSegment.includes('.')) return base;
        if (!lastSegment) return `${base}0.`;
      }
      if (key === '%') {
        if (!base || /[+\-*/%]$/.test(base)) return base;
      }
      return (base + key).slice(0, 24);
    });
  };

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key >= '0' && e.key <= '9') {
        e.preventDefault();
        handleKey(e.key);
      } else if (e.key === '+' || e.key === '-' || e.key === '*' || e.key === '/' || e.key === '.' || e.key === '%') {
        e.preventDefault();
        handleKey(e.key);
      } else if (e.key === 'Enter' || e.key === '=') {
        e.preventDefault();
        handleKey('=');
      } else if (e.key === 'Backspace') {
        e.preventDefault();
        handleKey('DEL');
      } else if (e.key === 'Escape') {
        e.preventDefault();
        onBeep(880);
        onClose();
      } else if (e.key.toLowerCase() === 'c') {
        e.preventDefault();
        handleKey('C');
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  });

  const displaySymbol = (k: string) => {
    if (k === '*') return 'x';
    if (k === '/') return '÷';
    return k;
  };

  return (
    <div
      className="absolute inset-0 z-30 flex items-center justify-center p-3 bg-lcd"
      role="dialog"
      aria-modal="true"
      aria-label="Kalkulator"
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          onBeep(880);
          onClose();
        }
      }}
    >
      <div className="w-full border-2 border-lcd-fg bg-lcd">
        <div className="flex items-center justify-between px-3 py-2 bg-lcd-fg text-lcd-bg text-base tracking-wider">
          <span>KALKULATOR</span>
          <button
            type="button"
            onClick={() => {
              onBeep(880);
              onClose();
            }}
            className="px-2 min-h-[28px] border border-lcd-bg bg-lcd-fg text-lcd-bg active:bg-lcd active:text-lcd-fg text-sm cursor-pointer"
            aria-label="Tutup kalkulator"
          >
            [X]
          </button>
        </div>

        <div className="p-3 flex flex-col gap-2.5">
          <div className="border-2 border-lcd-fg bg-lcd-alt px-3 py-2.5 text-right min-h-[76px] flex flex-col justify-between overflow-hidden">
            <div className="text-sm leading-none min-h-[16px] truncate opacity-80">
              {historyLine || '\u00A0'}
            </div>
            <div className="text-3xl leading-none tracking-wide break-all tabular-nums">
              {expr ? expr.replace(/\*/g, '×').replace(/\//g, '÷') : '0'}
            </div>
          </div>

          <div className="grid grid-cols-4 gap-1.5">
            {KEY_ROWS.flat().map((key) => {
              const isEquals = key === '=';
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => handleKey(key)}
                  className={`${isEquals ? 'calc-key-inv' : 'calc-key'} min-h-[46px] text-xl tracking-wide flex items-center justify-center`}
                >
                  {displaySymbol(key)}
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={() => {
              onBeep(960);
              onClose();
            }}
            className="calc-key w-full min-h-[42px] text-lg tracking-wider"
          >
            [OK] TUTUP
          </button>
        </div>
      </div>
    </div>
  );
}
