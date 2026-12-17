import { Hono } from 'hono';
import type { Env, Guide } from './types';
import { collectDays, getSnapshot, listSnapshots, getSubscription, shanghaiDay } from './collect';
import { esc, fmtDateTime, layout, faqBlock } from './render';
import { buildHomeTdk, auditLatest } from './audit';
import { runSeoReview, getDescriptionOverride, getHotPaths, rankByHot } from './seo-insights';
import { orgLd, websiteLd, breadcrumbLd, faqLd, articleLd, collectionPageLd, webAppLd } from './seo';
import { GUIDES, GUIDE_BY_SLUG, STATIC_PAGES } from './guides';
import { TOOLS, TOOL_BY_SLUG } from './content';

const app = new Hono<{ Bindings: Env }>();
const PAGE_LASTMOD = '2026-12-16';
const HTML_CACHE = 'public, max-age=0, s-maxage=600, stale-while-revalidate=3600';

app.use('*', async (c, next) => {
  const url = new URL(c.req.url);
  if (url.hostname.startsWith('www.')) { url.hostname = url.hostname.slice(4); return c.redirect(url.toString(), 301); }
  const p = url.pathname;
  if (p !== '/' && !p.endsWith('/') && !/\.(txt|xml|svg|yaml|yml|json|ico|png|jpg|jpeg|webp|css|js)$/.test(p) && !p.startsWith('/sub/') && !p.startsWith('/api/')) {
    url.pathname = p + '/';
    return c.redirect(url.toString(), 301);
  }
  await next();
  c.header('X-Content-Type-Options', 'nosniff');
  c.header('Referrer-Policy', 'strict-origin-when-cross-origin');
  c.header('X-Frame-Options', 'SAMEORIGIN');
});

function site(env: Env) { return env.SITE_URL.replace(/\/+$/, ''); }
function html(c: any, body: string, status: any = 200, cache = HTML_CACHE) {
  c.header('Cache-Control', cache);
  c.header('Content-Type', 'text/html; charset=utf-8');
  return c.body(body, status);
}
function bars(entries: [string, number][], max = 8): string {
  const list = entries.slice(0, max);
  if (!list.length) return '<div class="empty">暂无数据</div>';
  const top = Math.max(1, list[0][1]);
  return `<div class="bars">${list.map(([name, n]) => `<div class="bar"><span class="t" title="${esc(name)}">${esc(name)}</span><div class="track"><div class="fill" style="width:${Math.max(4, Math.round((n / top) * 100))}%"></div></div><span class="n">${n}</span></div>`).join('')}</div>`;
}
const TYPE_LABEL: Record<string, string> = { ss: 'Shadowsocks', vmess: 'VMess', vless: 'VLESS', trojan: 'Trojan', hysteria2: 'Hysteria2', hysteria: 'Hysteria', tuic: 'TUIC', ssr: 'SSR', wireguard: 'WireGuard', anytls: 'AnyTLS' };
function typeName(t: string) { return TYPE_LABEL[t] || t.toUpperCase(); }

