# generative-posters

typographic posters from a seed. swiss / brutalism / bauhaus. wip.

same seed, same poster.

## usage

```sh
npm install
npm run build
node dist/cli.js --seed hello --style swiss --png
```

writes `out/swiss-hello.svg` and `out/swiss-hello.png` (A3 at 300 dpi).

```
-s, --seed <seed>       seed (default: random)
-t, --style <name>      swiss | brutalism | bauhaus (default: picked by the seed)
-n, --count <n>         render n posters: seed, seed-1, seed-2, ...
    --title <text>      own headline
-o, --out <dir>         output directory (default: out)
    --png               also write a png
    --size <a4|a3|a2>   png size at 300 dpi (default: a3)
    --width <px>        png width in px, overrides --size
```

fonts come from @fontsource. resvg can't read woff so they get unpacked to ttf on first use.
