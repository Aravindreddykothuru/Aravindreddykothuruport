# Aravind Reddy — scroll portfolio

```
npm install
npm run dev      # http://localhost:5173
npm run build    # static site in dist/ (Vercel / Netlify / GitHub Pages)
```

All text lives in `src/data.ts`. The résumé served by the site is `public/resume.pdf`.

The résumé's source is `resume/resume.html` (Latin Modern fonts in `resume/fonts`, GUST Font License).
To regenerate the PDF: open it in Chrome → Print → Save as PDF, paper Letter, margins Default
(the page size and margins come from the file). Keep it to one page.

Project cards show screenshots of each live site from `public/projects/*.webp` (portrait crops,
about 0.85 wide per 1 tall, to match the card's window). Re-capture them when a site changes.

## Portrait

`scripts/aravind_cutout.png` is cut from the original photo with `scripts/recut_still.py`
(closed-form matting plus clean-up of the backdrop showing through the hair). To rebuild the frames from it:

```
python scripts/recut_still.py photo.jpg scripts/aravind_cutout.png   # pip install pymatting scipy pillow numpy
python scripts/video_to_frames.py --still scripts/aravind_cutout.png
```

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
