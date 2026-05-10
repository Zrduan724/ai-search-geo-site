const http = require("node:http");
const fs = require("node:fs");
const path = require("node:path");
const crypto = require("node:crypto");
const { execFileSync } = require("node:child_process");

const root = __dirname;
const port = Number(process.env.PORT || 4173);
const host = process.env.HOST || "127.0.0.1";
const adminPassword = process.env.ADMIN_PASSWORD || (host === "127.0.0.1" ? "local-admin" : "");
const sessionSecret = process.env.SESSION_SECRET || crypto.randomBytes(32).toString("hex");
const sessions = new Map();

const types = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".txt": "text/plain; charset=utf-8",
  ".xml": "application/xml; charset=utf-8",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp",
  ".svg": "image/svg+xml"
};

function escapeHtml(value = "") {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function parseCookies(header = "") {
  return Object.fromEntries(header.split(";").map((part) => {
    const index = part.indexOf("=");
    if (index === -1) return ["", ""];
    return [part.slice(0, index).trim(), decodeURIComponent(part.slice(index + 1).trim())];
  }).filter(([key]) => key));
}

function sign(value) {
  return crypto.createHmac("sha256", sessionSecret).update(value).digest("base64url");
}

function makeSession() {
  const id = crypto.randomBytes(24).toString("base64url");
  sessions.set(id, { createdAt: Date.now() });
  return `${id}.${sign(id)}`;
}

function getSession(request) {
  const token = parseCookies(request.headers.cookie).geo_admin_session;
  if (!token) return null;
  const [id, signature] = token.split(".");
  if (!id || !signature || sign(id) !== signature) return null;
  return sessions.get(id) ? id : null;
}

function redirect(response, location, headers = {}) {
  response.writeHead(303, { location, ...headers });
  response.end();
}

function send(response, status, body, type = "text/html; charset=utf-8", headers = {}) {
  response.writeHead(status, { "content-type": type, "cache-control": "no-store", ...headers });
  response.end(body);
}

function readBody(request, limit = 1_500_000) {
  return new Promise((resolve, reject) => {
    let body = "";
    request.setEncoding("utf8");
    request.on("data", (chunk) => {
      body += chunk;
      if (body.length > limit) {
        reject(new Error("Request body too large."));
        request.destroy();
      }
    });
    request.on("end", () => resolve(body));
    request.on("error", reject);
  });
}

function formData(body) {
  const params = new URLSearchParams(body);
  return Object.fromEntries(params.entries());
}

function adminLayout(title, body) {
  return `<!doctype html>
<html lang="zh-Hans">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>${escapeHtml(title)} | GEO Admin</title>
    <style>
      :root { --ink:#172026; --muted:#5f6b73; --line:#d9e2e7; --paper:#f7faf8; --surface:#fff; --teal:#0d7b75; --danger:#b64034; font-family: Inter, ui-sans-serif, system-ui, "Segoe UI", sans-serif; }
      * { box-sizing: border-box; }
      body { margin: 0; color: var(--ink); background: var(--paper); line-height: 1.55; }
      a { color: #075d5a; }
      header { border-bottom: 1px solid var(--line); background: var(--surface); }
      nav { width: min(1160px, calc(100% - 32px)); min-height: 64px; margin: 0 auto; display: flex; align-items: center; justify-content: space-between; gap: 16px; }
      nav div { display: flex; gap: 14px; flex-wrap: wrap; }
      main { width: min(1160px, calc(100% - 32px)); margin: 0 auto; padding: 34px 0 56px; }
      h1 { margin: 0 0 18px; font-size: 34px; line-height: 1.15; }
      h2 { margin-top: 32px; }
      .card { border: 1px solid var(--line); border-radius: 8px; background: var(--surface); padding: 20px; margin: 16px 0; }
      .grid { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 14px; }
      .button, button { display: inline-flex; align-items: center; justify-content: center; min-height: 40px; padding: 9px 14px; border-radius: 8px; border: 1px solid var(--ink); background: var(--ink); color: #fff; font: inherit; font-weight: 700; text-decoration: none; cursor: pointer; }
      .button.secondary, button.secondary { background: transparent; color: var(--ink); border-color: var(--line); }
      .button.danger, button.danger { background: var(--danger); border-color: var(--danger); }
      input, textarea, select { width: 100%; border: 1px solid var(--line); border-radius: 8px; padding: 10px 12px; font: inherit; background: #fff; }
      textarea { min-height: 420px; font-family: ui-monospace, SFMono-Regular, Consolas, monospace; line-height: 1.5; }
      label { display: block; margin: 13px 0 6px; font-weight: 700; }
      table { width: 100%; border-collapse: collapse; background: var(--surface); border-radius: 8px; overflow: hidden; }
      th, td { border: 1px solid var(--line); padding: 10px; text-align: left; vertical-align: top; }
      th { background: #eef4f2; }
      code { font-family: ui-monospace, SFMono-Regular, Consolas, monospace; }
      .muted { color: var(--muted); }
      .row { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 14px; }
      @media (max-width: 820px) { .grid, .row { grid-template-columns: 1fr; } nav { align-items: flex-start; flex-direction: column; padding: 12px 0; } }
    </style>
  </head>
  <body>
    <header>
      <nav>
        <strong>GEO Admin</strong>
        <div>
          <a href="/admin">概览</a>
          <a href="/admin/articles">文章</a>
          <a href="/admin/logs">日志</a>
          <a href="/" target="_blank">打开网站</a>
          <a href="/admin/logout">退出</a>
        </div>
      </nav>
    </header>
    <main>${body}</main>
  </body>
</html>`;
}

function loginPage(error = "") {
  const setup = adminPassword ? "" : `<div class="card"><strong>后台未启用</strong><p>请设置 <code>ADMIN_PASSWORD</code> 环境变量后重启服务。</p></div>`;
  return adminLayout("登录", `
    <h1>后台登录</h1>
    ${setup}
    ${error ? `<p class="muted">${escapeHtml(error)}</p>` : ""}
    <form method="post" action="/admin/login" class="card">
      <label for="password">密码</label>
      <input id="password" name="password" type="password" autocomplete="current-password" required>
      <p class="muted">本地默认密码是 <code>local-admin</code>。生产部署必须设置强密码。</p>
      <button type="submit">登录</button>
    </form>`);
}

function safeArticleSource(source) {
  if (!source || source.includes("..") || source.includes("/") || source.includes("\\")) return "";
  if (!source.endsWith(".md")) return "";
  return source;
}

function articleFileFromSlug(slug) {
  return `${slug.replace(/^\//, "").replace(/[^A-Za-z0-9_-]+/g, "-").replace(/^-+|-+$/g, "") || "article"}.md`;
}

function parseFrontmatter(source) {
  const match = source.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n([\s\S]*)$/);
  if (!match) return { data: {}, body: source };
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

function articleMarkdown(data, body) {
  const featured = data.featured === "on" || data.featured === true;
  return `---
title: "${String(data.title || "").replaceAll('"', '\\"')}"
description: "${String(data.description || "").replaceAll('"', '\\"')}"
slug: "${data.slug || ""}"
category: "${String(data.category || "指南").replaceAll('"', '\\"')}"
publishedAt: "${data.publishedAt || new Date().toISOString().slice(0, 10)}"
updatedAt: "${data.updatedAt || new Date().toISOString().slice(0, 10)}"
author: "${String(data.author || "GEO Atlas").replaceAll('"', '\\"')}"
featured: ${featured}
---

${body || ""}
`;
}

function listArticles() {
  const dir = path.join(root, "content", "articles");
  fs.mkdirSync(dir, { recursive: true });
  return fs.readdirSync(dir)
    .filter((file) => file.endsWith(".md"))
    .map((source) => {
      const parsed = parseFrontmatter(fs.readFileSync(path.join(dir, source), "utf8"));
      return { source, ...parsed };
    })
    .sort((a, b) => String(b.data.updatedAt || "").localeCompare(String(a.data.updatedAt || "")));
}

function rebuildSite() {
  execFileSync(process.execPath, [path.join(root, "build.js")], {
    cwd: root,
    env: process.env,
    stdio: "pipe"
  });
}

function logRequest(request, statusCode, startedAt) {
  const now = new Date();
  const entry = {
    time: now.toISOString(),
    method: request.method,
    path: new URL(request.url, `http://${request.headers.host || "localhost"}`).pathname,
    status: statusCode,
    userAgent: request.headers["user-agent"] || "",
    referrer: request.headers.referer || "",
    ip: request.socket.remoteAddress || "",
    durationMs: Date.now() - startedAt
  };
  const dir = path.join(root, "logs");
  fs.mkdirSync(dir, { recursive: true });
  fs.appendFile(path.join(dir, `access-${now.toISOString().slice(0, 10)}.jsonl`), `${JSON.stringify(entry)}\n`, () => {});
}

function readRecentLogs(limit = 200) {
  const dir = path.join(root, "logs");
  if (!fs.existsSync(dir)) return [];
  return fs.readdirSync(dir)
    .filter((file) => file.startsWith("access-") && file.endsWith(".jsonl"))
    .sort()
    .slice(-7)
    .flatMap((file) => fs.readFileSync(path.join(dir, file), "utf8").trim().split(/\r?\n/).filter(Boolean))
    .slice(-limit)
    .map((line) => {
      try {
        return JSON.parse(line);
      } catch {
        return null;
      }
    })
    .filter(Boolean)
    .reverse();
}

function resolvePath(urlPath) {
  const cleanPath = decodeURIComponent(urlPath.split("?")[0]);
  const candidates = [];

  if (cleanPath === "/") {
    candidates.push("index.html");
  } else {
    candidates.push(cleanPath.slice(1));
    candidates.push(`${cleanPath.slice(1)}.html`);
    candidates.push(path.join(cleanPath.slice(1), "index.html"));
  }

  for (const candidate of candidates) {
    const fullPath = path.resolve(root, candidate);
    if (!fullPath.startsWith(root)) continue;
    if (fs.existsSync(fullPath) && fs.statSync(fullPath).isFile()) return fullPath;
  }
  return null;
}

function adminHome() {
  const logs = readRecentLogs(500);
  const articles = listArticles();
  const botHits = logs.filter((log) => /bot|crawler|spider|OAI-SearchBot|PerplexityBot|ClaudeBot|GPTBot/i.test(log.userAgent)).length;
  const paths = new Map();
  for (const log of logs) paths.set(log.path, (paths.get(log.path) || 0) + 1);
  const topPaths = [...paths.entries()].sort((a, b) => b[1] - a[1]).slice(0, 8);

  return adminLayout("概览", `
    <h1>后台概览</h1>
    <div class="grid">
      <div class="card"><strong>${articles.length}</strong><p class="muted">文章数量</p></div>
      <div class="card"><strong>${logs.length}</strong><p class="muted">最近访问日志</p></div>
      <div class="card"><strong>${botHits}</strong><p class="muted">疑似 crawler 访问</p></div>
    </div>
    <div class="card">
      <h2>热门路径</h2>
      <table><thead><tr><th>路径</th><th>访问</th></tr></thead><tbody>
        ${topPaths.map(([itemPath, count]) => `<tr><td><code>${escapeHtml(itemPath)}</code></td><td>${count}</td></tr>`).join("") || "<tr><td colspan=\"2\">暂无日志</td></tr>"}
      </tbody></table>
    </div>`);
}

function articlesPage() {
  const rows = listArticles().map((article) => `
    <tr>
      <td><strong>${escapeHtml(article.data.title || article.source)}</strong><br><span class="muted">${escapeHtml(article.data.description || "")}</span></td>
      <td><code>${escapeHtml(article.data.slug || "")}</code></td>
      <td>${escapeHtml(article.data.updatedAt || "")}</td>
      <td><a class="button secondary" href="/admin/articles/edit?source=${encodeURIComponent(article.source)}">编辑</a></td>
    </tr>`).join("");

  return adminLayout("文章", `
    <h1>文章管理</h1>
    <p><a class="button" href="/admin/articles/new">新建文章</a></p>
    <table>
      <thead><tr><th>文章</th><th>URL</th><th>更新</th><th>操作</th></tr></thead>
      <tbody>${rows || "<tr><td colspan=\"4\">暂无文章</td></tr>"}</tbody>
    </table>`);
}

function articleEditor(article = null) {
  const data = article?.data || {};
  const body = article?.body || "这是一段直接回答问题的摘要。\n\n## 第一节\n\n正文内容。";
  const sourceInput = article?.source ? `<input type="hidden" name="source" value="${escapeHtml(article.source)}">` : "";

  return adminLayout(article ? "编辑文章" : "新建文章", `
    <h1>${article ? "编辑文章" : "新建文章"}</h1>
    <form method="post" action="/admin/articles/save" class="card">
      ${sourceInput}
      <div class="row">
        <div><label>标题</label><input name="title" value="${escapeHtml(data.title || "")}" required></div>
        <div><label>Slug</label><input name="slug" value="${escapeHtml(data.slug || "/guides/new-article")}" required></div>
      </div>
      <label>描述</label><input name="description" value="${escapeHtml(data.description || "")}" required>
      <div class="row">
        <div><label>分类</label><input name="category" value="${escapeHtml(data.category || "指南")}"></div>
        <div><label>作者</label><input name="author" value="${escapeHtml(data.author || "GEO Atlas")}"></div>
      </div>
      <div class="row">
        <div><label>发布日期</label><input name="publishedAt" type="date" value="${escapeHtml(data.publishedAt || new Date().toISOString().slice(0, 10))}" required></div>
        <div><label>更新日期</label><input name="updatedAt" type="date" value="${escapeHtml(data.updatedAt || new Date().toISOString().slice(0, 10))}" required></div>
      </div>
      <label><input style="width:auto" name="featured" type="checkbox" ${data.featured === false ? "" : "checked"}> 在首页文章列表展示</label>
      <label>上传 Markdown 文件</label>
      <input id="markdown-file" type="file" accept=".md,.markdown,text/markdown,text/plain">
      <p class="muted">文件会在浏览器中读入到正文框，点击保存后才会写入服务器。</p>
      <label>正文 Markdown</label>
      <textarea id="body" name="body" required>${escapeHtml(body)}</textarea>
      <p>
        <button type="submit">保存并重新构建</button>
        <a class="button secondary" href="/admin/articles">取消</a>
      </p>
    </form>
    <script>
      document.getElementById("markdown-file").addEventListener("change", async (event) => {
        const file = event.target.files[0];
        if (!file) return;
        document.getElementById("body").value = await file.text();
      });
    </script>`);
}

function logsPage() {
  const logs = readRecentLogs(300);
  return adminLayout("日志", `
    <h1>访问日志</h1>
    <p class="muted">显示最近 300 条请求。搜索曝光率仍需通过 Google Search Console / Bing Webmaster Tools 查看。</p>
    <table>
      <thead><tr><th>时间</th><th>状态</th><th>路径</th><th>User-Agent</th><th>耗时</th></tr></thead>
      <tbody>
        ${logs.map((log) => `<tr>
          <td>${escapeHtml(log.time)}</td>
          <td>${escapeHtml(log.status)}</td>
          <td><code>${escapeHtml(log.path)}</code></td>
          <td>${escapeHtml(log.userAgent)}</td>
          <td>${escapeHtml(log.durationMs)}ms</td>
        </tr>`).join("") || "<tr><td colspan=\"5\">暂无日志</td></tr>"}
      </tbody>
    </table>`);
}

async function handleAdmin(request, response, url) {
  if (url.pathname === "/admin/login" && request.method === "GET") {
    return send(response, 200, loginPage());
  }

  if (url.pathname === "/admin/login" && request.method === "POST") {
    const data = formData(await readBody(request));
    if (!adminPassword) return send(response, 403, loginPage("后台未启用。"));
    if (data.password !== adminPassword) return send(response, 401, loginPage("密码不正确。"));
    return redirect(response, "/admin", {
      "set-cookie": `geo_admin_session=${encodeURIComponent(makeSession())}; HttpOnly; SameSite=Lax; Path=/`
    });
  }

  const session = getSession(request);
  if (!session) return redirect(response, "/admin/login");

  if (url.pathname === "/admin/logout") {
    sessions.delete(session);
    send(response, 200, adminLayout("已退出", `<h1>已退出</h1><p><a href="/admin/login">重新登录</a></p>`), "text/html; charset=utf-8", {
      "set-cookie": "geo_admin_session=; HttpOnly; SameSite=Lax; Path=/; Max-Age=0"
    });
    return;
  }

  if (url.pathname === "/admin") return send(response, 200, adminHome());
  if (url.pathname === "/admin/articles") return send(response, 200, articlesPage());
  if (url.pathname === "/admin/articles/new") return send(response, 200, articleEditor());

  if (url.pathname === "/admin/articles/edit") {
    const source = safeArticleSource(url.searchParams.get("source"));
    const file = source && path.join(root, "content", "articles", source);
    if (!file || !fs.existsSync(file)) return send(response, 404, adminLayout("未找到", "<h1>文章不存在</h1>"));
    return send(response, 200, articleEditor({ source, ...parseFrontmatter(fs.readFileSync(file, "utf8")) }));
  }

  if (url.pathname === "/admin/articles/save" && request.method === "POST") {
    const data = formData(await readBody(request));
    if (!data.slug.startsWith("/") || data.slug.includes("..")) {
      return send(response, 400, adminLayout("保存失败", "<h1>Slug 必须以 / 开头，且不能包含 ..</h1>"));
    }
    const source = safeArticleSource(data.source) || articleFileFromSlug(data.slug);
    writeArticle(source, articleMarkdown(data, data.body));
    try {
      rebuildSite();
    } catch (error) {
      return send(response, 500, adminLayout("构建失败", `<h1>构建失败</h1><pre>${escapeHtml(error.stderr?.toString() || error.message)}</pre>`));
    }
    return redirect(response, "/admin/articles");
  }

  if (url.pathname === "/admin/logs") return send(response, 200, logsPage());
  return send(response, 404, adminLayout("未找到", "<h1>后台页面不存在</h1>"));
}

function writeArticle(source, content) {
  const safe = safeArticleSource(source);
  if (!safe) throw new Error("Unsafe article filename.");
  fs.writeFileSync(path.join(root, "content", "articles", safe), content, "utf8");
}

function serveStatic(request, response, url) {
  const filePath = resolvePath(url.pathname);
  if (!filePath) {
    send(response, 404, "Not found", "text/plain; charset=utf-8");
    return;
  }

  const ext = path.extname(filePath).toLowerCase();
  response.writeHead(200, {
    "content-type": types[ext] || "application/octet-stream",
    "cache-control": "no-store"
  });
  fs.createReadStream(filePath).pipe(response);
}

const server = http.createServer(async (request, response) => {
  const startedAt = Date.now();
  let statusCode = 200;
  const originalWriteHead = response.writeHead;
  response.writeHead = function patchedWriteHead(status, ...args) {
    statusCode = status;
    return originalWriteHead.call(this, status, ...args);
  };

  response.on("finish", () => logRequest(request, statusCode, startedAt));

  try {
    const url = new URL(request.url || "/", `http://${request.headers.host || "localhost"}`);
    if (url.pathname.startsWith("/admin")) {
      await handleAdmin(request, response, url);
      return;
    }
    serveStatic(request, response, url);
  } catch (error) {
    console.error(error);
    send(response, 500, "Internal server error", "text/plain; charset=utf-8");
  }
});

server.listen(port, host, () => {
  console.log(`GEO Atlas local site: http://${host}:${port}/`);
  console.log(`GEO Admin: http://${host}:${port}/admin`);
});
