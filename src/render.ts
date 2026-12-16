export function esc(s: unknown): string {
  return String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
}

export function fmtDateTime(iso: string): string {
  try {
    const d = new Date(new Date(iso).getTime() + 8 * 3600 * 1000);
    const p = (n: number) => String(n).padStart(2, '0');
    return `${d.getUTCFullYear()}-${p(d.getUTCMonth() + 1)}-${p(d.getUTCDate())} ${p(d.getUTCHours())}:${p(d.getUTCMinutes())}`;
  } catch { return iso; }
}

const CSS = `
*{box-sizing:border-box}
html{-webkit-text-size-adjust:100%;scroll-behavior:smooth}
:root{--bg:#090d0b;--panel:#0d1411;--panel2:#111a16;--line:#1c2a23;--line2:#2b3d34;--text:#d8e6df;--muted:#84978d;--dim:#56675e;--mint:#4ade9a;--mint2:#2bb98a;--amber:#f0b35a;--mono:"SF Mono","JetBrains Mono",ui-monospace,Menlo,Consolas,"PingFang SC","Microsoft YaHei",monospace;--sans:-apple-system,BlinkMacSystemFont,"Segoe UI","PingFang SC","Hiragino Sans GB","Microsoft YaHei",sans-serif}
body{margin:0;font-family:var(--sans);background:var(--bg);background-image:linear-gradient(rgba(74,222,154,.022) 1px,transparent 1px),linear-gradient(90deg,rgba(74,222,154,.022) 1px,transparent 1px);background-size:28px 28px;color:var(--text);line-height:1.7;font-size:15.5px;-webkit-font-smoothing:antialiased}
a{color:var(--mint);text-decoration:none}
a:hover{text-decoration:underline;text-underline-offset:3px}
img{max-width:100%}
code{font-family:var(--mono)}
/* chrome */
.app{min-height:100vh}
.rail{position:fixed;left:0;top:0;bottom:0;width:238px;z-index:40;background:#0b110e;border-right:1px solid var(--line);padding:20px 16px;display:flex;flex-direction:column;overflow-y:auto}
.rail-head{display:flex;align-items:center;justify-content:space-between;gap:10px}
.brand{display:inline-flex;align-items:center;gap:8px;white-space:nowrap}
.brand:hover{text-decoration:none}
.brand-mark{font-family:var(--mono);color:var(--mint);font-weight:700;font-size:15px}
.brand-name{font-family:var(--mono);font-size:18px;font-weight:700;color:#f0fbf5;letter-spacing:-.02em}
.cursor{color:var(--mint);animation:blink 1.1s steps(1) infinite;margin-left:1px}
@keyframes blink{50%{opacity:0}}
.rail-tag{font-family:var(--mono);font-size:11.5px;color:var(--dim);margin:8px 0 0;line-height:1.5}
.rail-nav{margin-top:24px;display:flex;flex-direction:column;gap:2px}
.rail-label{font-family:var(--mono);font-size:11px;color:var(--dim);letter-spacing:.04em;margin:14px 8px 6px}
.rail-link{display:flex;align-items:baseline;justify-content:space-between;gap:8px;padding:7px 9px;border-left:2px solid transparent;color:var(--muted);font-family:var(--mono);font-size:12.5px}
.rail-link:hover{color:var(--text);background:rgba(74,222,154,.05);text-decoration:none}
.rail-link.on{color:var(--mint);border-left-color:var(--mint);background:rgba(74,222,154,.07)}
.rail-hint{font-family:var(--sans);font-size:11.5px;color:var(--dim)}
.rail-link.on .rail-hint{color:rgba(74,222,154,.65)}
.rail-meta{margin-top:auto;padding-top:22px}
.rail-status{display:flex;align-items:center;gap:8px;font-family:var(--mono);font-size:11.5px;color:var(--muted);padding:8px 9px;border:1px solid var(--line);background:#090d0b}
.pulse{width:6px;height:6px;border-radius:50%;background:var(--mint);box-shadow:0 0 0 3px rgba(74,222,154,.15);flex:none}
.rail-links{display:flex;gap:12px;flex-wrap:wrap;margin:12px 2px 0;font-family:var(--mono);font-size:11.5px}
.rail-links a{color:var(--dim)}
.rail-links a:hover{color:var(--mint)}
.rail-copy{font-family:var(--mono);font-size:10.5px;color:var(--dim);margin:14px 2px 0;line-height:1.7}
.menu-btn{display:none;background:transparent;border:1px solid var(--line2);color:var(--mint);font-family:var(--mono);font-size:14px;padding:4px 9px;cursor:pointer;line-height:1.4}
.stage{margin-left:238px;padding:0 38px 36px;min-width:0}
.topbar{display:flex;align-items:center;justify-content:space-between;gap:12px;height:48px;max-width:1000px;margin:0 auto;border-bottom:1px solid var(--line);font-family:var(--mono);font-size:11.5px;color:var(--dim)}
.crumb-top{color:var(--muted)}
.top-actions{display:flex;align-items:center;gap:6px;flex-wrap:wrap}
.top-chip{border:1px solid var(--line);padding:1px 7px;color:var(--dim);white-space:nowrap}
.top-chip.live{color:var(--mint);border-color:rgba(74,222,154,.28)}
main{max-width:1000px;margin:0 auto}
.foot{max-width:1000px;margin:44px auto 0;padding-top:16px;border-top:1px solid var(--line);display:flex;justify-content:space-between;gap:14px;flex-wrap:wrap;font-family:var(--mono);font-size:11.5px;color:var(--dim)}
.foot a{color:var(--muted)}
.foot .fl{display:flex;gap:14px;flex-wrap:wrap}
/* home terminal hero */
.term-hero{margin-top:24px;border:1px solid var(--line2);background:var(--panel);box-shadow:0 26px 60px -34px rgba(0,0,0,.9)}
.term-bar{display:flex;align-items:center;gap:10px;height:34px;padding:0 12px;border-bottom:1px solid var(--line);background:var(--panel2);font-family:var(--mono);font-size:11.5px;color:var(--dim)}
.dots{display:flex;gap:5px}
.dots i{display:block;width:7px;height:7px;border:1px solid var(--line2)}
.dots i:first-child{background:var(--mint);border-color:var(--mint)}
.term-title{flex:1;text-align:center;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.term-time{white-space:nowrap}
.term-body{padding:24px 26px 26px}
.term-cmd{font-family:var(--mono);font-size:12.5px;color:var(--dim);margin-bottom:14px}
.term-cmd .p{color:var(--mint);margin-right:6px}
.term-hero h1{font-family:var(--mono);font-size:clamp(23px,3vw,33px);line-height:1.35;margin:0 0 12px;color:#f2fcf7;font-weight:700;letter-spacing:-.02em}
.term-lead{color:var(--muted);font-size:14px;max-width:760px;margin:0 0 20px;line-height:1.8}
.term-lead strong{color:var(--text);font-weight:600}
.term-grid{display:grid;grid-template-columns:repeat(4,1fr);border-top:1px solid var(--line);border-bottom:1px solid var(--line)}
.term-cell{padding:12px 14px;border-left:1px solid var(--line);display:flex;flex-direction:column;gap:1px}
.term-cell:first-child{border-left:0;padding-left:0}
.term-cell .k{font-family:var(--mono);font-size:11px;color:var(--dim);letter-spacing:.04em}
.term-cell .v{font-family:var(--mono);font-size:26px;color:var(--mint);line-height:1.25;font-weight:700;font-variant-numeric:tabular-nums}
.term-cell .u{font-size:11.5px;color:var(--muted)}
/* panels */
.card{background:var(--panel);border:1px solid var(--line);border-radius:0;padding:18px 20px;box-shadow:none;margin-top:20px}
.card h2{font-family:var(--mono);font-size:15.5px;font-weight:700;color:#eefaf3;margin:0 0 4px;line-height:1.45;display:flex;align-items:baseline;gap:8px;flex-wrap:wrap}
.card h2::before{content:"##";color:var(--mint);font-family:var(--mono);font-weight:600;font-size:12.5px}
.card h2 .sub{font-weight:400;color:var(--dim);font-size:11.5px;letter-spacing:.02em}
.card .lead{color:var(--muted);font-size:13px;margin:0 0 14px;line-height:1.75}
.grid2{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:18px}
.grid2 .card{margin-top:20px}
/* subscription command */
.cmd-row{display:grid;grid-template-columns:1fr auto;gap:8px 16px;align-items:center;border:1px solid var(--line2);background:#080d0a;padding:14px 16px}
.cmd-meta{display:flex;align-items:center;gap:10px;grid-column:1}
.badge{font-family:var(--mono);font-size:10.5px;color:#06110c;background:var(--mint);padding:1px 7px;font-weight:700;letter-spacing:.04em}
.cmd-label{font-family:var(--mono);font-size:13px;color:var(--text)}
.cmd-code{grid-column:1 / -1;font-family:var(--mono);font-size:12.5px;color:var(--mint);overflow-x:auto;white-space:nowrap;padding:2px 0}
.cmd-code .p{color:var(--dim);margin-right:6px}
.cmd-code code{color:var(--mint);font-family:inherit}
.cmd-actions{display:flex;gap:8px;grid-column:2;grid-row:1;flex-wrap:wrap}
.btn{appearance:none;display:inline-block;border:1px solid var(--mint);cursor:pointer;font-family:var(--mono);font-weight:600;font-size:12.5px;padding:7px 13px;background:var(--mint);color:#06110c;border-radius:0;white-space:nowrap;line-height:1.5;transition:background .12s ease}
.btn:hover{background:#7df0bf;color:#06110c;text-decoration:none}
.btn:active{transform:translateY(1px)}
.btn.ghost{background:transparent;color:var(--text);border-color:var(--line2)}
.btn.ghost:hover{border-color:var(--mint);color:var(--mint);background:transparent}
.btn.sm{padding:3px 8px;font-size:11.5px}
.hint{font-size:12px;color:var(--dim);margin:12px 0 0;line-height:1.8}
.hint code{font-family:var(--mono);font-size:11.5px;background:#080d0a;border:1px solid var(--line);padding:1px 5px;color:var(--mint)}
/* bars */
.bars{display:grid;gap:8px;margin-top:4px}
.bar{display:grid;grid-template-columns:110px 1fr 38px;gap:10px;align-items:center;font-family:var(--mono);font-size:12px}
.bar .t{white-space:nowrap;overflow:hidden;text-overflow:ellipsis;color:var(--text)}
.bar .track{height:8px;background:#080d0a;border:1px solid var(--line);overflow:hidden}
.bar .fill{height:100%;background:repeating-linear-gradient(90deg,var(--mint) 0 6px,rgba(74,222,154,.5) 6px 8px);min-width:3px}
.bar .n{text-align:right;color:var(--muted);font-variant-numeric:tabular-nums}
/* tables */
.table-wrap{overflow-x:auto}
table{width:100%;border-collapse:collapse;font-size:13px}
th,td{padding:8px 10px;text-align:left;border-bottom:1px solid var(--line);vertical-align:top}
th{font-family:var(--mono);font-size:10.5px;color:var(--dim);font-weight:600;letter-spacing:.06em;text-transform:uppercase;border-bottom:1px solid var(--line2);white-space:nowrap}
td{font-family:var(--mono);font-size:12px}
tbody tr:hover td{background:rgba(74,222,154,.035)}
tr:last-child td{border-bottom:0}
td a{color:var(--mint)}
.tags{display:flex;gap:6px;flex-wrap:wrap}
.chip{display:inline-block;font-family:var(--mono);font-size:11.5px;background:#080d0a;border:1px solid var(--line);padding:1px 7px;color:var(--muted)}
.empty{padding:26px 10px;text-align:center;color:var(--dim);font-family:var(--mono);font-size:12.5px}
/* home tool list */
.tool-list{border-top:1px solid var(--line)}
.tool-row{display:grid;grid-template-columns:18px 132px 1fr;gap:10px;align-items:baseline;padding:10px 2px;border-bottom:1px solid var(--line);color:var(--text)}
.tool-row:hover{background:#080d0a;text-decoration:none}
.tool-arrow{color:var(--mint);font-family:var(--mono)}
.tool-name{font-family:var(--mono);font-size:13px;color:var(--mint)}
.tool-desc{color:var(--muted);font-size:13px;line-height:1.65}
/* steps / faq / notice */
.steps{display:grid;grid-template-columns:repeat(3,1fr);margin-top:2px}
.step{padding:2px 18px 2px 0;border-right:1px solid var(--line)}
.step+.step{padding-left:18px}
.step:last-child{border-right:0;padding-right:0}
.step b{display:flex;align-items:baseline;gap:8px;font-family:var(--mono);font-size:13px;color:#eefaf3;font-weight:600}
.step i{font-style:normal;color:var(--mint);font-family:var(--mono);font-size:12.5px}
.step p{margin:6px 0 0;font-size:12.5px;color:var(--muted);line-height:1.75}
details.faq{border-left:2px solid var(--line2);padding:0 0 0 14px;margin:10px 0}
details.faq:first-of-type{margin-top:4px}
details.faq summary{cursor:pointer;list-style:none;font-family:var(--mono);font-size:13px;font-weight:600;color:var(--text);display:flex;justify-content:space-between;gap:12px;padding:2px 0}
details.faq summary::-webkit-details-marker{display:none}
details.faq summary:after{content:"[+]";color:var(--mint);font-family:var(--mono);font-size:11.5px}
details.faq[open] summary:after{content:"[-]"}
details.faq .a{padding:6px 0 4px;color:var(--muted);font-size:13px}
.notice{margin-top:22px;padding:10px 14px;border:1px dashed var(--line2);color:var(--dim);font-size:12px;background:rgba(74,222,154,.02);line-height:1.8}
.notice a{color:var(--muted)}
/* inner pages */
.page-head{margin:26px 0 20px}
.page-head h1{font-family:var(--mono);font-size:clamp(22px,3vw,30px);line-height:1.35;margin:8px 0 6px;color:#f2fcf7;letter-spacing:-.02em;font-weight:700}
.page-head h1::before{content:"./";color:var(--mint);font-weight:600}
.page-head p{color:var(--muted);font-size:13.5px;margin:0;max-width:780px}
.crumbs{font-family:var(--mono);font-size:11.5px;color:var(--dim)}
.crumbs a{color:var(--muted)}
.crumbs span{margin:0 6px;color:var(--dim)}
.article{max-width:800px;margin:24px auto 0}
.article h1{font-family:var(--sans);font-weight:800;font-size:clamp(23px,3.2vw,31px);line-height:1.36;color:#f2fcf7;margin:10px 0 10px;letter-spacing:-.01em}
.article .meta{font-family:var(--mono);font-size:11.5px;color:var(--dim);display:flex;gap:14px;flex-wrap:wrap;margin-bottom:20px;padding-bottom:12px;border-bottom:1px solid var(--line)}
.article h2{font-family:var(--mono);font-size:17px;margin:30px 0 10px;color:#eefaf3;font-weight:700;line-height:1.5}
.article h2::before{content:"## ";color:var(--mint)}
.article h3{font-size:15px;margin:20px 0 6px;color:#eefaf3}
.article p,.article li{color:#b3c7be;font-size:15px;line-height:1.85}
.article ul,.article ol{padding-left:22px}
.article li{margin:5px 0}
.article code{font-family:var(--mono);font-size:12.5px;background:#080d0a;padding:1px 5px;border:1px solid var(--line);color:var(--mint)}
.article pre{background:#060a08;border:1px solid var(--line);padding:14px 16px;overflow-x:auto;font-size:12.5px;line-height:1.7;color:#cfe7dc}
.article pre code{background:transparent;border:0;padding:0;color:inherit}
.article table{display:block;overflow-x:auto;margin:14px 0;border:1px solid var(--line);padding:0 10px}
.article a{color:var(--mint);text-decoration:underline;text-underline-offset:3px}
.article .btn{text-decoration:none}
.article .card{margin-top:22px}
.guide-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:14px}
.guide-card{display:block;background:var(--panel);border:1px solid var(--line);padding:15px 17px;color:var(--text);border-radius:0}
.guide-card:hover{border-color:var(--mint);text-decoration:none}
.guide-card .tag{font-family:var(--mono);font-size:11px;color:var(--mint)}
.guide-card .tag::before{content:"["}
.guide-card .tag::after{content:"]"}
.guide-card h2{font-family:var(--sans);font-size:15.5px;margin:8px 0 6px;line-height:1.5;color:#eefaf3;font-weight:700}
.guide-card p{margin:0;color:var(--muted);font-size:13px;line-height:1.75}
.month-row{display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap;padding:11px 0;border-bottom:1px solid var(--line);font-family:var(--mono)}
.month-row:last-child{border-bottom:0}
.month-row .m{color:var(--mint);font-weight:600}
.month-row .d{color:var(--dim);font-size:12px}
/* tools */
.tool-box{display:grid;gap:10px}
.tool-box label{font-family:var(--mono);font-size:12px;color:var(--muted);display:block;font-weight:600}
.tool-box textarea{width:100%;font-family:var(--mono);font-size:12.5px;line-height:1.6;background:#070b09;color:#d6ebe0;border:1px solid var(--line2);border-radius:0;padding:12px;resize:vertical}
.tool-box textarea:focus{outline:1px solid var(--mint);border-color:var(--mint)}
.tool-actions{display:flex;align-items:center;gap:10px;flex-wrap:wrap}
.tool-actions .hint{margin:0}
.opts{border:1px solid var(--line);padding:12px 14px;display:grid;gap:9px;margin:0;background:#080d0a}
.opts label{font-family:var(--sans);font-size:13.5px;color:var(--text);font-weight:400;display:flex;gap:8px;align-items:center;flex-wrap:wrap}
.opts input[type=text]{flex:1;min-width:120px;border:1px solid var(--line2);background:#070b09;color:var(--text);padding:5px 9px;font-family:var(--mono);font-size:12.5px}
.tool-stats{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:14px}
.tool-stats .card{padding:15px 17px;margin-top:0}
.tool-stats h2{font-size:13.5px}
#toast{position:fixed;right:22px;bottom:22px;transform:translateY(8px);background:var(--mint);color:#06110c;padding:8px 14px;font-family:var(--mono);font-size:12px;font-weight:600;opacity:0;pointer-events:none;transition:all .16s ease;z-index:99}
#toast.show{opacity:1;transform:translateY(0)}
@media(max-width:900px){
.rail{position:static;width:auto;height:auto;border-right:0;border-bottom:1px solid var(--line);padding:12px 18px}
.menu-btn{display:inline-flex;align-items:center;justify-content:center}
.rail-tag{display:none}
.rail-nav{display:none;margin-top:12px}
.rail.open .rail-nav{display:flex}
.rail-meta{display:none}
.stage{margin-left:0;padding:0 18px 30px}
.topbar{height:42px}
}
@media(max-width:760px){
.term-body{padding:18px 16px 20px}
.term-grid{grid-template-columns:repeat(2,1fr)}
.term-cell:nth-child(3){border-left:0;padding-left:0}
.term-cell:nth-child(n+3){border-top:1px solid var(--line)}
.grid2,.guide-grid,.steps,.tool-stats{grid-template-columns:1fr}
.step,.step+.step{border-right:0;border-bottom:1px solid var(--line);padding:12px 0}
.cmd-row{grid-template-columns:1fr}
.cmd-actions{grid-column:1;grid-row:auto}
.top-actions{display:none}
.tool-row{grid-template-columns:18px 1fr}
.tool-desc{grid-column:2}
.bar{grid-template-columns:82px 1fr 34px}
}
`.trim();

