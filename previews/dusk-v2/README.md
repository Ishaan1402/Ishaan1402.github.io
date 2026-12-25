# Dusk, second version

Claude's copy of `../dusk.html`, built on Astra's design. Open `index.html`. The original previews are untouched.

- `index.html`, `style.css`: the page and its night and day themes.
- `sky.js`: moves the opening picture. Without WebGL, or with reduced motion on, the still picture shows instead.
- `main.js`: theme switch, crack-seg slider, BuoyNet study, screenshot viewer.
- `art/`: Astra's opening and closing scenes, resized and softened, plus the project images. The Upwind picture is a crop of a real screenshot, scaled up. The crack-seg photo is a stopgap: the only copy is 612 pixels wide, so it was enlarged and cleaned up, and the green mask was traced from the model's saved output.

Before it goes live: move the folder's contents to the site root, change `../../docs/` and `../../writing/` to `docs/` and `writing/`, and remove the `noindex` tag.
