import type { Rng } from './rng.js'

// All made up. Posters for events that never happened in places that don't exist.

const ADJ = [
  'concrete', 'silent', 'modular', 'open', 'raw', 'neue', 'late', 'soft', 'hard', 'plain', 'urban',
  'northern', 'quiet', 'loud', 'common', 'parallel', 'light', 'heavy', 'analog', 'radical', 'basic',
  'second', 'hidden', 'public', 'flat', 'endless',
]

const NOUN = [
  'form', 'grid', 'sound', 'space', 'type', 'light', 'structure', 'noise', 'motion', 'order', 'system',
  'matter', 'surface', 'field', 'signal', 'object', 'archive', 'rhythm', 'weight', 'contrast', 'colour',
  'line', 'block', 'shape', 'material', 'tension', 'scale', 'image', 'paper', 'print',
]

const KIND = [
  'exhibition', 'lecture series', 'concert', 'symposium', 'workshop', 'screening', 'open studio',
  'book launch', 'festival', 'talks',
]

const VENUE = [
  'Halle 7', 'Kunsthaus Nord', 'Studio Westkai', 'Pavilion B', 'Room 204', 'Werkhof', 'Druckerei 3',
  'Gallery Ost', 'Haus am Kanal', 'Lagerhaus 12', 'Aula', 'Basement',
]

const MONTHS = ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec']

export interface Copy {
  /** headline, one entry per word */
  title: string[]
  subtitle: string
  /** date, time, venue... */
  info: string[]
  /** tiny print at the bottom */
  small: string
  /** a number to put somewhere big, if the style wants one */
  number: string
}

function pad(n: number, w = 2): string {
  return String(n).padStart(w, '0')
}

function makeTitle(rng: Rng): string[] {
  const a = rng.pick(ADJ)
  const n = rng.pick(NOUN)
  const n2 = rng.pick(NOUN.filter((x) => x !== n))
  return rng.weighted<string[]>([
    [[a, n], 4],
    [[n, '&', n2], 2],
    [[n], 1],
    [['the', a, n], 1],
    [[n, String(rng.int(1, 99))], 1],
    [[a, n, n2], 1],
  ])
}

export function makeCopy(rng: Rng, opts: { title?: string } = {}): Copy {
  const title = opts.title ? opts.title.trim().split(/\s+/) : makeTitle(rng)
  const day = rng.int(1, 28)
  const month = rng.int(0, 11)
  const hour = rng.pick([11, 14, 17, 18, 19, 20, 21])
  const min = rng.pick([0, 0, 0, 30])
  const kind = rng.pick(KIND)
  const venue = rng.pick(VENUE)
  const no = rng.int(1, 240)
  return {
    title,
    subtitle: `${kind} on ${rng.pick(NOUN)} and ${rng.pick(NOUN)}`,
    info: [`${pad(day)} ${MONTHS[month]}`, `${pad(hour)}:${pad(min)}`, venue],
    small: rng.pick(['free entry', 'doors open 30 min before', 'limited seats', 'all welcome', 'no tickets needed']) +
      ` · no. ${pad(no, 3)}`,
    number: pad(rng.int(1, 99)),
  }
}
