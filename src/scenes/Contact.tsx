import { useRef } from 'react';
import { ME } from '../data';
import { easeOutCubic, lenis, sceneOf, state } from '../engine/director';
import { set, useSection, useTick } from '../engine/hooks';
import { Back, SceneShell, show } from './common';

export function Contact() {
  const red = useRef<HTMLDivElement>(null);
  const big = useRef<HTMLDivElement>(null);
  const front = useRef<HTMLDivElement>(null);
  const s = sceneOf('contact');
  const idx = state.scenes.indexOf(s);
  const [user, domain] = ME.email.split('@');

  useTick(() => {
    const { vw, vh } = state;
    let clip = 'polygon(0 0,0 0,0 100%,0 100%)';
    let on = false;
    if (state.active === idx) {
      on = true;
      if (state.inc) {
        const skew = 0.2 * vh;
        const e = -skew + (vw + 2 * skew) * state.t;
        clip = `polygon(0 0,${(e + skew).toFixed(1)}px 0,${(e - skew).toFixed(1)}px 100%,0 100%)`;
      } else clip = 'none';
    }
    set(red.current, { clipPath: clip, visibility: on ? 'visible' : 'hidden' });
    const e = easeOutCubic(s.enter);
    show(big.current, on ? e : 0);
    set(big.current, { transform: `translate3d(-50%,${((1 - e) * 10).toFixed(2)}vh,0)` });
    const o = state.active === idx && (!state.inc || state.t > 0.6) ? easeOutCubic(Math.min(1, s.enter * 1.2)) : 0;
    set(front.current, { opacity: o.toFixed(3), transform: `translate3d(0,${((1 - o) * 30).toFixed(1)}px,0)`, visibility: o > 0 ? 'visible' : 'hidden' });
  });

  return (
    <>
      <Back>
        <div className="contact-red" ref={red}>
          <div className="lets" ref={big} aria-hidden>
            <span>Let's</span>
            <span>Talk</span>
          </div>
        </div>
      </Back>
      <SceneShell id="contact" h={240} refFn={useSection('contact')}>
        <div className="contact-front" ref={front}>
          <div className="avail">
            <div className="avail-k mono">
              <i /> Available now
            </div>
            <p className="avail-h">Open to any software role.</p>
            <ul className="avail-roles">
              {ME.roles.map((r) => (
                <li key={r} className="mono">
                  {r}
                </li>
              ))}
            </ul>
            <a className="avail-cv" href={ME.resume} target="_blank" rel="noreferrer" data-cursor="PDF">
              Read my résumé ↗
            </a>
          </div>
          <div className="contact-label mono">
            <b>(06)</b> — Contact
          </div>
          <a className="email" href={`mailto:${ME.email}`} data-cursor="Write">
            <span>{user}</span>
            <span className="dom">@{domain}</span>
          </a>
          <ul className="links">
            {[
              ['GitHub', ME.github, 'Open'],
              ['LinkedIn', ME.linkedin, 'Open'],
              ['Résumé', ME.resume, 'PDF'],
            ].map(([l, h, c]) => (
              <li key={l}>
                <a href={h} target="_blank" rel="noreferrer" data-cursor={c}>
                  {l} <span className="arr">↗</span>
                </a>
              </li>
            ))}
          </ul>
          <footer className="foot mono">
            <span>
              © {new Date().getFullYear()} {ME.full}
            </span>
            <button onClick={() => lenis.scrollTo(0, { duration: 2.2 })} data-cursor="Go">
              Back to top ↑
            </button>
          </footer>
        </div>
      </SceneShell>
    </>
  );
}
