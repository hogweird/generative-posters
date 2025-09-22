# generative-posters

Typographic posters from a seed. Three styles with their own composition rules (Swiss, Brutalism, Bauhaus),
rendered to SVG, and to print-size PNG through [resvg](https://github.com/yisibl/resvg-js).

Same seed, same poster, every time. That's the whole point.

<p>
  <img src="gallery/swiss-gxd6nc.png" width="240" alt="swiss poster, seed gxd6nc">
  <img src="gallery/brutalism-2z9ri1.png" width="240" alt="brutalism poster, seed 2z9ri1">
  <img src="gallery/bauhaus-ois15u.png" width="240" alt="bauhaus poster, seed ois15u">
</p>
<p>
  <img src="gallery/swiss-plpft7.png" width="240" alt="swiss poster, seed plpft7">
  <img src="gallery/brutalism-jfljoo.png" width="240" alt="brutalism poster, seed jfljoo">
  <img src="gallery/bauhaus-vfz3zf.png" width="240" alt="bauhaus poster, seed vfz3zf">
</p>

More in [gallery/](gallery/).

## Quick start

Needs Node 22 (20.19+ should do).

```sh
npm ci
npm run build
node dist/cli.js --seed hello --style swiss --png
```

That writes `out/swiss-hello.svg` and `out/swiss-hello.png` (A3 at 300 dpi, 3508 px wide).

```sh
node dist/cli.js -s monday -n 12             # monday, monday-1 ... monday-11, style picked by the seed
node dist/cli.js -s x -t bauhaus --png --size a4
node dist/cli.js -s x --title "Open Studio"  # your own headline, same composition
```

`node dist/cli.js --help` for the rest.

## Browsing seeds

```sh
npm run dev
```

Opens a small page at http://localhost:5173. Type a seed or step through them with ← →, `r` for a random one, `f` keeps
the current poster. Kept posters live in localStorage; "copy as favourites.json" gives you the list in the format the
gallery uses. The URL hash is `#style/seed`, so links to a poster work.

## Gallery

`gallery/favourites.json` is the list of seeds I liked. `npm run gallery` renders them to `gallery/*.png` at 360 px wide
(they're committed, so they stay small). `node dist/cli.js gallery --width 2000` for big ones, just don't commit those.

## Styles

**Swiss**: one strict grid (6, 8 or 12 columns), a modular type scale (major third, perfect fourth or fifth), flush-left
headline fitted to the columns, one accent colour, one geometric element (circle, bars, block or rules), info set on the
grid. The headline sits at the top, at the bottom, or runs up the side.

**Brutalism**: the grid is there to be ignored. A giant word bleeding off the edges (sometimes vertical, sometimes just
an outline), a stack of outlined repeats with one filled in, a box with a hard offset shadow, a serif italic that has no
business being there, a barcode and a data strip. Raw colours.

**Bauhaus**: square modules filled with elementary shapes (circle, half, quarter, triangle, square, ring, stripes) in
primaries, turned in 90° steps, now and then a 2×2 hero shape. Uppercase Bebas Neue or Archivo Black in its own band,
on a vertical bar, or on a sash along the diagonal.

## How the determinism works

- Everything random comes from a seeded PRNG (`src/rng.ts`, xmur3 hash + mulberry32). `Math.random` is off limits in
  poster code, and a test swaps it for a function that throws.
- Each concern gets its own stream (`rng.fork('palette')`, `rng.fork('layout')`, ...), so adding one decision to the
  layout doesn't reshuffle the palettes of every existing seed.
- Coordinates are rounded to 2 decimals, so float noise doesn't end up in the SVG.
- Text is measured with advance widths read from the actual font files (`src/fonts/metrics.ts`, generated), not by a
  browser, so the layout is identical in Node and in the page.
- `tests/determinism.test.ts` pins a hash of the SVG for a handful of seeds per style. When the composition rules change
  on purpose the snapshot gets updated, and old seeds look different from then on. Seeds are stable within a version,
  not across versions.

## Fonts

All fonts come from [Fontsource](https://fontsource.org) packages (Inter, Space Grotesk, Archivo Black, Bebas Neue,
Playfair Display); nothing is checked in.

resvg can't read woff or woff2, and Fontsource only ships those. WOFF 1.0 is just sfnt tables, each optionally
zlib-compressed, so `src/node/woff.ts` unpacks it into a plain TTF (cached in `node_modules/.cache/generative-posters/`)
and resvg gets those paths.

One gotcha: static instances of some fonts register under their own family name (Inter 900 is "Inter Black"), so
`font-family="Inter" font-weight="900"` didn't match in resvg and it quietly used bold instead. Faces like that carry a
`local` name and the SVG lists both.

Standalone SVGs reference fonts by name. They look right in the page or wherever the fonts are installed; for print use
the PNG.

After changing faces, regenerate the metrics: `npm run build && npm run metrics`.

## As a library

```js
import { generate } from './dist/index.js'
import { renderPng } from './dist/node/index.js'

const poster = generate({ seed: 'hello', style: 'bauhaus' })
poster.svg // string
poster.meta // what the style decided: palette, grid, layout...
const png = renderPng(poster.svg, { width: 2480 })
```

More in [examples/](examples/).

## Tests

```sh
npm test            # vitest: rng, grid, metrics, woff decoding, determinism, png
npm run typecheck
```

The page has a few Playwright smoke tests. They run in the official Playwright image so the browser matches the pinned
version:

```sh
docker run --rm -v "$PWD":/work -w /work mcr.microsoft.com/playwright:v1.54.1-noble npx playwright test
```

## Layout

```
src/
  rng.ts grid.ts type.ts palette.ts words.ts   building blocks
  measure.ts fonts/                            text measuring, faces, generated metrics
  styles/                                      swiss, brutalism, bauhaus
  poster.ts                                    seed -> svg
  node/                                        png export, woff decoding, gallery (node only)
  cli.ts
web/                                           the vite page
gallery/                                       favourite seeds + pngs
examples/
```

## License

MIT for the code. The fonts are under the SIL Open Font License, via their Fontsource packages.
