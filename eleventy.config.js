import { DateTime } from "luxon";

import navigationPlugin from "@11ty/eleventy-navigation";
import { rssPlugin as pluginRss } from "@11ty/eleventy-plugin-rss";
import tocPlugin from "eleventy-plugin-toc";

import markdownIt from "markdown-it";
import markdownItAnchor from "markdown-it-anchor";

import hljs from "highlight.js";

import svgSprite from "eleventy-plugin-svg-sprite";
import mime from 'mime/lite';
import * as crypto from 'node:crypto';
import * as fs from 'node:fs';
import * as path from 'node:path';
import { eleventyImageTransformPlugin } from "@11ty/eleventy-img";

const INTERNAL_TAGS = new Set([
  'all',
  'nav',
  'post',
  'posts',
  'front',
  'rss',
  'RSS',
  'profile',
  'education',
  'custom',
  'story',
]);

function isPublicTag(tag) {
  return Boolean(tag) && !INTERNAL_TAGS.has(tag);
}

function normalizeTags(tags) {
  if (!tags) return [];
  return Array.isArray(tags) ? tags : [tags];
}

function isPublishedPost(item) {
  return Boolean(
    item &&
    item.data &&
    item.data.title &&
    item.data.layout &&
    item.data.eleventyExcludeFromCollections !== true &&
    item.data.draft !== true
  );
}

