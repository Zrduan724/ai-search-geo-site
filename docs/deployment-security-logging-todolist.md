# GEO CMS 部署、安全与日志 TODO

## 结论

本项目现在应按“带后台的动态网站”规划，而不是纯静态站。

因为你希望：

- 后台发布文章。
- 发布后不重新部署。
- 后台查看访问日志。
- 后续掌握 crawler、访问、曝光和运营数据。

所以推荐部署到 VPS、云服务器或支持持久化磁盘的容器平台，而不是只部署到 Cloudflare Pages / Vercel / Netlify 静态托管。

## 推荐部署架构

```txt
User / Crawler
  -> Cloudflare DNS / CDN / WAF
  -> HTTPS
  -> Caddy or Nginx
  -> Node.js App on 127.0.0.1:4173
      -> Public website
      -> Admin backend
      -> content/articles/*.md
      -> logs/*.jsonl
      -> sitemap.xml / llms.txt generation
  -> Backup storage
```

## TODO 1：基础决策

- [ ] 确定正式域名。
- [ ] 确定品牌名称。
- [ ] 确定服务器地区。
- [ ] 确定部署方式：VPS、Docker、云服务器或 PaaS。
- [ ] 确定是否使用 Cloudflare 管理 DNS。
- [ ] 确定是否允许 AI 训练 crawler。
- [ ] 确定是否需要多管理员。
- [ ] 确定是否需要图片上传。
- [ ] 确定是否需要联系表单和线索收集。

## TODO 2：服务器准备

- [ ] 购买 VPS 或云服务器。
- [ ] 操作系统建议 Ubuntu LTS。
- [ ] 创建普通部署用户。
- [ ] 配置 SSH key 登录。
- [ ] 禁止 SSH 密码登录。
- [ ] 配置防火墙，只开放 22、80、443。
- [ ] 安装 Node.js LTS。
- [ ] 安装 Git。
- [ ] 安装 Caddy 或 Nginx。
- [ ] 配置服务器自动安全更新。

## TODO 3：应用部署

- [ ] 将项目推送到 Git 仓库。
- [ ] 在服务器拉取代码。
- [ ] 设置环境变量。
- [ ] 运行 `npm run build`。
- [ ] 使用 systemd / pm2 / Docker 启动 Node 服务。
- [ ] 确认应用只监听 `127.0.0.1:4173`。
- [ ] 通过 Caddy / Nginx 反向代理到 Node。
- [ ] 配置 HTTPS。
- [ ] 配置主域名跳转规则。

生产环境变量：

```txt
PORT=4173
HOST=127.0.0.1
SITE_URL=https://你的域名.com
BRAND_NAME=你的品牌名
ADMIN_PASSWORD=强密码
SESSION_SECRET=随机长字符串
```

验收：

- [ ] `https://你的域名/` 返回 200。
- [ ] `https://你的域名/admin` 可打开后台登录。
- [ ] `https://你的域名/robots.txt` 返回 200。
- [ ] `https://你的域名/sitemap.xml` 返回 200。
- [ ] `https://你的域名/llms.txt` 返回 200。
- [ ] HTTP 自动跳转 HTTPS。
- [ ] 后台发布文章后，前台立即可访问。

## TODO 4：后台安全

- [ ] 设置强 `ADMIN_PASSWORD`。
- [ ] 设置固定 `SESSION_SECRET`。
- [ ] 后台只允许 HTTPS。
- [ ] 增加 CSRF token。
- [ ] 增加登录失败限流。
- [ ] 增加后台操作审计日志。
- [ ] 可选：后台 IP allowlist。
- [ ] 可选：二次验证。
- [ ] 定期更换后台密码。

当前 MVP 已有基础登录，但生产前建议补齐 CSRF、限流和审计。

## TODO 5：文件与权限安全

- [ ] 应用用普通用户运行，不用 root。
- [ ] `content/articles/` 可写。
- [ ] `logs/` 可写。
- [ ] `.env` 不在公网目录暴露。
- [ ] 不允许后台写入任意路径。
- [ ] 限制上传文件大小。
- [ ] 后续图片上传需要校验 MIME、扩展名和大小。
- [ ] 禁止上传可执行脚本。

