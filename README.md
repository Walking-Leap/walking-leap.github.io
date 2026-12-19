# Walking LEAP: project page

Source of https://walking-leap.github.io: a LEAP Hand that walks on its fingertips. COMP 765 course project, McGill University, Fall 2026, by Mathias Desrochers and Brik Meza (equal contribution).

Code: https://github.com/BrikHMP18/walking-leap

## Layout

Plain HTML, CSS and JavaScript; no build step. GitHub Pages serves the `main` branch as it is.

| Path | What it is | Owner |
|---|---|---|
| `index.html` | Landing page: title, authors (equal contribution), the highlight (one real-hand video from each part: `media/videos/rwmu-reel.mp4` and `media/brik/real-demo.mp4`), the two entry cards, code and models, team, cite | shared |
| `rwm/index.html` | Demos, the robot, PPO walker, RWM, RWM-U, simulator against real hand, bloopers, acknowledgements | Mathias |
| `supermimic/index.html` | SuperMimic against PPO, TD3 and SAC | Brik |
| `hardware/index.html` | The hand's specs, the IMU, the printed parts (3D views, links to the code repo's `hardware/` files), the motors against the simulator | shared (written by Mathias) |
| `assets/hardware.css`, `assets/stl-view.js` | Styles of `hardware/`; its 3D views (three.js 0.170 from jsDelivr, through the page's import map, loaded only when a view is near the screen; the picture stays if it fails) | Mathias |
| `media/hardware/` | The hardware page's photo, the parts' renders and copies of their STL files for the 3D views | Mathias |
| `assets/style.css`, `assets/charts.js`, `assets/page.js` | Theme, chart library, charts of the landing page and of `rwm/` | shared (written by Mathias) |
| `assets/palette.css` | Colours and typeface only (one light theme: paper background, near-black ink, Space Grotesk from Google Fonts); loaded last on every page | shared |
| `assets/brik.css`, `assets/brik.js`, `assets/data-brik-*.js` | Styles, charts and data of `supermimic/` | Brik |
| `media/` | Images and videos; `media/brik/` holds Brik's figures and the real-hand demo video | by subfolder |
| `media/videos/` | Demo clips (`ppo-1.mp4` to `-3`, `rwmu-1.mp4` to `-6`, and `rwmu-reel.mp4` for the landing page's highlight); a slot shows a placeholder until its file exists | each his own |

## Working without conflicts

- Edit your own page and your own files. Change the shared files (`index.html`, `style.css`, `charts.js`, `page.js`) only for things both pages need, and tell the other person.
- Work on a branch, rebase on `origin/main` before pushing, and do not rewrite the other person's text.
- `page.js` skips a chart when its container is not on the page, so the same file loads on every page.
- From a subpage, paths start with `../` (`../assets/...`, `../media/...`).

## Preview

```bash
python3 -m http.server 8000   # then open http://localhost:8000/
```

The yellow note boxes are hidden on every page (`class="final"` on `<html>`). The site is public and open to search engines since 2026-12-18: `robots.txt` points to `sitemap.xml` (add a page there when you add one).

## Data behind Brik's charts

- `assets/data-brik-run.js`: training log of the first SuperMimic run (v0).
- `assets/data-brik-bench.js`: scores of the benchmark runs. Written by `scripts/export_site_data.py` in https://github.com/BrikHMP18/comp-765-project from the same files as the report's figures:

  ```bash
  cd comp-765-project/scripts
  uv run --project ../../walking-leap python export_site_data.py ../../walking-leap.github.io
  ```

- `assets/data-brik-eff.js`: efficiency table and iteration breakdown, copied by hand from the report.
