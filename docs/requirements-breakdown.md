# GEO CMS 网站需求拆解

## 1. 项目目标

本项目要建设一个可长期运营的 GEO CMS 网站。

核心目标：

- 前台内容能被传统搜索引擎、LLM 和 AI 搜索引擎发现、解析、引用和复核。
- 后台可直接发布、编辑和上传文章。
- 内容发布后无需重新部署即可生效。
- 后台可查看访问日志和基础运营数据。
- 站点能持续维护 sitemap、llms.txt、robots、canonical 和结构化数据。
- 后续可接入搜索曝光、AI 引用和转化数据。

## 2. 用户角色

| 角色 | 需求 |
| --- | --- |
| 访客 | 阅读公开文章、FAQ、术语表、案例和联系信息 |
| AI crawler | 抓取公开 HTML、sitemap、robots、llms.txt |
| 管理员 | 登录后台、发布文章、编辑内容、查看日志 |
| 内容运营 | 根据搜索曝光和 AI 引用表现持续优化内容 |

## 3. 前台需求

前台页面必须：

- 直接返回 HTML。
- 核心正文不依赖客户端接口渲染。
- 移动端可读。
- 页面语义结构清晰。
- 每篇文章有唯一 URL。
- 每篇文章有 title、description、H1、canonical。
- 每篇文章有发布时间、更新时间、作者。
- 每篇文章有 JSON-LD。
- 支持内部链接。
- 支持 FAQ、表格、步骤、事实块。

核心页面类型：

- 首页。
- 指南文章。
- 对比文章。
- 术语表。
- FAQ。
- 关于页。
- 联系页。
- 后续案例页。

## 4. 后台需求

后台 MVP：

- 管理员登录。
- 查看文章列表。
- 新建文章。
- 编辑文章。
- 上传 Markdown 文件到编辑器。
- 保存文章。
- 保存后自动重新构建前台页面。
- 查看访问日志。
- 查看基础统计。

后台增强：

- 删除文章。
- 草稿和发布状态。
- 文章预览。
- 图片上传。
- 多管理员。
- 角色权限。
- 操作审计。
- 发布前 GEO 检查。
- 日志筛选和导出。

## 5. 内容管理需求

文章字段：

- title。
- description。
- slug。
- category。
- publishedAt。
- updatedAt。
- author。
- featured。
- body。

发布时自动：

- 生成文章 HTML。
- 更新首页文章列表。
- 更新 `sitemap.xml`。
- 更新 `llms.txt`。
- 注入 canonical。
- 注入 JSON-LD。

## 6. GEO 技术需求

必须提供：

- `/robots.txt`
- `/sitemap.xml`
- `/llms.txt`
- canonical URL
- Article JSON-LD
- FAQPage JSON-LD，如适用
- Organization JSON-LD
- 公开 HTML 正文
- 正确 200 / 404 / 重定向行为

Crawler 策略需要确认：

- 是否允许传统搜索 crawler。
- 是否允许 AI 搜索 crawler。
- 是否允许 AI 训练 crawler。
- 哪些内容不允许公开。

## 7. 日志与监控需求

访问日志字段：

- 时间。
- 请求方法。
- 请求路径。
- 状态码。
- user-agent。
- referrer。
- IP。
- 响应耗时。

后台报表：

- 最近访问。
- 热门路径。
- crawler 访问。
- 404。
- 5xx。
- referrer。
- 异常高频访问。

外部监控：

- Google Search Console。
- Bing Webmaster Tools。
- Web Analytics。
- AI 引用人工测试表。

注意：搜索曝光率必须通过站长工具获取，服务器日志无法看到未点击的搜索展示。

## 8. 安全需求

后台安全：

- 强密码。
- Session。
- HttpOnly Cookie。
- HTTPS。
- CSRF 防护。
- 登录失败限流。
- 操作审计。
- 可选 IP allowlist。

服务器安全：

- 防火墙。
- 反向代理。
- TLS。
- 安全响应头。
- 非 root 运行应用。
- 日志轮转。
- 自动备份。

内容安全：

- Markdown HTML 转义。
- 上传文件大小限制。
- 上传文件类型限制。
- 禁止任意路径写入。
- 不公开敏感资料。

## 9. 数据与备份需求

当前文件：

- `content/articles/*.md`
- `logs/*.jsonl`

必须备份：

- 文章。
- 日志。
- 部署配置。
- 环境变量清单。

后续数据库化时，需要迁移：

- 文章表。
- 用户表。
- 操作日志表。
- 访问日志索引。
- 媒体资源表。

## 10. MVP 交付物

- 前台网站。
- 后台登录。
- 文章管理。
- Markdown 上传。
- 保存后自动发布。
- 访问日志。
- 后台日志页。
- 自动 sitemap。
- 自动 llms.txt。
- robots.txt。
- 基础安全配置。
- 部署文档。

## 11. 你需要提供

- 域名。
- 品牌名。
- 联系邮箱。
- Logo 或视觉偏好。
- 目标市场和语言。
- 核心业务或产品。
- 竞品网站。
- 第一批正式文章主题。
- 是否允许 AI 训练 crawler。
- 服务器或云平台选择。
- 是否需要多管理员。
- 是否需要表单。
- 是否有合规要求。
