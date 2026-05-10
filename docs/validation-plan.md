# GEO 网站验证方案

## 验证目标

验证不是证明“某项 GEO 技巧一定带来排名”，而是确认网站是否满足以下条件：

1. 重要内容能被 crawler 访问。
2. 重要内容能被搜索引擎索引。
3. AI 搜索系统有机会选择本站作为引用来源。
4. AI 生成答案引用本站时，答案准确、可追溯。
5. GEO 带来的访问和业务结果可以被监控。

## 验证阶段

| 阶段 | 时间点 | 目标 |
| --- | --- | --- |
| 上线前 | 本地、预发、生产前 | 检查技术可抓取性、页面结构、内容质量 |
| 上线后 1 周 | 生产环境 | 确认 robots、sitemap、日志、站长工具正常 |
| 上线后 2 到 6 周 | 索引观察期 | 检查索引、抓取频次、查询曝光和早期 AI 引用 |
| 持续运营 | 每月或每季度 | 复测问题集、更新内容、处理错误引用 |

## 技术验证

### 1. robots.txt

检查项：

- `https://example.com/robots.txt` 返回 200。
- 内容类型为纯文本。
- `Sitemap` 指向正确 sitemap。
- 未误封核心路径。
- 搜索 crawler 和训练 crawler 规则符合业务授权策略。

建议测试 user-agent：

- `Googlebot`
- `Bingbot`
- `OAI-SearchBot`
- `GPTBot`
- `PerplexityBot`
- `ClaudeBot`
- `Claude-SearchBot`

验收标准：

- 核心公开页面对目标搜索 crawler 允许抓取。
- 不希望被引用、索引或训练的内容不公开，或有明确的权限、robots、noindex 策略。

### 2. sitemap.xml

检查项：

- sitemap 可访问。
- URL 全部返回 200。
- URL 与 canonical 一致。
- 最近更新日期合理。
- 不包含 noindex、重定向、404、参数重复页。

验收标准：

- 核心页面 100% 出现在 sitemap 中。
- sitemap 提交到 Google Search Console 和 Bing Webmaster Tools。

### 3. 页面 HTML

检查项：

- 关闭 JavaScript 后仍能看到核心正文。
- 每页只有一个 H1。
- title、description 唯一。
- canonical 正确。
- 正文中有清晰摘要、事实块、FAQ 或步骤。
- 内部链接可用且不是 `javascript:` 链接。

验收标准：

- crawler 抓取的 HTML 中包含页面核心答案。
- 页面结构能被无障碍工具和搜索引擎稳定解析。

### 4. 状态码与重定向

检查项：

- 正常页面返回 200。
- 永久迁移返回 301 或 308。
- 不存在软 404。
- HTTP 到 HTTPS、裸域到主域跳转一致。

验收标准：

- 每个 canonical URL 只存在一个最终可索引版本。

### 5. 结构化数据

检查项：

- JSON-LD 语法有效。
- schema 类型符合页面内容。
- 结构化数据与可见正文一致。
- FAQ、Product、Organization 等关键字段不缺失。

验收标准：

- Google Rich Results Test 或 Schema Markup Validator 无关键错误。

## 内容验证

### 1. 页面级内容 QA

每个核心页面检查：

- 该页回答的主问题是什么。
- 页面前 150 到 300 字是否直接给出答案。
- 是否包含具体事实，而非只有宣传语。
- 是否说明适用条件、限制和例外。
- 是否有更新时间。
- 是否有来源或审核说明。
- 是否链接到相关权威页。

验收标准：

- 人工阅读后，能在 30 秒内判断页面主题、结论和适用范围。

### 2. 查询意图覆盖

为每个核心主题建立问题集：

| 意图 | 示例问题 |
| --- | --- |
| 定义 | X 是什么 |
| 方案 | 如何用 X 解决 Y |
| 对比 | X 和 Y 有什么区别 |
| 购买 | X 价格是多少 |
| 替代 | X 有哪些替代方案 |
| 风险 | 使用 X 有什么限制 |
| 实施 | X 怎么配置 |
| 排错 | X 出错怎么办 |

验收标准：

- 每个核心主题至少覆盖 5 到 10 个真实问题。
- 每个问题能映射到一个 canonical 页面。

### 3. 重复内容检查

检查项：

- 标题是否重复。
- meta description 是否重复。
- H1 是否重复。
- 多个页面是否回答同一主问题。
- 分类页、标签页、参数页是否制造重复 URL。

验收标准：

- 每个主问题只有一个权威页面。
- 重复页面被合并、canonical、noindex 或重写定位。

## AI 搜索验证

### 1. 固定问题集测试

建立 30 到 100 个固定问题，按品牌、品类、问题、对比、购买、长尾场景分类。

每次测试记录：

