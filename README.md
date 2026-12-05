# Aravind Reddy — scroll portfolio

```
npm install
npm run dev      # http://localhost:5173
npm run build    # static site in dist/ (Vercel / Netlify / GitHub Pages)
```

All text lives in `src/data.ts`. The résumé served by the site is `public/resume.pdf`.

## Swapping in the Google Flow video

The frames in `public/frames/` are a stand-in made from the cut-out photo
(`scripts/aravind_cutout.png`), so the person is still and only the camera/blade moves.
When the 10-second Flow video is ready (prompt from the guide, with "woman" changed to "man"):

```
pip install rembg onnxruntime pillow numpy scipy   # plus ffmpeg on PATH
python scripts/video_to_frames.py path/to/video.mp4
```

This extracts every frame, finds the 4 shot cuts, removes the background
(person + chair/desk/laptop), crops each shot, writes `public/frames/{lg,sm}` and
`manifest.json`, and saves `check_on_red.png` so you can confirm there's no white halo.
Nothing else needs to change — the scenes map to shots 1–4 automatically.

## Deploy (GitHub Pages)

Pushing to `main` runs `.github/workflows/deploy.yml`, which builds and publishes `dist/`.
One-time: repo **Settings → Pages → Source: GitHub Actions**.
Site URL: `https://aravindreddykothuru.github.io/Aravindreddykothuruport/`
