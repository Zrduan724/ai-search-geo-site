const fs = require("node:fs");
const path = require("node:path");

const root = __dirname;
const siteUrl = (process.env.SITE_URL || "https://example.com").replace(/\/$/, "");
const brandName = process.env.BRAND_NAME || "GEO Atlas";
const today = new Date().toISOString().slice(0, 10);

const staticPages = [
  { title: "Home", url: "/" },
  { title: "About", url: "/about" },
  { title: "Contact", url: "/contact" },
  { title: "FAQ", url: "/faq" },
  { title: "Glossary", url: "/glossary" }
];

function read(file) {
  return fs.readFileSync(path.join(root, file), "utf8");
}

function write(file, content) {
  const fullPath = path.join(root, file);
  fs.mkdirSync(path.dirname(fullPath), { recursive: true });
  fs.writeFileSync(fullPath, content, "utf8");
}

function escapeHtml(value = "") {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function parseFrontmatter(source) {
  const match = source.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n([\s\S]*)$/);
  if (!match) {
    throw new Error("Article is missing frontmatter.");
  }

  const data = {};
  for (const line of match[1].split(/\r?\n/)) {
    const item = line.match(/^([A-Za-z0-9_-]+):\s*(.*)$/);
    if (!item) continue;
    let value = item[2].trim();
    if ((value.startsWith('"') && value.endsWith('"')) || (value.startsWith("'") && value.endsWith("'"))) {
      value = value.slice(1, -1);
    }
    if (value === "true") value = true;
    if (value === "false") value = false;
    data[item[1]] = value;
  }

  return { data, body: match[2].trim() };
}

function slugify(text) {
  const ascii = text
    .toLowerCase()
    .replace(/<[^>]+>/g, "")
    .replace(/[^\p{Letter}\p{Number}]+/gu, "-")
    .replace(/^-+|-+$/g, "");
  return ascii || `section-${Math.random().toString(36).slice(2, 8)}`;
}

function inlineMarkdown(text) {
  return escapeHtml(text)
    .replace(/\*\*(.*?)\*\*/g, "<strong>$1</strong>")
    .replace(/\[(.*?)\]\((.*?)\)/g, '<a href="$2">$1</a>');
}

