import { useLayoutEffect, useRef } from 'react';
import { gsap } from 'gsap';
import { ME } from '../data';
import { sceneOf, scrollToScene, state } from '../engine/director';
import { set, useIntro, useSection, useTick } from '../engine/hooks';
import { Btn } from '../components/Chrome';
import { Back, SceneShell, show } from './common';

export function Hero() {
  const name = useRef<HTMLDivElement>(null);
  const front = useRef<HTMLDivElement>(null);
  const hl = useRef<HTMLSpanElement>(null);
  const s = sceneOf('hero');
  useLayoutEffect(() => {
    gsap.set(name.current!.querySelectorAll('.ch'), { yPercent: 115, rotateX: -80 });
    gsap.set(front.current!.querySelectorAll('.mask > *'), { yPercent: 110 });
  }, []);

  useIntro(() => {
    const tl = gsap.timeline();
    tl.fromTo(
      name.current!.querySelectorAll('.ch'),
      { yPercent: 115, rotateX: -80 },
      { yPercent: 0, rotateX: 0, stagger: 0.07, duration: 1.6, ease: 'expo.out' },
    )
      .fromTo(front.current!.querySelectorAll('.mask > *'), { yPercent: 110 }, { yPercent: 0, stagger: 0.09, duration: 1.3, ease: 'expo.out' }, 0.25)
      .fromTo(front.current!.querySelectorAll('.hero-in'), { y: 30, opacity: 0 }, { y: 0, opacity: 1, stagger: 0.08, duration: 1.1, ease: 'expo.out' }, 0.5);
  });

  useTick(() => {
    const o = Math.max(0, 1 - s.exit * 2.4) * (s.enter > 0 ? 1 : 0);
    show(name.current, o);
    if (name.current)
      name.current.querySelectorAll<HTMLElement>('.chp').forEach((c, i) =>
        set(c, { transform: `translate3d(0,${((i % 2 ? 1 : -1) * s.p * (state.mobile ? 5 : 18) - s.exit * 60).toFixed(1)}px,0)` }),
      );
    if (front.current) {
      set(front.current, {
        opacity: o.toFixed(3),
        transform: `translate3d(0,${(-s.exit * 30).toFixed(1)}px,0)`,
        visibility: o <= 0 ? 'hidden' : 'visible',
      });
    }
    set(hl.current, { backgroundSize: `${Math.min(100, 8 + s.p * 130).toFixed(1)}% 0.42em` });
  });

  return (
    <>
      <Back>
        <div className="hero-name" ref={name} aria-hidden>
          {ME.first.split('').map((c, i) => (
            <span className="chp" key={i}>
              <span className="ch">{c}</span>
            </span>
          ))}
        </div>
      </Back>
      <SceneShell id="hero" h={230} refFn={useSection('hero')}>
        <div className="hero-front panel" ref={front}>
          <p className="hero-open mono hero-in">
            <i /> {ME.open}
          </p>
          <p className="hero-hi hero-in">
            Hi, I'm <b>{ME.full}</b> — {ME.sub}
          </p>
          <h1 className="hero-title">
            <span className="mask">
              <span>{ME.role[0]}</span>
            </span>
            <span className="mask red">
              <span>{ME.role[1]}</span>
            </span>
          </h1>
          <p className="hero-desc hero-in">
            <span className="hl" ref={hl}>
              {ME.tagline}
            </span>
          </p>
          <div className="btns hero-in">
            <Btn href="#work" onClick={() => scrollToScene('work')}>
              See my work ↘
            </Btn>
            <Btn href={ME.resume} kind="line" cursor="PDF" download>
              Download résumé
            </Btn>
          </div>
        </div>
      </SceneShell>
    </>
  );
}