/* ------------------------------- Home ------------------------------- */
app.get('/', async (c) => {
  const env = c.env;
  const s = site(env);
  const today = shanghaiDay();
  let snap = await getSnapshot(env, today);
  const recent = await listSnapshots(env, 8);
  if (!snap && recent.length) snap = recent[0];
  const last6 = recent.filter((r) => r.day !== snap?.day).slice(0, 6);
  const day = snap?.day || today;
  const y = day.slice(0, 4), m = Number(day.slice(5, 7)), d = Number(day.slice(8, 10));
  const subYaml = `${s}/sub/${day}.yaml`;

  const homeFaq = [
    ...(GUIDE_BY_SLUG.get('clash-subscription-guide')?.faq || []),
    { q: 'ClashMint 的 Clash 订阅每天什么时候更新？', a: '每天上午自动更新当天 YAML 订阅，订阅链接按日期生成；也可使用 /sub/latest.yaml 固定地址，始终指向最新一天的配置。' },
  ];

  const hero = `<section class="term-hero">
  <div class="term-bar"><span class="dots" aria-hidden="true"><i></i><i></i><i></i></span><span class="term-title">clashmint — today</span><span class="term-time">${snap ? esc(fmtDateTime(snap.fetched_at)) : 'syncing…'}</span></div>
  <div class="term-body">
    <div class="term-cmd"><span class="p">$</span> ./clashmint status --date ${esc(day)} --format yaml ${snap ? '' : '--wait'}</div>
    <h1>${y}年${m}月${d}日 Clash 免费节点订阅 · 每日更新 YAML</h1>
    <p class="term-lead">${snap ? `今日共整理 <strong>${snap.proxy_count}</strong> 个 Clash 节点，包含 <strong>${snap.type_count}</strong> 种协议、<strong>${snap.group_count}</strong> 个策略组，覆盖 <strong>${snap.region_count}</strong> 个地区。复制下方 YAML 订阅链接，在 Clash Verge Rev / Mihomo 中导入即可使用。` : 'Clash 免费节点订阅每天自动更新（YAML 格式），适配 Clash Verge Rev、Mihomo、OpenClash 等客户端。今日数据正在同步，稍后刷新即可。'}</p>
    <div class="term-grid">
      <div class="term-cell"><span class="k">proxy_count</span><span class="v">${snap ? snap.proxy_count : '—'}</span><span class="u">个代理节点</span></div>
      <div class="term-cell"><span class="k">type_count</span><span class="v">${snap ? snap.type_count : '—'}</span><span class="u">协议类型</span></div>
      <div class="term-cell"><span class="k">group_count</span><span class="v">${snap ? snap.group_count : '—'}</span><span class="u">策略组</span></div>
      <div class="term-cell"><span class="k">region_count</span><span class="v">${snap ? snap.region_count : '—'}</span><span class="u">覆盖地区</span></div>
    </div>
  </div>
</section>`;

  const subCard = `<section class="card" id="subscribe">
  <h2>今日 Clash 订阅链接 <span class="sub">${esc(day)} · YAML</span></h2>
  <p class="lead">适用于 Clash Verge Rev、Clash Meta、Mihomo、OpenClash 等 Clash / Mihomo 内核客户端。</p>
  <div class="cmd-row">
    <div class="cmd-meta"><span class="badge">YAML</span><span class="cmd-label">Clash / Mihomo 订阅</span></div>
    <div class="cmd-actions"><button class="btn" type="button" data-copy="${esc(subYaml)}">复制 YAML 订阅</button><a class="btn ghost" href="/sub/${day}.yaml" target="_blank" rel="noopener">查看文件</a></div>
    <div class="cmd-code"><span class="p">$</span><code>${esc(subYaml)}</code></div>
  </div>
  <p class="hint">固定地址：<code>/sub/latest.yaml</code> 始终指向当天最新配置。不会导入？看 <a href="/guides/clash-subscription-guide/">Clash Verge Rev 导入教程</a>；只有 TXT 订阅？用 <a href="/tools/sub-converter/">TXT 转 Clash 工具</a> 本地转换。</p>
</section>`;

  const statsGrid = snap ? `<div class="grid2">
  <section class="card"><h2>协议类型分布 <span class="sub">${snap.proxy_count} nodes</span></h2><p class="lead">今日 Clash 配置中各协议节点数量，新协议通常抗封锁能力更好。</p>${bars(Object.entries(snap.types).map(([k, v]) => [typeName(k), v] as [string, number]), 8)}</section>
  <section class="card"><h2>地区分布 <span class="sub">top 8 regions</span></h2><p class="lead">按节点名称中的国家/地区标识统计，选择节点时可作参考。</p>${bars(Object.entries(snap.regions), 8)}</section>
</div>` : '';

  const groupCard = snap && snap.groups.length ? `<section class="card"><h2>策略组 <span class="sub">proxy-groups</span></h2><p class="lead">今日配置内置的策略组名称，导入后在客户端「代理」页面可直接选择。</p><div class="tags">${snap.groups.slice(0, 16).map((g) => `<span class="chip">${esc(g)}</span>`).join('')}</div></section>` : '';

  const toolsCard = `<section class="card">
  <h2>ClashMint 在线工具 <span class="sub">local only · 不上传数据</span></h2>
  <p class="lead">除了每日订阅，这些工具可以帮你检查订阅、转换格式和定制规则。</p>
  <div class="tool-list">${TOOLS.map((t) => `<a class="tool-row" href="/tools/${t.slug}/"><span class="tool-arrow" aria-hidden="true">→</span><span class="tool-name">${esc(t.name)}</span><span class="tool-desc">${esc(t.summary)}</span></a>`).join('')}</div>
</section>`;

  const trendRows = [snap, ...last6].filter(Boolean).map((x: any) => `<tr><td><a href="/archive/${x.day.slice(0, 7)}/">${esc(x.day)}</a></td><td>${x.proxy_count}</td><td>${x.type_count}</td><td>${x.group_count}</td><td><a href="/sub/${x.day}.yaml">YAML</a></td></tr>`).join('');
  const trend = `<section class="card"><h2>近 7 天 Clash 节点趋势 <span class="sub">last 7 days</span></h2><p class="lead">每日代理数量、协议类型与策略组变化，完整历史见 <a href="/archive/">历史归档</a>。</p><div class="table-wrap"><table><thead><tr><th>date</th><th>proxies</th><th>types</th><th>groups</th><th>file</th></tr></thead><tbody>${trendRows || '<tr><td colspan="5" class="empty">暂无数据</td></tr>'}</tbody></table></div></section>`;

  const steps = `<section class="card"><h2>三步用上今天的 Clash 节点 <span class="sub">quickstart</span></h2><p class="lead">第一次使用建议先看 <a href="/guides/clash-subscription-guide/">Clash Verge Rev 导入教程</a>。</p><div class="steps">
    <div class="step"><b><i>01</i>安装 Clash 客户端</b><p>Windows / macOS / Linux 推荐 Clash Verge Rev（Mihomo 内核），路由器可用 OpenClash。</p></div>
    <div class="step"><b><i>02</i>导入 YAML 订阅</b><p>复制上方 YAML 订阅链接，在客户端「订阅 / Profiles」中粘贴并导入。</p></div>
    <div class="step"><b><i>03</i>选节点开代理</b><p>测速后选择低延迟节点或使用 AUTO 组，打开系统代理 / TUN 模式即可。</p></div>
  </div></section>`;

  const faq = `<section class="card"><h2>常见问题 <span class="sub">faq</span></h2>${faqBlock(homeFaq)}</section>`;
  const notice = `<div class="notice">提示：ClashMint 每天更新 Clash YAML 订阅，免费节点来自公开分享，可能随时失效。请勿在代理环境下登录网银等重要账户；详见 <a href="/about/">关于我们</a>。</div>`;

  const body = `${hero}${subCard}${statsGrid}${groupCard}${toolsCard}${trend}${steps}${faq}${notice}`;
  const tdk = buildHomeTdk(env, day, snap);
  const page = layout({
    title: tdk.title, description: tdk.description, canonical: `${s}/`, siteUrl: s, brand: env.BRAND, gaId: env.GA_ID, active: 'home',
    jsonLd: [websiteLd(env), orgLd(env), faqLd(homeFaq), breadcrumbLd([{ name: '首页', url: `${s}/` }])],
    body,
  });
  return html(c, page);
});

