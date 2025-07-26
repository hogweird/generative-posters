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

export const BRUTAL: Palette[] = [
  { name: 'concrete-acid', bg: '#c8c8c3', fg: '#0a0a0a', accent: '#d4ff00', extra: ['#ffffff'] },
  { name: 'link-blue', bg: '#ffffff', fg: '#0000ee', accent: '#ffff00', extra: ['#000000'] },
  { name: 'black-orange', bg: '#0a0a0a', fg: '#f0f0f0', accent: '#ff3b00', extra: ['#7a7a7a'] },
  { name: 'magenta', bg: '#f2f2f2', fg: '#000000', accent: '#ff00aa', extra: ['#00ff66'] },
  { name: 'safety', bg: '#ff6a00', fg: '#000000', accent: '#ffffff', extra: ['#2b2b2b'] },
]
