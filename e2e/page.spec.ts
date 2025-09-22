import { expect, test } from '@playwright/test'
import { generate } from '../src/poster.js'

const poster = (page: import('@playwright/test').Page) => page.locator('#poster svg')

test('renders the seed and style from the url', async ({ page }) => {
  await page.goto('/#swiss/hello-5')
  await expect(poster(page)).toHaveAttribute('data-seed', 'hello-5')
  await expect(poster(page)).toHaveAttribute('data-style', 'swiss')
  // two before, four after
  await expect(page.locator('#strip button')).toHaveCount(7)
  await expect(page.locator('#strip button.current')).toHaveAttribute('title', 'hello-5')
})

test('browser and node agree on the poster', async ({ page }) => {
  const { svg } = generate({ seed: 'same', style: 'brutalism' })
  const unesc = (s: string) => s.replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&amp;/g, '&')
  const texts = [...svg.matchAll(/<text[^>]*>([^<]*)<\/text>/g)].map((m) => unesc(m[1]!)).join('')
  await page.goto('/#brutalism/same')
  await expect(poster(page)).toHaveText(texts)
})

test('no duplicate thumbnails at the start of a sequence', async ({ page }) => {
  await page.goto('/#swiss/start')
  await expect(page.locator('#strip button')).toHaveCount(5)
})

test('arrow keys step through seeds', async ({ page }) => {
  await page.goto('/#bauhaus/walk')
  await page.keyboard.press('ArrowRight')
  await expect(page).toHaveURL(/#bauhaus\/walk-1$/)
  await expect(poster(page)).toHaveAttribute('data-seed', 'walk-1')
  await page.keyboard.press('ArrowLeft')
  await expect(poster(page)).toHaveAttribute('data-seed', 'walk')
})

test('kept posters survive a reload', async ({ page }) => {
  await page.goto('/#brutalism/keeper')
  await page.locator('#fav').click()
  await expect(page.locator('#favs li a')).toHaveText(['brutalism / keeper'])
  await page.reload()
  await expect(page.locator('#favs li a')).toHaveText(['brutalism / keeper'])
})
