# AGENTS.md

Guidance for coding agents working in the `renatoheeb.com` repository.

## Project Overview

Personal website and blog for **Renato Heeb** (`https://renatoheeb.com`), hosted on **GitHub Pages** (`gh-pages` branch) with a custom domain (`CNAME`).

- **Static Site Generator**: Eleventy v3 (`@11ty/eleventy` 3.2.x, requires Node >= 22.15 due to `@11ty/eleventy-plugin-rss` v4 and `@11ty/eleventy-img` v7) with Nunjucks templates and `markdown-it` (+ `markdown-it-anchor`, `highlight.js`)
- **Asset Bundler**: Webpack 5 (`webpack.config.js`) compiling `src/assets/scripts/main.js` and CSS into `_site/assets/`
- **Styling**: Tailwind CSS 3 (`tailwind.config.js`, `@tailwindcss/typography`) + custom stylesheets under `src/assets/css/styles/`
- **Images**: `@11ty/eleventy-img` transform plugin
- **Deployment**: GitHub Actions (`.github/workflows/build.yml`) runs `npm ci && npm run build` on pushes to `main` and publishes `_site/` to `gh-pages`

## Commands

| Command | Purpose |
| --- | --- |
| `npm run build` | Production build: cleans `_site/`, runs Webpack, then runs Eleventy (`ELEVENTY_ENV=production`) |
| `npm run build:webpack` | Build CSS/JS bundle into `_site/assets/` |
| `npm run build:eleventy` | Build Eleventy site into `_site/` |
| `npm run serve` | Clean `_site/` and run Webpack + Eleventy in watch mode with local dev server |
| `npm run clean` | Remove `_site/` |

Always run `npm run build` (not `build:eleventy` alone) when verifying changes, because CSS/JS bundling is separate from Eleventy.

## Directory Map

- `eleventy.config.js` — Plugins, filters, collections (`publishedPosts`, `publicTagList`), passthrough copies (`CNAME`, `.nojekyll`, `.well-known`), and `eleventy.after` hook for `/.well-known/agent-skills/index.json`
- `src/_data/` — Global data (`site.json`, `contact.json`)
- `src/_includes/` — Layouts and partials (`base.njk`, `post.njk`, `header.njk`, `footer.njk`, `posts-list.njk`, `postslist.njk`, `cv/`)
- `src/pages/` — Top-level pages (`about.njk`, `blog.njk`, `travel.njk`, `tags.njk`, `cv.njk`, `404.njk`)
- `src/blog/posts/` — Blog posts organized by topic (`tech/`, `travel/`, `outdoor/`, `diy/`, `social/`)
- `src/agent/` — Agent-readiness output templates (`robots.txt`, `sitemap.xml`, `llms.txt`, `llms-full.txt`, `feed.json`, `.md` mirrors, `/.well-known/api-catalog`, `/.well-known/agent-skills/read-renatoheeb/SKILL.md`)
- `src/feed.njk` — Atom feed (`/feed.xml`) of posts tagged `rss`
- `src/assets/` — Styles, scripts, images, videos, favicons, Font Awesome, Highlight.js
- `.well-known/` — Static well-known files (OpenPGP WKD under `.well-known/openpgpkey/`)
- `input/`, `profile/` — Legacy source/archive folders (not built by Eleventy)

## Content & Frontmatter Conventions

Published blog posts live under `src/blog/posts/` (inheriting `"tags": "posts"` from `src/blog/posts/posts.json`) and use:

```yaml
---
layout: post.njk
title: Post Title
date: 2026-08-14
description: Short summary
tags: ["tech", "rss"] # or "travel", "diy", "social", "front", etc.
---
```

### Inclusion Rules (`publishedPosts`)
A post is included in `collections.publishedPosts`, `sitemap.xml`, `llms.txt`, `llms-full.txt`, `feed.json`, and `.md` mirrors **only if** it has:
1. `title` in frontmatter
2. `layout` in frontmatter
3. `eleventyExcludeFromCollections !== true`
4. `draft !== true`

