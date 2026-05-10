# 如何发布文章

## 推荐流程

现在推荐通过后台发布文章：

1. 打开 `/admin`。
2. 登录后台。
3. 进入文章管理。
4. 新建文章或编辑文章。
5. 可直接粘贴 Markdown，也可以上传 Markdown 文件。
6. 点击保存，系统会自动重新构建并发布。

本地后台地址：

```txt
http://127.0.0.1:4173/admin
```

## 文件方式

1. 在 `content/articles/` 下新建一个 Markdown 文件。
2. 填写 frontmatter。
3. 写正文。
4. 运行 `npm run build`。
5. 本地运行 `npm run start` 预览。
6. 部署时提交代码，平台自动重新构建。

## 文件示例

新建：

```txt
content/articles/my-new-article.md
```

内容：

```md
---
title: "我的新文章标题"
description: "这篇文章回答什么问题，适合出现在搜索摘要中。"
slug: "/guides/my-new-article"
category: "指南"
publishedAt: "2026-05-10"
updatedAt: "2026-05-10"
author: "GEO Atlas"
featured: true
---

这是一段直接回答问题的摘要。建议开头 150 到 300 字直接给出结论。

## 第一节标题

正文内容。

## 常见问题

### 问题一？

答案。
```

## 字段说明

| 字段 | 必填 | 说明 |
| --- | --- | --- |
| `title` | 是 | 页面标题和 H1 |
| `description` | 是 | meta description 和首页摘要 |
| `slug` | 是 | 文章 URL，不带 `.html` |
| `category` | 否 | 首页显示的分类 |
| `publishedAt` | 是 | 首次发布日期 |
| `updatedAt` | 是 | 最近更新日期 |
| `author` | 否 | 作者或审核人 |
| `featured` | 否 | 是否显示在首页文章列表 |

## URL 规则

推荐：

```txt
/guides/article-slug
/compare/x-vs-y
/glossary/term-name
```

构建后会自动生成：

```txt
guides/article-slug.html
compare/x-vs-y.html
```

## 自动生成内容

运行：

```powershell
npm run build
```

会自动更新：

- 文章 HTML 页面
- 首页文章列表
- `sitemap.xml`
- `llms.txt`

## GEO 写作建议

- 开头先回答问题。
- 每篇文章只服务一个核心查询意图。
- 用表格表达对比和参数。
- 用编号步骤表达流程。
- 标明更新时间。
- 给出限制条件和适用场景。
- 不要把关键事实只放在图片里。
