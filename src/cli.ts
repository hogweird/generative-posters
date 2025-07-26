import { mkdirSync, writeFileSync } from 'node:fs'
import { generate } from './poster.js'

const seed = process.argv[2] ?? 'hello'
const poster = generate({ seed })
mkdirSync('out', { recursive: true })
writeFileSync(`out/${poster.style}-${seed}.svg`, poster.svg)
console.log(`out/${poster.style}-${seed}.svg`, poster.meta)
