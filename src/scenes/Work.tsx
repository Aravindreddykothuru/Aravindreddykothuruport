import { useRef } from 'react';
import { ME, MORE, PROJECTS } from '../data';
import { clamp, easeInOut, easeOutCubic, sceneOf } from '../engine/director';
import { set, useSection, useTick } from '../engine/hooks';
import { Back, Label, SceneShell, fx, show } from './common';

const host = (u: string) => u.replace(/^https?:\/\//, '').replace(/\/$/, '');

export function Work() {
  const floor = useRef<HTMLDivElement>(null);
  const grid = useRef<HTMLDivElement>(null);
  const front = useRef<HTMLDivElement>(null);
  const deck = useRef<HTMLDivElement>(null);
  const cards = useRef<(HTMLDivElement | null)[]>([]);
  const ctr = useRef<HTMLSpanElement>(null);
  const bar = useRef<HTMLDivElement>(null);
  const s = sceneOf('work');
  const N = PROJECTS.length + 1; // featured projects + the "more on GitHub" card

  useTick(() => {
    show(floor.current, s.vis);
    set(grid.current, { backgroundPosition: `0 ${(s.p * 900).toFixed(1)}px` });
    fx(front.current, s);
    if (s.vis <= 0) return;
    const e = easeOutCubic(s.enter);
    set(deck.current, { transform: `translate3d(0,${((1 - e) * 30).toFixed(2)}vh,0) rotateY(${(-25 * (1 - e)).toFixed(2)}deg)` });
    const raw = clamp((s.p - 0.06) / 0.86) * (N - 1);
    const i0 = Math.min(N - 2, Math.floor(raw));
    const q = i0 + easeInOut(clamp(raw - i0));
    cards.current.forEach((c, j) => {
      const d = q - j;
      if (d <= 0) {
        const dd = -d;
        set(c, {
          transform: `translate3d(0,${(dd * 3.2).toFixed(2)}vh,${(-dd * 300).toFixed(1)}px)`,
          opacity: clamp(1 - dd * 0.45).toFixed(3),
          zIndex: 100 - j,
          pointerEvents: dd < 0.3 ? 'auto' : 'none',
        });
      } else {
        set(c, {
          transform: `translate3d(0,${(-12 * d).toFixed(2)}vh,${(d * 900).toFixed(1)}px) rotateX(${(28 * d).toFixed(2)}deg)`,
          opacity: clamp(1 - 1.8 * d).toFixed(3),
          zIndex: 200,
          pointerEvents: d < 0.3 ? 'auto' : 'none',
        });
      }
    });
    if (ctr.current) ctr.current.textContent = `0${Math.round(q) + 1}`;
    set(bar.current, { transform: `scaleX(${s.p.toFixed(3)})` });
  });

  return (
    <>
      <Back>
        <div className="floor" ref={floor}>
          <div className="floor-grid" ref={grid} />
        </div>
      </Back>
      <SceneShell id="work" h={580} refFn={useSection('work')}>
        <div className="work-front" ref={front}>
          <div className="work-head">
            <Label n="02">Selected work</Label>
            <div className="work-ctr">
              <span ref={ctr}>01</span> / 0{N}
            </div>
            <div className="work-bar">
              <div ref={bar} />
            </div>
          </div>
          <div className="deck" ref={deck}>
            {PROJECTS.map((p, i) => (
              <div className="card" key={p.name} ref={(el) => (cards.current[i] = el)}>
                <div className="card-l">
                  <div className="card-meta mono">
                    <b>0{i + 1}</b> {p.cat}
                  </div>
                  <h3>{p.name}</h3>
                  <p>{p.line}</p>
                  <dl className="metrics">
                    {p.metrics.map((m) => (
                      <div key={m.l}>
                        <dt>{m.v}</dt>
                        <dd className="mono">{m.l}</dd>
                      </div>
                    ))}
                  </dl>
                  <div className="chips">
                    {p.chips.map((c) => (
                      <span key={c}>{c}</span>
                    ))}
                  </div>
                  <div className="card-links">
                    <a href={p.repo} target="_blank" rel="noreferrer" data-cursor="Open">
                      View on GitHub ↗
                    </a>
                    <a href={p.live} target="_blank" rel="noreferrer" data-cursor="Open" className="live">
                      Live ↗
                    </a>
                  </div>
                </div>
                <div className="card-r">
                  <div className="win">
                    <div className="win-bar">
                      <i />
                      <i />
                      <i />
                      <span className="mono">{host(p.live)}</span>
                    </div>
                    <a className="win-body" href={p.live} target="_blank" rel="noreferrer" data-cursor="Visit">
                      <img
                        src={p.shot}
                        alt={`${p.name} live site, ${host(p.live)}`}
                        loading="lazy"
                        onError={(e) => e.currentTarget.closest('.win')?.classList.add('noshot')}
                      />
                      <div className="win-mock">
                        <b>{p.name}</b>
                        <span className="mono">Open {host(p.live)} ↗</span>
                      </div>
                    </a>
                  </div>
                </div>
              </div>
            ))}
            <div className="card card-more" ref={(el) => (cards.current[N - 1] = el)}>
              <div className="more-head">
                <div>
                  <div className="card-meta mono">
                    <b>0{N}</b> More on GitHub
                  </div>
                  <h3>
                    And {MORE.length} more <span className="red">builds.</span>
                  </h3>
                </div>
                <a href={ME.github} target="_blank" rel="noreferrer" data-cursor="Open" className="more-all">
                  All repositories ↗
                </a>
              </div>
              <div className="more-grid">
                {MORE.map((m) => (
                  <article className="mini" key={m.name}>
                    <div className="mini-k mono">{m.kind}</div>
                    <h4>{m.name}</h4>
                    <p>{m.line}</p>
                    <div className="mini-s mono">{m.stack.join(' · ')}</div>
                    <div className="mini-links">
                        {m.live && (
                          <a href={m.live} target="_blank" rel="noreferrer" data-cursor="Visit">
                            Live ↗
                          </a>
                        )}
                        <a href={m.repo} target="_blank" rel="noreferrer" data-cursor="Open">
                          Code ↗
                        </a>
                    </div>
                  </article>
                ))}
              </div>
            </div>
          </div>
        </div>
      </SceneShell>
    </>
  );
}
