import '@fontsource/inter/latin-400.css'
import '@fontsource/inter/latin-700.css'
import '@fontsource/inter/latin-900.css'
import '@fontsource/space-grotesk/latin-400.css'
import '@fontsource/space-grotesk/latin-700.css'
import '@fontsource/archivo-black/latin-400.css'
import '@fontsource/bebas-neue/latin-400.css'
import '@fontsource/playfair-display/latin-400-italic.css'
import '@fontsource/playfair-display/latin-700.css'
import './style.css'

import { generate, isStyleName, type StyleName } from '../src/index.js'
import { stepSeed } from '../src/seeds.js'

interface State {
  seed: string
  style: StyleName | ''
  title: string
}

const el = <T extends HTMLElement>(id: string) => document.getElementById(id) as T
const seedInput = el<HTMLInputElement>('seed')
const styleSelect = el<HTMLSelectElement>('style')
const titleInput = el<HTMLInputElement>('title')
const posterEl = el<HTMLDivElement>('poster')
const metaEl = el<HTMLDListElement>('meta')

function randomSeed(): string {
  // picking a seed may be random, everything after it may not
  return Math.random().toString(36).slice(2, 8)
}

let state: State = { seed: randomSeed(), style: '', title: '' }

function set(next: Partial<State>) {
  state = { ...state, ...next }
  draw()
}

function draw() {
  const poster = generate({ seed: state.seed, style: state.style || undefined, title: state.title || undefined })
  posterEl.innerHTML = poster.svg
  seedInput.value = state.seed
  styleSelect.value = state.style
  document.title = `${poster.style} · ${poster.seed}`

  metaEl.replaceChildren(
    ...Object.entries({ style: poster.style, ...poster.meta }).flatMap(([k, v]) => {
      const dt = document.createElement('dt')
      const dd = document.createElement('dd')
      dt.textContent = k
      dd.textContent = String(v)
      return [dt, dd]
    }),
  )
}

function download() {
  const poster = generate({ seed: state.seed, style: state.style || undefined, title: state.title || undefined })
  const url = URL.createObjectURL(new Blob([poster.svg], { type: 'image/svg+xml' }))
  const a = document.createElement('a')
  a.href = url
  a.download = `${poster.style}-${poster.seed}.svg`
  a.click()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}

seedInput.addEventListener('change', () => set({ seed: seedInput.value.trim() || randomSeed() }))
styleSelect.addEventListener('change', () => set({ style: isStyleName(styleSelect.value) ? styleSelect.value : '' }))
titleInput.addEventListener('input', () => set({ title: titleInput.value }))
el('prev').onclick = () => set({ seed: stepSeed(state.seed, -1) })
el('next').onclick = () => set({ seed: stepSeed(state.seed, 1) })
el('random').onclick = () => set({ seed: randomSeed() })
el('download').onclick = download

draw()
