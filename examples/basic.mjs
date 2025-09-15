// npm run build && node examples/basic.mjs
import { mkdirSync, writeFileSync } from 'node:fs'
import { generate } from '../dist/index.js'
import { renderPng } from '../dist/node/index.js'

const poster = generate({ seed: 'hello', style: 'swiss' })
console.log(poster.meta)

mkdirSync('out', { recursive: true })
writeFileSync('out/hello.svg', poster.svg)
// A4 at 300 dpi
writeFileSync('out/hello.png', renderPng(poster.svg, { width: 2480 }))
console.log('wrote out/hello.svg and out/hello.png')