/* ------------------------------- Tools ------------------------------- */
app.get('/tools/', async (c) => {
  const env = c.env, s = site(env);
  const hotPaths = await getHotPaths(env);
  const tools = rankByHot(TOOLS, hotPaths, (t) => `/tools/${t.slug}/`);
  const body = `<div class="page-head"><nav class="crumbs"><a href="/">首页</a><span>/</span>在线工具</nav><h1>Clash 在线工具</h1><p>三个纯浏览器本地运行的小工具：订阅转换、订阅检测、分流规则生成，不上传任何数据。</p></div>
  <div class="guide-grid">${tools.map((t) => `<a class="guide-card" href="/tools/${t.slug}/"><span class="tag">本地运行</span><h2>${esc(t.title)}</h2><p>${esc(t.summary)}</p></a>`).join('')}</div>`;
  const page = layout({
    title: `Clash 在线工具：订阅转换 / 订阅检测 / 分流规则生成 - ${env.BRAND}`,
    description: 'ClashMint 免费在线工具合集：TXT 转 Clash 订阅转换、订阅节点检测、分流规则生成，全部在浏览器本地运行，不上传数据。',
    canonical: `${s}/tools/`, siteUrl: s, brand: env.BRAND, gaId: env.GA_ID, active: 'tools',
    jsonLd: [breadcrumbLd([{ name: '首页', url: `${s}/` }, { name: '在线工具', url: `${s}/tools/` }]), collectionPageLd('Clash 在线工具', '订阅转换、订阅检测与分流规则生成', `${s}/tools/`, TOOLS.map((t) => ({ name: t.name, url: `${s}/tools/${t.slug}/` })))],
    body,
  });
  return html(c, page);
});

