export default class ApiCatalog {
  data() {
    return {
      permalink: "/.well-known/api-catalog",
      eleventyAllowMissingExtension: true,
      eleventyExcludeFromCollections: true,
      layout: false,
    };
  }

  render({ site }) {
    const siteUrl = site.url.replace(/\/+$/, "");

    const catalog = {
      linkset: [
        {
          anchor: `${siteUrl}/feed.json`,
          "service-desc": [
            {
              href: "https://jsonfeed.org/version/1.1",
              type: "text/html",
              title: "JSON Feed 1.1 Specification",
            },
          ],
          "service-doc": [
            {
              href: `${siteUrl}/llms.txt`,
              type: "text/plain",
              title: "LLMs.txt Site Guide",
            },
          ],
          describedby: [
            {
              href: `${siteUrl}/sitemap.xml`,
              type: "application/xml",
              title: "XML Sitemap",
            },
          ],
        },
        {
          anchor: `${siteUrl}/feed.xml`,
          "service-desc": [
            {
              href: "https://www.rfc-editor.org/rfc/rfc4287",
              type: "text/html",
              title: "Atom Syndication Format (RFC 4287)",
            },
          ],
          "service-doc": [
            {
              href: `${siteUrl}/llms.txt`,
              type: "text/plain",
              title: "LLMs.txt Site Guide",
            },
          ],
        },
        {
          anchor: `${siteUrl}/llms.txt`,
          describedby: [
            {
              href: `${siteUrl}/llms-full.txt`,
              type: "text/plain",
              title: "Full Markdown Content Bundle",
            },
            {
              href: `${siteUrl}/.well-known/agent-skills/index.json`,
              type: "application/json",
              title: "Agent Skills Index",
            },
          ],
        },
      ],
    };

    return JSON.stringify(catalog, null, 2) + "\n";
  }
}
