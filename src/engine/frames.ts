export type Shot = { from: number; to: number; box: [number, number, number, number]; cx: number };
export type Manifest = { w: number; h: number; count: number; shots: Shot[] };

export const frames = {
  manifest: null as Manifest | null,
  imgs: [] as (HTMLImageElement | null)[],
  loaded: 0,
};

export function shotOf(f: number): Shot {
  const m = frames.manifest!;
  return m.shots.find((s) => f >= s.from && f <= s.to) ?? m.shots[m.shots.length - 1];
}

export function frameImg(i: number): HTMLImageElement | null {
  const m = frames.manifest;
  if (!m) return null;
  const s = shotOf(i);
  i = Math.max(s.from, Math.min(s.to, i));
  if (frames.imgs[i]) return frames.imgs[i];
  for (let d = 1; d <= s.to - s.from; d++) {
    if (i - d >= s.from && frames.imgs[i - d]) return frames.imgs[i - d];
    if (i + d <= s.to && frames.imgs[i + d]) return frames.imgs[i + d];
  }
  return null;
}

function order(m: Manifest): number[] {
  const seen = new Set<number>();
  const out: number[] = [];
  const push = (i: number) => {
    if (i >= 0 && i < m.count && !seen.has(i)) {
      seen.add(i);
      out.push(i);
    }
  };
  m.shots.forEach((s) => {
    push(s.from);
    push(s.to);
  });
  for (const stride of [8, 4, 2, 1]) for (let i = 0; i < m.count; i += stride) push(i);
  return out;
}

export async function loadFrames(onProgress: (p: number) => void): Promise<void> {
  const base = import.meta.env.BASE_URL + 'frames/';
  const m: Manifest = await (await fetch(base + 'manifest.json')).json();
  frames.manifest = m;
  frames.imgs = new Array(m.count).fill(null);
  // phones are narrow but their 2–3x screens draw the portrait ~600 CSS px tall, which the
  // half-size set (440 px) can only fill by blurring; use it only where it is actually enough
  const devicePx = window.innerHeight * 0.72 * (window.devicePixelRatio || 1);
  const dir = window.innerWidth >= 820 || devicePx > 520 ? 'lg' : 'sm';
  const q = order(m);
  const need = Math.max(1, Math.ceil(m.count / 4));
  let done = 0;
  let resolveGate!: () => void;
  const gate = new Promise<void>((r) => (resolveGate = r));
  const one = async (i: number) => {
    const img = new Image();
    img.src = `${base}${dir}/f${String(i).padStart(3, '0')}.webp`;
    try {
      await img.decode();
      frames.imgs[i] = img;
      frames.loaded++;
    } catch {}
    done++;
    onProgress(Math.min(1, done / need));
    if (done >= need) resolveGate();
  };
  let k = 0;
  const worker = async () => {
    while (k < q.length) await one(q[k++]);
  };
  for (let w = 0; w < 6; w++) worker();
  await gate;
}
