import type { Guide } from './types';

export const GUIDES: Guide[] = [
  {
    slug: 'clash-subscription-guide',
    title: 'Clash 订阅链接怎么用？Clash Verge Rev 导入 YAML 订阅完整教程',
    description: 'Clash Verge Rev 怎么导入 Clash 订阅链接？从下载安装、导入 YAML 订阅、选择代理组到开启系统代理与 TUN 模式，一步一步讲清楚。',
    h1: 'Clash 订阅链接怎么用？Clash Verge Rev 导入 YAML 订阅完整教程',
    published: '2026-12-03', modified: '2026-12-16', readingMinutes: 5, tag: 'Clash 入门',
    html: `<p>Clash 系客户端使用 YAML 格式的订阅配置，和 V2ray 的 Base64 TXT 订阅不通用。本文以 Windows / macOS / Linux 通用的 <strong>Clash Verge Rev</strong> 为例，讲清楚如何导入 ClashMint 每天更新的 Clash 订阅链接。</p>
<h2>一、下载 Clash Verge Rev</h2>
<p>打开 <a href="https://github.com/clash-verge-rev/clash-verge-rev/releases" target="_blank" rel="noopener nofollow">Clash Verge Rev 官方 Releases</a>，Windows 选择 <code>.exe</code>，macOS 选择对应芯片的 <code>.dmg</code>，Linux 选择 <code>.deb</code> 或 <code>.rpm</code>，安装后启动。</p>
<h2>二、导入 ClashYAML 订阅</h2>
<ol><li>回到 <a href="/">ClashMint 首页</a>，复制「Clash / Mihomo 订阅（YAML）」链接；</li><li>打开 Clash Verge Rev，进入左侧「订阅（Profiles）」；</li><li>将链接粘贴到顶部输入框，点击「导入」，新订阅会出现在列表中；</li><li>点击该订阅卡片使其生效，必要时点「更新」拉取最新配置。</li></ol>
<h2>三、选择节点并开启代理</h2>
<ul><li>在「代理」页面看到代理组列表：<code>PROXY</code> 为手动选择，<code>AUTO</code> 为自动测速选优；</li><li>点延迟测试按钮，选择低延迟节点或直接使用 AUTO；</li><li>在「设置」中打开「系统代理」；需要终端、游戏等流量也走代理时再打开「TUN 模式」。</li></ul>
<h2>四、常见问题</h2>
<h3>导入订阅提示 invalid yaml</h3><p>确认复制的是 Clash 的 YAML 链接。如果订阅内容在浏览器打开是一串乱码，说明你复制到了 TXT 订阅——请回到首页重新复制 YAML 链接。</p>
<h3>节点全部超时</h3><p>免费 Clash 节点每天更新，先更新订阅再测速；仍全部超时请参考<a href="/guides/clash-all-timeout/">Clash 节点全部超时排查</a>。</p>
<h3>能不能用在线订阅转换？</h3><p>可以。ClashMint 提供<a href="/tools/sub-converter/">本地运行的 TXT 转 Clash 工具</a>，粘贴订阅即可生成 proxies 配置，全程不上传数据。</p>`,
    faq: [
      { q: 'Clash 订阅链接和 V2ray 订阅链接通用吗？', a: '不通用。Clash / Mihomo 需要 YAML 订阅链接；V2rayN、v2rayNG、Shadowrocket 使用 Base64 的 TXT 订阅。' },
      { q: 'Clash Verge Rev 需要手动下载 GeoIP 数据库吗？', a: '不需要。Clash Verge Rev 和 Mihomo 内核默认内置 GEOIP / GEOSITE 数据库，直接使用 GEOIP,CN 等规则即可。' },
    ],
  },
  {
    slug: 'clash-all-timeout',
    title: 'Clash 节点全部超时怎么办？8 个常见原因与排查步骤',
    description: 'Clash / Mihomo 节点全部超时或延迟测试失败？按从简到繁的顺序梳理 8 个常见原因和解决办法，快速恢复网络。',
    h1: 'Clash 节点全部超时怎么办？8 个常见原因与排查步骤',
    published: '2026-12-06', modified: '2026-12-16', readingMinutes: 6, tag: '故障排查',
    html: `<p>「Clash 节点全部超时」是使用 Clash Verge Rev、Clash Meta 等客户端最常见的问题。原因可能是免费节点失效，也可能是本地网络、DNS、时间或客户端配置。按下面顺序逐项排查即可。</p>
<h2>1. 免费节点是否已更新</h2><p>免费节点生命周期短，昨天的配置今天可能大部分失效。回到 <a href="/">ClashMint 首页</a> 复制最新 YAML 订阅并在客户端中更新，再重新测速。测速后只有部分节点可用属于正常，选择可用节点即可。</p>
<h2>2. 系统时间是否准确</h2><p>VMess、VLESS、Trojan 等协议对时间敏感。如果电脑时间与标准时间相差数分钟，全部节点都会连接失败。开启系统自动设置时间并同步一次。</p>
<h2>3. 检查本机网络与 DNS</h2><p>尝试切换网络（例如手机热点）；把 DNS 改为 <code>223.5.5.5</code> 或 <code>119.29.29.29</code>；在 Clash 配置中关闭再重新开启系统代理与 TUN 开关。</p>
<h2>4. 切换规则模式测试</h2><p>从规则（Rule）临时切到全局（Global）：如果全局可以连通，问题出在分流规则而不是节点；可参考<a href="/tools/rules-generator/">分流规则生成器</a>重新生成规则。</p>
<h2>5. 检查端口是否被占用</h2><p>Clash 默认混合端口 <code>7890</code>，被其它程序占用时代理会启动失败。在设置中更换端口后重启内核。</p>
<h2>6. 关闭冲突的代理软件与插件</h2><p>同时运行多个代理客户端、VPN 或浏览器代理插件会互相冲突。只保留一个客户端，关闭其它代理插件。</p>
<h2>7. 查看内核日志</h2><p>Clash Verge Rev 的「日志」页面会给出具体报错：<code>dial tcp: i/o timeout</code> 多为节点不可达；<code>dns resolve failed</code> 是 DNS 解析失败；<code>context deadline exceeded</code> 多为节点失效或被限速。</p>
<h2>8. 更新客户端与 Mihomo 内核</h2><p>旧内核可能不支持 Hysteria2、VLESS Reality 等新协议。升级至最新版客户端，或在设置中更新 Mihomo 内核后重新导入订阅。</p>
<p>如果按以上步骤仍无法解决，可换用其它连接方式或等待次日更新的免费节点。免费节点不保证长期稳定，请合理安排使用。</p>`,
    faq: [
      { q: '为什么昨天能用的 Clash 节点今天全部超时？', a: '免费节点可能已失效，ClashMint 每天更新新的 Clash 订阅，请回到首页复制最新链接并更新订阅。' },
      { q: '只有个别节点超时正常吗？', a: '正常。免费节点质量参差不齐，选延迟测试正常的节点或使用 AUTO 自动选择组即可。' },
    ],
  },
  {
    slug: 'clash-rules-guide',
    title: 'Clash 分流规则怎么写？GEOSITE / GEOIP 规则入门与示例',
    description: 'Clash / Mihomo 分流规则（rules）怎么写：理解规则匹配顺序、DOMAIN / IP-CIDR / GEOIP / GEOSITE / MATCH 的写法，并给出常用规则模板。',
    h1: 'Clash 分流规则怎么写？GEOSITE / GEOIP 规则入门与示例',
    published: '2026-12-08', modified: '2026-12-16', readingMinutes: 6, tag: 'Clash 进阶',
    html: `<p>Clash 的「规则模式」依赖配置文件里的 <code>rules:</code> 列表决定每个连接是直连、走代理还是拒绝。理解规则写法后，你可以把国内网站直连、广告拦截、指定服务走代理都掌握在自己手里。</p>
<h2>一、规则是怎么匹配的</h2><p>Clash 从上到下逐条匹配规则，命中第一条后就不再继续，所以<strong>越具体的规则要放越前面</strong>，兜底规则 <code>MATCH</code> 放最后。</p>
<h2>二、常见规则类型</h2>
<table><thead><tr><th>类型</th><th>示例</th><th>说明</th></tr></thead><tbody>
<tr><td>DOMAIN / DOMAIN-SUFFIX</td><td><code>DOMAIN-SUFFIX,openai.com,PROXY</code></td><td>按域名后缀匹配</td></tr>
<tr><td>IP-CIDR</td><td><code>IP-CIDR,192.168.0.0/16,DIRECT,no-resolve</code></td><td>按目标 IP 段匹配，no-resolve 表示不触发 DNS 解析</td></tr>
<tr><td>GEOIP</td><td><code>GEOIP,CN,DIRECT</code></td><td>按 IP 归属国家匹配（内置 GeoIP 库）</td></tr>
<tr><td>GEOSITE</td><td><code>GEOSITE,category-ads-all,REJECT</code></td><td>按域名集合匹配（Mihomo / Clash Verge Rev 支持）</td></tr>
<tr><td>MATCH</td><td><code>MATCH,PROXY</code></td><td>兜底：其余全部走 PROXY</td></tr>
</tbody></table>
<h2>三、一份推荐的规则顺序</h2>
<pre><code>rules:
  - GEOSITE,category-ads-all,REJECT
  - GEOIP,LAN,DIRECT,no-resolve
  - GEOSITE,cn,DIRECT
  - GEOIP,CN,DIRECT
  - MATCH,PROXY</code></pre>
<p>思路：先拦广告，再让局域网和国内流量直连，最后其它流量走代理。需要更细的自定义时，在 <code>MATCH</code> 之前插入 DOMAIN-SUFFIX、GEOSITE 等条目即可。</p>
<h2>四、用工具快速生成</h2><p>不想手写？直接使用 <a href="/tools/rules-generator/">Clash 分流规则生成器</a>，勾选广告拦截、国内直连、AI 服务代理等选项即可生成可复制的 <code>rules</code> 片段。策略组名称需与你的 <code>proxy-groups</code> 一致（默认 PROXY / AUTO）。</p>
<h2>五、常见误区</h2><ul><li><code>MATCH</code> 放在最前面导致后面的规则全部失效；</li><li>使用 <code>IP-CIDR</code> 时忘记 <code>no-resolve</code>，导致本地 DNS 泄露或解析延迟；</li><li>修改规则后忘记在客户端重新加载配置。</li></ul>`,
    faq: [
      { q: 'Clash 规则里 DIRECT、REJECT、PROXY 分别什么意思？', a: 'DIRECT 表示不走代理直接连接，REJECT 表示拒绝连接（常用于广告），PROXY 表示走你定义的代理策略组。' },
      { q: 'GEOIP,CN,DIRECT 一定准确吗？', a: 'GeoIP 基于公开 IP 归属数据库，少量 IP 可能不准；遇到误判可以用 DOMAIN-SUFFIX 规则覆盖。' },
    ],
  },
  {
    slug: 'clash-yaml-guide',
    title: 'Clash 配置文件 yaml 结构解读：proxies / proxy-groups / rules 分别是什么',
    description: '一份 Clash / Mihomo 配置文件包含哪些部分？proxies、proxy-groups、rules、mixed-port、dns 字段的作用与最小可用示例。',
    h1: 'Clash 配置文件 yaml 结构解读：proxies / proxy-groups / rules 分别是什么',
    published: '2026-12-10', modified: '2026-12-16', readingMinutes: 5, tag: 'Clash 进阶',
    html: `<p>Clash / Mihomo 的订阅内容是一份 YAML 文本。明白各个字段的意思，你就能看懂自己的订阅、排查配置问题，甚至自己手工修改。</p>
<h2>核心字段</h2>
<ul><li><code>mixed-port: 7890</code>：本地混合代理端口（HTTP + SOCKS5）；</li><li><code>mode: rule</code>：运行模式，常见还有 global（全局）、direct（直连）；</li><li><code>proxies:</code>：所有节点列表，每个节点包含 name、type、server、port 等字段；</li><li><code>proxy-groups:</code>：策略组，决定流量如何在节点之间选择（select 手动、url-test 自动测速）；</li><li><code>rules:</code>：分流规则，决定哪些连接直连、哪些走代理、哪些拒绝。</li></ul>
<h2>一个最小可用示例</h2>
<pre><code>mixed-port: 7890
allow-lan: false
mode: rule
log-level: info
proxies:
  - {name: "US-1", type: ss, server: 1.2.3.4, port: 443, cipher: aes-256-gcm, password: "pwd"}
proxy-groups:
  - {name: "PROXY", type: select, proxies: ["US-1"]}
rules:
  - GEOIP,CN,DIRECT
  - MATCH,PROXY</code></pre>
<h2>常见问题定位</h2>
<ul><li><strong>导入失败 invalid yaml</strong>：通常是缩进错误或复制不完整，建议重新下载完整订阅；</li><li><strong>节点不显示</strong>：检查 <code>proxies</code> 是否为空，或订阅链接是否对应 Clash YAML 格式；</li><li><strong>策略组找不到节点</strong>：<code>proxy-groups</code> 中引用的节点名必须在 <code>proxies</code> 里存在。</li></ul>
<p>如果你只有 V2ray 的 TXT 订阅，可以用 <a href="/tools/sub-converter/">TXT 转 Clash 工具</a> 生成上述结构的基础配置。</p>`,
    faq: [
      { q: 'Clash 的 proxmox 或 proxies 数量怎么查看？', a: '订阅导入后客户端会显示节点数量；也可以在本地用 ClashMint 的订阅检测工具统计。' },
      { q: 'YAML 配置可以直接用文本编辑器修改吗？', a: '可以，但要注意保持缩进一致（YAML 对空格敏感），修改前建议备份。' },
    ],
  },
  {
    slug: 'mihomo-vs-clash',
    title: 'Mihomo 和 Clash 有什么区别？Clash Verge Rev 用的是哪个内核',
    description: 'Clash、Clash Premium、Mihomo、Clash Verge Rev、Clash for Windows 到底什么关系？一篇文章讲清楚内核与客户端的区别，以及该选哪个。',
    h1: 'Mihomo 和 Clash 有什么区别？Clash Verge Rev 用的是哪个内核',
    published: '2026-12-12', modified: '2026-12-16', readingMinutes: 4, tag: 'Clash 入门',
    html: `<p>刚接触 Clash 的同学经常被一堆名字绕晕：Clash、Clash for Windows、Clash Verge、Clash Verge Rev、Mihomo、OpenClash……先理清两个概念：<strong>内核</strong>和<strong>客户端</strong>。</p>
<h2>内核：Mihomo 是 Clash 的升级延续</h2>
<p>原版 Clash 内核已停止维护，社区在其基础上发展出 <strong>Mihomo</strong>（早期叫 Clash.Meta）。Mihomo 兼容 Clash 的 YAML 配置，同时支持 VLESS、Hysteria2、TUIC、Reality、GEOSITE 等新协议与新特性，是目前最活跃的内核。</p>
<h2>客户端：只是内核的外壳</h2>
<ul><li><strong>Clash Verge Rev</strong>：跨平台桌面客户端，基于 Mihomo 内核，界面现代，支持订阅管理、TUN 模式；</li><li><strong>Clash for Windows</strong>：老牌 Windows 客户端，已停止更新，不推荐新用户使用；</li><li><strong>OpenClash</strong>：OpenWrt 路由器上的 Clash 客户端；</li><li><strong>Clash Meta for Android</strong>：安卓上的 Mihomo 图形客户端。</li></ul>
<h2>该选哪个？</h2>
<p>Windows / macOS / Linux 推荐直接用 <a href="/guides/clash-subscription-guide/">Clash Verge Rev</a>；路由器用 OpenClash；安卓如需 Clash 内核可用 Clash Meta for Android。使用 ClashMint 的 YAML 订阅时，这些 Mihomo 系客户端都可以直接导入。</p>
<h2>订阅兼容性</h2><p>ClashMint 每天更新的 <a href="/">Clash 订阅</a> 使用标准 Clash / Mihomo YAML 格式，Clash Verge Rev、Mihomo Party、OpenClash 等客户端均可直接使用。如果你的客户端只支持老版 Clash，可尝试升级到 Mihomo 系客户端。</p>`,
    faq: [
      { q: 'Clash Verge Rev 和 Clash Verge 是同一个软件吗？', a: 'Clash Verge Rev 是 Clash Verge 的社区延续版本，持续更新并内置新的 Mihomo 内核，建议使用 Rev 版本。' },
      { q: 'Mihomo 支持 Clash 的规则写法吗？', a: '支持。Mihomo 完全兼容 Clash 的 DOMAIN、IP-CIDR、GEOIP、MATCH 等规则，并额外支持 GEOSITE 和逻辑规则。' },
    ],
  },
];

