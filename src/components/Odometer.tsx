import { forwardRef, useImperativeHandle, useRef } from 'react';
import { smooth } from '../engine/director';

export type OdoHandle = { set: (prog: number) => void; setV: (v: number) => void };

const COL = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 0];

export const Odometer = forwardRef<OdoHandle, { value: string; className?: string }>(({ value, className }, ref) => {
  const chars = value.split('');
  const digits = chars.filter((c) => /\d/.test(c)).length;
  const target = parseInt(value.replace(/\D/g, ''), 10) || 0;
  const cols = useRef<(HTMLSpanElement | null)[]>([]);
  let lastKey = '';
  useImperativeHandle(ref, () => ({
    set(prog: number) {
      this.setV(target * prog);
    },
    setV(v: number) {
      const key = v.toFixed(3);
      if (key === lastKey) return;
      lastKey = key;
      for (let k = 0; k < digits; k++) {
        const raw = v / Math.pow(10, k);
        const d = Math.floor(raw) % 10;
        const frac = raw - Math.floor(raw);
        const pos = k === 0 ? d + smooth(0.55, 1, frac) : d + smooth(0.9, 1, frac);
        const el = cols.current[digits - 1 - k];
        if (el) el.style.transform = `translateY(${-pos}em)`;
      }
    },
  }));
  let di = 0;
  return (
    <span className={`odo ${className ?? ''}`} aria-label={value}>
      {chars.map((c, i) =>
        /\d/.test(c) ? (
          <span className="odo-win" key={i}>
            <span className="odo-col" ref={((n) => (el: HTMLSpanElement | null) => (cols.current[n] = el))(di++)}>
              {COL.map((n, j) => (
                <span key={j}>{n}</span>
              ))}
            </span>
          </span>
        ) : (
          <span key={i} className="odo-sep">
            {c}
          </span>
        ),
      )}
    </span>
  );
});
