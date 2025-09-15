// The seed decides the composition; the title only changes the words.
// npm run build && node examples/same-seed-own-title.mjs
import { mkdirSync, writeFileSync } from 'node:fs'
import { generate, STYLE_NAMES } from '../dist/index.js'

mkdirSync('out', { recursive: true })
for (const style of STYLE_NAMES) {
  for (const title of ['Open Studio', 'Late Night Type Club', 'Grid']) {
    const poster = generate({ seed: 'thursday', style, title })
    const file = `out/thursday-${style}-${title.toLowerCase().replace(/\s+/g, '-')}.svg`
    writeFileSync(file, poster.svg)
    console.log(file)
  }
}
