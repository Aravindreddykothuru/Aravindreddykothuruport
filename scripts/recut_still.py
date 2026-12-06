"""Re-cut the portrait: colour-difference core mask -> trimap -> closed-form matting -> foreground decontamination.

  python scripts/recut_still.py photo.jpg scripts/aravind_cutout.png

Tuned for the 538x646 suit photo on a light grey backdrop (the collar box below is in that photo's pixels).
needs: pip install pymatting scipy pillow numpy
"""
import sys, numpy as np
from PIL import Image
from scipy import ndimage
from pymatting import estimate_alpha_cf, estimate_foreground_ml

src, out = sys.argv[1], sys.argv[2]
rgb = np.asarray(Image.open(src).convert('RGB')).astype(np.float64) / 255
H, W, _ = rgb.shape

# smooth background model: fit a plane per channel to border pixels (bg is a light grey with a slight gradient)
b = 6
ys, xs = np.mgrid[0:H, 0:W]
border = np.zeros((H, W), bool); border[:b] = border[:, :b] = border[:, -b:] = True
border[-b:] = False  # bottom edge is the person's body
near_bg = border & (np.abs(rgb - np.median(rgb[border], 0)).max(2) < 0.06)
A = np.c_[xs[near_bg], ys[near_bg], np.ones(near_bg.sum())]
bg = np.stack([np.linalg.lstsq(A, rgb[..., c][near_bg], rcond=None)[0] @ np.stack([xs.ravel(), ys.ravel(), np.ones(H * W)]) for c in range(3)], -1).reshape(H, W, 3)
d = np.abs(rgb - bg).max(2)

core = d > 0.16
core = ndimage.binary_opening(core, iterations=1)
lab, n = ndimage.label(core)
sizes = ndimage.sum(core, lab, range(1, n + 1))
core = lab == (1 + int(np.argmax(sizes)))
core = ndimage.binary_closing(core, iterations=3)
# fill holes (white shirt between lapels); pad bottom so regions touching the bottom edge inside the body count as holes
pad = np.pad(core, ((0, 1), (0, 0)), constant_values=True)
core = ndimage.binary_fill_holes(pad)[:-1]

fg = ndimage.binary_erosion(core, iterations=4)
bgm = ~ndimage.binary_dilation(core, iterations=5)
tri = np.full((H, W), 0.5); tri[fg] = 1; tri[bgm] = 0
tri[-2:][core[-2:]] = 1  # body runs off the bottom edge: keep it solid

alpha = estimate_alpha_cf(rgb, tri)
alpha = np.clip(alpha, 0, 1)
# drop specks not connected to the body
keep = ndimage.binary_dilation(core, iterations=9)
alpha[~keep] = 0
alpha[alpha < 0.04] = 0
F = estimate_foreground_ml(rgb, alpha)
# JPEG block noise in the backdrop survives as light, grey, semi-transparent pixels around hair/cheeks.
# Real edge pixels are dark (hair, suit) or warm (skin); suppress light + unsaturated ones in the edge band only.
# the white shirt collar touches the backdrop at the neck and is nearly the same colour: keep both clean-up rules off it
collar = (ys >= 196) & (ys <= 250) & (xs >= 212) & (xs <= 338)
band = ~fg & ~collar
lum = F @ np.array([0.299, 0.587, 0.114])
sat = F.max(2) - F.min(2)
greyish = np.clip((lum - 0.36) / 0.18, 0, 1) * np.clip((0.2 - sat) / 0.1, 0, 1)
alpha = np.where(band, alpha * (1 - greyish), alpha)
# isolated low-alpha flecks: open the soft matte a little in the band
# backdrop showing through gaps between hair strands, swallowed by the closed core: near the outer edge and backdrop-coloured
dist = ndimage.distance_transform_edt(core)
gap = (dist < 12) & (d < 0.12) & ~collar
alpha = np.where(gap, alpha * np.clip((d - 0.05) / 0.07, 0, 1), alpha)
soft = ndimage.grey_opening(alpha, size=(2, 2))
alpha = np.where(band & (alpha < 0.6), np.minimum(alpha, soft * 1.15), alpha)
alpha[alpha < 0.05] = 0
lab2, n2 = ndimage.label(alpha > 0)
if n2 > 1:
    sz = ndimage.sum(alpha > 0, lab2, range(1, n2 + 1))
    alpha[(lab2 > 0) & ~np.isin(lab2, [1 + int(np.argmax(sz))])] = 0
