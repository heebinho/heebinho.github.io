import * as fs from "node:fs";
import { DateTime } from "luxon";

const INTERNAL_TAGS = new Set([
  "all",
  "nav",
  "post",
  "posts",
  "front",
  "rss",
  "RSS",
  "profile",
  "education",
  "custom",
  "story",
]);

function normalizeTags(tags) {
  if (!tags) return [];
  return Array.isArray(tags) ? tags : [tags];
}

function cleanMarkdown(inputPath) {
  const raw = fs.readFileSync(inputPath, "utf8").replace(/\r\n/g, "\n");
  let content = raw.replace(/^---\n[\s\S]*?\n---\n*/, "");
  content = content.replace(/<img\b[^>]*\bsrc=(["'])data:image\/[^"']*\1[^>]*>/gi, (match) => {
    const altMatch = match.match(/\balt=(["'])(.*?)\1/i);
    const altText = altMatch ? altMatch[2].trim() : "";
    return altText ? `[Image: ${altText}]` : "[Embedded image omitted]";
  });
  content = content.replace(/data:image\/[a-zA-Z0-9.+-]+;base64,[A-Za-z0-9+/=\s]+/gi, "[embedded-image-omitted]");
  return content.replace(/\n{3,}/g, "\n\n").trim();
}

function toMarkdownUrl(url) {
  if (!url || url === "/") return "/index.md";
  return url.replace(/\/+$/, "") + ".md";
}

export default class FeedJson {
  data() {
    return {
      permalink: "/feed.json",
      eleventyExcludeFromCollections: true,
      layout: false,
    };
  }

  render({ site, contact, collections }) {
    const siteUrl = site.url.replace(/\/+$/, "");
    const posts = collections.publishedPosts || [];

    const feed = {
      version: "https://jsonfeed.org/version/1.1",
      title: site.name,
      home_page_url: `${siteUrl}/`,
      feed_url: `${siteUrl}/feed.json`,
      description: site.description,
      authors: [
        {
          name: contact.name,
          url: `${siteUrl}/about/`,
        },
      ],
      items: posts.map((post) => {
        const postUrl = `${siteUrl}${post.url}`;
        const publicTags = normalizeTags(post.data.tags).filter(
          (tag) => tag && !INTERNAL_TAGS.has(tag)
        );
        const item = {
          id: postUrl,
          url: postUrl,
          title: post.data.title,
          content_text: cleanMarkdown(post.inputPath),
          date_published: DateTime.fromJSDate(post.date, { zone: "utc" }).toISO({
            suppressMilliseconds: true,
          }),
          _agent: {
            markdown_url: `${siteUrl}${toMarkdownUrl(post.url)}`,
          },
        };
        if (post.data.description) {
          item.summary = post.data.description;
        }
        if (publicTags.length > 0) {
          item.tags = publicTags;
        }
        return item;
      }),
    };

    return JSON.stringify(feed, null, 2) + "\n";
  }
}
