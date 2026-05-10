# 后台管理与日志设计

## 当前实现

项目已经从纯静态站升级为“前台内容网站 + 轻量 Node 后台”的 GEO CMS MVP。

后台能力：

- 登录保护。
- 查看文章列表。
- 新建文章。
- 编辑文章。
- 上传 Markdown 文件到编辑器。
- 保存后自动运行构建，生成文章页、首页列表、`sitemap.xml`、`llms.txt`。
- 查看最近访问日志。
- 识别疑似 crawler 访问。

本地访问：

```txt
http://127.0.0.1:4173/admin
```

本地默认密码：

```txt
local-admin
```

生产部署必须设置：

```txt
ADMIN_PASSWORD=一个强密码
SESSION_SECRET=一段随机长字符串
SITE_URL=https://你的正式域名
```

## 文章发布方式

后台发布文章后，会写入：

```txt
content/articles/*.md
```

然后自动重新构建：

- 文章 HTML 页面
- 首页文章列表
- `sitemap.xml`
- `llms.txt`

因此，在支持可写磁盘的服务器上，不需要每次发布文章都重新部署。

## 日志能力

访问日志会写入：

```txt
logs/access-YYYY-MM-DD.jsonl
```

日志字段包括：

- 时间
- 请求方法
- 请求路径
- 状态码
- user-agent
- referrer
- IP
- 响应耗时

注意：服务器日志只能看到实际访问。搜索结果曝光、展示次数、CTR 仍需要 Google Search Console 和 Bing Webmaster Tools。

## 部署影响

如果你希望“后台发布文章后立即生效”，不能只使用纯静态托管。

可选方案：

| 方案 | 是否支持后台即时发布 | 说明 |
| --- | --- | --- |
| VPS / 云服务器 | 支持 | 当前实现最适合 |
| Docker + 云服务器 | 支持 | 更规范，便于迁移 |
| Railway / Render / Fly.io | 视磁盘持久化而定 | 需要确认持久化存储 |
| Cloudflare Pages | 不支持当前后台写文件模式 | 需要改用 CMS、KV、D1 或 Git 提交流程 |
| Headless CMS | 支持 | 更成熟，但需要额外服务 |

当前项目主线按 VPS / Docker / 云服务器规划。

## 安全要求

生产部署前必须完成：

- 设置强 `ADMIN_PASSWORD`。
- 设置固定且足够长的 `SESSION_SECRET`。
- 强制 HTTPS。
- 后台路径只走 HTTPS。
- 不把 `logs/` 暴露为静态目录。
- 不把 `.env`、密钥、客户资料放入项目公网目录。
- 定期备份 `content/articles/` 和 `logs/`。
- 如果服务器开放公网，防火墙只开放 80 和 443。
- 使用反向代理，例如 Nginx 或 Caddy，处理 HTTPS、安全头和压缩。

## 后续增强建议

- 删除文章。
- 草稿和发布状态。
- 用户角色。
- 图片上传。
- 日志筛选和导出。
- 数据库持久化。
- 后台二次验证。
- 接入 Google Search Console API 和 Bing Webmaster API。
