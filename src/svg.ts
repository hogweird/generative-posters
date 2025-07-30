export type AttrValue = string | number | undefined | null | false
export type Attrs = Record<string, AttrValue>
export type Child = SvgNode | string | null | undefined | false

export interface SvgNode {
  tag: string
  attrs: Attrs
  children: Child[]
}

export function h(tag: string, attrs: Attrs = {}, ...children: Child[]): SvgNode {
  return { tag, attrs, children }
}

/** Round to 2 decimals so output doesn't depend on float noise. */
export function num(n: number): string {
  const v = Math.round(n * 100) / 100
  return Object.is(v, -0) ? '0' : String(v)
}

export function esc(s: string): string {
  return s
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
}

function attrs(a: Attrs): string {
  let out = ''
  for (const [k, v] of Object.entries(a)) {
    if (v === undefined || v === null || v === false) continue
    out += ` ${k}="${typeof v === 'number' ? num(v) : esc(v)}"`
  }
  return out
}

export function render(node: Child): string {
  if (!node) return ''
  if (typeof node === 'string') return esc(node)
  const inner = node.children.map(render).join('')
  return inner ? `<${node.tag}${attrs(node.attrs)}>${inner}</${node.tag}>` : `<${node.tag}${attrs(node.attrs)}/>`
}

export function translate(x: number, y: number): string {
  return `translate(${num(x)} ${num(y)})`
}

export function rotate(deg: number, cx = 0, cy = 0): string {
  return cx || cy ? `rotate(${num(deg)} ${num(cx)} ${num(cy)})` : `rotate(${num(deg)})`
}
