export interface Palette {
  name: string
  bg: string
  fg: string
  accent: string
  /** optional extra colours, used by bauhaus mostly */
  extra: string[]
}

export const SWISS: Palette[] = [
  { name: 'red-on-white', bg: '#f4f2ee', fg: '#111111', accent: '#e30613', extra: [] },
  { name: 'black-red', bg: '#111111', fg: '#f4f2ee', accent: '#e30613', extra: [] },
  { name: 'blue-grey', bg: '#e6e6e1', fg: '#1a1a1a', accent: '#0047bb', extra: [] },
  { name: 'orange', bg: '#f4f2ee', fg: '#151515', accent: '#ff5a1f', extra: [] },
  { name: 'mono', bg: '#ffffff', fg: '#000000', accent: '#000000', extra: [] },
  { name: 'green-paper', bg: '#ebe8df', fg: '#0d2b1f', accent: '#00a651', extra: [] },
]
