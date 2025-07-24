export interface Rect {
  x: number
  y: number
  w: number
  h: number
}

export interface GridOptions {
  width: number
  height: number
  cols: number
  rows: number
  /** single number = same margin on all sides */
  margin: number | { top: number; right: number; bottom: number; left: number }
  gutter: number
  /** baseline unit, defaults to gutter / 2 */
  baseline?: number
}

export interface Grid {
  width: number
  height: number
  cols: number
  rows: number
  margin: { top: number; right: number; bottom: number; left: number }
  gutter: number
  baseline: number
  colWidth: number
  rowHeight: number
  /** the live area inside the margins */
  inner: Rect
}

export function makeGrid(o: GridOptions): Grid {
  const margin =
    typeof o.margin === 'number' ? { top: o.margin, right: o.margin, bottom: o.margin, left: o.margin } : o.margin
  const inner = {
    x: margin.left,
    y: margin.top,
    w: o.width - margin.left - margin.right,
    h: o.height - margin.top - margin.bottom,
  }
  const colWidth = (inner.w - o.gutter * (o.cols - 1)) / o.cols
  const rowHeight = (inner.h - o.gutter * (o.rows - 1)) / o.rows
  if (colWidth <= 0 || rowHeight <= 0) {
    throw new Error(`grid doesn't fit: ${o.cols}x${o.rows} in ${inner.w}x${inner.h}`)
  }
  return {
    width: o.width,
    height: o.height,
    cols: o.cols,
    rows: o.rows,
    margin,
    gutter: o.gutter,
    baseline: o.baseline ?? o.gutter / 2,
    colWidth,
    rowHeight,
    inner,
  }
}

/** left edge of column `col` (0-based) */
export function colX(g: Grid, col: number): number {
  return g.inner.x + col * (g.colWidth + g.gutter)
}

/** top edge of row `row` (0-based) */
export function rowY(g: Grid, row: number): number {
  return g.inner.y + row * (g.rowHeight + g.gutter)
}

export function spanW(g: Grid, cols: number): number {
  return cols * g.colWidth + (cols - 1) * g.gutter
}

export function spanH(g: Grid, rows: number): number {
  return rows * g.rowHeight + (rows - 1) * g.gutter
}

export function cell(g: Grid, col: number, row: number, cols = 1, rows = 1): Rect {
  return { x: colX(g, col), y: rowY(g, row), w: spanW(g, cols), h: spanH(g, rows) }
}

/** snap y down onto the baseline grid */
export function snapBaseline(g: Grid, y: number): number {
  const off = y - g.inner.y
  return g.inner.y + Math.round(off / g.baseline) * g.baseline
}
