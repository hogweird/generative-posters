#!/usr/bin/env node
import { randomBytes } from 'node:crypto'
import { mkdirSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { parseArgs } from 'node:util'
import { renderGallery } from './node/gallery.js'
import { renderPng } from './node/png.js'
import { generate } from './poster.js'
import { stepSeed } from './seeds.js'
import { isStyleName, STYLE_NAMES } from './presets/index.js'

const USAGE = `usage:
  posters [render] [options]     render posters
  posters gallery [--width px]   re-render gallery/*.png from gallery/favourites.json

options:
  -s, --seed <seed>       seed (default: random)
  -t, --style <name>      ${STYLE_NAMES.join(' | ')} (default: picked by the seed)
  -n, --count <n>         render n posters: seed, seed-1, seed-2, ...
      --title <text>      use this headline instead of a generated one
  -o, --out <dir>         output directory (default: out)
      --png               also write a png
      --size <a4|a3|a2>   png size at 300 dpi (default: a3)
      --width <px>        png width in px, overrides --size
  -h, --help`

// A-sizes at 300 dpi, width in px
const SIZES: Record<string, number> = { a4: 2480, a3: 3508, a2: 4961 }

function slug(s: string): string {
  return s.replace(/[^a-z0-9_-]+/gi, '_').slice(0, 60)
}

function main(argv: string[]) {
  const { values, positionals } = parseArgs({
    args: argv,
    allowPositionals: true,
    options: {
      seed: { type: 'string', short: 's' },
      style: { type: 'string', short: 't' },
      count: { type: 'string', short: 'n', default: '1' },
      title: { type: 'string' },
      out: { type: 'string', short: 'o', default: 'out' },
      png: { type: 'boolean', default: false },
      size: { type: 'string', default: 'a3' },
      width: { type: 'string' },
      help: { type: 'boolean', short: 'h' },
    },
  })
  const cmd = positionals[0] ?? 'render'
  if (values.help || !['render', 'gallery'].includes(cmd)) {
    console.log(USAGE)
    return values.help ? 0 : 1
  }

  const width = values.width ? Number(values.width) : SIZES[values.size.toLowerCase()]
  if (!width || !Number.isFinite(width) || width <= 0) {
    console.error(`bad --size/--width: ${values.width ?? values.size}`)
    return 1
  }

  if (cmd === 'gallery') {
    renderGallery({ width: values.width ? width : undefined })
    return 0
  }

  const style = values.style
  if (style !== undefined && !isStyleName(style)) {
    console.error(`unknown style "${style}", try one of: ${STYLE_NAMES.join(', ')}`)
    return 1
  }
  const count = Math.max(1, Number.parseInt(values.count, 10) || 1)
  const seed = values.seed ?? randomBytes(4).toString('hex')

  mkdirSync(values.out, { recursive: true })
  for (let i = 0; i < count; i++) {
    const s = stepSeed(seed, i)
    const poster = generate({ seed: s, style, title: values.title })
    const base = join(values.out, `${poster.style}-${slug(s)}`)
    writeFileSync(`${base}.svg`, poster.svg)
    let line = `${base}.svg`
    if (values.png) {
      writeFileSync(`${base}.png`, renderPng(poster.svg, { width }))
      line += ` + .png (${width}px)`
    }
    console.log(line)
  }
  return 0
}

process.exitCode = main(process.argv.slice(2))