- 日期和时间。
- 平台。
- 地区或语言。
- 问题原文。
- 是否引用本站。
- 引用 URL。
- 答案是否准确。
- 是否引用竞品或第三方。
- 是否出现过期信息。

建议平台：

- Google AI Overviews / AI Mode
- ChatGPT Search
- Perplexity
- Claude 搜索能力，如可用
- Bing / Copilot

验收标准：

- 品牌相关问题应优先引用官网。
- 非品牌但高度相关问题逐步出现本站引用。
- 引用答案中的关键事实无重大错误。

### 2. 答案准确性评分

评分维度：

| 维度 | 0 分 | 1 分 | 2 分 |
| --- | --- | --- | --- |
| 是否引用本站 | 未引用 | 间接提到 | 明确引用 |
| URL 是否正确 | 错误或过期页 | 相关但非最佳页 | canonical 权威页 |
| 事实准确性 | 明显错误 | 基本正确但缺少限制 | 正确且完整 |
| 品牌表述 | 错误或混淆 | 中性但不完整 | 清晰准确 |
| 用户下一步 | 无法行动 | 有泛化建议 | 指向具体页面或动作 |

验收标准：

- 品牌问题平均分不低于 8/10。
- 核心非品牌问题平均分持续上升。
- 任何事实错误都进入内容修正或平台反馈流程。

### 3. 引用竞争分析

对未引用本站的问题记录：

- 哪些页面被引用。
- 它们的页面结构。
- 它们是否有更清晰的定义、步骤、数据或 FAQ。
- 它们是否是更权威来源。
- 本站缺少什么页面或事实。

输出：

- 新页面需求。
- 现有页面改写需求。
- 内部链接调整。
- 来源补充。

## 日志与数据验证

### 1. 服务器日志

必须记录：

- 时间戳。
- 请求路径。
- 状态码。
- user-agent。
- IP。
- referrer。
- 响应时间。

重点识别：

- Googlebot
- Bingbot
- OAI-SearchBot
- GPTBot
- PerplexityBot
- ClaudeBot
- Claude-SearchBot

验收标准：

- 能按 crawler、路径、状态码聚合。
- 能发现 403、404、5xx、过慢响应等问题。

### 2. 站长工具

Google Search Console 检查：

- 页面索引。
- sitemap 读取。
- 抓取错误。
- 搜索查询和点击。
- robots 或 noindex 问题。

Bing Webmaster Tools 检查：

- 索引状态。
- sitemap。
- Crawl information。
- AI Performance，如账号已开放该功能。

验收标准：

- 核心页面进入索引。
- sitemap 无系统性错误。
- 抓取错误被定期处理。

### 3. Web analytics

建议事件：

- AI 搜索来源访问。
- 引用页面访问。
- FAQ 展开。
- 文档页滚动深度。
- CTA 点击。
- 表单提交。

验收标准：

- 可以按 landing page 观察 AI 搜索相关流量。
- 可以区分品牌页、指南页、FAQ 页、对比页的转化表现。

## 自动化检查建议

可加入 CI 或定时任务：

- sitemap URL 状态码检查。
- canonical 与 sitemap 一致性检查。
- robots.txt 解析检查。
- title、description、H1 重复检查。
- JSON-LD 语法检查。
- 页面正文是否包含核心选择器。
- 404、重定向链、软 404 检查。
- llms.txt 链接有效性检查。

最低验收门槛：

- 核心页面状态码成功率 100%。
- sitemap 中无 3xx、4xx、5xx。
- 目标 crawler 未被误封。
- 核心页面都有 title、description、H1、canonical。

## 报告模板

每月 GEO 验证报告建议包含：

- 新增页面数量。
- 被索引核心页面数量。
- crawler 访问趋势。
- AI 平台引用次数，人工抽样。
- 引用正确率。
- 错误引用案例。
- 竞品或第三方引用来源。
- 本月内容修正。
- 下月优先级。

## 参考来源

- Google Search Central: AI features and your website, https://developers.google.com/search/docs/appearance/ai-overviews
- Google Search Central: Create and submit a robots.txt file, https://developers.google.com/search/docs/crawling-indexing/robots/create-robots-txt
- Google Search Central: Robots meta tag specifications, https://developers.google.com/search/docs/crawling-indexing/robots-meta-tag
- OpenAI: Overview of OpenAI Crawlers, https://platform.openai.com/docs/bots
- Perplexity: Perplexity Crawlers, https://docs.perplexity.ai/guides/bots
- Bing Webmaster Blog: AI Performance in Bing Webmaster Tools, https://blogs.bing.com/webmaster/February-2026-284b440771373a5a245425a5d31a8ad6/Introducing-AI-Performance-in-Bing-Webmaster-Tools-Public-Preview
