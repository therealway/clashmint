# ClashMint · clashmint.com

Clash / Mihomo 免费节点订阅（YAML）每日更新 + 本地在线工具（订阅转换 / 订阅检测 / 分流规则生成）。

## 技术栈

- Cloudflare Workers + Hono（边缘 SSR）
- D1：每日快照（节点数、协议类型、地区、策略组）与订阅内容
- KV：订阅文件热缓存
- Cron Trigger：每天 03:15 UTC 自动采集并统计 Clash YAML 订阅
- GitHub Actions → wrangler deploy 自动部署

## 页面

- `/`：今日 Clash 免费节点订阅（常青页，每日更新）
- `/tools/`、`/tools/sub-converter/`、`/tools/sub-checker/`、`/tools/rules-generator/`
- `/archive/`、`/archive/YYYY-MM/`
- `/guides/` 与 5 篇 Clash 教程
- `/sub/{YYYY-MM-DD}.yaml`、`/sub/latest.yaml`、`/sub/today.yaml`
- `/sitemap.xml`、`/rss.xml`、`/robots.txt`

## 部署

```bash
npm install
npx wrangler d1 execute clashmint --remote --file=migrations/0001_init.sql
npx wrangler secret put ADMIN_TOKEN
npm run deploy
```

手动采集当天：`GET /api/admin/collect?token=<ADMIN_TOKEN>`（上游为“当前最新”订阅，不支持历史回填）

## 数据源

- 当前数据源：`anaer/Sub` 每日更新的 Clash / Mihomo 订阅配置 — `https://raw.githubusercontent.com/anaer/Sub/main/clash.yaml`（在 `src/collect.ts` 的 `sourceUrls()` 可调整）。
- 上游只提供“当前最新”的订阅文件，并非按日期归档，因此每天只采集当天并写入当日快照；历史归档保留当时采集的数据。

## 定时任务

- Cron `15 3 * * *`（UTC）= 每天 11:15（北京时间）：采集当天 YAML 订阅 → 自动数据审查 → GA/GSC SEO 审查，结果写入 D1 `audits` 与 `seo_daily` 表。
- 审查项：当天快照、代理节点数量、协议/地区/策略组统计、统计一致性、YAML 文件完整性、环比波动预警、首页 title 是否保持稳定（不含每日日期）、description 是否随当天日期与节点数据更新、关键词覆盖（`src/audit.ts`）。
- 手动触发审查：`GET /api/admin/audit?token=<ADMIN_TOKEN>`；审查历史：`GET /api/admin/audit?token=<ADMIN_TOKEN>&history=1`。

## GA / GSC 每日 SEO 审查

- 凭证：Worker secrets `GOOGLE_CLIENT_ID`、`GOOGLE_CLIENT_SECRET`、`GOOGLE_REFRESH_TOKEN`；变量 `GA_PROPERTY_ID`。
- 取数：GA4 Data API（近 7 天活跃用户/会话/浏览、Top 页面、渠道，对比前 7 天）；GSC Search Analytics API（近 7 天点击/展示/CTR/均位、Top 查询、Top 页面、页面×查询，滞后 3 天，对比前 7 天）。
- 写入：`seo_daily` 表与 `audits.details.seo`；`GET /api/admin/seo?token=<ADMIN_TOKEN>` 手动运行，`&history=1` 查看历史。
- 自动优化：高展示低 CTR 的教程/工具页自动把主要查询词前置到 description（KV `seo:desc:<path>`，14 天内不重复改写，CTR 回升后恢复默认）；按 GA/GSC 表现更新教程/工具热门排序（KV `seo:hot`）；接近前 3 的机会词、点击/流量环比异常写入 actions 供后续优化。
