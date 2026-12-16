import type { Env, ClashSnapshot } from './types';

const TZ_OFFSET_MS = 8 * 60 * 60 * 1000;
const UA = 'Mozilla/5.0 (compatible; ClashMintBot/1.0; +https://clashmint.com/about/)';

export function shanghaiDay(ts = Date.now()): string {
  return new Date(ts + TZ_OFFSET_MS).toISOString().slice(0, 10);
}

export function shiftDay(day: string, delta: number): string {
  const d = new Date(day + 'T00:00:00Z');
  d.setUTCDate(d.getUTCDate() + delta);
  return d.toISOString().slice(0, 10);
}

const CN_REGIONS: [string[], string][] = [
  [['香港', '港'], '香港'], [['台湾', '台灣', '台北'], '台湾'], [['日本', '东京', '大阪'], '日本'],
  [['新加坡', '狮城'], '新加坡'],
  [['美国', '美國', '洛杉矶', '硅谷', '圣何塞', '西雅图', '纽约', '芝加哥', '达拉斯', '凤凰城', '亚特兰大', '迈阿密', '拉斯维加斯'], '美国'],
  [['韩国', '韓國', '首尔'], '韩国'], [['英国', '英國', '伦敦'], '英国'], [['德国', '德國', '法兰克福'], '德国'],
  [['荷兰', '荷蘭', '阿姆斯特丹'], '荷兰'], [['法国', '法國', '巴黎'], '法国'], [['加拿大', '多伦多', '温哥华'], '加拿大'],
  [['澳大利亚', '澳洲', '悉尼'], '澳大利亚'], [['俄罗斯', '俄羅斯', '莫斯科'], '俄罗斯'], [['印度'], '印度'],
  [['土耳其'], '土耳其'], [['巴西'], '巴西'], [['阿根廷'], '阿根廷'], [['意大利', '義大利', '米兰'], '意大利'],
  [['西班牙', '马德里'], '西班牙'], [['瑞士', '苏黎世'], '瑞士'], [['瑞典'], '瑞典'], [['芬兰'], '芬兰'],
  [['波兰'], '波兰'], [['乌克兰'], '乌克兰'], [['越南'], '越南'], [['泰国'], '泰国'], [['马来'], '马来西亚'],
  [['菲律宾'], '菲律宾'], [['印尼', '印度尼西亚'], '印度尼西亚'], [['阿联酋', '迪拜'], '阿联酋'], [['中国', '回国'], '中国'],
];
const CODE_REGIONS: Record<string, string> = {
  HK: '香港', TW: '台湾', JP: '日本', SG: '新加坡', US: '美国', USA: '美国', KR: '韩国', UK: '英国', GB: '英国',
  DE: '德国', NL: '荷兰', FR: '法国', CA: '加拿大', AU: '澳大利亚', RU: '俄罗斯', IN: '印度', TR: '土耳其',
  BR: '巴西', AR: '阿根廷', IT: '意大利', ES: '西班牙', CH: '瑞士', SE: '瑞典', FI: '芬兰', PL: '波兰',
  UA: '乌克兰', VN: '越南', TH: '泰国', MY: '马来西亚', PH: '菲律宾', ID: '印度尼西亚', AE: '阿联酋', CN: '中国',
};

export function detectRegion(rawName: string): string {
  const name = (rawName || '').trim();
  if (!name) return '其他';
  const cleaned = name.replace(/[\u{1F1E6}-\u{1F1FF}]{2}/gu, (m) => m);
  for (const [keys, region] of CN_REGIONS) {
    for (const k of keys) if (cleaned.includes(k)) return region;
  }
  const tokens = cleaned.toUpperCase().split(/[^A-Z0-9]+/).filter(Boolean);
  for (const t of tokens) if (CODE_REGIONS[t]) return CODE_REGIONS[t];
  return '其他';
}

function sortRecord(rec: Record<string, number>): Record<string, number> {
  return Object.fromEntries(Object.entries(rec).sort((a, b) => b[1] - a[1]));
}

export interface ClashParsed {
  proxyCount: number;
  types: Record<string, number>;
  regions: Record<string, number>;
  groups: string[];
}

