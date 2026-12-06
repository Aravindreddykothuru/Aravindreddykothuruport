import { useEffect, useRef, type ReactNode } from 'react';
import { gsap } from 'gsap';
import { DEFS, fireIntro, scrollToScene, state, bindFrames, lenis } from '../engine/director';
import { loadFrames } from '../engine/frames';
import { useTick } from '../engine/hooks';
import { ME } from '../data';

export function Preloader() {
  const root = useRef<HTMLDivElement>(null);
  const num = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const c = { v: 0 };
    let tw: gsap.core.Tween | null = null;
    const show = () => num.current && (num.current.textContent = String(Math.round(c.v)).padStart(3, '0'));
    const to = (v: number, d = 0.6) => {
      tw?.kill();
      return (tw = gsap.to(c, { v, duration: d, ease: 'power2.out', onUpdate: show }));
    };
    let gated = false;
    loadFrames((p) => !gated && to(p * 92)).then(() => {
      gated = true;
      bindFrames();
      to(100, 0.5).then(() => {
        const r = root.current!;
        const tl = gsap.timeline({ onComplete: () => r.remove() });
        tl.to(r.querySelectorAll('.pl-line, .pl-num'), { yPercent: -120, opacity: 0, duration: 0.6, ease: 'power3.in', stagger: 0.05 })
          .to(r.querySelector('.pl-top'), { yPercent: -100, duration: 1.2, ease: 'expo.inOut' }, '-=0.1')
          .to(r.querySelector('.pl-bot'), { yPercent: 100, duration: 1.2, ease: 'expo.inOut' }, '<')
          .add(() => fireIntro(), '-=0.75');
      });
    });
  }, []);
  return (
    <div className="preloader" ref={root}>
      <div className="pl-top" />
      <div className="pl-bot" />
      <div className="pl-center">
        <div className="pl-line mono">Aravind Reddy — Portfolio</div>
        <div className="pl-num" ref={num}>000</div>
        <div className="pl-line mono">Loading the studio</div>
      </div>
    </div>
  );
}

export function Hud() {
  const nav = useRef<HTMLElement>(null);
  const pct = useRef<HTMLSpanElement>(null);
  const rail = useRef<HTMLDivElement>(null);
  let last = -1;
  let lastRed = false;
  useTick(() => {
    if (state.active !== last && nav.current) {
      last = state.active;
      nav.current.querySelectorAll('button').forEach((b, i) => b.classList.toggle('on', i === state.active));
    }
    const red = state.scenes[state.active].id === 'contact' && (!state.inc || state.t > 0.6);
    if (red !== lastRed) {
      lastRed = red;
      document.body.classList.toggle('on-red', red);
    }
    if (pct.current) pct.current.textContent = String(Math.round(state.prog * 100)).padStart(2, '0') + '%';
    if (rail.current) rail.current.style.transform = `scaleY(${state.prog})`;
  });
  return (
    <div className="hud">
      <a className="logo" href="#" onClick={(e) => (e.preventDefault(), scrollToScene('hero'))} data-cursor="Go">
        {ME.first}
        <sup>®</sup>
      </a>
      <nav className="pills" ref={nav}>
        {DEFS.map((d) => (
          <button key={d.id} onClick={() => scrollToScene(d.id)} data-cursor="Go">
            {d.label}
          </button>
        ))}
        <a className="cv-pill" href={ME.resume} target="_blank" rel="noreferrer" data-cursor="PDF">
          Résumé ↓
        </a>
      </nav>
      <div className="hud-prog mono">
        <span ref={pct}>00%</span>
        <div className="rail">
          <div ref={rail} />
        </div>
      </div>
    </div>
  );
}

export function Cursor() {
  const dot = useRef<HTMLDivElement>(null);
  const ring = useRef<HTMLDivElement>(null);
  const lab = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    if (matchMedia('(hover: none)').matches) return;
    document.body.classList.add('has-cursor');
    let x = -100,
      y = -100,
      rx = -100,
      ry = -100;
    const mv = (e: PointerEvent) => {
      x = e.clientX;
      y = e.clientY;
      const t = (e.target as HTMLElement).closest?.('[data-cursor]') as HTMLElement | null;
      ring.current!.classList.toggle('big', !!t);
      lab.current!.textContent = t?.dataset.cursor ?? '';
    };
    window.addEventListener('pointermove', mv);
    const tk = () => {
      rx += (x - rx) * 0.16;
      ry += (y - ry) * 0.16;
      dot.current!.style.transform = `translate(${x}px,${y}px)`;
      ring.current!.style.transform = `translate(${rx}px,${ry}px)`;
    };
    gsap.ticker.add(tk);
    return () => {
      window.removeEventListener('pointermove', mv);
      gsap.ticker.remove(tk);
    };
  }, []);
  return (
    <>
      <div className="cur-ring" ref={ring}>
        <span ref={lab} />
      </div>
      <div className="cur-dot" ref={dot} />
    </>
  );
}

export function Btn({
  children, href, kind = 'red', cursor = 'Go', onClick, download,
}: {
  children: ReactNode; href: string; kind?: 'red' | 'line'; cursor?: string; onClick?: () => void; download?: boolean;
}) {
  const r = useRef<HTMLAnchorElement>(null);
  useEffect(() => {
    const el = r.current!;
    const qx = gsap.quickTo(el, 'x', { duration: 0.9, ease: 'elastic.out(1,0.4)' });
    const qy = gsap.quickTo(el, 'y', { duration: 0.9, ease: 'elastic.out(1,0.4)' });
    const mv = (e: PointerEvent) => {
      const b = el.getBoundingClientRect();
      qx((e.clientX - b.left - b.width / 2) * 0.35);
      qy((e.clientY - b.top - b.height / 2) * 0.35);
    };
    const lv = () => (qx(0), qy(0));
    el.addEventListener('pointermove', mv);
    el.addEventListener('pointerleave', lv);
    return () => {
      el.removeEventListener('pointermove', mv);
      el.removeEventListener('pointerleave', lv);
    };
  }, []);
  const ext = href.startsWith('http');
  return (
    <a
      ref={r}
      className={`btn btn-${kind}`}
      href={href}
      data-cursor={cursor}
      target={ext || download ? '_blank' : undefined}
      rel={ext ? 'noreferrer' : undefined}
      onClick={onClick ? (e) => (e.preventDefault(), onClick()) : undefined}
    >
      <span className="btn-fill" />
      <span className="roll">
        <span>{children}</span>
        <span aria-hidden>{children}</span>
      </span>
    </a>
  );
}

export const stopScroll = () => lenis.stop();
