import { useRef } from 'react';
import { MANIFESTO, STATS } from '../data';
import { clamp, easeOutCubic, sceneOf } from '../engine/director';
import { set, useSection, useTick } from '../engine/hooks';
import { Odometer, type OdoHandle } from '../components/Odometer';
import { TiltCard } from '../components/TiltCard';
import { Back, Label, SceneShell, fx, show } from './common';

const WORDS = MANIFESTO.flatMap((p) => p.t.split(' ').map((w) => ({ w, red: !!p.red })));

export function About() {
  const shade = useRef<HTMLDivElement>(null);
  const front = useRef<HTMLDivElement>(null);
  const words = useRef<(HTMLSpanElement | null)[]>([]);
  const odos = useRef<(OdoHandle | null)[]>([]);
  const s = sceneOf('about');

  useTick(() => {
    const e = easeOutCubic(s.enter);
    show(shade.current, s.vis);
    set(shade.current, { transform: `translate3d(${((1 - e) * -8).toFixed(2)}vw,0,0)` });
    fx(front.current, s);
    if (s.vis <= 0) return;
    const N = WORDS.length;
    const wp = clamp((s.p + 0.08) / 0.62) * (N + 4);
    words.current.forEach((el, i) => {
      const r = clamp((wp - i) / 4);
      set(el, {
        opacity: (0.1 + 0.9 * r).toFixed(3),
        transform: `translate3d(0,${(0.25 * (1 - r)).toFixed(3)}em,0)`,
        filter: r > 0.99 ? 'none' : `blur(${(4 * (1 - r)).toFixed(2)}px)`,
      });
    });
    const op = easeOutCubic(clamp((s.p - 0.3) / 0.5));
    odos.current.forEach((o, i) => o?.set(clamp(op * 1.15 - i * 0.07)));
  });

  return (
    <>
      <Back>
        <div className="about-shade" ref={shade} />
      </Back>
      <SceneShell id="about" h={280} refFn={useSection('about')}>
        <div className="about-col" ref={front}>
          <div className="panel">
            <Label n="01">About me</Label>
            <p className="manifesto">
              {WORDS.map((w, i) => (
                <span key={i} className={`w ${w.red ? 'red' : ''}`} ref={(el) => (words.current[i] = el)}>
                  {w.w}{' '}
                </span>
              ))}
            </p>
          </div>
          <div className="stats">
            {STATS.map((st, i) => (
              <TiltCard key={i} className="stat">
                <div className="stat-n">
                  <Odometer value={st.value} ref={(h) => (odos.current[i] = h)} />
                  {st.suffix && <span className="sfx">{st.suffix}</span>}
                </div>
                <div className="stat-l mono">{st.label}</div>
              </TiltCard>
            ))}
          </div>
        </div>
      </SceneShell>
    </>
  );
}
