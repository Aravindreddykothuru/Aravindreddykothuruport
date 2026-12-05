import { useRef } from 'react';
import { SKILLS } from '../data';
import { sceneOf, state } from '../engine/director';
import { set, useSection, useTick } from '../engine/hooks';
import { Back, Front, Label, SceneShell, fx } from './common';

const N = SKILLS.length;
const GOLD = Math.PI * (3 - Math.sqrt(5));
const PTS = SKILLS.map((_, i) => {
  const y = 1 - (i / (N - 1)) * 2;
  const r = Math.sqrt(1 - y * y);
  return [Math.cos(GOLD * i) * r, y, Math.sin(GOLD * i) * r];
});

export function Skills() {
  const back = useRef<(HTMLSpanElement | null)[]>([]);
  const fr = useRef<(HTMLSpanElement | null)[]>([]);
  const front = useRef<HTMLDivElement>(null);
  const tape = useRef<HTMLDivElement>(null);
  const tapeWrap = useRef<HTMLDivElement>(null);
  const s = sceneOf('skills');
  let mx = 0,
    my = 0;

  useTick(() => {
    fx(front.current, s);
    fx(tapeWrap.current, s, 60);
    const v = s.vis;
    if (v <= 0) {
      back.current.forEach((b) => set(b, { visibility: 'hidden' }));
      fr.current.forEach((b) => set(b, { visibility: 'hidden' }));
      return;
    }
    mx += (state.mx - mx) * 0.05;
    my += (state.my - my) * 0.05;
    const { vw, vh } = state;
    const R = state.mobile ? Math.min(42 * (vw / 100), 30 * (vh / 100)) : Math.min(0.27 * vw, 0.46 * vh);
    const a = state.time * 0.25 + s.p * 5 + mx * 0.6;
    const tilt = -0.28 + my * 0.12;
    const ca = Math.cos(a),
      sa = Math.sin(a),
      ct = Math.cos(tilt),
      st = Math.sin(tilt);
    const cx = 0.5 * vw,
      cy = state.mobile ? 0.6 * vh : 0.5 * vh;
    PTS.forEach(([x, y, z], i) => {
      const x1 = x * ca + z * sa;
      const z1 = -x * sa + z * ca;
      const y2 = y * ct - z1 * st;
      const z2 = y * st + z1 * ct;
      const sc = 0.82 + 0.22 * z2;
      const tf = `translate3d(${(cx + R * x1).toFixed(1)}px,${(cy + R * 0.78 * y2).toFixed(1)}px,0) translate(-50%,-50%) scale(${sc.toFixed(3)})`;
      const isFront = z2 > 0;
      set(back.current[i], {
        transform: tf,
        visibility: isFront ? 'hidden' : 'visible',
        opacity: (v * (0.45 + 0.4 * (1 + z2))).toFixed(3),
      });
      set(fr.current[i], { transform: tf, visibility: isFront ? 'visible' : 'hidden', opacity: v.toFixed(3) });
    });
    set(tape.current, { transform: `translate3d(${(-s.p * 35 - 5).toFixed(2)}%,0,0)` });
  });

  const tapeText = Array.from({ length: 3 }, () => SKILLS.join(' ✦ ')).join(' ✦ ');
  return (
    <>
      <Back>
        {SKILLS.map((k, i) => (
          <span className="chip-b" key={k} ref={(el) => (back.current[i] = el)}>
            {k}
          </span>
        ))}
      </Back>
      <Front>
        {SKILLS.map((k, i) => (
          <span className="chip-f" key={k} ref={(el) => (fr.current[i] = el)}>
            {k}
          </span>
        ))}
      </Front>
      <SceneShell id="skills" h={280} refFn={useSection('skills')}>
        <div className="skills-head panel" ref={front}>
          <Label n="04">Toolkit</Label>
          <h2 className="big">
            Everything
            <br />
            <span className="red">in orbit.</span>
          </h2>
        </div>
        <div className="tape-wrap" ref={tapeWrap}>
          <div className="tape">
            <div className="tape-in" ref={tape}>
              {tapeText}
            </div>
          </div>
        </div>
      </SceneShell>
    </>
  );
}
