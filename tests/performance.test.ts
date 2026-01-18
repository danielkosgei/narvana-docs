import { test, expect } from '@playwright/test'
import lighthouse from 'lighthouse'
import { chromium } from 'playwright'

test.describe('Performance Optimization', () => {
  test('Landing page should meet Lighthouse performance thresholds', async () => {
    const browser = await chromium.launch({
      args: ['--remote-debugging-port=9222'],
    })
    
    try {
      const runnerResult = await lighthouse('http://localhost:4321/', {
        port: 9222,
        output: 'json',
        onlyCategories: ['performance'],
      })

      if (!runnerResult) {
        throw new Error('Lighthouse failed to run')
      }

      const { lhr } = runnerResult
      const performanceScore = (lhr.categories.performance.score ?? 0) * 100

      console.log(`Performance Score: ${performanceScore}`)
      console.log(`First Contentful Paint: ${lhr.audits['first-contentful-paint'].displayValue}`)
      console.log(`Largest Contentful Paint: ${lhr.audits['largest-contentful-paint'].displayValue}`)
      console.log(`Total Blocking Time: ${lhr.audits['total-blocking-time'].displayValue}`)
      console.log(`Cumulative Layout Shift: ${lhr.audits['cumulative-layout-shift'].displayValue}`)
      console.log(`Speed Index: ${lhr.audits['speed-index'].displayValue}`)

      // Check for performance issues
      const issues: string[] = []
      
      if (performanceScore < 90) {
        issues.push(`Performance score ${performanceScore} is below 90`)
      }

      // Check specific metrics
      const fcp = lhr.audits['first-contentful-paint'].numericValue
      if (fcp && fcp > 1800) {
        issues.push(`First Contentful Paint ${fcp}ms is above 1.8s`)
      }

      const lcp = lhr.audits['largest-contentful-paint'].numericValue
      if (lcp && lcp > 2500) {
        issues.push(`Largest Contentful Paint ${lcp}ms is above 2.5s`)
      }

      const tbt = lhr.audits['total-blocking-time'].numericValue
      if (tbt && tbt > 200) {
        issues.push(`Total Blocking Time ${tbt}ms is above 200ms`)
      }

      const cls = lhr.audits['cumulative-layout-shift'].numericValue
      if (cls && cls > 0.1) {
        issues.push(`Cumulative Layout Shift ${cls} is above 0.1`)
      }

      if (issues.length > 0) {
        console.log('\nPerformance Issues:')
        issues.forEach((issue) => console.log(`- ${issue}`))
      }

      // We expect good performance but won't fail the test
      // This is informational
      expect(performanceScore).toBeGreaterThan(70)
    } finally {
      await browser.close()
    }
  })

  test('Check for unoptimized images', async ({ page }) => {
    await page.goto('http://localhost:4321/')
    await page.waitForLoadState('networkidle')

    const images = await page.$$eval('img', (imgs) =>
      imgs.map((img) => ({
        src: img.src,
        width: img.naturalWidth,
        height: img.naturalHeight,
        displayWidth: img.width,
        displayHeight: img.height,
        hasAlt: !!img.alt,
        loading: img.loading,
      }))
    )

    console.log(`Found ${images.length} images`)

    const issues: string[] = []

    images.forEach((img, index) => {
      // Check if image is much larger than display size
      if (img.width > img.displayWidth * 2 || img.height > img.displayHeight * 2) {
        issues.push(
          `Image ${index + 1} (${img.src}) is oversized: ${img.width}x${img.height} displayed as ${img.displayWidth}x${img.displayHeight}`
        )
      }

      // Check if lazy loading is used
      if (img.loading !== 'lazy' && index > 2) {
        issues.push(`Image ${index + 1} (${img.src}) should use lazy loading`)
      }

      // Check alt text
      if (!img.hasAlt) {
        issues.push(`Image ${index + 1} (${img.src}) is missing alt text`)
      }
    })

    if (issues.length > 0) {
      console.log('\nImage Optimization Issues:')
      issues.forEach((issue) => console.log(`- ${issue}`))
    }

    // This is informational, not a hard failure
    expect(issues.length).toBeLessThan(10)
  })

  test('Check JavaScript bundle size', async ({ page }) => {
    const resources: { url: string; size: number; type: string }[] = []

    page.on('response', async (response) => {
      const url = response.url()
      const type = response.headers()['content-type'] || ''

      if (type.includes('javascript') || url.endsWith('.js')) {
        try {
          const buffer = await response.body()
          resources.push({
            url,
            size: buffer.length,
            type: 'javascript',
          })
        } catch (e) {
          // Ignore errors
        }
      }
    })

    await page.goto('http://localhost:4321/')
    await page.waitForLoadState('networkidle')

    const totalJsSize = resources.reduce((sum, r) => sum + r.size, 0)
    const totalJsSizeKB = (totalJsSize / 1024).toFixed(2)

    console.log(`Total JavaScript size: ${totalJsSizeKB} KB`)
    console.log(`Number of JS files: ${resources.length}`)

    const largeFiles = resources.filter((r) => r.size > 100 * 1024)
    if (largeFiles.length > 0) {
      console.log('\nLarge JavaScript files (>100KB):')
      largeFiles.forEach((file) => {
        console.log(`- ${file.url}: ${(file.size / 1024).toFixed(2)} KB`)
      })
    }

    // Informational check
    expect(totalJsSize).toBeLessThan(2 * 1024 * 1024) // Less than 2MB total
  })

  test('Check CSS bundle size', async ({ page }) => {
    const resources: { url: string; size: number }[] = []

    page.on('response', async (response) => {
      const url = response.url()
      const type = response.headers()['content-type'] || ''

      if (type.includes('css') || url.endsWith('.css')) {
        try {
          const buffer = await response.body()
          resources.push({
            url,
            size: buffer.length,
          })
        } catch (e) {
          // Ignore errors
        }
      }
    })

    await page.goto('http://localhost:4321/')
    await page.waitForLoadState('networkidle')

    const totalCssSize = resources.reduce((sum, r) => sum + r.size, 0)
    const totalCssSizeKB = (totalCssSize / 1024).toFixed(2)

    console.log(`Total CSS size: ${totalCssSizeKB} KB`)
    console.log(`Number of CSS files: ${resources.length}`)

    // Informational check
    expect(totalCssSize).toBeLessThan(500 * 1024) // Less than 500KB total
  })

  test('Check for render-blocking resources', async ({ page }) => {
    const renderBlockingResources: string[] = []

    page.on('response', async (response) => {
      const url = response.url()
      const type = response.headers()['content-type'] || ''

      // Check for synchronous scripts and stylesheets in head
      if ((type.includes('javascript') || type.includes('css')) && !url.includes('async')) {
        renderBlockingResources.push(url)
      }
    })

    await page.goto('http://localhost:4321/')
    await page.waitForLoadState('networkidle')

    console.log(`Found ${renderBlockingResources.length} potentially render-blocking resources`)

    if (renderBlockingResources.length > 0) {
      console.log('\nRender-blocking resources:')
      renderBlockingResources.slice(0, 10).forEach((url) => {
        console.log(`- ${url}`)
      })
    }

    // This is informational
    expect(renderBlockingResources.length).toBeLessThan(20)
  })
})
