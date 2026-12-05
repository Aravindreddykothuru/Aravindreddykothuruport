import { useEffect, useRef } from 'react';
import { onIntro, registerSection, subscribe, type SceneId } from './director';

export function useTick(fn: () => void) {
  const r = useRef(fn);
  r.current = fn;
  useEffect(() => subscribe(() => r.current()), []);
}

export function useIntro(fn: () => void) {
  const r = useRef(fn);
  r.current = fn;
  useEffect(() => onIntro(() => r.current()), []);
}

export function useSection(id: SceneId) {
  return (el: HTMLElement | null) => registerSection(id, el);
}

export const set = (el: HTMLElement | SVGElement | null | undefined, css: Record<string, string | number>) => {
  if (!el) return;
  const st = el.style as unknown as Record<string, string>;
  for (const k in css) {
    const v = String(css[k]);
    if (st[k] !== v) st[k] = v;
  }
};