Legacy/draft files lacking frontmatter (`articles.markdown`, `tech/git.markdown`, `tech/links.md`) or marked `eleventyExcludeFromCollections: true` (`tech/ddev.md`, `tech/filemaker.md`, excluded Australia sub-posts) are intentionally omitted. Note that `outdoor/*.md` uses capitalized `Tags:` (ignored by Eleventy), so those posts appear in `publishedPosts` without tags.

## Agent-Readiness Architecture

| Endpoint | Source | Purpose |
| --- | --- | --- |
| `/robots.txt` | `src/agent/robots.njk` | `Content-Signal: search=yes, ai-input=yes, ai-train=no`, AI crawler policy, sitemap link |
| `/sitemap.xml` | `src/agent/sitemap.njk` | Public HTML URLs, published posts (`lastmod`), and public tag pages |
| `/llms.txt` | `src/agent/llms.njk` | Curated Markdown index following `llmstxt.org` |
| `/llms-full.txt` | `src/agent/llms-full.njk` | Single-file Markdown bundle of all published posts (base64 images stripped) |
| `/feed.json` | `src/agent/feed-json.11ty.js` | JSON Feed 1.1 of all published posts with cleaned Markdown text |
| `/feed.xml` | `src/feed.njk` | Existing Atom feed of `rss`-tagged posts |
| `/*.md`, `/blog/posts/**/*.md` | `src/agent/*-md.njk`, `src/agent/posts-markdown.njk` | Per-page Markdown mirrors referenced via `<link rel="alternate" type="text/markdown">` |
| `/.well-known/api-catalog` | `src/agent/well-known-api-catalog.11ty.js` | RFC 9727 Linkset catalog JSON |
| `/.well-known/agent-skills/read-renatoheeb/SKILL.md` | `src/agent/well-known-skill.njk` | Site-reading skill instructions for AI agents |
| `/.well-known/agent-skills/index.json` | `eleventy.after` in `eleventy.config.js` | Discovery index with auto-computed SHA-256 digest of `SKILL.md` |

### Key Implementation Rules
- **Base64 stripping**: Some posts (e.g., `outdoor/*.md`, `tech/cs-using.md`) contain large inline `data:image/...;base64,...` blobs. Always pass post source through `cleanPostMarkdown` (or the mirror helper in `feed-json.11ty.js`) so agent outputs remain compact.
- **Privacy**: Do **not** expose `contact.email` or `contact.mobile` in `llms.txt`, `llms-full.txt`, `.md` mirrors, `feed.json`, JSON-LD, or `/.well-known/*`. Public contact discovery uses social links and OpenPGP WKD (`/.well-known/openpgpkey/policy`). Keep `/about/` email behind the existing JS button.
- **`/cv/` exclusion**: `src/pages/cv.njk` is excluded from collections, disallowed in `robots.txt`, and marked `noindex, nofollow` because it still contains placeholder entries.
- **JSON-LD & HTML metadata**: Generated in `src/_includes/base.njk` using `buildJsonLd` in `eleventy.config.js`. Keep `<h1>` unique per page (`header.njk` renders `<h1>` only on `/`).
- **New `src/agent/` files**: Always set `eleventyExcludeFromCollections: true` and `layout: false`.

## GitHub Pages Notes & Optional Cloudflare Enhancement

GitHub Pages serves static files only, so it cannot dynamically negotiate HTTP headers on the same URL. All static agent-readiness assets work out of the box on GitHub Pages.

If you later front `renatoheeb.com` with **Cloudflare** (free tier proxy), you can optionally add:
- **Markdown content negotiation**: A Worker/Transform Rule that serves the corresponding `.md` mirror (with `Content-Type: text/markdown; charset=utf-8`) when a request sends `Accept: text/markdown`.
- **RFC 8288 `Link` headers**: Add response headers on `/` pointing to `</llms.txt>; rel="describedby"; type="text/plain"`, `</.well-known/api-catalog>; rel="api-catalog"`, and `</.well-known/agent-skills/index.json>; rel="describedby"`.
- **RFC 9727 `Content-Type` header**: Set `Content-Type: application/linkset+json; profile="https://www.rfc-editor.org/info/rfc9727"` on `/.well-known/api-catalog`.
