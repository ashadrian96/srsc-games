# Project guide for AI coding assistants

SRSC classroom browser games for Sekolah Rendah Seri Cemerlang (Melaka, Malaysia).
Live at https://ashadrian96.github.io/srsc-games/ (GitHub Pages, branch `main`).
Plain HTML + CSS + JavaScript. No build step, no npm, no framework.

## How to test
Run a local web server from the repo folder, then open http://localhost:8000/
(opening files directly with file:// breaks audio, workers and the camera):

    python -m http.server 8000

## Layout
- `index.html` - home page (Year 1 games); `tahun-2/`, `tahun-3/` - Year 2 and Year 3 pages
- One folder per game, each with its own `index.html` and usually an `audio/` folder
- `shared/core.js` - quiz engine used by most games (`SRSC.create({...levels})`)
- `shared/pose-cam.js` - camera motion tracking (MediaPipe) for Listen and Move! and Tangkap Suku Kata
- `pj-badminton/v3.html` - Raket Juara 3.0 (big file, about 120 KB); `pose-worker.js` = its camera tracker
- `boling/index.html` - Boling Juara (three.js + cannon-es physics)
- `phone.html`, `phone-host.js`, `remote.html` - phone-as-controller pages

## Rules (please follow)
1. NEVER edit `pj-badminton/v2.html` or `pj-badminton/raket2.html` (Raket Juara 2.0 must stay as it is).
2. No flashing or strobing effects (epilepsy safety).
3. Do not copy other companies' characters, art, music or animations. Original or CC0 assets only.
4. Curriculum: Year 1 follows KP2027; Year 2 and Year 3 follow KSSR DSKP (Semakan 2017).
5. Do not use text-to-speech for huruf hijaiyah or Quran verses; Asmaul Husna is not voiced.
6. Keep every game working offline-friendly and on a school laptop / smartboard: big buttons, simple words.
7. Make small changes, one file at a time, and test in the browser before committing.
8. Keep comments in plain English so a teacher can follow them.

## Committing
    git add <files>
    git commit -m "Short description of the change"
    git push
GitHub Pages updates the live site about 1 minute after a push.
