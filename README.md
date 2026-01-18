# Narvana Documentation Site

[![Astro](https://img.shields.io/badge/Astro-5.16.6-FF5D01?logo=astro)](https://astro.build/)
[![Documentation](https://img.shields.io/badge/docs-narvana.io-4A90E2?logo=readthedocs&logoColor=white)](https://docs.narvana.io)
[![Contributions Welcome](https://img.shields.io/badge/contributions-welcome-brightgreen.svg)](CONTRIBUTING.md)

The official documentation website for Narvana, a self-hosted Platform-as-a-Service (PaaS) with Nix-native builds and distributed deployment capabilities.

## About This Site

This documentation site serves as the comprehensive resource for the Narvana platform, providing guides, API references, and technical documentation for three primary audiences:

- **End Users**: Developers deploying applications on Narvana who need guides on installation, configuration, and deployment workflows
- **Platform Developers**: Contributors extending or modifying the Narvana platform who need architecture details and development guidelines
- **API Consumers**: Integrators building tools or automations that interact with the Narvana API programmatically

The site is built with [Astro](https://astro.build/), a modern static site generator that provides excellent performance, SEO capabilities, and developer experience.

## Local Development

### Prerequisites

- [Bun](https://bun.sh/): Latest stable version

### Installation

Clone the repository and install dependencies:

```bash
git clone https://github.com/narvanalabs/narvana-docs.git
cd narvana-docs
bun install
```

### Development Server

Start the development server with hot-reload:

```bash
bun dev
```

The site will be available at `http://localhost:4321`

For development with type checking:

```bash
bun dev:check
```

### Other Useful Commands

```bash
# Run type checking
bun check

# Format code
bun format

# Lint code
bun lint

# Run all checks (lint, sync, check, format)
bun yijiansilian

# Run tests
bun test

# Run tests in watch mode
bun test:watch

# Clean build artifacts
bun clean
```

## Build Process

### Building for Production

Build the static site for production:

```bash
bun run build
```

This command:
1. Runs content validation checks (`astro-pure check`)
2. Performs TypeScript type checking (`astro check`)
3. Builds the static site (`astro build`)

### Output Structure

The build process generates a static site in the `dist/` directory:

```
dist/
├── index.html              # Landing page
├── docs/                   # Documentation pages
│   ├── getting-started/
│   ├── user-guide/
│   ├── developer-guide/
│   └── node-agent/
├── api/                    # API reference pages
│   ├── authentication/
│   ├── applications/
│   ├── services/
│   └── ...
├── blog/                   # Blog posts
├── about/                  # About page
├── _astro/                 # Optimized assets (CSS, JS, images)
└── pagefind/              # Search index

```

### Preview Build

Preview the production build locally:

```bash
bun preview
```

### Deployment

The site is configured for deployment to Vercel. The build is automatically triggered on push to the main branch.

For manual deployment:

```bash
# Deploy to Vercel
vercel deploy --prod
```

## Content Structure

### Overview

Content is organized into three main collections using Astro's content collections feature:

```
src/content/
├── docs/           # User and developer documentation
├── api/            # API reference documentation
└── blog/           # Blog posts and announcements
```

### Documentation Collection (`docs/`)

Documentation pages are organized by category:

```
src/content/docs/
├── getting-started/    # Introduction, installation, quick start
├── user-guide/         # End-user guides for deploying apps
├── developer-guide/    # Platform development and contribution
└── node-agent/         # Node agent specific documentation
```

#### Frontmatter Schema

```typescript
{
  title: string              // Page title (max 60 chars)
  description: string        // Page description (max 160 chars)
  category?: 'getting-started' | 'user-guide' | 'developer-guide' | 'node-agent'
  publishDate?: Date         // Publication date
  updatedDate?: Date         // Last update date
  tags?: string[]            // Tags for categorization
  draft?: boolean            // Draft status (default: false)
  order?: number             // Sort order in navigation (default: 999)
}
```

### API Reference Collection (`api/`)

API documentation pages are organized by resource type:

```
src/content/api/
├── authentication/     # Auth endpoints
├── applications/       # App management endpoints
├── services/          # Service management endpoints
├── deployments/       # Deployment endpoints
├── builds/            # Build job endpoints
├── nodes/             # Node management endpoints
├── organizations/     # Organization endpoints
├── users/             # User profile endpoints
└── settings/          # Settings endpoints
```

#### Frontmatter Schema

```typescript
{
  title: string              // Endpoint title (max 60 chars)
  description: string        // Endpoint description (max 160 chars)
  endpoint: string           // API endpoint path (e.g., "/v1/apps")
  method: 'GET' | 'POST' | 'PATCH' | 'DELETE' | 'PUT'
  auth?: boolean             // Requires authentication (default: true)
  publishDate?: Date         // Publication date
  updatedDate?: Date         // Last update date
  tags?: string[]            // Tags for categorization
  draft?: boolean            // Draft status (default: false)
  order?: number             // Sort order in navigation (default: 999)
}
```

### Blog Collection (`blog/`)

Blog posts for announcements, tutorials, and updates:

```
src/content/blog/
└── [post-slug]/
    ├── index.md           # Post content
    └── cover.jpg          # Optional hero image
```

#### Frontmatter Schema

```typescript
{
  title: string              // Post title (max 60 chars)
  description: string        // Post description (max 160 chars)
  publishDate: Date          // Publication date (required)
  updatedDate?: Date         // Last update date
  heroImage?: {              // Hero image
    src: ImageMetadata
    alt?: string
    inferSize?: boolean
    width?: number
    height?: number
    color?: string
  }
  tags?: string[]            // Tags for categorization
  language?: string          // Content language
  draft?: boolean            // Draft status (default: false)
  comment?: boolean          // Enable comments (default: true)
}
```

## Adding New Pages

### Adding a Documentation Page

1. Create a new `.md` or `.mdx` file in the appropriate category directory:

```bash
# Example: Adding a new user guide page
touch src/content/docs/user-guide/my-new-guide.md
```

2. Add frontmatter to the file:

```markdown
---
title: My New Guide
description: A comprehensive guide to using feature X
category: user-guide
order: 5
---

# My New Guide

Your content here...
```

3. The page will automatically appear in the navigation based on its `order` value.

### Adding an API Reference Page

1. Create a new `.mdx` file in the appropriate API category:

```bash
touch src/content/api/applications/create-app.mdx
```

2. Add frontmatter with endpoint details:

```markdown
---
title: Create Application
description: Create a new application in your organization
endpoint: /v1/apps
method: POST
auth: true
order: 2
---

import APIEndpoint from '@/components/APIEndpoint.astro'
import CodeBlock from '@/components/CodeBlock.astro'

<APIEndpoint 
  method="POST" 
  path="/v1/apps" 
  description="Creates a new application"
  auth={true}
/>

## Request Body

...
```

### Adding a Blog Post

1. Create a new directory for your post:

```bash
mkdir src/content/blog/my-post
```

2. Create an `index.md` file with frontmatter:

```markdown
---
title: Announcing Narvana 2.0
description: Major updates and new features in Narvana 2.0
publishDate: 2024-01-15
tags: [announcement, release]
heroImage:
  src: ./cover.jpg
  alt: Narvana 2.0 announcement
---

Your post content here...
```

### Page Templates

#### Documentation Page Template

```markdown
---
title: Page Title
description: Brief description of the page content
category: user-guide
order: 10
---

# Page Title

Brief introduction to the topic.

## Section 1

Content for section 1...

## Section 2

Content for section 2...

## Examples

\`\`\`bash
# Example command
narvana deploy my-app
\`\`\`

## See Also

- [Related Page 1](/docs/related-1)
- [Related Page 2](/docs/related-2)
```

#### API Endpoint Template

```markdown
---
title: Endpoint Name
description: What this endpoint does
endpoint: /v1/resource
method: GET
auth: true
order: 1
---

import APIEndpoint from '@/components/APIEndpoint.astro'

<APIEndpoint 
  method="GET" 
  path="/v1/resource" 
  description="Description of what this endpoint does"
  auth={true}
/>

## Authentication

This endpoint requires authentication via JWT token or API key.

## Parameters

### Path Parameters

- `id` (string, required): Resource identifier

### Query Parameters

- `limit` (integer, optional): Number of results to return (default: 20)

## Request Example

\`\`\`bash
curl -X GET "https://api.narvana.dev/v1/resource" \
  -H "Authorization: Bearer YOUR_TOKEN"
\`\`\`

## Response

### Success Response (200 OK)

\`\`\`json
{
  "data": [],
  "meta": {
    "total": 0
  }
}
\`\`\`

## Error Responses

- `401 Unauthorized`: Invalid or missing authentication token
- `404 Not Found`: Resource not found
```

## Contributing to Documentation

### Writing Style Guide

- Use clear, concise language
- Write in second person ("you") when addressing users
- Use active voice
- Keep paragraphs short (3-4 sentences)
- Use code examples liberally
- Include practical examples for complex concepts
- Link to related documentation

### Code Examples

- Always test code examples before committing
- Include comments for complex code
- Show both the command and expected output
- Use realistic examples (not foo/bar)

### Diagrams

Use Mermaid for diagrams:

```markdown
\`\`\`mermaid
graph TD
    A[Control Plane] --> B[Node Agent 1]
    A --> C[Node Agent 2]
    B --> D[Container]
    C --> E[Container]
\`\`\`
```

### Pull Request Process

1. Fork the repository
2. Create a feature branch (`git checkout -b docs/my-improvement`)
3. Make your changes
4. Run checks: `bun yijiansilian`
5. Commit with descriptive message
6. Push to your fork
7. Open a pull request

### Review Guidelines

Documentation PRs should:
- Fix typos or improve clarity
- Add missing documentation
- Update outdated information
- Include examples for new features

Reviewers will check:
- Technical accuracy
- Writing clarity
- Proper formatting
- Working links and code examples

## Dependencies

### Core Dependencies

- **astro** (^5.16.6): Static site generator framework
- **astro-pure** (1.4.0): Theme package with components and utilities
- **typescript** (^5.9.3): Type-safe development
- **sharp** (^0.34.5): Image optimization

### Content & Markdown

- **@astrojs/rss** (^4.0.14): RSS feed generation
- **remark-math** (^6.0.0): Math notation support
- **rehype-katex** (^7.0.1): Math rendering
- **katex** (^0.16.27): Math typesetting library

### UI & Visualization

- **mermaid** (^11.12.2): Diagram generation
- **@waline/client** (^3.8.0): Comment system

### Development Tools

- **@astrojs/check** (^0.9.6): Type checking for Astro
- **eslint** (^9.39.2): Code linting
- **prettier** (^3.7.4): Code formatting
- **vitest** (^4.0.17): Testing framework
- **@playwright/test** (^1.57.0): End-to-end testing

### Version Requirements

- Bun: Latest stable version
- TypeScript: 5.x

## Project Structure

```
astro-theme-pure/
├── .astro/                 # Astro build cache
├── .github/                # GitHub workflows and assets
├── .kiro/                  # Kiro specs and configuration
├── dist/                   # Production build output
├── node_modules/           # Dependencies
├── packages/               # Monorepo packages
├── preset/                 # Theme presets and scripts
├── public/                 # Static assets
├── src/
│   ├── components/         # Reusable Astro components
│   ├── content/            # Content collections (docs, api, blog)
│   ├── layouts/            # Page layouts
│   ├── pages/              # Route pages
│   ├── styles/             # Global styles
│   ├── utils/              # Utility functions
│   ├── content.config.ts   # Content collection schemas
│   └── site.config.ts      # Site configuration
├── tests/                  # Test files
├── astro.config.ts         # Astro configuration
├── package.json            # Dependencies and scripts
├── tsconfig.json           # TypeScript configuration
├── uno.config.ts           # UnoCSS configuration
└── vitest.config.ts        # Vitest configuration
```

## License

This documentation site is licensed under the Apache 2.0 License. See [LICENSE](LICENSE) for details.

## Support

- Documentation: [https://docs.narvana.dev](https://docs.narvana.dev)
- GitHub Issues: [https://github.com/narvanalabs/narvana-docs/issues](https://github.com/narvanalabs/narvana-docs/issues)
- Discussions: [https://github.com/narvanalabs/control-plane/discussions](https://github.com/narvanalabs/control-plane/discussions)