export const GUIDE_BY_SLUG = new Map(GUIDES.map((g) => [g.slug, g]));

export const STATIC_PAGES: Record<string, { title: string; description: string; h1: string; html: string }> = {
  about: {
    title: '关于我们 - ClashMint',
    description: '了解 ClashMint（clashmint.com）：我们每天更新 Clash / Mihomo 免费节点订阅，提供本地运行的订阅转换与分流规则工具，并说明内容来源与免责声明。',
    h1: '关于 ClashMint',
    html: `<p><strong>ClashMint（clashmint.com）</strong>是一个专注 Clash / Mihomo 生态的中文站点：每天整理并发布 Clash 免费节点订阅（YAML），同时提供纯浏览器本地运行的订阅转换、订阅检测与分流规则工具，帮助用户更方便地使用 Clash 系客户端。</p>
<h2>我们做什么</h2><ul><li><strong>每日 Clash 订阅</strong>：每天更新 Clash / Mihomo YAML 配置，统计代理数量、协议类型与代理组；</li><li><strong>本地工具</strong>：TXT 转 Clash、订阅内容检测、分流规则生成，全部在浏览器本地运行，不上传数据；</li><li><strong>Clash 教程</strong>：Clash Verge Rev 导入、节点超时排查、分流规则写法、配置文件结构等原创文章。</li></ul>
<h2>内容来源与编辑原则</h2><p>节点数据来自公开分享的免费节点源，经过程序解析与统计；文章由编辑团队结合实际经验撰写并定期更新。我们不会在教程中推荐来源不明的软件。</p>
<h2>免责声明</h2><p>本站免费节点仅用于学习、研究与网络连通性测试，不保证可用性与稳定性。请遵守所在地区法律法规，使用者自行承担相应责任。</p>
<h2>联系我们</h2><p>内容纠错、合作或侵权投诉请联系 <a href="mailto:contact@clashmint.com">contact@clashmint.com</a>。</p>`,
  },
  privacy: {
    title: '隐私政策 - ClashMint',
    description: 'ClashMint 隐私政策：说明访问日志、匿名统计以及本地工具的数据处理方式。',
    h1: '隐私政策',
    html: `<p>本隐私政策说明 ClashMint（clashmint.com）在你访问时如何处理相关信息。我们尽量少收集数据。</p>
<h2>我们收集的信息</h2><ul><li><strong>访问日志</strong>：CDN 与服务器会记录常规请求信息（IP、User-Agent、时间、路径），仅用于安全防护与故障排查；</li><li><strong>匿名访问统计</strong>：使用不依赖 Cookie 的聚合统计了解页面访问量；</li><li><strong>你主动提供的信息</strong>：邮件联系时我们仅用你的邮箱回复问题。</li></ul>
<h2>本地工具的数据处理</h2><p>订阅转换、订阅检测、分流规则生成等工具全部在你的浏览器中运行，你粘贴的订阅内容与生成的配置不会发送到本站服务器，也不会被保存。</p>
<h2>第三方服务</h2><p>本站托管于 Cloudflare，访问过程中 Cloudflare 可能按其隐私政策处理必要的技术与安全数据；教程中链接的第三方网站有独立隐私政策。</p>
<h2>联系我们</h2><p>如需查询、更正或删除你主动提供的个人信息，请联系 <a href="mailto:contact@clashmint.com">contact@clashmint.com</a>。</p>`,
  },
  contact: {
    title: '联系我们 - ClashMint',
    description: '联系 ClashMint 团队：内容纠错、侵权投诉、合作与反馈。',
    h1: '联系我们',
    html: `<p>欢迎通过以下方式联系 ClashMint 团队：</p><ul><li><strong>电子邮箱</strong>：<a href="mailto:contact@clashmint.com">contact@clashmint.com</a></li><li><strong>处理时效</strong>：一般问题 1–3 个工作日内回复</li></ul>
<h2>常见事项</h2><h3>订阅更新 / 节点失效</h3><p>ClashMint 每天更新 Clash 订阅，如当天节点质量不佳请在次日更新订阅，无需单独反馈。</p>
<h3>内容纠错</h3><p>发现教程有误或工具问题，欢迎邮件告知页面地址与问题描述。</p>
<h3>侵权投诉</h3><p>请邮件说明具体页面、权利证明与联系方式，我们会依法及时处理。</p>`,
  },
};
