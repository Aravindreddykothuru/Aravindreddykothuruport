import { useRef, type ReactNode } from 'react';
import { gsap } from 'gsap';

export function TiltCard({ children, className = '' }: { children: ReactNode; className?: string }) {
  const r = useRef<HTMLDivElement>(null);
  const g = useRef<HTMLDivElement>(null);
  const mv = (e: React.PointerEvent) => {
    const b = r.current!.getBoundingClientRect();
    const nx = (e.clientX - b.left) / b.width;
    const ny = (e.clientY - b.top) / b.height;
    gsap.to(r.current, { rotateY: (nx - 0.5) * 28, rotateX: -(ny - 0.5) * 28, duration: 0.5, ease: 'power3.out' });
    g.current!.style.background = `radial-gradient(240px circle at ${nx * 100}% ${ny * 100}%, rgba(255,255,255,.85), rgba(255,255,255,0) 60%)`;
    g.current!.style.opacity = '1';
  };
  const lv = () => {
    gsap.to(r.current, { rotateY: 0, rotateX: 0, duration: 0.8, ease: 'elastic.out(1,0.5)' });
    g.current!.style.opacity = '0';
  };
  return (
    <div className="tilt-wrap">
      <div className={`tilt ${className}`} ref={r} onPointerMove={mv} onPointerLeave={lv}>
        {children}
        <div className="glare" ref={g} />
      </div>
    </div>
  );
}
