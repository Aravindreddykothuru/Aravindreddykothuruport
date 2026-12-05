import { useRef } from 'react';
import { JOURNEY } from '../data';
import { clamp, easeOutCubic, sceneOf } from '../engine/director';
import { set, useSection, useTick } from '../engine/hooks';
import { Odometer, type OdoHandle } from '../components/Odometer';
import { Back, Label, SceneShell, fx, show } from './common';

export function Journey() {
  const year = useRef<HTMLDivElement>(null);
  const odo = useRef<OdoHandle>(null);
  const front = useRef<HTMLDivElement>(null);
  const line = useRef<SVGPathElement>(null);
  const items = useRef<(HTMLLIElement | null)[]>([]);
  const s = sceneOf('journey');
  const n = JOURNEY.items.length;

  useTick(() => {
    const e = easeOutCubic(s.enter);
    show(year.current, s.vis);
    set(year.current, { transform: `translate3d(-50%,${((1 - e) * 8).toFixed(2)}vh,0)` });
    fx(front.current, s);
    if (s.vis <= 0) return;
    odo.current?.setV(JOURNEY.from + (JOURNEY.to - JOURNEY.from) * easeOutCubic(clamp(s.p / 0.85)));
    const draw = clamp(s.p / 0.8);
    set(line.current, { strokeDashoffset: (1 - draw).toFixed(4) });
    const rs = items.current.map((_, i) => easeOutCubic(clamp((draw * n - (n - 1 - i)) / 0.8)));
    const act = rs.findIndex((r) => r > 0.95);
    items.current.forEach((el, i) => {
      set(el, { opacity: rs[i].toFixed(3), transform: `rotateY(${(-55 * (1 - rs[i])).toFixed(2)}deg)` });
      el?.classList.toggle('on', i === act);
    });
  });

  return (
    <>
      <Back>
        <div className="year" ref={year} aria-hidden>
          <Odometer value={String(JOURNEY.to)} ref={odo} />
        </div>
      </Back>
      <SceneShell id="journey" h={240} refFn={useSection('journey')}>
        <div className="journey-col panel" ref={front}>
          <Label n="03">Journey</Label>
          <h2 className="big">
            Learning
            <br />
            <span className="red">out loud.</span>
          </h2>
          <div className="tl">
            <div className="tl-track" />
            <svg className="tl-svg" viewBox="0 0 2 100" preserveAspectRatio="none">
              <path ref={line} d="M1 100 L1 0" pathLength={1} strokeDasharray="1" strokeDashoffset="1" />
            </svg>
            <ul>
              {JOURNEY.items.map((it, i) => (
                <li key={i} ref={(el) => (items.current[i] = el)}>
                  <i className="node" />
                  <div className="mono yr">{it.year}</div>
                  <h4>{it.title}</h4>
                  <div className="org">{it.org}</div>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </SceneShell>
    </>
  );
}
