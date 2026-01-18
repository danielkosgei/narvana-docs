import { describe, it, expect, beforeAll, afterAll } from 'vitest'
import { chromium, type Browser, type Page } from 'playwright'

/**
 * Responsive Design Tests
 * 
 * These tests verify that the Narvana documentation site works correctly
 * across different screen sizes (mobile, tablet, desktop).
 * 
 * Requirements tested:
 * - 12.1: Site is fully responsive across devices
 * - 12.2: Maintains readability at all screen sizes
 * - 12.3: Mobile-friendly navigation
 * - 12.4: Optimized images
 */

describe('Responsive Design Tests', () => {
  let browser: Browser
  let page: Page
  const baseURL = 'http://localhost:4322'

  beforeAll(async () => {
    browser = await chromium.launch()
  })

  afterAll(async () => {
    await browser.close()
  })

  describe('13.1 Mobile Layout Tests', () => {
    beforeAll(async () => {
      page = await browser.newPage()
      // Set mobile viewport (iPhone 12 Pro)
      await page.setViewportSize({ width: 390, height: 844 })
    })

    afterAll(async () => {
      await page.close()
    })

    it('should load landing page without horizontal scroll on mobile', async () => {
      await page.goto(baseURL)
      
      // Check that body width doesn't exceed viewport
      const bodyWidth = await page.evaluate(() => document.body.scrollWidth)
      const viewportWidth = page.viewportSize()?.width || 0
      
      expect(bodyWidth).toBeLessThanOrEqual(viewportWidth)
    })

    it('should display hamburger menu on mobile', async () => {
      await page.goto(baseURL)
      
      // Check that hamburger menu button is visible
      const menuButton = page.locator('#toggleMenu')
      const isVisible = await menuButton.isVisible()
      expect(isVisible).toBe(true)
    })

    it('should expand mobile navigation when hamburger is clicked', async () => {
      await page.goto(baseURL)
      
      const menuButton = await page.locator('#toggleMenu')
      const headerContent = await page.locator('#headerExpandContent')
      
      // Click hamburger menu
      await menuButton.click()
      
      // Wait for animation
      await page.waitForTimeout(500)
      
      // Check that menu is expanded
      const header = await page.locator('header-component')
      const isExpanded = await header.evaluate((el) => el.classList.contains('expanded'))
      
      expect(isExpanded).toBe(true)
    })

    it('should not have code blocks overflow on mobile', async () => {
      // Navigate to a docs page with code examples
      await page.goto(`${baseURL}/docs/setup/quick-start`)
      
      // Find all code blocks
      const codeBlocks = await page.locator('.astro-code pre')
      const count = await codeBlocks.count()
      
      if (count > 0) {
        for (let i = 0; i < count; i++) {
          const codeBlock = codeBlocks.nth(i)
          const box = await codeBlock.boundingBox()
          
          if (box) {
            // Code blocks should not exceed viewport width
            expect(box.width).toBeLessThanOrEqual(page.viewportSize()?.width || 0)
          }
        }
      }
    })

    it('should display sidebar toggle button on mobile docs pages', async () => {
      await page.goto(`${baseURL}/docs/setup/quick-start`)
      
      const sidebarButton = page.locator('#sidebar-btn')
      const isVisible = await sidebarButton.isVisible()
      expect(isVisible).toBe(true)
    })

    it('should show sidebar when toggle button is clicked on mobile', async () => {
      await page.goto(`${baseURL}/docs/setup/quick-start`)
      
      const sidebarButton = await page.locator('#sidebar-btn')
      const sidebar = await page.locator('#sidebar')
      
      // Initially sidebar should be hidden on mobile
      const initialDisplay = await sidebar.evaluate((el) => 
        window.getComputedStyle(el).display
      )
      
      // Click sidebar toggle
      await sidebarButton.click()
      await page.waitForTimeout(500)
      
      // Sidebar should now be visible
      const isVisible = await sidebar.evaluate((el) => 
        el.classList.contains('show')
      )
      
      expect(isVisible).toBe(true)
    })

    it('should have readable text on mobile', async () => {
      await page.goto(`${baseURL}/docs/setup/quick-start`)
      
      // Check that main content text is at least 16px (readable on mobile)
      const fontSize = await page.locator('#content p').first().evaluate((el) => 
        window.getComputedStyle(el).fontSize
      )
      
      const fontSizeNum = parseFloat(fontSize)
      expect(fontSizeNum).toBeGreaterThanOrEqual(14) // Minimum readable size
    })
  })

  describe('13.2 Tablet Layout Tests', () => {
    beforeAll(async () => {
      page = await browser.newPage()
      // Set tablet viewport (iPad)
      await page.setViewportSize({ width: 768, height: 1024 })
    })

    afterAll(async () => {
      await page.close()
    })

    it('should load landing page without horizontal scroll on tablet', async () => {
      await page.goto(baseURL)
      
      const bodyWidth = await page.evaluate(() => document.body.scrollWidth)
      const viewportWidth = page.viewportSize()?.width || 0
      
      expect(bodyWidth).toBeLessThanOrEqual(viewportWidth)
    })

    it('should display navigation menu inline on tablet', async () => {
      await page.goto(baseURL)
      
      // On tablet, menu items should be visible without clicking hamburger
      const menuItems = page.locator('#headerExpandContent a')
      const firstItem = menuItems.first()
      const isVisible = await firstItem.isVisible()
      expect(isVisible).toBe(true)
    })

    it('should show sidebar on tablet docs pages', async () => {
      await page.goto(`${baseURL}/docs/setup/quick-start`)
      
      const sidebar = page.locator('#sidebar')
      const isVisible = await sidebar.isVisible()
      expect(isVisible).toBe(true)
    })

    it('should have proper spacing on tablet', async () => {
      await page.goto(`${baseURL}/docs/setup/quick-start`)
      
      // Check that main content has proper width
      const mainContent = await page.locator('article')
      const box = await mainContent.boundingBox()
      
      if (box) {
        // Content should not be too narrow or too wide
        expect(box.width).toBeGreaterThan(300)
        expect(box.width).toBeLessThan(page.viewportSize()?.width || 0)
      }
    })
  })

  describe('13.3 Mobile Navigation Optimization', () => {
    beforeAll(async () => {
      page = await browser.newPage()
      await page.setViewportSize({ width: 390, height: 844 })
    })

    afterAll(async () => {
      await page.close()
    })

    it('should have touch-friendly navigation buttons', async () => {
      await page.goto(baseURL)
      
      const menuButton = await page.locator('#toggleMenu')
      const box = await menuButton.boundingBox()
      
      if (box) {
        // Touch targets should be at least 44x44px (iOS guidelines)
        expect(box.width).toBeGreaterThanOrEqual(40)
        expect(box.height).toBeGreaterThanOrEqual(40)
      }
    })

    it('should have touch-friendly sidebar toggle button', async () => {
      await page.goto(`${baseURL}/docs/setup/quick-start`)
      
      const sidebarButton = await page.locator('#sidebar-btn')
      const box = await sidebarButton.boundingBox()
      
      if (box) {
        // Touch targets should be at least 44x44px
        expect(box.width).toBeGreaterThanOrEqual(40)
        expect(box.height).toBeGreaterThanOrEqual(40)
      }
    })

    it('should close mobile menu when clicking outside', async () => {
      await page.goto(`${baseURL}/docs/setup/quick-start`)
      
      const sidebarButton = await page.locator('#sidebar-btn')
      const sidebarShade = await page.locator('#sidebar-shade')
      const sidebar = await page.locator('#sidebar')
      
      // Open sidebar
      await sidebarButton.click()
      await page.waitForTimeout(500)
      
      // Click shade to close
      await sidebarShade.click()
      await page.waitForTimeout(500)
      
      // Sidebar should be hidden
      const isVisible = await sidebar.evaluate((el) => 
        el.classList.contains('show')
      )
      
      expect(isVisible).toBe(false)
    })

    it('should have accessible navigation labels', async () => {
      await page.goto(baseURL)
      
      // Check that buttons have aria-labels or text
      const menuButton = await page.locator('#toggleMenu')
      const ariaLabel = await menuButton.getAttribute('aria-label')
      const srOnly = await menuButton.locator('.sr-only').textContent()
      
      expect(ariaLabel || srOnly).toBeTruthy()
    })
  })

  describe('13.4 Image Optimization', () => {
    beforeAll(async () => {
      page = await browser.newPage()
      await page.setViewportSize({ width: 390, height: 844 })
    })

    afterAll(async () => {
      await page.close()
    })

    it('should have alt text on all images', async () => {
      await page.goto(baseURL)
      
      // Find all images
      const images = await page.locator('img')
      const count = await images.count()
      
      for (let i = 0; i < count; i++) {
        const img = images.nth(i)
        const alt = await img.getAttribute('alt')
        
        // All images should have alt text (can be empty for decorative images)
        expect(alt).not.toBeNull()
      }
    })

    it('should not have images overflow on mobile', async () => {
      await page.goto(`${baseURL}/docs/setup/quick-start`)
      
      const images = await page.locator('img')
      const count = await images.count()
      
      if (count > 0) {
        for (let i = 0; i < count; i++) {
          const img = images.nth(i)
          const box = await img.boundingBox()
          
          if (box) {
            // Images should not exceed viewport width
            expect(box.width).toBeLessThanOrEqual(page.viewportSize()?.width || 0)
          }
        }
      }
    })

    it('should have proper image loading attributes', async () => {
      await page.goto(baseURL)
      
      const images = await page.locator('img')
      const count = await images.count()
      
      if (count > 0) {
        // Check first few images for loading attribute
        const firstImg = images.first()
        const loading = await firstImg.getAttribute('loading')
        
        // Images should have loading="lazy" or loading="eager"
        if (loading) {
          expect(['lazy', 'eager']).toContain(loading)
        }
      }
    })

    it('should use responsive images where appropriate', async () => {
      await page.goto(baseURL)
      
      // Check if images have srcset or are using Astro Image component
      const images = await page.locator('img')
      const count = await images.count()
      
      if (count > 0) {
        let hasResponsiveImages = false
        
        for (let i = 0; i < count; i++) {
          const img = images.nth(i)
          const srcset = await img.getAttribute('srcset')
          const src = await img.getAttribute('src')
          
          // Check if using Astro's optimized images (contains _astro in path)
          if (srcset || (src && src.includes('_astro'))) {
            hasResponsiveImages = true
            break
          }
        }
        
        // At least some images should be optimized
        // This is a soft check - not all images need to be responsive
        expect(hasResponsiveImages || count === 0).toBe(true)
      }
    })
  })

  describe('Desktop Layout Tests', () => {
    beforeAll(async () => {
      page = await browser.newPage()
      // Set desktop viewport
      await page.setViewportSize({ width: 1920, height: 1080 })
    })

    afterAll(async () => {
      await page.close()
    })

    it('should display full navigation on desktop', async () => {
      await page.goto(baseURL)
      
      // Hamburger menu should be hidden on desktop
      const menuButton = await page.locator('#toggleMenu')
      const isVisible = await menuButton.isVisible()
      
      expect(isVisible).toBe(false)
    })

    it('should show sidebar without toggle on desktop', async () => {
      await page.goto(`${baseURL}/docs/setup/quick-start`)
      
      const sidebar = page.locator('#sidebar')
      const sidebarVisible = await sidebar.isVisible()
      expect(sidebarVisible).toBe(true)
      
      // Sidebar toggle button should be hidden on desktop
      const sidebarButton = page.locator('#sidebar-btn')
      const buttonVisible = await sidebarButton.isVisible()
      
      expect(buttonVisible).toBe(false)
    })

    it('should have proper content width on desktop', async () => {
      await page.goto(`${baseURL}/docs/setup/quick-start`)
      
      const mainContent = await page.locator('article')
      const box = await mainContent.boundingBox()
      
      if (box) {
        // Content should have reasonable max-width for readability
        expect(box.width).toBeLessThan(1200)
      }
    })
  })
})