function stripFrontmatterAndBase64(raw) {
  let content = raw.replace(/\r\n/g, '\n');
  content = content.replace(/^---\n[\s\S]*?\n---\n*/, '');
  content = content.replace(/<img\b[^>]*\bsrc=(["'])data:image\/[^"']*\1[^>]*>/gi, (match) => {
    const altMatch = match.match(/\balt=(["'])(.*?)\1/i);
    const altText = altMatch ? altMatch[2].trim() : '';
    return altText ? `[Image: ${altText}]` : '[Embedded image omitted]';
  });
  content = content.replace(/data:image\/[a-zA-Z0-9.+-]+;base64,[A-Za-z0-9+/=\s]+/gi, '[embedded-image-omitted]');
  content = content.replace(/\n{3,}/g, '\n\n');
  return content.trim();
}

function toMarkdownUrl(url) {
  if (!url || url === '/') return '/index.md';
  return url.replace(/\/+$/, '') + '.md';
}

function hasMarkdownMirror(url, layout, eleventyExcludeFromCollections) {
  if (!url) return false;
  if (url === '/' || url === '/about/' || url === '/blog/posts/tech/' || url === '/blog/posts/travel/') {
    return true;
  }
  return Boolean(
    layout === 'post.njk' &&
    eleventyExcludeFromCollections !== true &&
    url.startsWith('/blog/posts/')
  );
}

function safeJsonForScript(value) {
  return JSON.stringify(value, null, 2).replace(/<\//g, '<\\/');
}


//callback function
export default function(eleventyConfig) {
  
  eleventyConfig.addPlugin(navigationPlugin);
  eleventyConfig.addPlugin(pluginRss);
  eleventyConfig.addPlugin(tocPlugin, { tags: ["h2", "h3"] });
  //render collection  -> {% svgsprite %}
  //render svg         -> {% svg "github", "custom-class" %}
  eleventyConfig.addPlugin(svgSprite, {
    path: "./src/assets/svg",
  });
  eleventyConfig.addPlugin(eleventyImageTransformPlugin);
  eleventyConfig.ignores.add("src/assets/highlight/README.md");

  eleventyConfig.addPassthroughCopy({ "src/assets/img": "/img" });
  eleventyConfig.addPassthroughCopy({ "src/assets/videos": "assets/videos" });
  eleventyConfig.addPassthroughCopy("src/assets/favicon");
  eleventyConfig.addPassthroughCopy("src/assets/css/*");
  eleventyConfig.addPassthroughCopy("src/assets/highlight");
  eleventyConfig.addPassthroughCopy("src/assets/fontawesome");
  eleventyConfig.addPassthroughCopy('CNAME');
  eleventyConfig.addPassthroughCopy('.nojekyll');
  eleventyConfig.addPassthroughCopy('.well-known');




  // Customize Markdown library and settings:
  let markdownLibrary = markdownIt({
    html:         true,        // Enable HTML tags in source
    xhtmlOut:     false,        // Use '/' to close single tags (<br />).
                                // This is only for full CommonMark compatibility.
    breaks:       false,        // Convert '\n' in paragraphs into <br>
    langPrefix:   'language-',  // CSS language prefix for fenced blocks. Can be
                                // useful for external highlighters.
    linkify:      false,        // Autoconvert URL-like text to links
  
    // Enable some language-neutral replacement + quotes beautification
    // For the full list of replacements, see https://github.com/markdown-it/markdown-it/blob/master/lib/rules_core/replacements.js
    typographer:  false,
  
    // Double + single quotes replacement pairs, when typographer enabled,
    // and smartquotes on. Could be either a String or an Array.
    //
    // For example, you can use '«»„“' for Russian, '„“‚‘' for German,
    // and ['«\xA0', '\xA0»', '‹\xA0', '\xA0›'] for French (including nbsp).
    quotes: '“”‘’',
  
    // Highlighter function. Should return escaped HTML,
    // or '' if the source string is not changed and should be escaped externally.
    // If result starts with <pre... internal wrapper is skipped.
    highlight: function (str, lang) {
      if (lang && hljs.getLanguage(lang)) {
        try {
          return hljs.highlight(str, { language: lang }).value;
        } catch (__) {}
      }
  
      return ''; // use external default escaping
    }
  }).use(markdownItAnchor, {
    // permalink: markdownItAnchor.permalink.headerLink(),
    // level: [1, 2, 3, 4],
    // slugify: eleventyConfig.getFilter("slugify")
  });

  eleventyConfig.setLibrary("md", markdownLibrary);



  // https://html.spec.whatwg.org/multipage/common-microsyntaxes.html#valid-date-string
    eleventyConfig.addFilter('htmlDateString', (dateObj) => {
      return DateTime.fromJSDate(dateObj, {
        zone: 'utc'
      }).toFormat('yyyy-MM-dd');
    });

    eleventyConfig.addFilter("readableDate", dateObj => {
    return DateTime.fromJSDate(dateObj, {
      zone: 'utc'
    }).toFormat("d MMMM yyyy");
    });

    eleventyConfig.addGlobalData("year", (dateObj) => {
      if(dateObj === null || dateObj === undefined){
        return new Date().getFullYear();
      }else{
        return dateObj.toFormat('yyyy');
      }
      
    });

    eleventyConfig.addFilter('excerpt', (post) => {
      if (!post) return '';
      let content = post.replace(/(<([^>]+)>)/gi, ' ');
      content = content.replace(/\bIntro\b/g, '').replace(/\s+/g, ' ').trim();
      if (content.length <= 200) return content;
      const cut = content.lastIndexOf(' ', 200);
      return content.slice(0, cut > 0 ? cut : 200) + '...';
    });

    eleventyConfig.addCollection('publishedPosts', function (collectionApi) {
      return collectionApi
        .getFilteredByTag('posts')
        .filter(isPublishedPost)
        .sort((a, b) => b.date - a.date);
    });

    eleventyConfig.addCollection('publicTagList', function (collectionApi) {
      let tagSet = new Set();
      collectionApi
        .getFilteredByTag('posts')
        .filter(isPublishedPost)
        .forEach(function (item) {
          for (const tag of normalizeTags(item.data.tags)) {
            if (isPublicTag(tag)) {
              tagSet.add(tag);
            }
          }
        });
      return [...tagSet].sort((a, b) => a.localeCompare(b));
    });

    eleventyConfig.addFilter('publicTags', (tags) => {
      return normalizeTags(tags).filter(isPublicTag);
    });

    eleventyConfig.addFilter('markdownUrl', toMarkdownUrl);

    eleventyConfig.addFilter('hasMarkdownMirror', hasMarkdownMirror);

    eleventyConfig.addFilter('cleanPostMarkdown', (post) => {
      if (!post || !post.inputPath) return '';
      const raw = fs.readFileSync(post.inputPath, 'utf8');
      return stripFrontmatterAndBase64(raw);
    });

    eleventyConfig.addFilter('jsonStringify', (value) => {
      return safeJsonForScript(value);
    });

    eleventyConfig.addFilter('buildJsonLd', ({ site, contact, page, title, description, date, tags, layout, eleventyExcludeFromCollections }) => {
      const siteUrl = (site && site.url) ? site.url.replace(/\/+$/, '') : '';
      const personId = `${siteUrl}/#person`;
      const websiteId = `${siteUrl}/#website`;
      const pageUrl = `${siteUrl}${page && page.url ? page.url : '/'}`;
      const sameAs = (contact && Array.isArray(contact.socialLinks))
        ? contact.socialLinks.filter((item) => item.name !== 'goodreads' && item.url).map((item) => item.url)
        : [];

      const graph = [
        {
          "@type": "Person",
          "@id": personId,
          "name": contact.name,
          "url": `${siteUrl}/about/`,
          "jobTitle": contact.occupation,
          "sameAs": sameAs
        },
        {
          "@type": "WebSite",
          "@id": websiteId,
          "url": `${siteUrl}/`,
          "name": site.name,
          "description": site.description,
          "author": { "@id": personId }
        }
      ];

      if (layout === 'post.njk' && eleventyExcludeFromCollections !== true && title) {
        const keywords = normalizeTags(tags).filter(isPublicTag);
        const postNode = {
          "@type": "BlogPosting",
          "@id": `${pageUrl}#article`,
          "headline": title,
          "description": description || site.description,
          "datePublished": date
            ? DateTime.fromJSDate(new Date(date), { zone: 'utc' }).toFormat('yyyy-MM-dd')
            : undefined,
          "url": pageUrl,
          "mainEntityOfPage": pageUrl,
          "author": { "@id": personId },
          "isPartOf": { "@id": websiteId }
        };
        if (keywords.length > 0) {
          postNode.keywords = keywords;
        }
        graph.push(postNode);
      } else if (page && page.url === '/about/') {
        graph.push({
          "@type": "ProfilePage",
          "@id": `${pageUrl}#profile`,
          "url": pageUrl,
          "name": title || 'About',
          "mainEntity": { "@id": personId }
        });
      } else if (page && (page.url === '/blog/posts/tech/' || page.url === '/blog/posts/travel/')) {
        graph.push({
          "@type": "CollectionPage",
          "@id": `${pageUrl}#collection`,
          "url": pageUrl,
          "name": title,
          "description": description || site.description,
          "isPartOf": { "@id": websiteId }
        });
      }

      return safeJsonForScript({
        "@context": "https://schema.org",
        "@graph": graph
      });
    });

    eleventyConfig.on('eleventy.after', ({ dir }) => {
      const outputDir = dir.output || '_site';
      const skillRelUrl = '/.well-known/agent-skills/read-renatoheeb/SKILL.md';
      const skillPath = path.join(outputDir, '.well-known', 'agent-skills', 'read-renatoheeb', 'SKILL.md');
      if (!fs.existsSync(skillPath)) return;

      const skillBuf = fs.readFileSync(skillPath);
      const digest = `sha256:${crypto.createHash('sha256').update(skillBuf).digest('hex')}`;
      const indexObj = {
        "$schema": "https://schemas.agentskills.io/discovery/0.2.0/schema.json",
        "skills": [
          {
            "name": "read-renatoheeb",
            "type": "skill-md",
            "description": "Discover and read articles, travel logs, tech notes, and author profile from renatoheeb.com using llms.txt, Markdown mirrors, and JSON/Atom feeds.",
            "url": skillRelUrl,
            "digest": digest
          }
        ]
      };

      const indexPath = path.join(outputDir, '.well-known', 'agent-skills', 'index.json');
      fs.mkdirSync(path.dirname(indexPath), { recursive: true });
      fs.writeFileSync(indexPath, JSON.stringify(indexObj, null, 2) + '\n', 'utf8');
    });

    eleventyConfig.addCollection('tagList', function (collection) {
      let tagSet = new Set();
      collection.getAll().forEach(function (item) {
        if ('tags' in item.data) {
          let tags = item.data.tags;
  
          tags = tags.filter(function (item) {
            switch (item) {
              case 'all':
              case 'nav':
              case 'post':
              case 'posts':
                return false;
            }
  
            return true;
          });
  
          for (const tag of tags) {
            tagSet.add(tag);
          }
        }
      });
  
      return [...tagSet];
    });

    eleventyConfig.addFilter('base64', (file) => {
      const filepath = `src/${file}`;
      const mimeType = mime.getType(file);
      const buffer = Buffer.from(fs.readFileSync(filepath));
      return `data:${mimeType};base64,${buffer.toString('base64')}`;
    });
    
    

  return {
    dir: { input: 'src', output: '_site' }
  }
};