app.get('/tools/:slug/', async (c) => {
  const env = c.env, s = site(env);
  const t = TOOL_BY_SLUG.get(c.req.param('slug').replace(/\/+$/, ''));
  if (!t) return c.notFound();
  const url = `${s}/tools/${t.slug}/`;
  const descOverride = await getDescriptionOverride(env, `/tools/${t.slug}/`);
  const body = `<article class="article"><nav class="crumbs"><a href="/">首页</a><span>/</span><a href="/tools/">在线工具</a><span>/</span>${esc(t.name)}</nav>
  <h1>${esc(t.h1)}</h1><p class="meta" style="color:var(--muted);font-size:14.5px">${esc(t.summary)}</p>
  <section class="card">${t.body}</section></article>`;
  const page = layout({
    title: t.title, description: descOverride || t.description, canonical: url, siteUrl: s, brand: env.BRAND, gaId: env.GA_ID, active: 'tools', ogType: 'website',
    jsonLd: [webAppLd(t, env), breadcrumbLd([{ name: '首页', url: `${s}/` }, { name: '在线工具', url: `${s}/tools/` }, { name: t.name, url }])],
    body: `${body}<script>${t.script}</script>`,
  });
  return html(c, page);
});

/* ------------------------------ Archive ------------------------------ */
app.get('/archive/', async (c) => {
  const env = c.env, s = site(env);
  const res = await env.DB.prepare(`SELECT substr(day,1,7) AS ym, COUNT(*) AS days, MAX(day) AS last_day, SUM(proxy_count) AS total FROM snapshots GROUP BY ym ORDER BY ym DESC LIMIT 36`).all<any>();
  const rows = (res.results || []).map((mo: any) => `<div class="month-row"><div><a class="m" href="/archive/${mo.ym}/">${esc(mo.ym.replace('-', ' 年 '))} 月</a> <span class="d">· 收录 ${mo.days} 天 · 累计 ${mo.total} 个 Clash 节点</span></div><div class="tags"><span class="chip">最新 ${esc(mo.last_day)}</span><a class="btn ghost sm" href="/archive/${mo.ym}/">查看月度归档</a></div></div>`).join('');
  const body = `<div class="page-head"><nav class="crumbs"><a href="/">首页</a><span>/</span>历史归档</nav><h1>Clash 免费节点历史归档</h1><p>按月份查看每天 Clash 节点数量、协议类型与策略组，并下载对应日期的 YAML 订阅文件。</p></div><section class="card">${rows || '<div class="empty">归档数据准备中，请稍后访问。</div>'}</section>`;
  const page = layout({ title: `Clash 免费节点历史归档 - ${env.BRAND}`, description: 'ClashMint 每日 Clash 免费节点订阅的历史归档：按月份查看每天的代理数量、协议类型与地区分布，下载 YAML 订阅文件。', canonical: `${s}/archive/`, siteUrl: s, brand: env.BRAND, gaId: env.GA_ID, active: 'archive', jsonLd: [breadcrumbLd([{ name: '首页', url: `${s}/` }, { name: '历史归档', url: `${s}/archive/` }])], body });
  return html(c, page);
});

