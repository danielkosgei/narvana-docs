import { test, expect } from '@playwright/test'

interface LinkInfo {
  href: string
  text: string
  page: string
}

const visitedPages = new Set<string>()
const brokenLinks: LinkInfo[] = []
const workingLinks: LinkInfo[] = []

test.describe('Link Checker', () => {
  test('Check all internal links on landing page', async ({ page }) => {
    const pageUrl = 'http://localhost:4321/'
    await page.goto(pageUrl)
    await page.waitForLoadState('networkidle')

    const links = await page.$$eval('a[href]', (anchors) =>
      anchors.map((a) => ({
        href: a.getAttribute('href') || '',
        text: a.textContent?.trim() || '',
      }))
    )

    console.log(`Found ${links.length} links on landing page`)

    for (const link of links) {
      if (!link.href) continue

      // Skip external links, anchors, and special protocols
      if (
        link.href.startsWith('http://') ||
        link.href.startsWith('https://') ||
        link.href.startsWith('mailto:') ||
        link.href.startsWith('tel:') ||
        link.href.startsWith('#')
      ) {
        continue
      }

      // Normalize the link
      let normalizedHref = link.href
      if (!normalizedHref.startsWith('/')) {
        normalizedHref = '/' + normalizedHref
      }

      const fullUrl = `http://localhost:4321${normalizedHref}`

      try {
        const response = await page.request.get(fullUrl)
        if (response.ok()) {
          workingLinks.push({ href: normalizedHref, text: link.text, page: pageUrl })
        } else {
          brokenLinks.push({ href: normalizedHref, text: link.text, page: pageUrl })
          console.log(`✗ Broken link: ${normalizedHref} (${response.status()}) on ${pageUrl}`)
        }
      } catch (error) {
        brokenLinks.push({ href: normalizedHref, text: link.text, page: pageUrl })
        console.log(`✗ Error checking link: ${normalizedHref} on ${pageUrl}`)
      }
    }

    console.log(`✓ Checked ${links.length} links on landing page`)
    console.log(`  Working: ${workingLinks.length}`)
    console.log(`  Broken: ${brokenLinks.length}`)
  })

  test('Check all internal links on documentation pages', async ({ page }) => {
    const docPages = [
      '/docs/getting-started/introduction',
      '/docs/getting-started/installation',
      '/docs/getting-started/quick-start',
      '/docs/getting-started/core-concepts',
      '/docs/user-guide/authentication',
      '/docs/user-guide/applications-services',
      '/docs/user-guide/deployments',
      '/docs/user-guide/build-strategies',
      '/docs/developer-guide/architecture-overview',
      '/docs/developer-guide/development-setup',
      '/docs/node-agent/overview',
    ]

    for (const docPage of docPages) {
      const pageUrl = `http://localhost:4321${docPage}`
      
      try {
        await page.goto(pageUrl)
        await page.waitForLoadState('networkidle')

        const links = await page.$$eval('a[href]', (anchors) =>
          anchors.map((a) => ({
            href: a.getAttribute('href') || '',
            text: a.textContent?.trim() || '',
          }))
        )

        for (const link of links) {
          if (!link.href) continue

          // Skip external links, anchors, and special protocols
          if (
            link.href.startsWith('http://') ||
            link.href.startsWith('https://') ||
            link.href.startsWith('mailto:') ||
            link.href.startsWith('tel:') ||
            link.href.startsWith('#')
          ) {
            continue
          }

          // Normalize the link
          let normalizedHref = link.href
          if (!normalizedHref.startsWith('/')) {
            normalizedHref = '/' + normalizedHref
          }

          const fullUrl = `http://localhost:4321${normalizedHref}`

          // Skip if already checked
          if (visitedPages.has(fullUrl)) {
            continue
          }
          visitedPages.add(fullUrl)

          try {
            const response = await page.request.get(fullUrl)
            if (response.ok()) {
              workingLinks.push({ href: normalizedHref, text: link.text, page: pageUrl })
            } else {
              brokenLinks.push({ href: normalizedHref, text: link.text, page: pageUrl })
              console.log(`✗ Broken link: ${normalizedHref} (${response.status()}) on ${docPage}`)
            }
          } catch (error) {
            brokenLinks.push({ href: normalizedHref, text: link.text, page: pageUrl })
            console.log(`✗ Error checking link: ${normalizedHref} on ${docPage}`)
          }
        }
      } catch (error) {
        console.log(`⚠ Could not load page: ${docPage}`)
      }
    }

    console.log(`✓ Checked documentation pages`)
    console.log(`  Total working links: ${workingLinks.length}`)
    console.log(`  Total broken links: ${brokenLinks.length}`)
  })

  test('Check all internal links on API pages', async ({ page }) => {
    const apiPages = [
      '/api',
      '/api/authentication/register',
      '/api/authentication/login',
      '/api/applications/list',
      '/api/applications/create',
      '/api/services/list',
      '/api/deployments/list',
    ]

    for (const apiPage of apiPages) {
      const pageUrl = `http://localhost:4321${apiPage}`
      
      try {
        await page.goto(pageUrl)
        await page.waitForLoadState('networkidle')

        const links = await page.$$eval('a[href]', (anchors) =>
          anchors.map((a) => ({
            href: a.getAttribute('href') || '',
            text: a.textContent?.trim() || '',
          }))
        )

        for (const link of links) {
          if (!link.href) continue

          // Skip external links, anchors, and special protocols
          if (
            link.href.startsWith('http://') ||
            link.href.startsWith('https://') ||
            link.href.startsWith('mailto:') ||
            link.href.startsWith('tel:') ||
            link.href.startsWith('#')
          ) {
            continue
          }

          // Normalize the link
          let normalizedHref = link.href
          if (!normalizedHref.startsWith('/')) {
            normalizedHref = '/' + normalizedHref
          }

          const fullUrl = `http://localhost:4321${normalizedHref}`

          // Skip if already checked
          if (visitedPages.has(fullUrl)) {
            continue
          }
          visitedPages.add(fullUrl)

          try {
            const response = await page.request.get(fullUrl)
            if (response.ok()) {
              workingLinks.push({ href: normalizedHref, text: link.text, page: pageUrl })
            } else {
              brokenLinks.push({ href: normalizedHref, text: link.text, page: pageUrl })
              console.log(`✗ Broken link: ${normalizedHref} (${response.status()}) on ${apiPage}`)
            }
          } catch (error) {
            brokenLinks.push({ href: normalizedHref, text: link.text, page: pageUrl })
            console.log(`✗ Error checking link: ${normalizedHref} on ${apiPage}`)
          }
        }
      } catch (error) {
        console.log(`⚠ Could not load page: ${apiPage}`)
      }
    }

    console.log(`✓ Checked API pages`)
    console.log(`  Total working links: ${workingLinks.length}`)
    console.log(`  Total broken links: ${brokenLinks.length}`)
  })

  test('Check navigation links', async ({ page }) => {
    await page.goto('http://localhost:4321/')
    await page.waitForLoadState('networkidle')

    // Check main navigation links
    const navLinks = await page.$$eval('nav a[href], header a[href]', (anchors) =>
      anchors.map((a) => ({
        href: a.getAttribute('href') || '',
        text: a.textContent?.trim() || '',
      }))
    )

    console.log(`Found ${navLinks.length} navigation links`)

    for (const link of navLinks) {
      if (!link.href || link.href.startsWith('#')) continue

      // Normalize the link
      let normalizedHref = link.href
      if (!normalizedHref.startsWith('http') && !normalizedHref.startsWith('/')) {
        normalizedHref = '/' + normalizedHref
      }

      const fullUrl = normalizedHref.startsWith('http')
        ? normalizedHref
        : `http://localhost:4321${normalizedHref}`

      try {
        const response = await page.request.get(fullUrl)
        if (response.ok()) {
          console.log(`✓ Navigation link works: ${link.text} -> ${normalizedHref}`)
        } else {
          console.log(`✗ Navigation link broken: ${link.text} -> ${normalizedHref} (${response.status()})`)
          brokenLinks.push({ href: normalizedHref, text: link.text, page: '/' })
        }
      } catch (error) {
        console.log(`✗ Error checking navigation link: ${link.text} -> ${normalizedHref}`)
        brokenLinks.push({ href: normalizedHref, text: link.text, page: '/' })
      }
    }
  })

  test('Summary of link checking', async () => {
    console.log('\n=== Link Checking Summary ===')
    console.log(`Total working links: ${workingLinks.length}`)
    console.log(`Total broken links: ${brokenLinks.length}`)

    if (brokenLinks.length > 0) {
      console.log('\nBroken links:')
      brokenLinks.forEach((link) => {
        console.log(`  - ${link.href} (text: "${link.text}") on ${link.page}`)
      })
    }

    // We expect no broken links
    expect(brokenLinks.length).toBe(0)
  })
})
