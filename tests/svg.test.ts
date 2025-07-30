import { describe, expect, it } from 'vitest'
import { esc, h, num, render } from '../src/svg.js'

describe('svg', () => {
  it('escapes text and attributes', () => {
    expect(render(h('text', { 'data-x': 'a"b' }, 'form & <space>'))).toBe(
      '<text data-x="a&quot;b">form &amp; &lt;space&gt;</text>',
    )
    expect(esc('&&')).toBe('&amp;&amp;')
  })

  it('rounds numbers to 2 decimals and never prints -0', () => {
    expect(num(1 / 3)).toBe('0.33')
    expect(num(-0.001)).toBe('0')
    expect(num(12)).toBe('12')
  })

  it('drops empty attributes and self-closes empty elements', () => {
    expect(render(h('rect', { x: 0, fill: undefined, stroke: false }))).toBe('<rect x="0"/>')
  })
})