app.get('/archive/:ym/', async (c) => {
  const env = c.env, s = site(env);
  const ym = c.req.param('ym').replace(/\/+$/, '');
  if (!/^\d{4}-\d{2}$/.test(ym)) return c.notFound();
  const res = await env.DB.prepare('SELECT * FROM snapshots WHERE day LIKE ?1 ORDER BY day DESC').bind(`${ym}-%`).all<any>();
  const rows = (res.results || []).map((r: any) => {
    const types = Object.entries(JSON.parse(r.types || '{}')).slice(0, 4).map(([k, v]) => `<span class="chip">${esc(typeName(k))} ${v}</span>`).join('');
    const regs = Object.keys(JSON.parse(r.regions || '{}')).slice(0, 3).map((k) => `<span class="chip">${esc(k)}</span>`).join('');
    return `<tr><td><strong>${esc(r.day)}</strong></td><td>${r.proxy_count}</td><td><div class="tags">${types}</div></td><td><div class="tags">${regs}</div></td><td><a href="/sub/${r.day}.yaml">YAML</a></td></tr>`;
  }).join('');
  if (!rows) return c.notFound();
  const body = `<div class="page-head"><nav class="crumbs"><a href="/">首页</a><span>/</span><a href="/archive/">历史归档</a><span>/</span>${esc(ym)}</nav><h1>${esc(ym)} Clash 免费节点订阅归档</h1><p>以下为 ${esc(ym)} 每天更新的 Clash 节点记录与 YAML 订阅文件。</p></div><section class="card"><div class="table-wrap"><table><thead><tr><th>日期</th><th>节点数</th><th>主要协议</th><th>主要地区</th><th>订阅</th></tr></thead><tbody>${rows}</tbody></table></div></section>`;
  const page = layout({ title: `${ym} Clash 免费节点归档 - ${env.BRAND}`, description: `${ym} ClashMint 每日 Clash 免费节点订阅归档：查看每天代理节点数量、协议类型与地区分布，下载当天 Clash YAML 订阅。`, canonical: `${s}/archive/${ym}/`, siteUrl: s, brand: env.BRAND, gaId: env.GA_ID, active: 'archive', jsonLd: [breadcrumbLd([{ name: '首页', url: `${s}/` }, { name: '历史归档', url: `${s}/archive/` }, { name: ym, url: `${s}/archive/${ym}/` }])], body });
  return html(c, page);
});

/* --------------------------- Subscription files --------------------------- */
app.get('/sub/:file', async (c) => {
  const env = c.env;
  const file = c.req.param('file');
  const m = file.match(/^(today|latest|\d{4}-\d{2}-\d{2})\.yaml$/);
  if (!m) return c.text('Not Found', 404);
  let day = m[1];
  if (day === 'today' || day === 'latest') day = shanghaiDay();
  let content = await getSubscription(env, day, 'yaml');
  let usedDay = day;
  if (!content) {
    const latest = await listSnapshots(env, 1);
    if (!latest.length) return c.text('Not Found', 404);
    usedDay = latest[0].day;
    content = await getSubscription(env, usedDay, 'yaml');
    if (!content) return c.text('Not Found', 404);
  }
  c.header('Cache-Control', 'public, max-age=300, s-maxage=600');
  c.header('Content-Type', 'text/yaml; charset=utf-8');
  c.header('Content-Disposition', `inline; filename="${usedDay}.yaml"`);
  return c.body(content);
});

