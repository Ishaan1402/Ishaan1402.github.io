# Dusk, second version

Claude's copy of `../dusk.html`, built on Astra's design. Open `index.html`. The original previews are untouched.

- `index.html`, `style.css`: the page and its night and day themes.
- `sky.js`: moves the opening picture. Without WebGL, or with reduced motion on, the still picture shows instead.
- `main.js`: theme switch, crack-seg slider, BuoyNet study, screenshot viewer.
- `art/`: Astra's opening and closing scenes, resized and softened, plus the project images below.

Where the project images come from:

- `upwind.webp`: Upwind's own interface replaying a real case from its benchmark, Baker City, Oregon, July 28, 2026 (`20260728-410010004` in `backend/bench/data/confirmation-2`). The reading, evidence, ranking and explanation are the recorded ones, from the benchmark's arm A (Upwind at `ad7f8f0`). The 192 is AirNow's NowCast, which matches the monitor's own hourly readings. Map: OpenFreeMap, © OpenMapTiles, data from OpenStreetMap.
- `crack-photo.webp`: a 3473 by 2315 piece of a 20-megapixel drone photo of the Great Belt Bridge anchorage in Denmark, `DJI_20210824103025_0108_SUPR.JPG`, from IBM's [CiF dataset](https://huggingface.co/datasets/ibm-research/cif-dataset), under [CDLA Permissive 2.0](https://cdla.dev/permissive-2-0/). Scaled down, not retouched.
- `crack-found.webp`: what `unet_v3.pth` marked in that photo at its default 0.5 threshold, run on the whole photo at 1836 pixels wide. Not edited.

Before it goes live: move the folder's contents to the site root, change `../../docs/` and `../../writing/` to `docs/` and `writing/`, and remove the `noindex` tag.
