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
const stripEl = el<HTMLDivElement>('strip')
const metaEl = el<HTMLDListElement>('meta')

function randomSeed(): string {
  // picking a seed may be random, everything after it may not
  return Math.random().toString(36).slice(2, 8)
}

function fromHash(): State {
  const [style = '', seed = ''] = location.hash.slice(1).split('/')
  return {
    seed: decodeURIComponent(seed) || randomSeed(),
    style: isStyleName(style) ? style : '',
    title: '',
  }
}

let state = fromHash()

function set(next: Partial<State>) {
  state = { ...state, ...next }
  history.replaceState(null, '', `#${state.style || 'auto'}/${encodeURIComponent(state.seed)}`)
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

  stripEl.replaceChildren(
    ...[-2, -1, 0, 1, 2, 3, 4].map((d) => {
      const seed = stepSeed(state.seed, d)
      const b = document.createElement('button')
      b.title = seed
      b.innerHTML = generate({ seed, style: state.style || undefined }).svg
      b.classList.toggle('current', seed === state.seed)
      b.onclick = () => set({ seed })
      return b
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
window.addEventListener('keydown', (e) => {
  if (e.target instanceof HTMLInputElement || e.target instanceof HTMLSelectElement) return
  if (e.metaKey || e.ctrlKey || e.altKey) return
  if (e.key === 'ArrowLeft') set({ seed: stepSeed(state.seed, -1) })
  else if (e.key === 'ArrowRight') set({ seed: stepSeed(state.seed, 1) })
  else if (e.key === 'r') set({ seed: randomSeed() })
})
window.addEventListener('hashchange', () => {
  const next = fromHash()
  if (next.seed !== state.seed || next.style !== state.style) set({ seed: next.seed, style: next.style })
})

set({})
// fonts arrive after the first paint; redraw isn't needed for svg but the
// strip thumbnails look wrong in some browsers until they're in
document.fonts?.ready.then(draw)