function markdownToHtml(markdown) {
  const lines = markdown.split(/\r?\n/);
  const html = [];
  const toc = [];
  let paragraph = [];
  let list = [];
  let table = [];
  let quote = [];

  function flushParagraph() {
    if (!paragraph.length) return;
    html.push(`<p>${inlineMarkdown(paragraph.join(" "))}</p>`);
    paragraph = [];
  }

  function flushList() {
    if (!list.length) return;
    html.push("<ul>");
    for (const item of list) html.push(`<li>${inlineMarkdown(item)}</li>`);
    html.push("</ul>");
    list = [];
  }

  function flushQuote() {
    if (!quote.length) return;
    html.push(`<div class="fact-box"><p>${inlineMarkdown(quote.join(" "))}</p></div>`);
    quote = [];
  }

  function flushTable() {
    if (!table.length) return;
    const rows = table
      .map((line) => line.trim().replace(/^\||\|$/g, "").split("|").map((cell) => cell.trim()))
      .filter((row) => !row.every((cell) => /^-+$/.test(cell.replaceAll(" ", ""))));
    if (!rows.length) {
      table = [];
      return;
    }
    html.push("<table>");
    rows.forEach((row, index) => {
      html.push(index === 0 ? "<thead><tr>" : index === 1 ? "<tbody><tr>" : "<tr>");
      for (const cell of row) html.push(index === 0 ? `<th>${inlineMarkdown(cell)}</th>` : `<td>${inlineMarkdown(cell)}</td>`);
      html.push(index === 0 ? "</tr></thead>" : "</tr>");
    });
    html.push("</tbody></table>");
    table = [];
  }

  function flushAll() {
    flushParagraph();
    flushList();
    flushQuote();
    flushTable();
  }

  for (const line of lines) {
    if (!line.trim()) {
      flushAll();
      continue;
    }

    if (line.startsWith("|")) {
      flushParagraph();
      flushList();
      flushQuote();
      table.push(line);
      continue;
    }

    if (line.startsWith("> ")) {
      flushParagraph();
      flushList();
      flushTable();
      quote.push(line.slice(2).trim());
      continue;
    }

    const heading = line.match(/^(#{2,3})\s+(.+)$/);
    if (heading) {
      flushAll();
      const level = heading[1].length;
      const text = heading[2].trim();
      const id = slugify(text);
      if (level === 2) toc.push({ id, text });
      html.push(`<h${level} id="${id}">${inlineMarkdown(text)}</h${level}>`);
      continue;
    }

    const bullet = line.match(/^-\s+(.+)$/);
    if (bullet) {
      flushParagraph();
      flushQuote();
      flushTable();
      list.push(bullet[1].trim());
      continue;
    }

    paragraph.push(line.trim());
  }

  flushAll();
  return { html: html.join("\n"), toc };
}

function pageShell({ title, description, canonical, body, relativePrefix = "", jsonLd }) {
  const nav = `
    <header class="site-header">
      <nav class="nav" aria-label="主导航">
        <a class="brand" href="${relativePrefix}index.html"><span class="brand-mark">G</span><span>${escapeHtml(brandName)}</span></a>
        <div class="nav-links">
          <a href="${relativePrefix}index.html">首页</a>
          <a href="${relativePrefix}guides/what-is-geo.html">指南</a>
          <a href="${relativePrefix}compare/geo-vs-seo.html">对比</a>
          <a href="${relativePrefix}glossary/index.html">术语表</a>
          <a href="${relativePrefix}faq.html">FAQ</a>
          <a href="${relativePrefix}contact.html" class="button">联系</a>
        </div>
      </nav>
    </header>`;

  return `<!doctype html>
<html lang="zh-Hans">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>${escapeHtml(title)}</title>
    <meta name="description" content="${escapeHtml(description)}">
    <link rel="canonical" href="${canonical}">
    <link rel="stylesheet" href="${relativePrefix}styles.css">
    ${jsonLd ? `<script type="application/ld+json">\n${JSON.stringify(jsonLd, null, 6)}\n    </script>` : ""}
  </head>
  <body>
${nav}
${body}
    <footer class="site-footer"><div class="container"><a href="${relativePrefix}index.html">返回首页</a></div></footer>
    <script src="${relativePrefix}app.js"></script>
  </body>
</html>
`;
}

function outputPathFromSlug(slug) {
  return `${slug.replace(/^\//, "")}.html`;
}

function articlePage(article) {
  const relativePrefix = article.data.slug.split("/").filter(Boolean).length > 1 ? "../" : "";
  const canonical = `${siteUrl}${article.data.slug}`;
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: article.data.title,
    description: article.data.description,
    datePublished: article.data.publishedAt,
    dateModified: article.data.updatedAt,
    author: {
      "@type": "Organization",
      name: article.data.author || brandName
    },
    mainEntityOfPage: canonical
  };

  const toc = article.toc.length
    ? `<aside class="toc" aria-label="目录">
          <strong>目录</strong>
          ${article.toc.map((item) => `<a href="#${item.id}">${escapeHtml(item.text)}</a>`).join("\n          ")}
        </aside>`
    : "";

  const body = `
    <main class="page">
      <div class="container page-layout">
        <article class="prose">
          <p class="eyebrow">${escapeHtml(article.data.category || "Article")}</p>
          <h1>${escapeHtml(article.data.title)}</h1>
          <p class="lead">${escapeHtml(article.summary)}</p>
          ${article.html}
          <p><small>发布：${escapeHtml(article.data.publishedAt)} · 更新：${escapeHtml(article.data.updatedAt)} · 作者：${escapeHtml(article.data.author || brandName)}</small></p>
        </article>
        ${toc}
      </div>
    </main>`;

  return pageShell({
    title: `${article.data.title} | ${brandName}`,
    description: article.data.description,
    canonical,
    relativePrefix,
    jsonLd,
    body
  });
}

function loadArticles() {
  const dir = path.join(root, "content", "articles");
  return fs.readdirSync(dir)
    .filter((file) => file.endsWith(".md"))
    .map((file) => {
      const { data, body } = parseFrontmatter(fs.readFileSync(path.join(dir, file), "utf8"));
      for (const field of ["title", "description", "slug", "publishedAt", "updatedAt"]) {
        if (!data[field]) throw new Error(`${file} is missing ${field}.`);
      }
      const rendered = markdownToHtml(body);
      const summary = body
        .split(/\r?\n/)
        .find((line) => line.trim() && !line.startsWith("#") && !line.startsWith(">") && !line.startsWith("|"))
        ?.replace(/^-\s+/, "")
        .trim() || data.description;

      return { source: file, data, body, html: rendered.html, toc: rendered.toc, summary };
    })
    .sort((a, b) => String(b.data.updatedAt).localeCompare(String(a.data.updatedAt)));
}

function updateIndex(articles) {
  const featured = articles.filter((article) => article.data.featured !== false);
  const list = featured.map((article) => {
    const href = `${article.data.slug.replace(/^\//, "")}.html`;
    return `            <a href="${href}">
              <strong>${escapeHtml(article.data.title)}</strong>
              <span>${escapeHtml(article.data.description)}</span>
            </a>`;
  }).join("\n");

  const source = read("index.html");
  const updated = source.replace(
    /<!-- ARTICLE_LIST_START -->[\s\S]*?<!-- ARTICLE_LIST_END -->/,
    `<!-- ARTICLE_LIST_START -->\n${list}\n            <!-- ARTICLE_LIST_END -->`
  );
  write("index.html", updated);
}

function buildSitemap(articles) {
  const pages = [
    ...staticPages,
    ...articles.map((article) => ({ title: article.data.title, url: article.data.slug, lastmod: article.data.updatedAt }))
  ];

  const urls = pages.map((page) => `  <url>
    <loc>${siteUrl}${page.url}</loc>
    <lastmod>${page.lastmod || today}</lastmod>
  </url>`).join("\n");

  write("sitemap.xml", `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls}
</urlset>
`);
}

function buildLlms(articles) {
  const groups = new Map();
  for (const article of articles) {
    const category = article.data.category || "Articles";
    if (!groups.has(category)) groups.set(category, []);
    groups.get(category).push(article);
  }

  const sections = [...groups.entries()].map(([category, items]) => {
    const links = items.map((article) => `- [${article.data.title}](${siteUrl}${article.data.slug}): ${article.data.description}`).join("\n");
    return `## ${category}\n\n${links}`;
  }).join("\n\n");

  write("llms.txt", `# ${brandName}

> Official resources for ${brandName}, a Generative Engine Optimization content website.

## Core Pages

- [Home](${siteUrl}/)
- [About](${siteUrl}/about)
- [FAQ](${siteUrl}/faq)
- [Glossary](${siteUrl}/glossary)

${sections}

## Content Notes

- Replace example.com with the production domain before deployment.
- Articles are generated from Markdown files in content/articles.
- Review all business and industry content before indexing.
`);
}

function main() {
  const articles = loadArticles();
  for (const article of articles) {
    write(outputPathFromSlug(article.data.slug), articlePage(article));
  }
  updateIndex(articles);
  buildSitemap(articles);
  buildLlms(articles);
  console.log(`Built ${articles.length} articles for ${siteUrl}`);
}

main();