/* ------------------------------- Guides ------------------------------- */
function guideCard(g: Guide): string {
  return `<a class="guide-card" href="/guides/${g.slug}/"><span class="tag">${esc(g.tag)}</span><h2>${esc(g.title)}</h2><p>${esc(g.description)}</p></a>`;
}
app.get('/guides/', async (c) => {
  const env = c.env, s = site(env);
  const hotPaths = await getHotPaths(env);
  const list = rankByHot([...GUIDES].sort((a, b) => (a.published < b.published ? 1 : -1)), hotPaths, (g) => `/guides/${g.slug}/`);
  const body = `<div class="page-head"><nav class="crumbs"><a href="/">首页</a><span>/</span>Clash 教程</nav><h1>Clash 使用教程与排错指南</h1><p>从 Clash Verge Rev 导入订阅，到分流规则写法、节点超时排查与配置文件解读。</p></div><div class="guide-grid">${list.map(guideCard).join('')}</div>`;
  const page = layout({ title: `Clash 使用教程与排错指南 - ${env.BRAND}`, description: 'Clash 教程合集：Clash Verge Rev 导入 YAML 订阅、节点全部超时排查、分流规则写法、yaml 配置文件结构、Mihomo 与 Clash 的区别。', canonical: `${s}/guides/`, siteUrl: s, brand: env.BRAND, gaId: env.GA_ID, active: 'guides', jsonLd: [breadcrumbLd([{ name: '首页', url: `${s}/` }, { name: 'Clash 教程', url: `${s}/guides/` }]), collectionPageLd('Clash 使用教程', 'Clash 订阅导入与排错教程合集', `${s}/guides/`, list.map((g) => ({ name: g.title, url: `${s}/guides/${g.slug}/` })))], body });
  return html(c, page);
});
app.get('/guides/:slug/', async (c) => {
  const env = c.env, s = site(env);
  const g = GUIDE_BY_SLUG.get(c.req.param('slug').replace(/\/+$/, ''));
  if (!g) return c.notFound();
  const hotPaths = await getHotPaths(env);
  const related = rankByHot(GUIDES.filter((x) => x.slug !== g.slug), hotPaths, (x) => `/guides/${x.slug}/`).slice(0, 2);
  const canonical = `${s}/guides/${g.slug}/`;
  const descOverride = await getDescriptionOverride(env, `/guides/${g.slug}/`);
  const body = `<article class="article"><nav class="crumbs"><a href="/">首页</a><span>/</span><a href="/guides/">Clash 教程</a><span>/</span>${esc(g.tag)}</nav><h1>${esc(g.h1)}</h1><div class="meta"><span>${esc(env.BRAND)}编辑部</span><span>更新于 ${esc(g.modified)}</span><span>约 ${g.readingMinutes} 分钟读完</span></div>${g.html}${g.faq ? `<h2>常见问题</h2>${faqBlock(g.faq)}` : ''}<section class="card" style="margin-top:26px"><h2>获取今日 Clash 订阅</h2><p class="lead">回到首页复制今天的 Clash / Mihomo YAML 订阅链接，每天自动更新。</p><a class="btn" href="/">查看今日 Clash 免费节点</a></section><h2>相关阅读</h2><div class="guide-grid">${related.map(guideCard).join('')}</div></article>`;
  const lds: object[] = [articleLd(g, env), breadcrumbLd([{ name: '首页', url: `${s}/` }, { name: 'Clash 教程', url: `${s}/guides/` }, { name: g.title, url: canonical }])];
  if (g.faq) lds.push(faqLd(g.faq));
  return html(c, layout({ title: `${g.title} - ${env.BRAND}`, description: descOverride || g.description, canonical, siteUrl: s, brand: env.BRAND, gaId: env.GA_ID, active: 'guides', ogType: 'article', jsonLd: lds, body }));
});

/* ----------------------------- Static pages ----------------------------- */
for (const key of Object.keys(STATIC_PAGES)) {
  const p = STATIC_PAGES[key];
  app.get(`/${key}/`, (c) => {
    const env = c.env, s = site(env), url = `${s}/${key}/`;
    const body = `<article class="article"><nav class="crumbs"><a href="/">首页</a><span>/</span>${esc(p.h1)}</nav><h1>${esc(p.h1)}</h1>${p.html}</article>`;
    return html(c, layout({
      title: p.title, description: p.description, canonical: url, siteUrl: s, brand: env.BRAND, gaId: env.GA_ID, active: key,
      jsonLd: [breadcrumbLd([{ name: '首页', url: `${s}/` }, { name: p.h1, url }]), { '@context': 'https://schema.org', '@type': key === 'about' ? 'AboutPage' : key === 'contact' ? 'ContactPage' : 'WebPage', name: p.h1, description: p.description, url, inLanguage: 'zh-CN' }],
      body,
    }));
  });
}

