import { useEffect } from 'react';
import { state, subscribe, clamp } from '../engine/director';
import { frames, frameImg, shotOf } from '../engine/frames';

export function Stage() {
  useEffect(() => {
    const cv = document.getElementById('stage') as HTMLCanvasElement;
    const ctx = cv.getContext('2d')!;
    let px = 0,
      py = 0,
      key = '',
      dpr = 1;
    const size = () => {
      dpr = Math.min(2, window.devicePixelRatio || 1);
      cv.width = Math.round(state.vw * dpr);
      cv.height = Math.round(state.vh * dpr);
      key = '';
    };
    size();
    window.addEventListener('resize', size);

    const drawLayer = (L: { f: number; x: number; k: number }, shift: number) => {
      const m = frames.manifest;
      if (!m) return;
      const { vw, vh } = state;
      const f0 = Math.floor(L.f);
      const sh = shotOf(f0);
      const [bx, by, bw, bh] = sh.box;
      let scale = (vh * L.k) / m.h;
      if (state.mobile) scale = Math.min((vh * 0.74) / m.h, (vw * 1.05) / bw);
      const offY = vh - m.h * scale;
      const offX = L.x * vw - sh.cx * m.w * scale + shift + px;
      const dx = offX + bx * scale,
        dy = offY + by * scale + py * 0.5,
        dw = bw * scale,
        dh = bh * scale;
      const a = frameImg(f0);
      if (a) ctx.drawImage(a, dx, dy, dw, dh);
      const frac = L.f - f0;
      if (frac > 0.01 && f0 + 1 <= sh.to) {
        const b = frameImg(f0 + 1);
        if (b && b !== a) {
          const g = ctx.globalAlpha;
          ctx.globalAlpha = g * frac;
          ctx.drawImage(b, dx, dy, dw, dh);
          ctx.globalAlpha = g;
        }
      }
    };

    const draw = () => {
      const tx = state.mobile ? 0 : state.mx * 14;
      const ty = state.mobile ? 0 : state.my * 14;
      px += (tx - px) * 0.06;
      py += (ty - py) * 0.06;
      const { out, inc, t, vw, vh } = state;
      const k = [
        out.f.toFixed(3), out.x, out.k, inc ? inc.f.toFixed(3) + inc.x : '-', t.toFixed(4),
        vw, vh, px.toFixed(1), py.toFixed(1), frames.loaded,
      ].join('|');
      if (k === key) return;
      key = k;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, vw, vh);
      if (!inc) {
        drawLayer(out, 0);
        return;
      }
      const skew = 0.2 * vh;
      const e = -skew + (vw + 2 * skew) * t;
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(e + skew, 0);
      ctx.lineTo(vw + 200, 0);
      ctx.lineTo(vw + 200, vh);
      ctx.lineTo(e - skew, vh);
      ctx.closePath();
      ctx.clip();
      ctx.globalAlpha = 1 - 0.35 * t;
      drawLayer(out, 60 * t);
      ctx.restore();
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(-200, 0);
      ctx.lineTo(e + skew, 0);
      ctx.lineTo(e - skew, vh);
      ctx.lineTo(-200, vh);
      ctx.closePath();
      ctx.clip();
      drawLayer(inc, -60 * (1 - t));
      ctx.restore();
      if (t > 0 && t < 1) {
        const white = state.scenes[state.into]?.id === 'contact';
        const col = white ? '255,255,255' : '255,31,31';
        ctx.save();
        const g = ctx.createLinearGradient(e - 90, 0, e, 0);
        g.addColorStop(0, `rgba(${col},0)`);
        g.addColorStop(1, `rgba(${col},${0.28 * clamp(Math.sin(Math.PI * t) * 2)})`);
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.moveTo(e + skew - 90, 0);
        ctx.lineTo(e + skew, 0);
        ctx.lineTo(e - skew, vh);
        ctx.lineTo(e - skew - 90, vh);
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = `rgb(${col})`;
        ctx.lineWidth = 3;
        ctx.shadowColor = `rgb(${col})`;
        ctx.shadowBlur = 24;
        ctx.beginPath();
        ctx.moveTo(e + skew, 0);
        ctx.lineTo(e - skew, vh);
        ctx.stroke();
        ctx.restore();
      }
    };
    const off = subscribe(draw);
    return () => {
      off();
      window.removeEventListener('resize', size);
    };
  }, []);
  return null;
}
