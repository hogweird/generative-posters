import { mkdirSync, writeFileSync } from 'node:fs'
import { generate } from './poster.js'

const seed = process.argv[2] ?? 'hello'
mkdirSync('out', { recursive: true })
writeFileSync(`out/poster-${seed}.svg`, generate(seed))
console.log(`out/poster-${seed}.svg`)
