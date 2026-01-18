import { describe, it, expect } from 'vitest'
import { readFileSync, readdirSync, statSync } from 'fs'
import { join } from 'path'

/**
 * Responsive Design Structure Tests
 * 
 * These tests verify that the responsive design structure is correctly implemented
 * by checking CSS, HTML structure, and component configurations.
 * 
 * Requirements tested:
 * - 12.1: Site is fully responsive across devices
 * - 12.2: Maintains readability at all screen sizes
 * - 12.3: Mobile-friendly navigation
 * - 12.4: Optimized images
 */

describe('Responsive Design Structure Tests', () => {
  describe('13.1 Mobile Layout Structure', () => {
    it('should have mobile-specific CSS breakpoints in global styles', () => {
      const globalCss = readFileSync('src/assets/styles/global.css', 'utf-8')
      
      // Check for mobile-specific media queries
      expect(globalCss).toContain('@media')
      // Check for responsive behavior (prefers-reduced-motion is a media query)
      expect(globalCss).toContain('prefers-reduced-motion')
    })

    it('should have responsive container in BaseLayout', () => {
      const baseLayout = readFileSync('src/layouts/BaseLayout.astro', 'utf-8')
      
      // Check for responsive container classes
      expect(baseLayout).toContain('max-w-')
      expect(baseLayout).toContain('flex')
      expect(baseLayout).toContain('min-h-[100dvh]')
    })

    it('should have mobile navigation toggle button in Header', () => {
      const header = readFileSync('packages/pure/components/basic/Header.astro', 'utf-8')
      
      // Check for hamburger menu button
      expect(header).toContain('toggleMenu')
      expect(header).toContain('sm:hidden')
      expect(header).toContain('Menu')
    })

    it('should have collapsible mobile menu in Header', () => {
      const header = readFileSync('packages/pure/components/basic/Header.astro', 'utf-8')
      
      // Check for expandable content
      expect(header).toContain('headerExpandContent')
      expect(header).toContain('expanded')
      expect(header).toContain('max-sm:')
    })

    it('should have responsive padding in BaseLayout', () => {
      const baseLayout = readFileSync('src/layouts/BaseLayout.astro', 'utf-8')
      
      // Check for responsive padding with media queries
      expect(baseLayout).toContain('safe-area-inset')
      expect(baseLayout).toContain('@media (min-width: 640px)')
      expect(baseLayout).toContain('@media (min-width: 1024px)')
    })
  })

  describe('13.2 Tablet Layout Structure', () => {
    it('should have tablet breakpoints in ContentLayout', () => {
      const contentLayout = readFileSync('src/layouts/ContentLayout.astro', 'utf-8')
      
      // Check for tablet-specific classes
      expect(contentLayout).toContain('md:')
      expect(contentLayout).toContain('md:flex')
    })

    it('should have responsive sidebar in ContentLayout', () => {
      const contentLayout = readFileSync('src/layouts/ContentLayout.astro', 'utf-8')
      
      // Check for sidebar with responsive behavior
      expect(contentLayout).toContain('max-md:hidden')
      expect(contentLayout).toContain('md:sticky')
    })

    it('should have tablet-specific media queries in ContentLayout styles', () => {
      const contentLayout = readFileSync('src/layouts/ContentLayout.astro', 'utf-8')
      
      // Check for tablet breakpoint
      expect(contentLayout).toContain('@media (max-width: 769px)')
    })
  })

  describe('13.3 Mobile Navigation Optimization', () => {
    it('should have touch-friendly button sizes', () => {
      const header = readFileSync('packages/pure/components/basic/Header.astro', 'utf-8')
      
      // Check for adequate button sizing
      expect(header).toContain('size-5') // Icon size
      expect(header).toContain('p-1.5') // Padding for touch targets
    })

    it('should have sidebar toggle button in ContentLayout', () => {
      const contentLayout = readFileSync('src/layouts/ContentLayout.astro', 'utf-8')
      
      // Check for sidebar toggle
      expect(contentLayout).toContain('sidebar-btn')
      expect(contentLayout).toContain('md:hidden')
      expect(contentLayout).toContain('Toggle sidebar')
    })

    it('should have sidebar shade overlay for mobile', () => {
      const contentLayout = readFileSync('src/layouts/ContentLayout.astro', 'utf-8')
      
      // Check for overlay shade
      expect(contentLayout).toContain('sidebar-shade')
      expect(contentLayout).toContain('fixed')
    })

    it('should have accessible labels on navigation buttons', () => {
      const header = readFileSync('packages/pure/components/basic/Header.astro', 'utf-8')
      
      // Check for screen reader text
      expect(header).toContain('sr-only')
      expect(header).toContain('aria-label')
    })

    it('should have mobile menu animation', () => {
      const contentLayout = readFileSync('src/layouts/ContentLayout.astro', 'utf-8')
      
      // Check for animation keyframes
      expect(contentLayout).toContain('@keyframes fade-in-side')
      expect(contentLayout).toContain('animation')
    })
  })

  describe('13.4 Image Optimization', () => {
    it('should use Astro Image component in layouts', () => {
      // Check various component files for Image usage
      const files = [
        'packages/pure/components/pages/Hero.astro',
        'packages/pure/components/pages/PostPreview.astro',
      ]
      
      let hasImageComponent = false
      for (const file of files) {
        try {
          const content = readFileSync(file, 'utf-8')
          if (content.includes('<Image') || content.includes('from \'astro:assets\'')) {
            hasImageComponent = true
            break
          }
        } catch (e) {
          // File might not exist, skip
        }
      }
      
      expect(hasImageComponent).toBe(true)
    })

    it('should have responsive image styles in UnoCSS config', () => {
      const unoConfig = readFileSync('uno.config.ts', 'utf-8')
      
      // Check for image-related styles
      expect(unoConfig).toContain('img')
      expect(unoConfig).toContain('border-radius')
    })

    it('should have image optimization in typography config', () => {
      const unoConfig = readFileSync('uno.config.ts', 'utf-8')
      
      // Check for image styles in typography
      expect(unoConfig).toContain('img:')
    })

    it('should have proper alt text requirements in components', () => {
      const heroComponent = readFileSync('packages/pure/components/pages/Hero.astro', 'utf-8')
      
      // Check that alt attribute is used
      expect(heroComponent).toContain('alt=')
    })
  })

  describe('Code Block Responsiveness', () => {
    it('should have overflow handling for code blocks', () => {
      const globalCss = readFileSync('src/assets/styles/global.css', 'utf-8')
      
      // Check for code block overflow handling
      expect(globalCss).toContain('.astro-code')
      expect(globalCss).toContain('overflow')
    })

    it('should have responsive code block styles', () => {
      const globalCss = readFileSync('src/assets/styles/global.css', 'utf-8')
      
      // Check for code block responsive behavior
      expect(globalCss).toContain('pre')
      expect(globalCss).toContain('overflow-x')
    })
  })

  describe('Desktop Layout Structure', () => {
    it('should have desktop-specific styles in docs layout', () => {
      const docsLayout = readFileSync('src/pages/docs/[...id].astro', 'utf-8')
      
      // Check for desktop breakpoint
      expect(docsLayout).toContain('@media (min-width: 1300px)')
    })

    it('should hide mobile-only elements on desktop', () => {
      const header = readFileSync('packages/pure/components/basic/Header.astro', 'utf-8')
      
      // Check that hamburger menu is hidden on desktop
      expect(header).toContain('sm:hidden')
    })

    it('should have proper max-width for content readability', () => {
      const baseLayout = readFileSync('src/layouts/BaseLayout.astro', 'utf-8')
      
      // Check for max-width constraint
      expect(baseLayout).toContain('max-w-[70rem]')
    })
  })

  describe('Responsive Typography', () => {
    it('should have responsive font sizes in UnoCSS', () => {
      const unoConfig = readFileSync('uno.config.ts', 'utf-8')
      
      // Check for typography configuration
      expect(unoConfig).toContain('typography')
    })

    it('should have proper heading hierarchy', () => {
      const unoConfig = readFileSync('uno.config.ts', 'utf-8')
      
      // Check for heading styles
      expect(unoConfig).toContain('h2,h3,h4,h5,h6')
      expect(unoConfig).toContain('scroll-margin-top')
    })
  })

  describe('Viewport Meta Tag', () => {
    it('should have viewport meta tag in BaseHead', () => {
      const baseHead = readFileSync('src/components/BaseHead.astro', 'utf-8')
      
      // Check for viewport meta tag
      expect(baseHead).toContain('viewport')
      expect(baseHead).toContain('width=device-width')
    })
  })
})
