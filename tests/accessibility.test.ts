import { test, expect } from '@playwright/test'
import AxeBuilder from '@axe-core/playwright'

test.describe('Accessibility Audit', () => {
  test('Landing page should have no accessibility violations', async ({ page }) => {
    await page.goto('http://localhost:4321/')
    await page.waitForLoadState('networkidle')
    
    const accessibilityScanResults = await new AxeBuilder({ page }).analyze()
    
    if (accessibilityScanResults.violations.length > 0) {
      console.log('Accessibility violations found on landing page:')
      accessibilityScanResults.violations.forEach((violation) => {
        console.log(`- ${violation.id}: ${violation.description}`)
        console.log(`  Impact: ${violation.impact}`)
        console.log(`  Help: ${violation.helpUrl}`)
        violation.nodes.forEach((node) => {
          console.log(`  Element: ${node.html}`)
        })
      })
    }
    
    expect(accessibilityScanResults.violations).toEqual([])
  })

  test('Documentation pages should have no accessibility violations', async ({ page }) => {
    const docPages = [
      '/docs/getting-started/introduction',
      '/docs/getting-started/installation',
      '/docs/getting-started/quick-start',
      '/docs/user-guide/authentication',
      '/docs/developer-guide/architecture-overview',
    ]

    for (const docPage of docPages) {
      await page.goto(`http://localhost:4321${docPage}`)
      await page.waitForLoadState('networkidle')
      
      const accessibilityScanResults = await new AxeBuilder({ page }).analyze()
      
      if (accessibilityScanResults.violations.length > 0) {
        console.log(`Accessibility violations found on ${docPage}:`)
        accessibilityScanResults.violations.forEach((violation) => {
          console.log(`- ${violation.id}: ${violation.description}`)
          console.log(`  Impact: ${violation.impact}`)
        })
      }
      
      expect(accessibilityScanResults.violations, `${docPage} should have no violations`).toEqual([])
    }
  })

  test('API reference pages should have no accessibility violations', async ({ page }) => {
    const apiPages = [
      '/api',
      '/api/authentication/register',
      '/api/applications/list',
    ]

    for (const apiPage of apiPages) {
      await page.goto(`http://localhost:4321${apiPage}`)
      await page.waitForLoadState('networkidle')
      
      const accessibilityScanResults = await new AxeBuilder({ page }).analyze()
      
      if (accessibilityScanResults.violations.length > 0) {
        console.log(`Accessibility violations found on ${apiPage}:`)
        accessibilityScanResults.violations.forEach((violation) => {
          console.log(`- ${violation.id}: ${violation.description}`)
        })
      }
      
      expect(accessibilityScanResults.violations, `${apiPage} should have no violations`).toEqual([])
    }
  })

  test('About page should have no accessibility violations', async ({ page }) => {
    await page.goto('http://localhost:4321/about')
    await page.waitForLoadState('networkidle')
    
    const accessibilityScanResults = await new AxeBuilder({ page }).analyze()
    
    if (accessibilityScanResults.violations.length > 0) {
      console.log('Accessibility violations found on about page:')
      accessibilityScanResults.violations.forEach((violation) => {
        console.log(`- ${violation.id}: ${violation.description}`)
      })
    }
    
    expect(accessibilityScanResults.violations).toEqual([])
  })

  test('Navigation should be keyboard accessible', async ({ page }) => {
    await page.goto('http://localhost:4321/')
    
    // Test keyboard navigation
    await page.keyboard.press('Tab')
    const focusedElement = await page.evaluate(() => document.activeElement?.tagName)
    
    // Should be able to focus on interactive elements
    expect(['A', 'BUTTON', 'INPUT']).toContain(focusedElement)
  })

  test('All images should have alt text', async ({ page }) => {
    await page.goto('http://localhost:4321/')
    await page.waitForLoadState('networkidle')
    
    const imagesWithoutAlt = await page.$$eval('img', (images) =>
      images.filter((img) => !img.getAttribute('alt')).map((img) => img.src)
    )
    
    expect(imagesWithoutAlt, 'All images should have alt text').toHaveLength(0)
  })

  test('Headings should follow proper hierarchy', async ({ page }) => {
    await page.goto('http://localhost:4321/')
    await page.waitForLoadState('networkidle')
    
    const headings = await page.$$eval('h1, h2, h3, h4, h5, h6', (elements) =>
      elements.map((el) => parseInt(el.tagName.substring(1)))
    )
    
    // Check that there's exactly one h1
    const h1Count = headings.filter((level) => level === 1).length
    expect(h1Count, 'Page should have exactly one h1').toBe(1)
    
    // Check that heading levels don't skip (e.g., h1 -> h3)
    for (let i = 1; i < headings.length; i++) {
      const diff = headings[i] - headings[i - 1]
      expect(diff, 'Heading levels should not skip').toBeLessThanOrEqual(1)
    }
  })

  test('Links should have descriptive text', async ({ page }) => {
    await page.goto('http://localhost:4321/')
    await page.waitForLoadState('networkidle')
    
    const linksWithBadText = await page.$$eval('a', (links) =>
      links
        .filter((link) => {
          const text = link.textContent?.trim().toLowerCase()
          return text === 'click here' || text === 'here' || text === 'read more' || text === ''
        })
        .map((link) => link.href)
    )
    
    expect(linksWithBadText, 'Links should have descriptive text').toHaveLength(0)
  })

  test('Form inputs should have labels', async ({ page }) => {
    await page.goto('http://localhost:4321/')
    await page.waitForLoadState('networkidle')
    
    const inputsWithoutLabels = await page.$$eval('input:not([type="hidden"])', (inputs) =>
      inputs.filter((input) => {
        const id = input.id
        const hasLabel = id && document.querySelector(`label[for="${id}"]`)
        const hasAriaLabel = input.getAttribute('aria-label')
        const hasAriaLabelledBy = input.getAttribute('aria-labelledby')
        return !hasLabel && !hasAriaLabel && !hasAriaLabelledBy
      }).length
    )
    
    expect(inputsWithoutLabels, 'All form inputs should have labels').toBe(0)
  })

  test('Color contrast should meet WCAG AA standards', async ({ page }) => {
    await page.goto('http://localhost:4321/')
    await page.waitForLoadState('networkidle')
    
    // This is checked by axe-core in the main accessibility check
    // But we can add a specific test for it
    const accessibilityScanResults = await new AxeBuilder({ page })
      .withRules(['color-contrast'])
      .analyze()
    
    const contrastViolations = accessibilityScanResults.violations.filter((v) => v.id === 'color-contrast')
    
    if (contrastViolations.length > 0) {
      console.log('Color contrast violations:')
      contrastViolations.forEach((violation) => {
        violation.nodes.forEach((node) => {
          console.log(`  Element: ${node.html}`)
        })
      })
    }
    
    expect(contrastViolations).toEqual([])
  })
})
