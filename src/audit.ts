import type { Env, ClashSnapshot } from './types';
import { getSnapshot, listSnapshots, getSubscription, shanghaiDay, shiftDay } from './collect';
import { runSeoReview } from './seo-insights';

export type AuditLevel = 'ok' | 'warn' | 'fail';
export interface AuditCheck { id: string; level: AuditLevel; label: string; detail: string; }
export interface HomeTdk { title: string; description: string; keywords: string[]; }
export interface AuditResult {
  day: string;
  data_day: string;
  checked_at: string;
  status: AuditLevel;
  fresh: boolean;
  metrics: Record<string, number>;
  checks: AuditCheck[];
  tdk: HomeTdk;
  tdk_ok: boolean;
  seo?: any;
}

/** Home page TDK is generated from the daily snapshot, so it updates automatically every day. */
export function buildHomeTdk(env: Env, day: string, snap: ClashSnapshot | null): HomeTdk {
  const y = day.slice(0, 4), m = Number(day.slice(5, 7)), d = Number(day.slice(8, 10));
  // 首页 title 保持稳定（核心关键词 + 品牌，不含每日日期）；日期放在 H1 与 description 中，随当天数据更新。
  const title = `Clash 免费节点订阅｜Clash / Mihomo YAML 每日更新 - ${env.BRAND}`;
  const description = snap
    ? `${y}年${m}月${d}日 Clash 免费节点订阅已更新：共 ${snap.proxy_count} 个节点，${snap.type_count} 种协议、${snap.group_count} 个策略组，覆盖 ${snap.region_count} 个地区，提供 Clash / Mihomo YAML 订阅链接，每天更新。`
    : env.SITE_DESC;
  const keywords = ['Clash节点', 'Clash免费节点', 'Clash订阅', 'Mihomo', 'Clash Verge Rev', 'YAML订阅', '免费节点'];
  return { title, description, keywords };
}

async function writeAudit(env: Env, r: AuditResult): Promise<void> {
  const details = JSON.stringify({ data_day: r.data_day, fresh: r.fresh, metrics: r.metrics, checks: r.checks, tdk: r.tdk, tdk_ok: r.tdk_ok, seo: r.seo || null });
  await env.DB.prepare(
    `INSERT INTO audits (day, checked_at, status, details) VALUES (?1, ?2, ?3, ?4)
     ON CONFLICT(day) DO UPDATE SET checked_at=?2, status=?3, details=?4`
  ).bind(r.day, r.checked_at, r.status, details).run();
}