## TODO 6：备份

必须备份：

- [ ] `content/articles/`
- [ ] `logs/`
- [ ] 部署配置。
- [ ] 反向代理配置。

建议策略：

- [ ] 每日备份文章。
- [ ] 每周归档日志。
- [ ] 备份到对象存储或另一台服务器。
- [ ] 每月做一次恢复演练。
- [ ] 记录恢复步骤。

## TODO 7：日志与监控

当前应用日志：

```txt
logs/access-YYYY-MM-DD.jsonl
```

需要继续完善：

- [ ] 后台按日期筛选日志。
- [ ] 后台按 crawler 筛选日志。
- [ ] 后台查看 404。
- [ ] 后台查看 5xx。
- [ ] 后台查看热门页面。
- [ ] 后台查看 referrer。
- [ ] 配置日志轮转，避免磁盘爆满。
- [ ] 配置服务器 CPU、内存、磁盘告警。

重点识别 crawler：

- Googlebot
- Bingbot
- OAI-SearchBot
- GPTBot
- PerplexityBot
- ClaudeBot
- Claude-SearchBot

## TODO 8：搜索曝光与 AI 引用

服务器日志不能看到搜索曝光，因为用户看见搜索结果但不点击时，服务器不会收到请求。

必须接入：

- [ ] Google Search Console。
- [ ] Bing Webmaster Tools。

需要监控：

- [ ] Impressions。
- [ ] Clicks。
- [ ] CTR。
- [ ] Average position。
- [ ] Query。
- [ ] Page。

AI 引用监控：

- [ ] 建立固定问题集。
- [ ] 每月测试 ChatGPT Search。
- [ ] 每月测试 Perplexity。
- [ ] 每月测试 Google AI。
- [ ] 每月测试 Bing / Copilot。
- [ ] 记录是否引用本站。
- [ ] 记录引用 URL。
- [ ] 记录答案是否准确。

## TODO 9：GEO 上线检查

- [ ] `SITE_URL` 设置为正式域名。
- [ ] `robots.txt` 中 sitemap 是正式域名。
- [ ] `sitemap.xml` URL 是正式域名。
- [ ] `llms.txt` URL 是正式域名。
- [ ] canonical 是正式域名。
- [ ] 每篇文章有 title、description、H1。
- [ ] 每篇文章有发布时间和更新时间。
- [ ] JSON-LD 与页面内容一致。
- [ ] 站内链接无 404。
- [ ] 后台发布文章后 sitemap 自动更新。
- [ ] 后台发布文章后 llms 自动更新。

## TODO 10：上线后 7 天

- [ ] 检查后台登录是否安全。
- [ ] 检查日志是否持续写入。
- [ ] 检查磁盘空间。
- [ ] 检查 404 / 5xx。
- [ ] 检查 crawler 是否访问 `robots.txt`。
- [ ] 在 Google Search Console 提交 sitemap。
- [ ] 在 Bing Webmaster Tools 提交 sitemap。
- [ ] 发布第一批正式文章。
- [ ] 做第一轮 AI 搜索问题集测试。

## TODO 11：上线后 30 天

- [ ] 汇总 Search Console 曝光和点击。
- [ ] 汇总 Bing 曝光和点击。
- [ ] 汇总访问日志。
- [ ] 汇总 crawler 访问。
- [ ] 汇总 AI 引用测试。
- [ ] 找出应被引用但没有被引用的问题。
- [ ] 补充文章。
- [ ] 修复错误引用。
- [ ] 优化热门页面。

## 当前最推荐的上线方案

第一版：

1. VPS + Node.js。
2. Caddy 自动 HTTPS。
3. Cloudflare DNS / WAF。
4. 文件存储文章。
5. JSONL 存访问日志。
6. 每日备份 `content/articles/`。
7. 接入 Search Console 和 Bing Webmaster Tools。

第二版：

1. 引入 SQLite / PostgreSQL。
2. 支持多用户和角色。
3. 支持草稿和审核。
4. 支持图片上传。
5. 支持日志报表和导出。