const SCRIPT = `(function(){var t=document.getElementById('toast'),h;function tip(m){if(!t)return;t.textContent=m;t.classList.add('show');clearTimeout(h);h=setTimeout(function(){t.classList.remove('show')},1800)}
async function cp(v){try{if(navigator.clipboard&&window.isSecureContext){await navigator.clipboard.writeText(v);return true}}catch(e){}try{var ta=document.createElement('textarea');ta.value=v;ta.style.position='fixed';ta.style.opacity='0';document.body.appendChild(ta);ta.select();var ok=document.execCommand('copy');document.body.removeChild(ta);return ok}catch(e){return false}}
document.addEventListener('click',async function(e){var b=e.target.closest('[data-copy]');if(b){var v=b.getAttribute('data-copy');var ok=await cp(v);tip(ok?'已复制到剪贴板':'复制失败，请手动复制');return}
var mb=e.target.closest('.menu-btn');if(mb){var r=document.querySelector('.rail');if(r)r.classList.toggle('open')}});})();`;

function gaTag(id: string): string {
  const safe = String(id || '').replace(/[^A-Za-z0-9-]/g, '');
  if (!safe) return '';
  return `<link rel="preconnect" href="https://www.googletagmanager.com"><script async src="https://www.googletagmanager.com/gtag/js?id=${safe}"></script><script>window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments)}gtag("js",new Date());gtag("config","${safe}");</script>`;
}

