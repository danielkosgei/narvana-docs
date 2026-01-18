/**
 * TypeScript types for content collection frontmatter schemas
 * These types correspond to the schemas defined in src/content.config.ts
 */

/**
 * Blog post frontmatter
 */
export interface BlogFrontmatter {
  /** Title of the blog post (max 60 characters) */
  title: string
  /** Description of the blog post (max 160 characters) */
  description: string
  /** Publication date */
  publishDate: Date
  /** Optional update date */
  updatedDate?: Date
  /** Optional hero image */
  heroImage?: {
    src: ImageMetadata
    alt?: string
    inferSize?: boolean
    width?: number
    height?: number
    color?: string
  }
  /** Tags for categorization */
  tags?: string[]
  /** Language code (e.g., 'en', 'zh') */
  language?: string
  /** Whether the post is a draft */
  draft?: boolean
  /** Whether comments are enabled */
  comment?: boolean
}

/**
 * Documentation page frontmatter
 */
export interface DocsFrontmatter {
  /** Title of the documentation page (max 60 characters) */
  title: string
  /** Description of the documentation page (max 160 characters) */
  description: string
  /** Category of the documentation */
  category?: 'getting-started' | 'user-guide' | 'developer-guide' | 'node-agent'
  /** Optional publication date */
  publishDate?: Date
  /** Optional update date */
  updatedDate?: Date
  /** Tags for categorization */
  tags?: string[]
  /** Whether the page is a draft */
  draft?: boolean
  /** Order for sorting (default: 999) */
  order?: number
}

/**
 * API reference page frontmatter
 */
export interface APIFrontmatter {
  /** Title of the API endpoint (max 60 characters) */
  title: string
  /** Description of the API endpoint (max 160 characters) */
  description: string
  /** API endpoint path (e.g., '/v1/apps') */
  endpoint: string
  /** HTTP method */
  method: 'GET' | 'POST' | 'PATCH' | 'DELETE' | 'PUT'
  /** Whether authentication is required (default: true) */
  auth?: boolean
  /** Optional publication date */
  publishDate?: Date
  /** Optional update date */
  updatedDate?: Date
  /** Tags for categorization */
  tags?: string[]
  /** Whether the page is a draft */
  draft?: boolean
  /** Order for sorting (default: 999) */
  order?: number
}

/**
 * Type guard to check if frontmatter is for a blog post
 */
export function isBlogFrontmatter(frontmatter: unknown): frontmatter is BlogFrontmatter {
  return (
    typeof frontmatter === 'object' &&
    frontmatter !== null &&
    'publishDate' in frontmatter &&
    !('endpoint' in frontmatter) &&
    !('category' in frontmatter)
  )
}

/**
 * Type guard to check if frontmatter is for a docs page
 */
export function isDocsFrontmatter(frontmatter: unknown): frontmatter is DocsFrontmatter {
  return (
    typeof frontmatter === 'object' &&
    frontmatter !== null &&
    'title' in frontmatter &&
    'description' in frontmatter &&
    !('endpoint' in frontmatter)
  )
}

/**
 * Type guard to check if frontmatter is for an API page
 */
export function isAPIFrontmatter(frontmatter: unknown): frontmatter is APIFrontmatter {
  return (
    typeof frontmatter === 'object' &&
    frontmatter !== null &&
    'endpoint' in frontmatter &&
    'method' in frontmatter
  )
}
