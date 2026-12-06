# EventPilot Project Page (`eventpilot-drive.github.io`)

Official project page for **EventPilot: Event Cameras for Dynamic Driving Reasoning and Planning**, built with Astro 5 + React Islands and deployed via GitHub Pages.

## Local Development

```bash
npm install
npm run dev       # http://127.0.0.1:4321
npm run build     # static output in dist/
```

## Adding Demo Videos (Phase 2)

1. Place raw synchronized MP4 clips under `raw_demos/`:
   - `raw_demos/hero/hero_01.mp4` ... `hero_12.mp4` (3–5 s looping clips)
   - `raw_demos/stage/<case_id>/{rgb,event}.mp4` (synchronized RGB & Event tracks, 4–6 s)
   - `raw_demos/families/<case_id>/{rgb,event}.mp4`
   - `raw_demos/planning/<case_id>/{rgb,event}.mp4`
2. Batch-transcode into web-ready H.264 + WebP posters:
   ```bash
   bash scripts/encode-media.sh raw_demos
   ```
3. Populate `rgbVideo` / `eventVideo` / `poster` paths in `src/data/demos.ts`.

## Deploying to `https://eventpilot-drive.github.io/`

1. Create the GitHub Organization **`eventpilot-drive`** and a public repository named **`eventpilot-drive.github.io`**.
2. Push this directory to `main`:
   ```bash
   git init -b main
   git add .
   git commit -m "Initial EventPilot project page"
   git remote add origin https://github.com/eventpilot-drive/eventpilot-drive.github.io.git
   git push -u origin main
   ```
3. In repository **Settings → Pages → Build and deployment**, set **Source** to **GitHub Actions**. `.github/workflows/deploy.yml` will build and publish automatically with HTTPS.