export interface LayoutOpts {
  title: string; description: string; canonical: string; body: string; siteUrl: string; brand: string;
  active?: string; noindex?: boolean; jsonLd?: object[]; ogType?: string; gaId?: string;
}

export function layout(o: LayoutOpts): string {
  const ld = (o.jsonLd || []).map((j) => `<script type="application/ld+json">${JSON.stringify(j).replace(/</g, '\\u003c')}</script>`).join('');
  const labels: Record<string, string> = { home: 'today', tools: 'tools', archive: 'archive', guides: 'guides', about: 'about', contact: 'contact', privacy: 'privacy' };
  const sec = labels[o.active || ''] || 'misc';
  const link = (href: string, sig: string, hint: string, key: string) =>
    `<a class="rail-link${o.active === key ? ' on' : ''}" href="${href}"${o.active === key ? ' aria-current="page"' : ''}><span>${sig}</span><span class="rail-hint">${hint}</span></a>`;
  return `<!doctype html>
<html lang="zh-CN">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(o.title)}</title>
<meta name="description" content="${esc(o.description)}">
<meta name="robots" content="${o.noindex ? 'noindex,follow' : 'index,follow,max-image-preview:large,max-snippet:-1'}">
<link rel="canonical" href="${esc(o.canonical)}">
<meta property="og:type" content="${esc(o.ogType || 'website')}">
<meta property="og:site_name" content="${esc(o.brand)}">
<meta property="og:locale" content="zh_CN">
<meta property="og:title" content="${esc(o.title)}">
<meta property="og:description" content="${esc(o.description)}">
<meta property="og:url" content="${esc(o.canonical)}">
<meta name="twitter:card" content="summary">
<meta name="twitter:title" content="${esc(o.title)}">
<meta name="twitter:description" content="${esc(o.description)}">
<meta name="theme-color" content="#090d0b">
<link rel="alternate" type="application/rss+xml" title="${esc(o.brand)} RSS" href="/rss.xml">
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
${gaTag(o.gaId || '')}
<style>${CSS}</style>
${ld}
</head>
<body>
<div class="app">
<aside class="rail">
  <div class="rail-head">
    <a class="brand" href="/"><span class="brand-mark">❯_</span><span class="brand-name">clashmint<span class="cursor">▌</span></span></a>
    <button class="menu-btn" type="button" aria-label="打开菜单">☰</button>
  </div>
  <p class="rail-tag">Clash / Mihomo 免费节点订阅与本地工具</p>
  <nav class="rail-nav" aria-label="主导航">
    <div class="rail-label">// workspace</div>
    ${link('/', '~/today', '今日订阅', 'home')}
    ${link('/tools/', '~/tools', '在线工具', 'tools')}
    ${link('/archive/', '~/archive', '历史归档', 'archive')}
    ${link('/guides/', '~/guides', 'Clash 教程', 'guides')}
    <div class="rail-label">// info</div>
    ${link('/about/', '~/about', '关于本站', 'about')}
    ${link('/contact/', '~/contact', '联系', 'contact')}
    ${link('/privacy/', '~/privacy', '隐私', 'privacy')}
  </nav>
  <div class="rail-meta">
    <div class="rail-status"><span class="pulse" aria-hidden="true"></span>daily.yaml · live</div>
    <div class="rail-links"><a href="/rss.xml">rss</a><a href="/sitemap.xml">sitemap</a><a href="/robots.txt">robots</a></div>
    <p class="rail-copy">© 2026 ClashMint · clashmint.com<br>免费节点仅供学习与测试，请遵守当地法律法规。</p>
  </div>
</aside>
<div class="stage">
  <header class="topbar">
    <span class="crumb-top">clashmint / ${esc(sec)}</span>
    <div class="top-actions"><span class="top-chip">YAML</span><span class="top-chip">Mihomo</span><span class="top-chip live">● 每日 03:15 UTC 更新</span></div>
  </header>
  <main>${o.body}</main>
  <footer class="foot">
    <span>© 2026 ClashMint · clashmint.com</span>
    <span class="fl"><a href="/about/">关于我们</a><a href="/privacy/">隐私政策</a><a href="/contact/">联系我们</a><a href="/rss.xml">RSS</a><a href="/sitemap.xml">网站地图</a></span>
  </footer>
</div>
</div>
<div id="toast" role="status" aria-live="polite"></div>
<script>${SCRIPT}</script>
</body>
</html>`;
}

export function faqBlock(items: { q: string; a: string }[]): string {
  return items.map((f) => `<details class="faq"><summary>${esc(f.q)}</summary><div class="a">${esc(f.a)}</div></details>`).join('');
}
