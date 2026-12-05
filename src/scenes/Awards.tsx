import { useRef } from 'react';
import { CERTS, COUNTERS } from '../data';
import { clamp, easeOutCubic, sceneOf } from '../engine/director';
import { set, useSection, useTick } from '../engine/hooks';
import { Odometer, type OdoHandle } from '../components/Odometer';
import { Label, SceneShell, fx } from './common';

const N = CERTS.length;

export function Awards() {
  const front = useRef<HTMLDivElement>(null);
  const cards = useRef<(HTMLDivElement | null)[]>([]);
  const odos = useRef<(OdoHandle | null)[]>([]);
  const cyl = useRef<HTMLDivElement>(null);
  const s = sceneOf('awards');

  useTick(() => {
    fx(front.current, s);
    if (s.vis <= 0) return;
    cards.current.forEach((c, i) => {
      const r = easeOutCubic(clamp((s.enter - 0.35 - i * 0.1) / 0.45));
      set(c, { transform: `rotateX(${(-100 * (1 - r)).toFixed(2)}deg)`, opacity: clamp(r * 1.5).toFixed(3) });
      odos.current[i]?.set(easeOutCubic(clamp((s.enter - 0.5 - i * 0.1) / 0.5 + s.p * 0.6)));
    });
    set(cyl.current, {
      transform: `translateZ(-360px) rotateX(-14deg) rotateY(${(-s.p * (360 - 360 / N)).toFixed(2)}deg)`,
    });
  });

  return (
    <SceneShell id="awards" h={320} refFn={useSection('awards')}>
      <div className="awards-col" ref={front}>
        <div className="panel">
          <Label n="05">Awards & certifications</Label>
        </div>
        <div className="counters">
          {COUNTERS.map((c, i) => (
            <div className={`ctr ${i % 2 ? 'blk' : 'rd'}`} key={c.label} ref={(el) => (cards.current[i] = el)}>
              <div className="ctr-n">
                <Odometer value={String(c.n).padStart(2, '0')} ref={(h) => (odos.current[i] = h)} />
                <span>{c.suffix}</span>
              </div>
              <div className="mono">{c.label}</div>
            </div>
          ))}
        </div>
        <div className="cyl-stage">
          <div className="cyl" ref={cyl}>
            {CERTS.map((c, i) => (
              <div className="cert" key={c.title} style={{ transform: `rotateY(${(360 / N) * i}deg) translateZ(360px)` }}>
                <div className={`cert-f ${i % 3 === 0 ? 'red' : ''}`}>
                  <div className="mono">{c.issuer}</div>
                  <h5>{c.title}</h5>
                  <span className="seal">✓</span>
                </div>
                <div className="cert-b">
                  <span className="mono">Verified · {c.issuer}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </SceneShell>
  );
}
