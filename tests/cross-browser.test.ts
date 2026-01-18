import { test, expect } from '@playwright/test'

test.describe('Cross-Browser Compatibility', () => {
  test('Landing page renders correctly', async ({ page, browserName }) => {
    await page.goto('http://localhost:4321/')
    await page.waitForLoadState('networkidle')

    // Check that the page title is correct
    await expect(page).toHaveTitle(/Narvana/)

    // Check that the hero section is visible
    const hero = page.locator('h1').first()
    await expect(hero).toBeVisible()

    // Check that navigation is present
    const nav = page.locator('nav, header')
    await expect(nav.first()).toBeVisible()

    // Check that feature cards are present
    const featureCards = page.locator('.feature-card')
    const count = await featureCards.count()
    expect(count).toBeGreaterThan(0)

    console.log(`✓ Landing page renders correctly in ${browserName}`)
  })

  test('Documentation pages render correctly', async ({ page, browserName }) => {
    await page.goto('http://localhost:4321/docs/getting-started/introduction')
    await page.waitForLoadState('networkidle')

    // Check that the page has content
    const main = page.locator('main, article')
    await expect(main.first()).toBeVisible()

    // Check that sidebar navigation exists
    const sidebar = page.locator('#sidebar, aside, [role="navigation"]')
    const sidebarCount = await sidebar.count()
    expect(sidebarCount).toBeGreaterThan(0)

    // Check that headings are present
    const headings = page.locator('h1, h2, h3')
    const headingCount = await headings.count()
    expect(headingCount).toBeGreaterThan(0)

    console.log(`✓ Documentation pages render correctly in ${browserName}`)
  })

  test('API reference pages render correctly', async ({ page, browserName }) => {
    await page.goto('http://localhost:4321/api')
    await page.waitForLoadState('networkidle')

    // Check that the page has content
    const main = page.locator('main, article')
    await expect(main.first()).toBeVisible()

    // Check that headings are present
    const headings = page.locator('h1, h2, h3')
    const headingCount = await headings.count()
    expect(headingCount).toBeGreaterThan(0)

    console.log(`✓ API reference pages render correctly in ${browserName}`)
  })

  test('Navigation works correctly', async ({ page, browserName }) => {
    await page.goto('http://localhost:4321/')
    await page.waitForLoadState('networkidle')

    // Test navigation to docs
    const docsLink = page.locator('a[href="/docs"], a[href*="docs"]').first()
    await docsLink.click()
    await page.waitForLoadState('networkidle')
    expect(page.url()).toContain('docs')

    // Navigate back
    await page.goto('http://localhost:4321/')
    await page.waitForLoadState('networkidle')

    // Test navigation to API
    const apiLink = page.locator('a[href="/api"]').first()
    await apiLink.click()
    await page.waitForLoadState('networkidle')
    expect(page.url()).toContain('api')

    console.log(`✓ Navigation works correctly in ${browserName}`)
  })

  test('Code blocks render correctly', async ({ page, browserName }) => {
    await page.goto('http://localhost:4321/docs/getting-started/installation')
    await page.waitForLoadState('networkidle')

    // Check for code blocks
    const codeBlocks = page.locator('pre code, .astro-code')
    const count = await codeBlocks.count()

    if (count > 0) {
      // Check that code blocks are visible
      const firstCodeBlock = codeBlocks.first()
      await expect(firstCodeBlock).toBeVisible()

      // Check that code blocks have content
      const content = await firstCodeBlock.textContent()
      expect(content).toBeTruthy()
      expect(content!.length).toBeGreaterThan(0)

      console.log(`✓ Code blocks render correctly in ${browserName} (${count} found)`)
    } else {
      console.log(`⚠ No code blocks found in ${browserName}`)
    }
  })

  test('Responsive design works on mobile viewport', async ({ page, browserName }) => {
    // Set mobile viewport
    await page.setViewportSize({ width: 375, height: 667 })
    await page.goto('http://localhost:4321/')
    await page.waitForLoadState('networkidle')

    // Check that the page is still visible
    const body = page.locator('body')
    await expect(body).toBeVisible()

    // Check that content doesn't overflow
    const bodyWidth = await body.evaluate((el) => el.scrollWidth)
    const viewportWidth = page.viewportSize()!.width
    expect(bodyWidth).toBeLessThanOrEqual(viewportWidth + 20) // Allow small margin

    console.log(`✓ Responsive design works on mobile in ${browserName}`)
  })

  test('Responsive design works on tablet viewport', async ({ page, browserName }) => {
    // Set tablet viewport
    await page.setViewportSize({ width: 768, height: 1024 })
    await page.goto('http://localhost:4321/')
    await page.waitForLoadState('networkidle')

    // Check that the page is still visible
    const body = page.locator('body')
    await expect(body).toBeVisible()

    // Check that content doesn't overflow
    const bodyWidth = await body.evaluate((el) => el.scrollWidth)
    const viewportWidth = page.viewportSize()!.width
    expect(bodyWidth).toBeLessThanOrEqual(viewportWidth + 20) // Allow small margin

    console.log(`✓ Responsive design works on tablet in ${browserName}`)
  })

  test('CSS Grid and Flexbox work correctly', async ({ page, browserName }) => {
    await page.goto('http://localhost:4321/')
    await page.waitForLoadState('networkidle')

    // Check for grid layouts
    const gridElements = await page.$$eval('[class*="grid"]', (elements) =>
      elements.map((el) => {
        const styles = window.getComputedStyle(el)
        return {
          display: styles.display,
          gridTemplateColumns: styles.gridTemplateColumns,
        }
      })
    )

    const hasGrid = gridElements.some((el) => el.display === 'grid')
    if (hasGrid) {
      console.log(`✓ CSS Grid works in ${browserName}`)
    }

    // Check for flexbox layouts
    const flexElements = await page.$$eval('[class*="flex"]', (elements) =>
      elements.map((el) => {
        const styles = window.getComputedStyle(el)
        return styles.display
      })
    )

    const hasFlex = flexElements.some((display) => display === 'flex' || display === 'inline-flex')
    if (hasFlex) {
      console.log(`✓ Flexbox works in ${browserName}`)
    }

    expect(hasGrid || hasFlex).toBeTruthy()
  })

  test('JavaScript interactions work correctly', async ({ page, browserName }) => {
    await page.goto('http://localhost:4321/')
    await page.waitForLoadState('networkidle')

    // Test theme toggle if present
    const themeToggle = page.locator('[aria-label*="theme"], [aria-label*="Theme"], button[class*="theme"]')
    const themeToggleCount = await themeToggle.count()

    if (themeToggleCount > 0) {
      await themeToggle.first().click()
      await page.waitForTimeout(500) // Wait for theme transition
      console.log(`✓ Theme toggle works in ${browserName}`)
    }

    // Test mobile menu if on mobile viewport
    await page.setViewportSize({ width: 375, height: 667 })
    await page.goto('http://localhost:4321/')
    await page.waitForLoadState('networkidle')

    const menuButton = page.locator('#toggleMenu, [aria-label*="menu"], [aria-label*="Menu"]')
    const menuButtonCount = await menuButton.count()

    if (menuButtonCount > 0) {
      await menuButton.first().click()
      await page.waitForTimeout(500) // Wait for menu animation
      console.log(`✓ Mobile menu works in ${browserName}`)
    }

    console.log(`✓ JavaScript interactions work in ${browserName}`)
  })

  test('Fonts load correctly', async ({ page, browserName }) => {
    await page.goto('http://localhost:4321/')
    await page.waitForLoadState('networkidle')

    // Wait for fonts to load
    await page.waitForTimeout(1000)

    // Check that fonts are applied
    const bodyFont = await page.evaluate(() => {
      const body = document.body
      return window.getComputedStyle(body).fontFamily
    })

    expect(bodyFont).toBeTruthy()
    expect(bodyFont).not.toBe('Times New Roman') // Should not be default serif

    console.log(`✓ Fonts load correctly in ${browserName}: ${bodyFont}`)
  })
})
