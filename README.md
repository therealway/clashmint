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

- Cron `15 3 * * *`（UTC）= 每天 11:15（北京时间）：采集今天及前两天的 YAML 订阅，随后自动审查当天数据并写入 D1 `audits` 表。
- 审查项：当天快照、代理节点数量、协议/地区/策略组统计、统计一致性、YAML 文件完整性、环比波动预警、首页 title 是否保持稳定（不含每日日期）、description 是否随当天日期与节点数据更新、关键词覆盖（`src/audit.ts`）。
- 手动触发审查：`GET /api/admin/audit?token=<ADMIN_TOKEN>`；历史记录：`GET /api/admin/audit?token=<ADMIN_TOKEN>&history=1`。
