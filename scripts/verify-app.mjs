import { _electron as electron } from 'playwright'
import { mkdirSync } from 'node:fs'
import { join } from 'node:path'

const OUT_DIR = join(process.cwd(), 'artifacts')
mkdirSync(OUT_DIR, { recursive: true })

async function main() {
  const electronApp = await electron.launch({ args: ['.'] })
  try {
    const page = await electronApp.firstWindow()
    await page.waitForSelector('.add-form', { timeout: 10000 })

    // 1. Add a habit
    const testName = `Verify Habit ${Date.now()}`
    await page.fill('.text-input', testName)
    await page.click('button[type="submit"]')

    const card = page.locator('.habit-card', { hasText: testName })
    await card.waitFor({ timeout: 5000 })

    // 2. Tick today and verify streak increments to 1d
    await card.locator('.day-pill-today').click()
    const metaText = await card.locator('.habit-meta').textContent()
    if (!metaText || !metaText.includes('1d streak')) {
      throw new Error(`Expected streak to be "1d streak", got: "${metaText}"`)
    }

    // 3. Toggle yearly heatmap and verify 365 cells render
    await card.locator('button:has-text("Year")').click()
    const cellCount = await card.locator('.heatmap-cell').count()
    if (cellCount !== 365) {
      throw new Error(`Expected 365 heatmap cells, got: ${cellCount}`)
    }

    // 4. Clean up test habit so user data stays tidy
    const shotPath = join(OUT_DIR, 'verify-pass.png')
    await page.screenshot({ path: shotPath })
    await card.locator('.btn-danger').click()

    console.log(`PASS verify-app (screenshot: ${shotPath})`)
  } finally {
    await electronApp.close()
  }
}

main().catch((err) => {
  console.error(`FAIL verify-app: ${err instanceof Error ? err.message : String(err)}`)
  process.exit(1)
})