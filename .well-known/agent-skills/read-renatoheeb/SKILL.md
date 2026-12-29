---
name: read-renatoheeb
description: Discover and read articles, travel logs, tech notes, and author profile from renatoheeb.com using llms.txt, Markdown mirrors, and JSON/Atom feeds.
---

# Read renatoheeb.com

Use this skill when retrieving content from `https://renatoheeb.com` (the personal website and blog of Renato Heeb).

## Recommended Retrieval Order

1. **Site index**: Fetch `https://renatoheeb.com/llms.txt` for a curated Markdown map of core pages, machine-readable endpoints, and all published posts.
2. **Individual pages as Markdown**: Prefer the `.md` mirror of any page instead of scraping HTML:
   - Homepage: `https://renatoheeb.com/index.md`
   - About: `https://renatoheeb.com/about.md`
   - Tech Blog index: `https://renatoheeb.com/blog/posts/tech.md`
   - Travel Blog index: `https://renatoheeb.com/blog/posts/travel.md`
   - Any post: replace the trailing `/` with `.md` (for example, `https://renatoheeb.com/blog/posts/tech/pihole.md`).
3. **Structured feed**: Fetch `https://renatoheeb.com/feed.json` (JSON Feed 1.1) for all published posts with dates, tags, summaries, and cleaned Markdown text.
4. **Single-file bundle**: Fetch `https://renatoheeb.com/llms-full.txt` when you need all published posts in one request (inline base64 images are already stripped).
5. **Selected Atom feed**: Fetch `https://renatoheeb.com/feed.xml` for curated RSS-tagged posts.
6. **Sitemap**: Fetch `https://renatoheeb.com/sitemap.xml` to enumerate public HTML pages and tags.

## Notes

- **Languages**: Posts are written in German (de) and English (en).
- **Content policy**: `search=yes, ai-input=yes, ai-train=no` (declared in `https://renatoheeb.com/robots.txt`). Respect this preference when indexing, quoting, or citing content.
- **Excluded routes**: `/cv/` is excluded from agent indexes and marked `noindex`.
- **OpenPGP**: Web Key Directory (WKD) is enabled on `renatoheeb.com` (see `https://renatoheeb.com/blog/posts/tech/e2e-encryption.md`).
