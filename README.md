# The Nostalgic Cartoon Archive

A dependency-free static website that browses classic cartoons by decade,
with a paper-tear page transition.

## Run locally

```bash
python3 -m http.server 8000 -d src
```

Then open http://localhost:8000.

## Build

```bash
node build.mjs
```

Validates the data against the image assets and writes the site to `dist/`.

## Data

Each entry in `src/data.js` is `[id, title, year, line1, line2]`, with matching images in
`src/assets/thumbs/` and `src/assets/posters/`.
