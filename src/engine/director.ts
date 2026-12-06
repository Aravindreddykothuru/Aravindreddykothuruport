import Lenis from 'lenis';
import { gsap } from 'gsap';
import { frames } from './frames';

export const clamp = (v: number, a = 0, b = 1) => Math.max(a, Math.min(b, v));
export const easeInOutSine = (t: number) => -(Math.cos(Math.PI * t) - 1) / 2;
export const easeOutCubic = (t: number) => 1 - Math.pow(1 - t, 3);
export const easeInOut = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
export const easeOutQuart = (t: number) => 1 - Math.pow(1 - t, 4);
export const smooth = (a: number, b: number, x: number) => {
  const t = clamp((x - a) / (b - a));
  return t * t * (3 - 2 * t);
};

export const DEFS = [
  { id: 'hero', label: 'Hello', shot: 0, a: 0, b: 1, x: 0.7, k: 1, h: 230 },
  { id: 'about', label: 'About', shot: 1, a: 0, b: 1, x: 0.27, k: 1, h: 280 },
  { id: 'work', label: 'Work', shot: 2, a: 0, b: 1, x: 0.77, k: 0.86, h: 580 },
  { id: 'journey', label: 'Journey', shot: 3, a: 0, b: 0.6, x: 0.26, k: 1, h: 240 },
  { id: 'skills', label: 'Toolkit', shot: 3, a: 0.6, b: 0.85, x: 0.5, k: 0.98, h: 280 },
  { id: 'awards', label: 'Awards', shot: 3, a: 0.85, b: 1, x: 0.75, k: 1, h: 320 },
  { id: 'contact', label: 'Contact', shot: 0, a: 1, b: 0, x: 0.5, k: 1, h: 240 },
] as const;
export type SceneId = (typeof DEFS)[number]['id'];

export type Scene = {
  id: SceneId;
  label: string;
  from: number;
  to: number;
  x: number;
  k: number;
  top: number;
  h: number;
  el: HTMLElement | null;
  enter: number;
  p: number;
  exit: number;
  vis: number;
};
export type Layer = { f: number; x: number; k: number };

export const state = {
  y: 0,
  vw: window.innerWidth,
  vh: window.innerHeight,
  mobile: window.innerWidth < 820,
  mx: 0,
  my: 0,
  time: 0,
  prog: 0,
  active: 0,
  scenes: DEFS.map((d) => ({
    id: d.id,
    label: d.label,
    from: 0,
    to: 0,
    x: d.x,
    k: d.k,
    top: 0,
    h: 1,
    el: null as HTMLElement | null,
    enter: 0,
    p: 0,
    exit: 0,
    vis: 0,
  })) as Scene[],
  out: { f: 0, x: 0.7, k: 1 } as Layer,
  inc: null as Layer | null,
  t: 0,
  into: 0,
};

export const sceneOf = (id: SceneId) => state.scenes.find((s) => s.id === id)!;

type Fn = () => void;
const subs = new Set<Fn>();
export const subscribe = (fn: Fn) => {
  subs.add(fn);
  return () => {
    subs.delete(fn);
  };
};
const introSubs = new Set<Fn>();
export let introDone = false;
export const onIntro = (fn: Fn) => {
  if (introDone) fn();
  else introSubs.add(fn);
  return () => {
    introSubs.delete(fn);
  };
};
export const fireIntro = () => {
  introDone = true;
  introSubs.forEach((f) => f());
  introSubs.clear();
  lenis.start();
};

export const lenis = new Lenis({ lerp: 0.075, smoothWheel: true, wheelMultiplier: 0.9, touchMultiplier: 1.4 });
lenis.stop();
history.scrollRestoration = 'manual';
window.scrollTo(0, 0);

export function bindFrames() {
  const m = frames.manifest!;
  state.scenes.forEach((s, i) => {
    const d = DEFS[i];
    const sh = m.shots[Math.min(d.shot, m.shots.length - 1)];
    const len = sh.to - sh.from;
    s.from = sh.from + len * d.a;
    s.to = sh.from + len * d.b;
  });
}

function measure() {
  state.vw = window.innerWidth;
  state.vh = window.innerHeight;
  state.mobile = state.vw < 820;
  const y = window.scrollY;
  state.scenes.forEach((s) => {
    if (!s.el) return;
    const r = s.el.getBoundingClientRect();
    s.top = r.top + y;
    s.h = r.height;
  });
}

const ro = new ResizeObserver(measure);
export function registerSection(id: SceneId, el: HTMLElement | null) {
  const s = sceneOf(id);
  if (!el || s.el === el) return;
  s.el = el;
  ro.observe(el);
  measure();
}
ro.observe(document.documentElement);
window.addEventListener('resize', measure);

window.addEventListener('pointermove', (e) => {
  state.mx = (e.clientX / state.vw) * 2 - 1;
  state.my = (e.clientY / state.vh) * 2 - 1;
});

export function scrollToScene(id: SceneId) {
  const s = sceneOf(id);
  const target = id === 'hero' ? 0 : s.top + (s.h - state.vh) * 0.08;
  lenis.scrollTo(target, { duration: 2.2, easing: easeOutQuart });
}

function layerFor(s: Scene, f: number): Layer {
  return { f, x: state.mobile ? 0.5 : s.x, k: s.k };
}

function tick() {
  const y = (state.y = window.scrollY);
  const { vh } = state;
  const max = Math.max(1, document.documentElement.scrollHeight - vh);
  state.prog = clamp(y / max);
  const lead = 0.78 * vh;
  const span = 0.62 * vh;
  let active = 0;
  state.scenes.forEach((s, i) => {
    const { top, h } = s;
    s.enter = clamp((y - (top - vh)) / vh);
    s.p = clamp((y - top) / Math.max(1, h - vh));
    s.exit = clamp((y - (top + h - vh)) / vh);
    s.vis = clamp(Math.min(s.enter * 1.6, 1 - s.exit * 2.2));
    if (y >= top - lead) active = i;
  });
  state.active = active;
  const cur = state.scenes[active];
  const raw = (y - (cur.top - lead)) / span;
  if (active > 0 && raw < 1) {
    const prev = state.scenes[active - 1];
    state.t = easeInOutSine(clamp(raw));
    state.out = layerFor(prev, prev.to);
    state.inc = layerFor(cur, cur.from);
    state.into = active;
  } else {
    state.t = 1;
    state.out = layerFor(cur, cur.from + (cur.to - cur.from) * cur.p);
    state.inc = null;
    state.into = active;
  }
  subs.forEach((f) => f());
}

gsap.ticker.lagSmoothing(0);
gsap.ticker.add((time) => {
  state.time = time;
  lenis.raf(time * 1000);
  tick();
});

