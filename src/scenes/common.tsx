import { createPortal } from 'react-dom';
import type { ReactNode } from 'react';
import { easeOutCubic, type Scene } from '../engine/director';
import { set } from '../engine/hooks';

export const Back = ({ children }: { children: ReactNode }) =>
  createPortal(children, document.getElementById('layer-back')!);
export const Front = ({ children }: { children: ReactNode }) =>
  createPortal(children, document.getElementById('layer-front')!);

export const Label = ({ n, children }: { n: string; children: ReactNode }) => (
  <div className="label mono">
    <b>({n})</b> — {children}
  </div>
);

export function fx(el: HTMLElement | null, s: Scene, dist = 40) {
  if (!el) return;
  const e = easeOutCubic(s.enter);
  const o = e * Math.max(0, 1 - s.exit * 2.4);
  set(el, {
    opacity: o.toFixed(3),
    transform: `translate3d(0,${((1 - e) * dist - s.exit * 30).toFixed(1)}px,0)`,
    visibility: o <= 0.001 ? 'hidden' : 'visible',
  });
}

export function show(el: HTMLElement | null, o: number) {
  set(el, { opacity: o.toFixed(3), visibility: o <= 0.001 ? 'hidden' : 'visible' });
}

export function SceneShell({
  id, h, refFn, children, className = '',
}: {
  id: string; h: number; refFn: (el: HTMLElement | null) => void; children: ReactNode; className?: string;
}) {
  return (
    <section className={`scene scene-${id} ${className}`} id={id} ref={refFn} style={{ height: `${h}vh` }}>
      <div className="sticky">
        <div className="inner">{children}</div>
      </div>
    </section>
  );
}
