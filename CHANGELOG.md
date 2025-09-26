# Changelog

## 0.1.0 (2025-09-26)

First version worth tagging.

- three styles: swiss, brutalism, bauhaus (incl. diagonal compositions)
- svg output; png export through resvg with fonts from @fontsource (woff unpacked to ttf, since resvg can't read it)
- text fitting with advance widths from the real font files
- cli: seeds, counts, print sizes (a4/a3/a2 at 300 dpi), own titles, gallery rendering
- vite page to browse seeds and keep favourites
- gallery of favourite seeds
- tests: determinism (pinned svg hashes), rng, grid, metrics, woff, png; playwright smoke tests for the page

Seeds are stable within this version. Changing composition rules will change what old seeds look like.