/** Lightweight parser for a Clash / Mihomo YAML config (proxies, proxy-groups). */
export function parseClashYaml(yaml: string): ClashParsed {
  const types: Record<string, number> = {};
  const regions: Record<string, number> = {};
  const groups: string[] = [];
  let proxyCount = 0;
  const lines = yaml.split(/\r?\n/);
  let section = '';
  let inProxy = false;
  let curType = '';
  let curName = '';
  const flushProxy = () => {
    if (!inProxy) return;
    proxyCount++;
    const tp = (curType || 'unknown').toLowerCase();
    types[tp] = (types[tp] || 0) + 1;
    const rg = detectRegion(curName);
    regions[rg] = (regions[rg] || 0) + 1;
    inProxy = false;
    curType = '';
    curName = '';
  };
  for (const raw of lines) {
    if (/^[A-Za-z0-9_-]+:/.test(raw)) {
      flushProxy();
      section = raw.slice(0, raw.indexOf(':')).trim();
      continue;
    }
    const line = raw.trim();
    if (!line || line.startsWith('#')) continue;
    if (section === 'proxies') {
      if (line.startsWith('- ')) {
        flushProxy();
        inProxy = true;
        const mType = line.match(/type:\s*['"]?([A-Za-z0-9_-]+)/);
        const mName = line.match(/name:\s*['"]?([^,'"}]+)/);
        if (mType) curType = mType[1];
        if (mName) curName = mName[1].trim();
      } else if (inProxy) {
        if (!curType) { const m = line.match(/^type:\s*['"]?([A-Za-z0-9_-]+)/); if (m) curType = m[1]; }
        if (!curName) { const m = line.match(/^name:\s*['"]?([^'"}]+)/); if (m) curName = m[1].trim(); }
      }
    } else if (section === 'proxy-groups') {
      if (line.startsWith('- ')) {
        const m = line.match(/name:\s*['"]?([^,'"}]+)/);
        if (m) groups.push(m[1].trim());
      }
    }
  }
  flushProxy();
  return { proxyCount, types: sortRecord(types), regions: sortRecord(regions), groups: groups.slice(0, 30) };
}

export function sourceUrls(day: string): { yaml: string; txt: string } {
  const y = day.slice(0, 4), m = day.slice(5, 7), compact = day.replace(/-/g, '');
  return {
    yaml: `https://static.v2rayshare.net/${y}/${m}/${compact}.yaml`,
    txt: `https://static.v2rayshare.net/${y}/${m}/${compact}.txt`,
  };
}

async function fetchText(url: string): Promise<string | null> {
  try {
    const res = await fetch(url, {
      headers: { 'User-Agent': UA, Accept: '*/*' },
      signal: AbortSignal.timeout(15000),
      cf: { cacheTtl: 300, cacheEverything: true },
    });
    if (!res.ok) return null;
    const text = await res.text();
    return text && text.trim().length > 20 ? text : null;
  } catch {
    return null;
  }
}

async function storeDay(env: Env, day: string): Promise<{ day: string; ok: boolean; nodes?: number }> {
  const urls = sourceUrls(day);
  const yaml = await fetchText(urls.yaml);
  if (!yaml) return { day, ok: false };
  const parsed = parseClashYaml(yaml);
  const nowIso = new Date().toISOString();
  await env.DB.prepare(
    `INSERT INTO snapshots (day, fetched_at, proxy_count, type_count, region_count, group_count, types, regions, groups, sources)
     VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, ?9, ?10)
     ON CONFLICT(day) DO UPDATE SET fetched_at=?2, proxy_count=?3, type_count=?4, region_count=?5, group_count=?6, types=?7, regions=?8, groups=?9, sources=?10`
  ).bind(
    day, nowIso, parsed.proxyCount, Object.keys(parsed.types).length, Object.keys(parsed.regions).length,
    parsed.groups.length, JSON.stringify(parsed.types), JSON.stringify(parsed.regions), JSON.stringify(parsed.groups), JSON.stringify([urls.yaml])
  ).run();
  await env.DB.prepare(
    `INSERT INTO subscriptions (day, kind, content, bytes, updated_at) VALUES (?1, 'yaml', ?2, ?3, ?4)
     ON CONFLICT(day, kind) DO UPDATE SET content=?2, bytes=?3, updated_at=?4`
  ).bind(day, yaml, yaml.length, nowIso).run();
  await env.SUB.put(`sub:${day}:yaml`, yaml);
  return { day, ok: true, nodes: parsed.proxyCount };
}

export async function collectDays(env: Env, opts: { backfill?: number; days?: string[] } = {}) {
  const today = shanghaiDay();
  const results: { day: string; ok: boolean; nodes?: number }[] = [];
  if (opts.days && opts.days.length) {
    for (const d of opts.days) results.push(await storeDay(env, d));
  } else if (opts.backfill && opts.backfill > 0) {
    for (let i = 0; i < opts.backfill; i++) {
      const r = await storeDay(env, shiftDay(today, -i));
      results.push(r);
      if (!r.ok && i >= 3) break;
    }
  } else {
    for (const delta of [0, -1, -2]) results.push(await storeDay(env, shiftDay(today, delta)));
  }
  return { today, results };
}

function mapSnap(row: any): ClashSnapshot {
  return {
    day: row.day, fetched_at: row.fetched_at, proxy_count: row.proxy_count, type_count: row.type_count,
    region_count: row.region_count, group_count: row.group_count,
    types: JSON.parse(row.types || '{}'), regions: JSON.parse(row.regions || '{}'),
    groups: JSON.parse(row.groups || '[]'), sources: JSON.parse(row.sources || '[]'),
  };
}

export async function getSnapshot(env: Env, day: string): Promise<ClashSnapshot | null> {
  const row = await env.DB.prepare('SELECT * FROM snapshots WHERE day = ?1').bind(day).first<any>();
  return row ? mapSnap(row) : null;
}

export async function listSnapshots(env: Env, limit = 60, offset = 0): Promise<ClashSnapshot[]> {
  const res = await env.DB.prepare('SELECT * FROM snapshots ORDER BY day DESC LIMIT ?1 OFFSET ?2').bind(limit, offset).all<any>();
  return (res.results || []).map(mapSnap);
}

export async function getSubscription(env: Env, day: string, kind = 'yaml'): Promise<string | null> {
  const kv = await env.SUB.get(`sub:${day}:${kind}`);
  if (kv) return kv;
  const row = await env.DB.prepare('SELECT content FROM subscriptions WHERE day=?1 AND kind=?2').bind(day, kind).first<any>();
  return row ? (row.content as string) : null;
}