/** Daily data audit: freshness, proxy/type/group stats, consistency, YAML file, anomaly, TDK. */
export async function auditLatest(env: Env, opts: { day?: string } = {}): Promise<AuditResult> {
  const targetDay = opts.day && /^\d{4}-\d{2}-\d{2}$/.test(opts.day) ? opts.day : shanghaiDay();
  let snap = await getSnapshot(env, targetDay);
  const fresh = !!snap;
  if (!snap) {
    const latest = await listSnapshots(env, 1);
    if (latest.length) snap = await getSnapshot(env, latest[0].day);
  }
  const dataDay = snap?.day || targetDay;
  const checkedAt = new Date().toISOString();
  const checks: AuditCheck[] = [];
  const add = (id: string, level: AuditLevel, label: string, detail: string) => { checks.push({ id, level, label, detail }); };
  const metrics: Record<string, number> = {};
  const tdk = buildHomeTdk(env, dataDay, snap);
  add('fresh', fresh ? 'ok' : 'fail', '当天数据已更新', fresh ? `${targetDay} 快照已生成` : `${targetDay} 暂无新快照，当前展示 ${dataDay} 的数据`);

  if (!snap) {
    add('snapshot', 'fail', '快照存在', '没有任何历史快照');
    add('tdk_title', 'fail', 'TDK · 标题', `缺少当天数据：${tdk.title}`);
    add('tdk_description', 'fail', 'TDK · 描述', '缺少当天数据，退回站点默认描述');
    add('tdk_keywords', 'warn', 'TDK · 关键词', tdk.keywords.join(' / '));
    const r: AuditResult = { day: targetDay, data_day: dataDay, checked_at: checkedAt, status: 'fail', fresh: false, metrics, checks, tdk, tdk_ok: false, seo: null };
    await writeAudit(env, r);
    return r;
  }

  const typeCount = Object.keys(snap.types || {}).length;
  const regionCount = Object.keys(snap.regions || {}).length;
  const groupCount = (snap.groups || []).length;
  metrics.proxy_count = snap.proxy_count;
  metrics.type_count = typeCount;
  metrics.region_count = regionCount;
  metrics.group_count = groupCount;
  add('snapshot', 'ok', '快照存在', `数据日期 ${snap.day} · 抓取于 ${snap.fetched_at}`);
  add('nodes', snap.proxy_count > 0 ? 'ok' : 'fail', '代理节点数量', `${snap.proxy_count} 个 Clash 节点`);
  add('protocols', typeCount > 0 ? 'ok' : 'fail', '协议统计', typeCount ? Object.entries(snap.types).map(([k, v]) => `${k} ${v}`).join('、') : '协议分布为空');
  add('regions', regionCount > 0 ? 'ok' : 'fail', '地区统计', regionCount ? Object.entries(snap.regions).slice(0, 6).map(([k, v]) => `${k} ${v}`).join('、') : '地区分布为空');
  add('groups', groupCount > 0 ? 'ok' : 'fail', '策略组', groupCount ? `${groupCount} 个：${(snap.groups || []).slice(0, 6).join('、')}` : '未解析到 proxy-groups');
  const tsum = Object.values(snap.types || {}).reduce((a, b) => a + b, 0);
  const rsum = Object.values(snap.regions || {}).reduce((a, b) => a + b, 0);
  add('consistency', tsum === snap.proxy_count && rsum === snap.proxy_count ? 'ok' : 'warn', '统计一致性', `协议合计 ${tsum} / 地区合计 ${rsum} / 代理节点 ${snap.proxy_count}`);

  const yaml = await getSubscription(env, dataDay);
  const filesOk = !!(yaml && yaml.length > 20 && yaml.includes('proxies:'));
  add('files', filesOk ? 'ok' : 'fail', 'YAML 订阅文件', filesOk ? `YAML ${yaml!.length} 字符 · 含 proxies 段` : `YAML 文件缺失或异常（${yaml ? yaml.length : 0} 字符）`);
  metrics.file_bytes = yaml ? yaml.length : 0;

  const prev = await getSnapshot(env, shiftDay(dataDay, -1));
  const sameSource = !!prev && JSON.stringify(prev.sources || []) === JSON.stringify(snap.sources || []);
  if (prev && !sameSource) {
    add('anomaly', 'ok', '环比波动', '数据源已切换，跳过环比波动判断');
  } else if (prev && prev.proxy_count > 0) {
    const ratio = snap.proxy_count / prev.proxy_count;
    metrics.prev_proxy_count = prev.proxy_count;
    const level: AuditLevel = ratio < 0.4 || ratio > 2.5 ? 'warn' : 'ok';
    add('anomaly', level, '环比波动', `较前一日 ${prev.proxy_count} 个${ratio >= 1 ? '增加' : '减少'} ${Math.abs(Math.round((ratio - 1) * 100))}%`);
  } else {
    add('anomaly', 'ok', '环比波动', '无前一日快照可对比');
  }

  const dateLabel = `${Number(dataDay.slice(5, 7))}月${Number(dataDay.slice(8, 10))}日`;
  const titleOk = tdk.title.length >= 12 && tdk.title.length <= 75 && !/\d{4}年\d{1,2}月\d{1,2}日/.test(tdk.title) && ['Clash', 'Mihomo', 'YAML', '免费节点'].every((k) => tdk.title.includes(k));
  add('tdk_title', titleOk ? 'ok' : 'warn', 'TDK · 标题（稳定）', `${tdk.title}（${tdk.title.length} 字，不含每日日期）`);
  const descOk = tdk.description.length >= 20 && tdk.description.length <= 180 && tdk.description.includes(String(snap.proxy_count)) && tdk.description.includes(dateLabel);
  add('tdk_description', descOk ? 'ok' : 'warn', 'TDK · 描述', `${tdk.description}（${tdk.description.length} 字）`);
  const allText = `${tdk.title} ${tdk.description}`;
  const missing = ['Clash', 'Mihomo', '免费节点', 'YAML'].filter((k) => !allText.includes(k));
  add('tdk_keywords', missing.length ? 'warn' : 'ok', 'TDK · 关键词', missing.length ? `缺少关键词：${missing.join('、')}` : `覆盖关键词：${tdk.keywords.join(' / ')}`);

  // ---- GA / GSC 数据与 SEO 优化 ----
  let seo: any = null;
  try {
    seo = await runSeoReview(env, { day: targetDay });
    const ga: any = seo.ga || {}, gsc: any = seo.gsc || {};
    const gaOk = !!ga.ok, gscOk = !!gsc.ok;
    add('ga', gaOk ? 'ok' : 'warn', 'GA4 数据', gaOk
      ? `近 7 天活跃用户 ${ga.users}、会话 ${ga.sessions}、浏览 ${ga.views}（对比前期 ${ga.prev_users} / ${ga.prev_sessions} / ${ga.prev_views}）`
      : `未获取：${ga.error || seo.error || '未知错误'}`);
    add('gsc', gscOk ? 'ok' : 'warn', 'GSC 数据', gscOk
      ? `近 7 天点击 ${gsc.clicks}、展示 ${gsc.impressions}、CTR ${(gsc.ctr * 100).toFixed(2)}%、平均排名 ${gsc.position ? gsc.position.toFixed(1) : '—'}（对比前期 ${gsc.prev_clicks} 次点击 / ${gsc.prev_impressions} 次展示）`
      : `未获取：${gsc.error || seo.error || '未知错误'}`);
    const acts: any[] = seo.actions || [];
    const autoActs = acts.filter((a) => a.auto);
    const oppActs = acts.filter((a) => a.level === 'opportunity' && !a.auto);
    const warnActs = acts.filter((a) => a.level === 'warn');
    add('seo', warnActs.length ? 'warn' : 'ok', 'SEO 优化', autoActs.length || oppActs.length || warnActs.length
      ? `自动优化 ${autoActs.length} 项、机会建议 ${oppActs.length} 条${warnActs.length ? `、提醒 ${warnActs.length} 条` : ''}：${String((warnActs[0] || autoActs[0] || oppActs[0])?.message || '').slice(0, 96)}`
      : '今日暂无可执行的优化项（等待 GSC/GA 积累更多数据）');
  } catch (e: any) {
    add('ga', 'warn', 'GA4 / GSC 数据', 'SEO 审查异常：' + String(e?.message || e));
  }

  const tdkOk = titleOk && descOk && missing.length === 0;
  const status: AuditLevel = checks.some((c) => c.level === 'fail') ? 'fail' : checks.some((c) => c.level === 'warn') ? 'warn' : 'ok';
  const r: AuditResult = { day: targetDay, data_day: dataDay, checked_at: checkedAt, status, fresh, metrics, checks, tdk, tdk_ok: tdkOk, seo };
  await writeAudit(env, r);
  return r;
}
