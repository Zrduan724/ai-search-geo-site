# GEO CMS 网站技术设计文档

## 1. 项目定位

本项目重新定位为一个带后台的 GEO 内容管理网站，而不是纯静态网页。

目标是建设一个可以长期运营的网站系统：

- 前台公开展示 GEO 友好的内容页面。
- 后台用于文章发布、编辑、上传 Markdown、查看日志和运营数据。
- 内容发布后无需重新部署即可生效。
- 服务器保留访问日志，用于识别 crawler、热门页面、异常访问。
- 站点持续生成或维护 `robots.txt`、`sitemap.xml`、`llms.txt`、canonical、JSON-LD。
- 后续可接入 Google Search Console、Bing Webmaster Tools、Web Analytics 和 AI 引用监控。

## 2. 当前实现状态

当前本地版本已经具备：

- Node.js 后端服务。
- 前台页面服务。
- 后台登录。
- 文章列表。
- 新建和编辑文章。
- Markdown 上传到编辑器。
- 保存文章后自动重新构建页面。
- 访问日志写入 `logs/access-YYYY-MM-DD.jsonl`。
- 后台日志查看。
- `sitemap.xml` 和 `llms.txt` 自动生成。

本地入口：

```txt
前台：http://127.0.0.1:4173/
后台：http://127.0.0.1:4173/admin
```

本地默认后台密码：

```txt
local-admin
```

生产环境必须替换为强密码。

## 3. 推荐总体架构

### 3.1 MVP 架构

第一阶段继续使用轻量 Node 单体架构：

```txt
Browser
  -> HTTPS / Reverse Proxy
  -> Node.js App
      -> Public pages
      -> Admin backend
      -> Markdown article storage
      -> Static page generation
      -> Access logs
  -> Disk backup
```

优点：

- 简单直接。
- 适合快速上线。
- 无需数据库即可发布文章。
- 内容仍能生成清晰 HTML，利于 crawler 抓取。
- 后台发布后立即生效。

限制：

- 多用户协作能力弱。
- 文件写入依赖服务器磁盘持久化。
- 需要做好备份。
- 横向扩容前需要引入数据库或对象存储。

### 3.2 中期架构

当内容量、用户数或运营需求增加后，建议升级为：

```txt
Browser
  -> CDN / WAF
  -> Reverse Proxy
  -> Node.js App
      -> Public rendering
      -> Admin API
      -> Auth
      -> CMS workflow
  -> Database
  -> Object Storage
  -> Log Pipeline
  -> Search Console / Bing / Analytics integrations
```

中期建议引入：

- SQLite 或 PostgreSQL：存文章、用户、发布状态、日志索引。
- 对象存储：存图片、附件、导入文件。
- 队列或计划任务：生成 sitemap、GEO 报告、定期健康检查。
- 管理员账户体系：支持角色和审计日志。

## 4. 技术栈规划

### 4.1 当前技术栈

| 模块 | 当前选择 | 说明 |
| --- | --- | --- |
| 后端 | Node.js 原生 HTTP | 无外部依赖，便于本地验证 |
| 前台 | 生成的 HTML/CSS/JS | crawler 友好 |
| 内容 | Markdown 文件 | 便于编辑、备份和迁移 |
| 后台 | Node 渲染 HTML | 简单可靠 |
| 日志 | JSONL 文件 | 易读、易备份、可后续导入数据库 |
| 构建 | `build.js` | 自动生成文章页、sitemap、llms |

### 4.2 后续建议技术栈

当进入正式生产阶段，建议逐步升级：

| 模块 | 推荐选择 |
| --- | --- |
| Web 框架 | Fastify、Express、Hono 或 Next.js |
| 数据库 | SQLite 起步，后续 PostgreSQL |
| ORM | Drizzle 或 Prisma |
| 认证 | Session + HttpOnly Cookie，后续可加 2FA |
| 反向代理 | Caddy 或 Nginx |
| 部署 | VPS / Docker / 云服务器 |
| 日志 | JSONL + logrotate，后续接 Loki / ClickHouse |
| 分析 | Google Search Console、Bing Webmaster Tools、Cloudflare Web Analytics / GA4 |

## 5. 功能模块设计

### 5.1 前台内容系统

前台必须满足：

- 公开页面直接返回 HTML。
- 核心正文不依赖登录、接口或客户端渲染。
- 每篇文章有 title、description、H1、canonical。
- 每篇文章有发布时间、更新时间、作者。
- 每篇文章自动生成 JSON-LD。
- 首页或栏目页自动展示文章列表。
- `sitemap.xml` 自动包含已发布文章。
- `llms.txt` 自动列出重要内容。

### 5.2 后台管理系统

后台 MVP 功能：

- 管理员登录。
- 查看文章列表。
- 新建文章。
- 编辑文章。
- 上传 Markdown 文件。
- 保存后自动生成页面。
- 查看访问日志。
- 查看基础统计。

后续增强：

- 删除文章。
- 草稿、发布、下线状态。
- 预览功能。
- 图片上传。
- 多管理员。
- 角色权限。
- 操作审计日志。
- Markdown 自动检查。
- GEO 发布检查。

### 5.3 日志系统

当前日志写入：

```txt
logs/access-YYYY-MM-DD.jsonl
```

字段：

- time
- method
- path
- status
- userAgent
- referrer
- ip
- durationMs

后台需要展示：

- 最近访问。
- 热门路径。
- 主要 crawler。
- 404 / 403 / 5xx。
- 异常高频访问。

