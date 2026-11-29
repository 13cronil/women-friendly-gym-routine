# Women-Friendly Gym Routine

A two-day full-body gym routine with a static, mobile-friendly page and 15 deterministic Three.js exercise demonstrations. Every clip ships as H.264 MP4, VP9 WebM and a JPEG poster.

## Preview the page

```bash
cd docs
python -m http.server 8000
# Open http://localhost:8000
```

There is no frontend framework or build step. The canonical page is `docs/index.html`; generated media lives in `docs/v/`.

## Project layout

```text
VERSION                  # current release (SemVer), shown in the page footer
CHANGELOG.md             # release notes per tag
scripts/release.py       # stamps the version into docs/index.html and creates tags
docs/
  index.html             # programme content, styling and video behaviour
  v/                     # generated MP4, WebM and poster files
render/
  engine.js              # Three.js studio, IK mannequin, overlays and timeline
  rigs.js                # shared benches and dumbbell attachments
  exercises.js           # one EX.<slug> choreography spec per clip
  main.js                # browser capture harness at ?ex=<slug>
  scripts/
    check_poses.mjs      # IK, loop-boundary, continuity and basic anatomy checks
    inspect_pose.mjs     # print joint positions/angles at each segment end
    stills.py            # four-frame previews and a contact sheet
    render.py            # deterministic video capture and encoding
    check_page.py        # phone-width light/dark/media smoke test
```

## Install the rendering tools

From the repository root:

```bash
python -m venv .venv
.venv/bin/python -m pip install -r render/requirements.txt
PLAYWRIGHT_BROWSERS_PATH="$PWD/.cache/ms-playwright" .venv/bin/playwright install chromium

cd render
npm ci
```

The scripts use `ffmpeg` from `PATH` when available. Otherwise they use the bundled binary installed by `imageio-ffmpeg`, which must include `libx264` and `libvpx-vp9`. Set the `FFMPEG` environment variable to use a particular executable. No global Python package installation is needed.

## Check, preview and render clips

Run from `render/`:

```bash
npm run poses

PLAYWRIGHT_BROWSERS_PATH="$PWD/../.cache/ms-playwright" \
  ../.venv/bin/python scripts/stills.py goblet-squat
# Inspect render/out/sheet.png before a full render.

PLAYWRIGHT_BROWSERS_PATH="$PWD/../.cache/ms-playwright" \
  ../.venv/bin/python scripts/render.py goblet-squat
# Writes ../docs/v/goblet-squat.{mp4,webm,jpg}.
```

Omit the clip name to preview or render all 15 clips. Full renders take much longer than still previews because every frame is captured and VP9 encoding runs afterwards.

## Add an exercise

1. **Write the choreography** in `render/exercises.js`:

   ```js
   EX['new-exercise'] = {
     chips: ['LIFT', 'LOWER'],
     cam: { look: [0, 1, 0], az: 55, el: 8, dist: 4.5, orbit: 4 },
     shadow: { c: [0, 0.8, 0], r: 1.4 },
     base: {
       pelvis: [0, 0.91, 0],
       a: [0.03, 0.075, 0.13],
       hRel: [0.02, -0.53, 0.12],
     },
     segs: [
       { d: 1.2, chip: 0, to: { hRel: [0.1, -0.1, 0.2] } },
       { d: 1.8, chip: 1, to: { hRel: [0.02, -0.53, 0.12] } },
     ],
     cues: [
       { seg: [0], text: 'Short form cue', at: J => J.wri.R, off: [150, -50] },
     ],
     // Optional: return { update(J) { ... } } for equipment.
     // props: st => twoDumbbells(st),
   };
   ```

2. Add `new-exercise` to `ORDER` in **both** `render/exercises.js` and `render/scripts/render.py`. The first controls pose checks; the second controls batch rendering.
3. Add an `.ex` panel to `docs/index.html`. Use matching `data-clip`, poster and source names: `new-exercise`, `v/new-exercise.jpg`, `.mp4` and `.webm`.
4. Run `npm run poses`, inspect stills, then render the clip.
5. Run the page smoke test:

   ```bash
   PLAYWRIGHT_BROWSERS_PATH="$PWD/../.cache/ms-playwright" \
     ../.venv/bin/python scripts/check_page.py
   ```

### Choreography conventions

- Units are metres; the floor is `y = 0`. The figure faces `+X`; its right side is `+Z`.
- Unsuffixed arm/leg keys are mirrored for the left side. Use suffixes such as `hR`, `hL`, `aR` and `aL` for asymmetric movements.
- `h` is an absolute wrist target; `hRel` is shoulder-relative. `e` controls the elbow pole. `a` and `k` are the ankle target and knee pole.
- `E` plus `F` specifies an explicit elbow and forearm direction when needed.
- Each segment's `to` is a shallow update to the accumulated pose. A segment without `to` is a hold. The final pose flows back into the first, creating a loop.
- Define any per-side override in `base` if it will be used later; introducing one midway through the timeline can otherwise cause a jump.
- Keep elbow/knee poles away from the limb's direction throughout the motion. A collinear pole can make the IK bend flip suddenly.
- `pre(p, t, info)` can solve contact constraints before IK. `pelvisFor(p, shoulderCentre)` is useful when the shoulders must stay supported.
- `props(st)` may create equipment and return `update(J, p, info, t)` for per-frame attachment.
- Keep chips and callouts short: overlay labels do not wrap.
- Pose checks catch over-reach, backwards knees and joints below the floor, not every visual intersection. Always inspect the stills and rendered loop.
- Standing poses spread `STAND` (pelvis y 0.955 = soft knee). Lower pelvis heights put the figure in a hidden quarter squat.
- `rootAngle`/`rootAxis`/`rootPivot` rigidly rotate the solved figure (used to lay the side plank on its side); author the pose upright and convert world contacts with `pre`.

## Versioning and releases

Releases follow [Semantic Versioning](https://semver.org/) and are git tags (`v1.1.0`, …). `VERSION` is the single source of truth; the page footer shows it with a link to the release, and media URLs carry `?v=<version>` so browsers fetch re-rendered clips.

1. Bump `VERSION` (patch for copy/fixes, minor for new or reworked clips, major for a new programme) and add a `CHANGELOG.md` entry.
2. `python scripts/release.py` — stamps the footer badge and media cache-busters.
3. Commit, then `python scripts/release.py --tag` — refuses a dirty tree or an existing tag.
4. `git push origin main --follow-tags`, optionally `gh release create vX.Y.Z --notes-from-tag`.

`python scripts/release.py --check` (also asserted by `check_page.py`) verifies the page matches `VERSION`.

## Publish with GitHub Pages

In the GitHub repository, choose **Settings → Pages → Deploy from a branch**, then select `main` and `/docs`. Relative media paths work beneath a repository subpath.

## Provenance and licence

The static-page interactions and Three.js rendering approach were adapted from [TTGS](https://github.com/13cronil/TTGS), source revision `a603a278ca821dc7a12d0321f192bac8f49db647`. The MIT notice is retained in `LICENSE`. The gym programme and its choreography are specific to this repository.

General training guidance, not medical advice.
