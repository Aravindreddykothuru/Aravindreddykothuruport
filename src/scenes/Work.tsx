import { useRef } from 'react';
import { PROJECTS, type Project } from '../data';
import { clamp, easeInOut, easeOutCubic, sceneOf } from '../engine/director';
import { set, useSection, useTick } from '../engine/hooks';
import { Back, Label, SceneShell, fx, show } from './common';

function Visual({ v }: { v: Project['visual'] }) {
  if (v === 'calendar')
    return (
      <div className="vis vis-cal">
        <div className="vis-h mono">Bookings · this month</div>
        <div className="cal">
          {Array.from({ length: 35 }, (_, i) => (
            <i key={i} className={`c${(i * 7 + (i >> 2)) % 5}`} style={{ animationDelay: `${(i % 9) * 0.22}s` }} />
          ))}
        </div>
        <div className="vis-f mono">
          <span>● live</span>
          <span>tractor · seeder · harvester</span>
        </div>
      </div>
    );
  if (v === 'face')
    return (
      <div className="vis vis-face">
        <div className="faces">
          {[0, 1, 2].map((i) => (
            <div key={i} className="face" style={{ animationDelay: `${i * 0.6}s` }}>
              <span className="mono">ID {(204 + i * 17).toString()}</span>
            </div>
          ))}
        </div>
        <div className="gauge">
          <div className="ring" />
          <b>96%</b>
          <span className="mono">accuracy</span>
        </div>
      </div>
    );
  const recs = [
    ['The Dark Knight Rises', 0.92],
    ['Batman Begins', 0.88],
    ['Inception', 0.71],
    ['The Prestige', 0.66],
    ['Interstellar', 0.61],
  ] as const;
  return (
    <div className="vis vis-reco">
      <div className="bubble q">Because you watched The Dark Knight…</div>
      {recs.map(([t, sc], i) => (
        <div className="rec" key={t} style={{ animationDelay: `${i * 0.15}s` }}>
          <span>{t}</span>
          <i style={{ width: `${sc * 100}%` }} />
          <em className="mono">{sc.toFixed(2)}</em>
        </div>
      ))}
    </div>
  );
}

export function Work() {
  const floor = useRef<HTMLDivElement>(null);
  const grid = useRef<HTMLDivElement>(null);
  const front = useRef<HTMLDivElement>(null);
  const deck = useRef<HTMLDivElement>(null);
  const cards = useRef<(HTMLDivElement | null)[]>([]);
  const ctr = useRef<HTMLSpanElement>(null);
  const bar = useRef<HTMLDivElement>(null);
  const s = sceneOf('work');
  const N = PROJECTS.length;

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
      <SceneShell id="work" h={460} refFn={useSection('work')}>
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
                      <span className="mono">{p.live.replace('https://', '')}</span>
                    </div>
                    <div className="win-body">
                      <img
                        src={p.shot}
                        alt={`${p.name} home page`}
                        loading="lazy"
                        onError={(e) => e.currentTarget.closest('.win')?.classList.add('noshot')}
                      />
                      <div className="win-mock">
                        <Visual v={p.visual} />
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </SceneShell>
    </>
  );
}