# hair/backdrop mixes enclosed in the hair outline (grey, mid-light): estimate their real coverage from luminance
I_l = rgb @ np.array([0.299, 0.587, 0.114]); B_l = bg @ np.array([0.299, 0.587, 0.114])
I_s = rgb.max(2) - rgb.min(2)
mix = (dist < 14) & (I_s < 0.1) & (I_l > 0.5) & (ys < H * 0.25) & ~collar
a_est = np.clip((B_l - I_l) / np.maximum(B_l - 0.16, 1e-3), 0, 1)
new_a = np.where(mix, np.minimum(alpha, a_est), alpha)
hair = np.array([0.16, 0.13, 0.12])
F = np.where((mix & (new_a > 0))[..., None], hair, F)
alpha = new_a
# Hair and beard edges: against a plain light backdrop a pixel's coverage by (dark) hair is how much darker
# it is than the backdrop. This keeps thin flyaway strands as soft, semi-transparent hair instead of
# cutting them off, and never lowers alpha (max), so the face, collar and suit are untouched.
warm = (rgb[..., 0] - rgb[..., 2]) > 0.12                       # skin, not hair
hair_l = np.median(I_l[core & (ys < 60) & ~warm & (I_l < 0.3)])  # typical hair luminance
n0 = 0.03                                                        # JPEG noise floor in the backdrop
a_hair = np.clip((B_l - I_l - n0) / np.maximum(B_l - hair_l - n0, 1e-3), 0, 1)
zone = (ys < 165) & ndimage.binary_dilation(core, iterations=22) & ~warm & ~collar   # head only: below it the backdrop has a shoulder shadow
a_hair = np.where(zone, a_hair, 0)
# keep only strands attached to the head; isolated flecks are JPEG noise
lab3, n3 = ndimage.label(a_hair > 0.04)
attached = np.unique(lab3[ndimage.binary_dilation(core, iterations=1) & (lab3 > 0)])
a_hair = np.where(np.isin(lab3, attached[attached > 0]), a_hair, 0)
a_new = np.where(zone, np.maximum(alpha, a_hair), alpha)
grown = zone & (a_hair > alpha + 1e-3)
Fd = (rgb - (1 - a_new[..., None]) * bg) / np.maximum(a_new[..., None], 1e-3)
F = np.where(grown[..., None], np.clip(Fd, 0, 1), F)
# soften the 8x8 JPEG stair-steps along the hair outline (edge band only; the interior stays solid)
edge = zone & (a_new < 0.98) & (a_new > 0)
smooth_a = ndimage.gaussian_filter(a_new, 0.8)
alpha = np.where(edge | (zone & (smooth_a > 0.02) & (a_new == 0)), smooth_a, a_new)
alpha = np.where(alpha < 0.05, 0, alpha)
fill = (alpha > 0) & (a_new == 0)           # pixels the smoothing reached: give them hair colour
F = np.where(fill[..., None], np.array([hair_l] * 3), F)
rgba = np.dstack([np.clip(F, 0, 1), alpha])
Image.fromarray((rgba * 255 + 0.5).astype(np.uint8), 'RGBA').save(out)
Image.fromarray((tri * 255).astype(np.uint8)).save(out.replace('.png', '_trimap.png'))
print('saved', out, 'alpha>0:', (alpha > 0).mean().round(3))