/* ------------------------------- Feeds ------------------------------- */
app.get('/robots.txt', (c) => {
  const s = site(c.env);
  return c.text(`User-agent: *\nAllow: /\nDisallow: /api/\n\nSitemap: ${s}/sitemap.xml\n`, 200, { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'public, max-age=3600' });
});
app.get('/sitemap.xml', async (c) => {
  const env = c.env, s = site(env);
  const latest = await listSnapshots(env, 1);
  const homeMod = latest[0]?.day || PAGE_LASTMOD;
  const months = await env.DB.prepare('SELECT substr(day,1,7) AS ym, MAX(day) AS last_day FROM snapshots GROUP BY ym ORDER BY ym DESC LIMIT 36').all<any>();
  const urls: { loc: string; lastmod: string; freq: string; pri: string }[] = [
    { loc: `${s}/`, lastmod: homeMod, freq: 'daily', pri: '1.0' },
    { loc: `${s}/tools/`, lastmod: PAGE_LASTMOD, freq: 'monthly', pri: '0.8' },
    { loc: `${s}/archive/`, lastmod: homeMod, freq: 'daily', pri: '0.6' },
    { loc: `${s}/guides/`, lastmod: PAGE_LASTMOD, freq: 'weekly', pri: '0.7' },
  ];
  for (const t of TOOLS) urls.push({ loc: `${s}/tools/${t.slug}/`, lastmod: PAGE_LASTMOD, freq: 'monthly', pri: '0.8' });
  for (const g of GUIDES) urls.push({ loc: `${s}/guides/${g.slug}/`, lastmod: g.modified, freq: 'monthly', pri: '0.7' });
  for (const mo of months.results || []) urls.push({ loc: `${s}/archive/${mo.ym}/`, lastmod: mo.last_day, freq: 'daily', pri: '0.5' });
  urls.push({ loc: `${s}/about/`, lastmod: PAGE_LASTMOD, freq: 'yearly', pri: '0.3' }, { loc: `${s}/contact/`, lastmod: PAGE_LASTMOD, freq: 'yearly', pri: '0.3' }, { loc: `${s}/privacy/`, lastmod: PAGE_LASTMOD, freq: 'yearly', pri: '0.2' });
  const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map((u) => `<url><loc>${esc(u.loc)}</loc><lastmod>${u.lastmod}</lastmod><changefreq>${u.freq}</changefreq><priority>${u.pri}</priority></url>`).join('\n')}\n</urlset>`;
  return c.body(xml, 200, { 'Content-Type': 'application/xml; charset=utf-8', 'Cache-Control': 'public, max-age=600, s-maxage=1800' });
});
app.get('/rss.xml', (c) => {
  const env = c.env, s = site(env);
  const list = [...GUIDES].sort((a, b) => (a.published < b.published ? 1 : -1));
  const items = list.map((g) => `<item><title>${esc(g.title)}</title><link>${s}/guides/${g.slug}/</link><guid isPermaLink="true">${s}/guides/${g.slug}/</guid><pubDate>${new Date(`${g.published}T09:00:00+08:00`).toUTCString()}</pubDate><description>${esc(g.description)}</description></item>`).join('\n');
  return c.body(`<?xml version="1.0" encoding="UTF-8"?>\n<rss version="2.0"><channel><title>${esc(env.BRAND)} - Clash 免费节点订阅与教程</title><link>${s}/</link><description>${esc(env.SITE_DESC)}</description><language>zh-CN</language>\n${items}\n</channel></rss>`, 200, { 'Content-Type': 'application/rss+xml; charset=utf-8', 'Cache-Control': 'public, max-age=600' });
});
app.get('/favicon.svg', (c) => {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="6" fill="#090d0b"/><rect x="4" y="4" width="56" height="56" rx="4" fill="none" stroke="#2b3d34" stroke-width="2"/><path d="M18 22l11 10-11 10" fill="none" stroke="#4ade9a" stroke-width="5" stroke-linecap="square"/><path d="M34 42h14" stroke="#4ade9a" stroke-width="5"/></svg>`;
  return c.body(svg, 200, { 'Content-Type': 'image/svg+xml', 'Cache-Control': 'public, max-age=86400' });
});

