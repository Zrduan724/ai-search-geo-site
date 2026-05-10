---
title: "AI 搜索 crawler 配置指南"
description: "配置 robots.txt、sitemap.xml、llms.txt 和 crawler 授权边界，帮助 AI 搜索发现网站内容。"
slug: "/guides/ai-search-crawler-setup"
category: "指南"
publishedAt: "2026-05-10"
updatedAt: "2026-05-10"
author: "GEO Atlas"
featured: true
---

AI 搜索可见性的第一步，是确保目标 crawler 能访问你希望公开的页面，同时避免训练、索引和隐私边界混淆。

## robots.txt

robots.txt 应明确允许公开内容被目标搜索 crawler 抓取。搜索展示 crawler 和训练 crawler 应按业务策略分开决策。

## sitemap.xml

sitemap 只应包含 canonical URL，并排除 noindex、404、重定向和参数重复页面。

## llms.txt

llms.txt 可以列出官网最重要的页面，但它是辅助入口，不能替代 sitemap 和页面正文。

## 日志验证

上线后应通过访问日志检查 Googlebot、Bingbot、OAI-SearchBot、GPTBot、PerplexityBot、ClaudeBot 等 user-agent 的访问状态。

