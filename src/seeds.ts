/**
 * Neighbouring seed: "foo" -> "foo-1" -> "foo-2", "42" -> "43".
 * Going back from "foo-1" gives "foo" again; never goes below that.
 */
export function stepSeed(seed: string, delta: number): string {
  const m = /^(.*?)(\d+)$/.exec(seed)
  if (!m) return delta > 0 ? `${seed}-${delta}` : seed
  const prefix = m[1]!
  const n = Number(m[2]) + delta
  if (n <= 0 && prefix.endsWith('-') && prefix.length > 1) return prefix.slice(0, -1)
  return `${prefix}${Math.max(0, n)}`
}