注意：服务器日志只能看到访问，不能看到搜索结果曝光。曝光数据必须来自 Google Search Console 和 Bing Webmaster Tools。

### 5.4 GEO 文件系统

系统需要维护：

- `/robots.txt`
- `/sitemap.xml`
- `/llms.txt`
- 页面 canonical
- 页面 JSON-LD

上线后 `SITE_URL` 必须设置为正式域名，否则 sitemap 和 canonical 会继续使用 `https://example.com`。

## 6. 数据存储规划

### 6.1 当前文件存储

当前文章源文件：

```txt
content/articles/*.md
```

当前日志文件：

```txt
logs/*.jsonl
```

优点：

- 简单。
- 容易备份。
- 可以直接用 Git 管理。

风险：

- 服务器磁盘丢失会丢文章和日志。
- 多实例部署时会出现数据不一致。
- 并发编辑能力有限。

### 6.2 生产备份要求

必须备份：

- `content/articles/`
- `logs/`
- `.env` 或部署环境变量清单，不含明文密码备份到公开仓库。

建议：

- 每日自动备份文章。
- 每周打包日志。
- 备份到对象存储或另一台服务器。
- 部署前确认磁盘是持久化磁盘，不是临时容器文件系统。

### 6.3 数据库升级触发条件

出现以下情况时建议引入数据库：

- 多管理员同时使用。
- 需要草稿、审核、发布工作流。
- 需要查询大量日志。
- 需要文章版本历史。
- 需要站内搜索。
- 需要 API 或前后台分离。

## 7. 安全设计

### 7.1 后台安全

生产环境必须：

- 设置强 `ADMIN_PASSWORD`。
- 设置固定且足够长的 `SESSION_SECRET`。
- 强制 HTTPS。
- Cookie 使用 HttpOnly、SameSite。
- 后台接口增加 CSRF 防护。
- 后台登录增加失败频率限制。
- 后台路径可选 IP allowlist。
- 定期更换密码。

当前 MVP 已有基础登录，但还需要继续增强 CSRF、限流和审计。

### 7.2 服务器安全

必须：

- 只开放 80、443、SSH 必要端口。
- SSH 禁止密码登录，使用密钥。
- 服务器系统定期更新。
- 使用普通用户运行 Node，不用 root 直接运行应用。
- 使用 systemd / pm2 / Docker 管理进程。
- 使用 Caddy 或 Nginx 终止 HTTPS。
- 配置安全响应头。
- 配置日志轮转。

### 7.3 内容安全

必须：

- 不上传敏感客户资料。
- 不把 `.env`、密钥、内部文档放进公网目录。
- Markdown 渲染要防 XSS。
- 后台上传图片时校验类型和大小。
- 不允许任意文件路径写入。

当前 Markdown 渲染器会转义 HTML，降低 XSS 风险，但后续若支持富文本、图片、嵌入代码，需要重新评估。

## 8. 部署方案

### 8.1 推荐部署

由于需要后台发布和日志持久化，推荐：

- VPS / 云服务器。
- Docker 部署。
- Caddy 或 Nginx 做反向代理和 HTTPS。
- Cloudflare 做 DNS、CDN、WAF。

不推荐作为主方案：

- Cloudflare Pages。
- Vercel 静态部署。
- Netlify 静态部署。

原因：这些平台更适合不可写的静态站，不适合当前“后台写文章并立即生效”的模式。

### 8.2 生产环境变量

```txt
PORT=4173
HOST=127.0.0.1
SITE_URL=https://你的域名.com
ADMIN_PASSWORD=强密码
SESSION_SECRET=随机长字符串
BRAND_NAME=你的品牌名
```

外部访问由反向代理转发到本地 `127.0.0.1:4173`。

## 9. 开发路线

### 阶段 1：后台 MVP 完善

- 完善后台 UI。
- 增加删除文章。
- 增加草稿/发布状态。
- 增加预览。
- 增加 CSRF token。
- 增加登录失败限流。
- 增加操作审计日志。
- 增加 404 页面。

### 阶段 2：生产部署

- 确定域名。
- 准备 VPS。
- 配置 Node 运行环境。
- 配置 Caddy / Nginx。
- 配置 HTTPS。
- 配置防火墙。
- 配置 systemd / pm2 / Docker。
- 配置备份。
- 配置 Cloudflare DNS / WAF。

### 阶段 3：GEO 运营能力

- 接入 Search Console。
- 接入 Bing Webmaster Tools。
- 增加 crawler 报表。
- 增加 404 / 5xx 报表。
- 增加发布前 GEO 检查。
- 增加固定问题集和 AI 引用记录。

### 阶段 4：CMS 升级

- 引入数据库。
- 支持多用户。
- 支持版本历史。
- 支持图片资源库。
- 支持内容审核流程。
- 支持定时发布。

## 10. 你需要协助提供

- 正式域名。
- 品牌名称。
- 联系邮箱。
- Logo 或品牌偏好。
- 目标用户和目标市场。
- 核心业务或服务。
- 是否允许 AI 训练 crawler。
- 服务器或云平台选择。
- 是否需要多管理员。
- 是否需要图片上传。
- 是否需要表单和线索收集。
- 是否有合规要求。

## 11. MVP 验收标准

- 前台核心页面可访问。
- 后台可登录。
- 后台可新建和编辑文章。
- 后台保存文章后前台立即可访问。
- `sitemap.xml` 自动更新。
- `llms.txt` 自动更新。
- 访问日志可记录。
- 后台可查看日志。
- 生产环境 HTTPS 可用。
- 后台强密码可用。
- 内容和日志有备份方案。
