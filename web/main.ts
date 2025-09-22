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

interface Favourite {
  seed: string
  style: StyleName
}

const FAV_KEY = 'generative-posters:favourites'

const el = <T extends HTMLElement>(id: string) => document.getElementById(id) as T
const seedInput = el<HTMLInputElement>('seed')
const styleSelect = el<HTMLSelectElement>('style')
const titleInput = el<HTMLInputElement>('title')
const posterEl = el<HTMLDivElement>('poster')
const stripEl = el<HTMLDivElement>('strip')
const metaEl = el<HTMLDListElement>('meta')
const favBtn = el<HTMLButtonElement>('fav')
const favList = el<HTMLUListElement>('favs')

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

function loadFavs(): Favourite[] {
  try {
    const raw = JSON.parse(localStorage.getItem(FAV_KEY) ?? '[]') as Favourite[]
    return Array.isArray(raw) ? raw.filter((f) => f && typeof f.seed === 'string' && isStyleName(f.style)) : []
  } catch {
    return []
  }
}

function saveFavs(list: Favourite[]) {
  localStorage.setItem(FAV_KEY, JSON.stringify(list))
}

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

  const kept = loadFavs().some((f) => f.seed === poster.seed && f.style === poster.style)
  favBtn.textContent = kept ? 'kept' : 'keep'
  favBtn.classList.toggle('on', kept)

  // stepSeed clamps at the start of a sequence, so drop the repeats
  const around = [...new Set([-2, -1, 0, 1, 2, 3, 4].map((d) => stepSeed(state.seed, d)))]
  stripEl.replaceChildren(
    ...around.map((seed) => {
      const b = document.createElement('button')
      b.title = seed
      b.innerHTML = generate({ seed, style: state.style || undefined }).svg
      b.classList.toggle('current', seed === state.seed)
      b.onclick = () => set({ seed })
      return b
    }),
  )
  drawFavs()
}

function drawFavs() {
  favList.replaceChildren(
    ...loadFavs().map((f, i) => {
      const li = document.createElement('li')
      const a = document.createElement('a')
      a.href = `#${f.style}/${encodeURIComponent(f.seed)}`
      a.textContent = `${f.style} / ${f.seed}`
      a.onclick = (e) => {
        e.preventDefault()
        set({ seed: f.seed, style: f.style, title: '' })
        titleInput.value = ''
      }
      const x = document.createElement('button')
      x.textContent = '×'
      x.title = 'remove'
      x.onclick = () => {
        const list = loadFavs()
        list.splice(i, 1)
        saveFavs(list)
        draw()
      }
      li.append(a, x)
      return li
    }),
  )
}

function toggleFav() {
  const poster = generate({ seed: state.seed, style: state.style || undefined })
  const list = loadFavs()
  const i = list.findIndex((f) => f.seed === poster.seed && f.style === poster.style)
  if (i >= 0) list.splice(i, 1)
  else list.push({ seed: poster.seed, style: poster.style })
  saveFavs(list)
  draw()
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
favBtn.onclick = toggleFav
el('download').onclick = download
el('export').onclick = async () => {
  const json = JSON.stringify(loadFavs(), null, 2) + '\n'
  try {
    await navigator.clipboard.writeText(json)
  } catch {
    window.prompt('favourites.json', json)
  }
}

window.addEventListener('keydown', (e) => {
  if (e.target instanceof HTMLInputElement || e.target instanceof HTMLSelectElement) return
  if (e.metaKey || e.ctrlKey || e.altKey) return
  if (e.key === 'ArrowLeft') set({ seed: stepSeed(state.seed, -1) })
  else if (e.key === 'ArrowRight') set({ seed: stepSeed(state.seed, 1) })
  else if (e.key === 'r') set({ seed: randomSeed() })
  else if (e.key === 'f') toggleFav()
})
window.addEventListener('hashchange', () => {
  const next = fromHash()
  if (next.seed !== state.seed || next.style !== state.style) set({ seed: next.seed, style: next.style })
})

set({})
// fonts arrive after the first paint; redraw isn't needed for svg but the
// strip thumbnails look wrong in some browsers until they're in
document.fonts?.ready.then(draw)
