"""
Video -> transparent, cropped WebP frames + manifest.json.

  python scripts/video_to_frames.py video.mp4          # real Google Flow video (4 shots)
  python scripts/video_to_frames.py --still photo.png  # stand-in: cut-out still, 4 synthetic shots

needs: ffmpeg, pip install rembg onnxruntime pillow numpy scipy
"""
import json, os, re, shutil, subprocess, sys
import numpy as np
from PIL import Image, ImageFilter
from scipy import ndimage

W, H = 1600, 900
OUT = os.path.join(os.path.dirname(__file__), "..", "public", "frames")
BG = 247.0


def cuts(video):
    r = subprocess.run(
        ["ffmpeg", "-i", video, "-vf", "select='gte(scene,0)',metadata=print", "-an", "-f", "null", "-"],
        capture_output=True, text=True)
    sc = [float(m) for m in re.findall(r"lavfi\.scene_score=([\d.]+)", r.stderr)]
    top = sorted(range(len(sc)), key=lambda i: -sc[i])[:3]
    return sorted(i for i in top if sc[i] > 0.2)


def mask_frame(rgb, session):
    from rembg import remove
    a = np.asarray(remove(Image.fromarray(rgb), session=session, only_mask=True), np.float32) / 255
    h, w = a.shape
    k = 12
    bg = np.median(np.concatenate([rgb[:k, :k], rgb[:k, -k:], rgb[-k:, :k], rgb[-k:, -k:]]).reshape(-1, 3), 0)
    d = np.abs(rgb.astype(np.float32) - bg).max(2)
    props = np.clip((d - 14) / (40 - 14), 0, 1)
    b = ndimage.binary_opening(props > 0, iterations=3)
    lab, n = ndimage.label(b)
    sizes = ndimage.sum(b, lab, range(1, n + 1))
    keep = np.isin(lab, [i + 1 for i, s in enumerate(sizes) if s > 4000])
    keep = ndimage.binary_dilation(keep, iterations=4)
    props = props * keep
    alpha = np.maximum(a, props)
    alpha = np.asarray(Image.fromarray((alpha * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(0.8)), np.float32) / 255
    out = rgb.astype(np.float32)
    m = alpha > 0.05
    for c in range(3):
        ch = out[..., c]
        ch[m] = (ch[m] - (1 - alpha[m]) * bg[c]) / alpha[m]
    out = np.clip(out, 0, 255)
    mn = np.asarray(Image.fromarray((alpha * 255).astype(np.uint8)).filter(ImageFilter.MinFilter(3)), np.float32) / 255
    alpha = 0.35 * alpha + 0.65 * mn
    alpha = np.clip((alpha - 0.14) / 0.86, 0, 1) ** 1.4
    lum = out @ np.array([0.299, 0.587, 0.114])
    edge = alpha < 0.95
    alpha[edge] *= 1 - 0.8 * np.clip((lum[edge] - 150) / 70, 0, 1)
    return np.dstack([out, alpha * 255]).astype(np.uint8)


def to_virtual(rgba):
    im = Image.fromarray(rgba, "RGBA")
    return im.resize((W, H), Image.LANCZOS) if im.size != (W, H) else im


def person_cx(a, laptop):
    rows = int(a.shape[0] * 0.45)
    top = a[:rows].astype(np.float32)
    if laptop:
        top = top.copy()
        ys, xs = np.nonzero(top > 128)
        if len(xs):
            mid = np.median(xs)
            top[:, : int(max(0, mid - 260))] = 0
            top[:, int(mid + 260):] = 0
    s = top.sum()
    if s == 0:
        return 0.5
    return float((top.sum(0) * np.arange(a.shape[1])).sum() / s / W)


def write(frames, shots, laptop_shot=2):
    for d in ("lg", "sm"):
        p = os.path.join(OUT, d)
        os.makedirs(p, exist_ok=True)  # empty it rather than delete it: a running dev server keeps the folder open
        for f in os.listdir(p):
            os.remove(os.path.join(p, f))
    meta = []
    for si, (fr, to) in enumerate(shots):
        alphas = [np.asarray(frames[i])[..., 3] for i in range(fr, to + 1)]
        u = np.maximum.reduce([a > 6 for a in alphas])
        ys, xs = np.nonzero(u)
        x0, x1, y0, y1 = int(xs.min()), int(xs.max()) + 1, int(ys.min()), int(ys.max()) + 1
        mid = (fr + to) // 2
        cx = person_cx(np.asarray(frames[mid])[..., 3], si == laptop_shot)
        for i in range(fr, to + 1):
            c = frames[i].crop((x0, y0, x1, y1))
            c.save(os.path.join(OUT, "lg", f"f{i:03d}.webp"), quality=80, alpha_quality=90, method=5)
            c.resize((max(1, c.width // 2), max(1, c.height // 2)), Image.LANCZOS).save(
                os.path.join(OUT, "sm", f"f{i:03d}.webp"), quality=78, alpha_quality=90, method=5)
        meta.append({"from": fr, "to": to, "box": [x0, y0, x1 - x0, y1 - y0], "cx": round(cx, 4)})
    json.dump({"w": W, "h": H, "count": len(frames), "shots": meta}, open(os.path.join(OUT, "manifest.json"), "w"))
    return meta


def check(frames, idx, path):
    tiles = []
    for i in idx:
        bg = Image.new("RGBA", (W, H), (255, 0, 0, 255))
        bg.alpha_composite(frames[i])
        tiles.append(bg.convert("RGB").resize((800, 450)))
    sheet = Image.new("RGB", (1600, 900))
    for k, t in enumerate(tiles):
        sheet.paste(t, ((k % 2) * 800, (k // 2) * 450))
    sheet.save(path)


def from_video(video):
    tmp = "full"
    shutil.rmtree(tmp, ignore_errors=True)
    os.makedirs(tmp)
    subprocess.run(["ffmpeg", "-loglevel", "error", "-i", video, "-start_number", "0", f"{tmp}/f%03d.png"], check=True)
    names = sorted(os.listdir(tmp))
    from rembg import new_session
    s = new_session("u2net_human_seg")
    frames = [to_virtual(mask_frame(np.asarray(Image.open(f"{tmp}/{n}").convert("RGB")), s)) for n in names]
    c = cuts(video)
    b = [0] + c + [len(frames)]
    shots = [(b[i], b[i + 1] - 1) for i in range(len(b) - 1)]
    print("shots", shots)
    return frames, shots


def from_still(path, per=16):
    src = Image.open(path).convert("RGBA")
    src = src.crop(src.getbbox())
    frames, shots = [], []
    for si in range(4):
        start = len(frames)
        for j in range(per):
            t = j / (per - 1)
            s = (860 / src.height) * (1 + 0.018 * np.sin(np.pi * t) + 0.006 * si)
            im = src.resize((int(src.width * s), int(src.height * s)), Image.LANCZOS)
            # the still is enlarged ~1.3x here and again on screen: sharpen colour only (sharpening alpha would halo)
            r, g, b, a = im.split()
            rgb = Image.merge("RGB", (r, g, b)).filter(ImageFilter.UnsharpMask(radius=1.4, percent=70, threshold=2))
            im = Image.merge("RGBA", (*rgb.split(), a))
            v = Image.new("RGBA", (W, H))
            dx = int(10 * np.sin(np.pi * (t + si * 0.5)))
            v.alpha_composite(im, ((W - im.width) // 2 + dx, H - im.height))
            frames.append(v)
        shots.append((start, len(frames) - 1))
    return frames, shots


if __name__ == "__main__":
    if sys.argv[1] == "--still":
        frames, shots = from_still(sys.argv[2])
    else:
        frames, shots = from_video(sys.argv[1])
    print(write(frames, shots))
    check(frames, [shots[0][0], shots[1][-1] // 2 + shots[1][0] // 2, shots[2][0] + 3, shots[-1][1]], "check_on_red.png")