/* -------------------------------- APIs -------------------------------- */
app.get('/api/today', async (c) => {
  const env = c.env, s = site(env), today = shanghaiDay();
  let snap = await getSnapshot(env, today);
  if (!snap) { const l = await listSnapshots(env, 1); snap = l[0] || null; }
  if (!snap) return c.json({ ok: false, error: 'no data yet' }, 404);
  c.header('Cache-Control', 'public, max-age=60, s-maxage=300');
  return c.json({ ok: true, data: snap, subscribe: { yaml: `${s}/sub/${snap.day}.yaml` } });
});
app.get('/api/health', (c) => c.json({ ok: true, service: 'clashmint', time: new Date().toISOString() }));
app.all('/api/admin/collect', async (c) => {
  const env = c.env;
  const token = c.req.query('token') || c.req.header('x-admin-token') || '';
  if (!env.ADMIN_TOKEN || token !== env.ADMIN_TOKEN) return c.json({ ok: false, error: 'unauthorized' }, 401);
  const day = c.req.query('day'), days = c.req.query('days'), backfill = Number(c.req.query('backfill') || '0');
  const opts: { backfill?: number; days?: string[] } = {};
  if (day && /^\d{4}-\d{2}-\d{2}$/.test(day)) opts.days = [day];
  else if (days) opts.days = days.split(',').map((d) => d.trim()).filter((d) => /^\d{4}-\d{2}-\d{2}$/.test(d));
  else if (backfill > 0) opts.backfill = Math.min(120, Math.floor(backfill));
  try { return c.json({ ok: true, ...(await collectDays(env, opts)) }); } catch (e: any) { return c.json({ ok: false, error: String(e?.message || e) }, 500); }
});
app.all('/api/admin/audit', async (c) => {
  const env = c.env;
  const token = c.req.query('token') || c.req.header('x-admin-token') || '';
  if (!env.ADMIN_TOKEN || token !== env.ADMIN_TOKEN) return c.json({ ok: false, error: 'unauthorized' }, 401);
  try {
    if (c.req.query('history') === '1') {
      const res = await env.DB.prepare('SELECT day, checked_at, status, details FROM audits ORDER BY day DESC LIMIT 30').all<any>();
      const history = (res.results || []).map((r: any) => ({ day: r.day, checked_at: r.checked_at, status: r.status, ...JSON.parse(r.details || '{}') }));
      return c.json({ ok: true, history });
    }
    const audit = await auditLatest(env, { day: c.req.query('day') || undefined });
    return c.json({ ok: true, audit });
  } catch (e: any) {
    return c.json({ ok: false, error: String(e?.message || e) }, 500);
  }
});

app.all('/api/admin/seo', async (c) => {
  const env = c.env;
  const token = c.req.query('token') || c.req.header('x-admin-token') || '';
  if (!env.ADMIN_TOKEN || token !== env.ADMIN_TOKEN) return c.json({ ok: false, error: 'unauthorized' }, 401);
  try {
    if (c.req.query('history') === '1') {
      const res = await env.DB.prepare('SELECT day, checked_at, status, error, ga, gsc, actions FROM seo_daily ORDER BY day DESC LIMIT 30').all<any>();
      const history = (res.results || []).map((r: any) => ({ day: r.day, checked_at: r.checked_at, status: r.status, error: r.error, ga: JSON.parse(r.ga || '{}'), gsc: JSON.parse(r.gsc || '{}'), actions: JSON.parse(r.actions || '[]') }));
      return c.json({ ok: true, history });
    }
    const seo = await runSeoReview(env, { day: c.req.query('day') || undefined });
    return c.json({ ok: true, seo });
  } catch (e: any) {
    return c.json({ ok: false, error: String(e?.message || e) }, 500);
  }
});

app.notFound((c) => {
  const env = c.env, s = site(env);
  const body = `<div class="page-head" style="text-align:center;padding:40px 0 10px"><h1>404 · 页面不存在</h1><p>你访问的页面可能已被移除，或者链接输入有误。</p></div><section class="card" style="text-align:center"><p class="lead">回到首页查看今日 Clash 免费节点订阅，或者试试在线工具。</p><a class="btn" href="/">查看今日 Clash 节点</a> <a class="btn ghost" href="/tools/">在线工具</a></section>`;
  return html(c, layout({ title: `页面不存在 - ${env.BRAND}`, description: '页面不存在', canonical: `${s}/404/`, siteUrl: s, brand: env.BRAND, gaId: env.GA_ID, noindex: true, body }), 404, 'no-store');
});
app.onError(() => new Response('服务暂时不可用，请稍后再试。', { status: 500 }));

export default {
  fetch: (req: Request, env: Env, ctx: ExecutionContext) => app.fetch(req, env, ctx),
  scheduled: async (_e: ScheduledEvent, env: Env, ctx: ExecutionContext) => {
    ctx.waitUntil((async () => {
      try { await collectDays(env); } catch { /* collect error */ }
      try { await auditLatest(env); } catch { /* audit error */ }
    })());
  },
};
