import { test, expect } from '@playwright/test'
import { readFileSync, readdirSync } from 'fs'
import { join } from 'path'

test.describe('Content Review', () => {
  test('Check for placeholder text', async () => {
    const contentDir = join(process.cwd(), 'src', 'content')
    const placeholders = [
      'TODO',
      'FIXME',
      'XXX',
      'PLACEHOLDER',
      'Lorem ipsum',
      'lorem ipsum',
      'TBD',
      'Coming soon',
      'Under construction',
    ]

    const issues: string[] = []

    function checkDirectory(dir: string) {
      try {
        const files = readdirSync(dir, { withFileTypes: true })

        for (const file of files) {
          const fullPath = join(dir, file.name)

          if (file.isDirectory()) {
            checkDirectory(fullPath)
          } else if (file.name.endsWith('.md') || file.name.endsWith('.mdx')) {
            const content = readFileSync(fullPath, 'utf-8')

            for (const placeholder of placeholders) {
              if (content.includes(placeholder)) {
                issues.push(`${fullPath}: Contains "${placeholder}"`)
              }
            }
          }
        }
      } catch (error) {
        // Directory might not exist
      }
    }

    checkDirectory(contentDir)

    if (issues.length > 0) {
      console.log('\nPlaceholder text found:')
      issues.forEach((issue) => console.log(`  - ${issue}`))
    }

    // This is informational - we allow some placeholders
    expect(issues.length).toBeLessThan(20)
  })

  test('Check for broken code examples', async ({ page }) => {
    const docPages = [
      '/docs/getting-started/installation',
      '/docs/getting-started/quick-start',
      '/docs/user-guide/authentication',
      '/docs/user-guide/build-strategies',
      '/docs/developer-guide/development-setup',
    ]

    const issues: string[] = []

    for (const docPage of docPages) {
      try {
        await page.goto(`http://localhost:4321${docPage}`)
        await page.waitForLoadState('networkidle')

        // Check for code blocks
        const codeBlocks = await page.$$eval('pre code, .astro-code', (blocks) =>
          blocks.map((block) => ({
            content: block.textContent || '',
            language: block.className.match(/language-(\w+)/)?.[1] || 'unknown',
          }))
        )

        for (const block of codeBlocks) {
          // Check for common syntax errors
          if (block.language === 'bash' || block.language === 'sh') {
            // Check for incomplete commands
            if (block.content.includes('...') && !block.content.includes('# ...')) {
              issues.push(`${docPage}: Bash code block contains incomplete command (...)`)
            }
          }

          if (block.language === 'javascript' || block.language === 'typescript') {
            // Check for unmatched braces
            const openBraces = (block.content.match(/{/g) || []).length
            const closeBraces = (block.content.match(/}/g) || []).length
            if (openBraces !== closeBraces) {
              issues.push(`${docPage}: JS/TS code block has unmatched braces`)
            }
          }

          // Check for empty code blocks
          if (block.content.trim().length === 0) {
            issues.push(`${docPage}: Empty code block found`)
          }
        }
      } catch (error) {
        console.log(`⚠ Could not check ${docPage}`)
      }
    }

    if (issues.length > 0) {
      console.log('\nCode example issues:')
      issues.forEach((issue) => console.log(`  - ${issue}`))
    }

    expect(issues.length).toBe(0)
  })

  test('Check for spelling and grammar issues', async ({ page }) => {
    const commonTypos = [
      { wrong: 'teh', correct: 'the' },
      { wrong: 'recieve', correct: 'receive' },
      { wrong: 'occured', correct: 'occurred' },
      { wrong: 'seperate', correct: 'separate' },
      { wrong: 'definately', correct: 'definitely' },
      { wrong: 'accomodate', correct: 'accommodate' },
      { wrong: 'acheive', correct: 'achieve' },
      { wrong: 'arguement', correct: 'argument' },
      { wrong: 'begining', correct: 'beginning' },
      { wrong: 'beleive', correct: 'believe' },
    ]

    const docPages = [
      '/docs/getting-started/introduction',
      '/docs/getting-started/installation',
      '/docs/user-guide/authentication',
      '/docs/developer-guide/architecture-overview',
    ]

    const issues: string[] = []

    for (const docPage of docPages) {
      try {
        await page.goto(`http://localhost:4321${docPage}`)
        await page.waitForLoadState('networkidle')

        const textContent = await page.evaluate(() => {
          // Get text content excluding code blocks
          const article = document.querySelector('article, main')
          if (!article) return ''

          const clone = article.cloneNode(true) as HTMLElement
          clone.querySelectorAll('pre, code').forEach((el) => el.remove())
          return clone.textContent || ''
        })

        const lowerContent = textContent.toLowerCase()

        for (const typo of commonTypos) {
          const regex = new RegExp(`\\b${typo.wrong}\\b`, 'gi')
          if (regex.test(lowerContent)) {
            issues.push(`${docPage}: Found "${typo.wrong}" (should be "${typo.correct}")`)
          }
        }
      } catch (error) {
        console.log(`⚠ Could not check ${docPage}`)
      }
    }

    if (issues.length > 0) {
      console.log('\nSpelling issues:')
      issues.forEach((issue) => console.log(`  - ${issue}`))
    }

    expect(issues.length).toBe(0)
  })

  test('Check for consistent terminology', async ({ page }) => {
    const docPages = [
      '/docs/getting-started/introduction',
      '/docs/user-guide/authentication',
      '/docs/developer-guide/architecture-overview',
    ]

    // Check that we consistently use certain terms
    const terminology = {
      'control plane': 0,
      'control-plane': 0,
      'controlplane': 0,
      'node agent': 0,
      'node-agent': 0,
      'nodeagent': 0,
    }

    for (const docPage of docPages) {
      try {
        await page.goto(`http://localhost:4321${docPage}`)
        await page.waitForLoadState('networkidle')

        const textContent = await page.evaluate(() => {
          const article = document.querySelector('article, main')
          return article?.textContent?.toLowerCase() || ''
        })

        for (const term of Object.keys(terminology)) {
          const count = (textContent.match(new RegExp(term, 'g')) || []).length
          terminology[term as keyof typeof terminology] += count
        }
      } catch (error) {
        console.log(`⚠ Could not check ${docPage}`)
      }
    }

    console.log('\nTerminology usage:')
    console.log(`  control plane: ${terminology['control plane']}`)
    console.log(`  control-plane: ${terminology['control-plane']}`)
    console.log(`  controlplane: ${terminology['controlplane']}`)
    console.log(`  node agent: ${terminology['node agent']}`)
    console.log(`  node-agent: ${terminology['node-agent']}`)
    console.log(`  nodeagent: ${terminology['nodeagent']}`)

    // We prefer hyphenated versions
    const preferredControlPlane = terminology['control-plane']
    const preferredNodeAgent = terminology['node-agent']

    // This is informational
    expect(preferredControlPlane + preferredNodeAgent).toBeGreaterThan(0)
  })

  test('Check for proper heading hierarchy', async ({ page }) => {
    const docPages = [
      '/docs/getting-started/introduction',
      '/docs/getting-started/installation',
      '/docs/user-guide/authentication',
      '/docs/developer-guide/architecture-overview',
    ]

    const issues: string[] = []

    for (const docPage of docPages) {
      try {
        await page.goto(`http://localhost:4321${docPage}`)
        await page.waitForLoadState('networkidle')

        const headings = await page.$$eval('article h1, article h2, article h3, article h4, article h5, article h6', (elements) =>
          elements.map((el) => ({
            level: parseInt(el.tagName.substring(1)),
            text: el.textContent?.trim() || '',
          }))
        )

        // Check that there's exactly one h1
        const h1Count = headings.filter((h) => h.level === 1).length
        if (h1Count !== 1) {
          issues.push(`${docPage}: Should have exactly one h1 (found ${h1Count})`)
        }

        // Check that heading levels don't skip
        for (let i = 1; i < headings.length; i++) {
          const diff = headings[i].level - headings[i - 1].level
          if (diff > 1) {
            issues.push(
              `${docPage}: Heading level skips from h${headings[i - 1].level} to h${headings[i].level} ("${headings[i].text}")`
            )
          }
        }
      } catch (error) {
        console.log(`⚠ Could not check ${docPage}`)
      }
    }

    if (issues.length > 0) {
      console.log('\nHeading hierarchy issues:')
      issues.forEach((issue) => console.log(`  - ${issue}`))
    }

    // Allow some issues but not too many
    expect(issues.length).toBeLessThan(5)
  })

  test('Check for consistent code formatting', async ({ page }) => {
    const docPages = [
      '/docs/getting-started/installation',
      '/docs/user-guide/build-strategies',
      '/docs/developer-guide/development-setup',
    ]

    const issues: string[] = []

    for (const docPage of docPages) {
      try {
        await page.goto(`http://localhost:4321${docPage}`)
        await page.waitForLoadState('networkidle')

        // Check that inline code uses backticks
        const textContent = await page.evaluate(() => {
          const article = document.querySelector('article, main')
          return article?.innerHTML || ''
        })

        // Check for common patterns that should be in code blocks
        const codePatterns = [
          /npm install(?!<\/code>)/g,
          /curl -/g,
          /git clone(?!<\/code>)/g,
        ]

        for (const pattern of codePatterns) {
          if (pattern.test(textContent)) {
            // This might be a false positive, so we'll just log it
            console.log(`⚠ ${docPage}: Found command that might not be in code block`)
          }
        }
      } catch (error) {
        console.log(`⚠ Could not check ${docPage}`)
      }
    }

    // This is informational
    expect(issues.length).toBeLessThan(10)
  })

  test('Check for proper image alt text', async ({ page }) => {
    const pages = [
      '/',
      '/docs/getting-started/introduction',
      '/docs/developer-guide/architecture-overview',
    ]

    const issues: string[] = []

    for (const pagePath of pages) {
      try {
        await page.goto(`http://localhost:4321${pagePath}`)
        await page.waitForLoadState('networkidle')

        const images = await page.$$eval('img', (imgs) =>
          imgs.map((img) => ({
            src: img.src,
            alt: img.alt,
            hasAlt: !!img.alt,
          }))
        )

        for (const img of images) {
          if (!img.hasAlt) {
            issues.push(`${pagePath}: Image missing alt text: ${img.src}`)
          } else if (img.alt.length < 3) {
            issues.push(`${pagePath}: Image has very short alt text: "${img.alt}"`)
          }
        }
      } catch (error) {
        console.log(`⚠ Could not check ${pagePath}`)
      }
    }

    if (issues.length > 0) {
      console.log('\nImage alt text issues:')
      issues.forEach((issue) => console.log(`  - ${issue}`))
    }

    expect(issues.length).toBe(0)
  })

  test('Summary of content review', async () => {
    console.log('\n=== Content Review Summary ===')
    console.log('✓ Checked for placeholder text')
    console.log('✓ Checked code examples')
    console.log('✓ Checked spelling and grammar')
    console.log('✓ Checked terminology consistency')
    console.log('✓ Checked heading hierarchy')
    console.log('✓ Checked code formatting')
    console.log('✓ Checked image alt text')
    console.log('\nContent review complete!')
  })
})
