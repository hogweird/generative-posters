// Lays out a run of seeds on one png, handy for picking favourites without the page.
//   npm run build && node examples/contact-sheet.mjs bauhaus monday 12
import { mkdirSync, writeFileSync } from 'node:fs'
import { generate, HEIGHT, isStyleName, WIDTH } from '../dist/index.js'
import { renderPng } from '../dist/node/index.js'
import { stepSeed } from '../dist/seeds.js'

const [style, seed = 'sheet', n = '12'] = process.argv.slice(2)
if (style !== undefined && style !== 'any' && !isStyleName(style)) {
  console.error('usage: node examples/contact-sheet.mjs [swiss|brutalism|bauhaus|any] [seed] [count]')
  process.exit(1)
}

const count = Number(n)
const cols = Math.min(6, count)
const gap = 24
const label = 36
const sheetW = cols * (WIDTH + gap) + gap
const sheetH = Math.ceil(count / cols) * (HEIGHT + gap + label) + gap

let body = ''
for (let i = 0; i < count; i++) {
  const s = stepSeed(seed, i)
  const poster = generate({ seed: s, style: style === 'any' ? undefined : style })
  const x = gap + (i % cols) * (WIDTH + gap)
  const y = gap + Math.floor(i / cols) * (HEIGHT + gap + label)
  // nested <svg> keeps each poster's own viewBox
  body += poster.svg.replace('<svg ', `<svg x="${x}" y="${y}" `)
  body += `<text x="${x}" y="${y + HEIGHT + 26}" font-family="Space Grotesk" font-size="20">${poster.style} / ${s}</text>`
}

const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${sheetW}" height="${sheetH}" viewBox="0 0 ${sheetW} ${sheetH}"><rect width="100%" height="100%" fill="#d8d6d0"/>${body}</svg>`
mkdirSync('out', { recursive: true })
const file = `out/sheet-${style ?? 'any'}-${seed}.png`
writeFileSync(file, renderPng(svg, { width: Math.min(2400, cols * 400) }))
console.log(file)
