import type { Guide, Tool } from './types';

const COMMON_JS = `
function b64d(s){s=String(s||'').trim().replace(/-/g,'+').replace(/_/g,'/');while(s.length%4)s+='=';const bin=atob(s);const bytes=Uint8Array.from(bin,function(c){return c.charCodeAt(0)});return new TextDecoder().decode(bytes)}
function b64dSafe(s){try{return b64d(s)}catch(e){return ''}}
function q(s){return JSON.stringify(String(s==null?'':s))}
var REGIONS=[[/香港|\\bHK\\b/i,'香港'],[/台湾|台灣|\\bTW\\b/i,'台湾'],[/日本|东京|大阪|\\bJP\\b/i,'日本'],[/新加坡|狮城|\\bSG\\b/i,'新加坡'],[/美国|美國|洛杉矶|硅谷|圣何塞|西雅图|纽约|\\bUS\\b/i,'美国'],[/韩国|首尔|\\bKR\\b/i,'韩国'],[/英国|伦敦|\\bUK\\b|\\bGB\\b/i,'英国'],[/德国|法兰克福|\\bDE\\b/i,'德国'],[/荷兰|阿姆斯特丹|\\bNL\\b/i,'荷兰'],[/法国|巴黎|\\bFR\\b/i,'法国'],[/加拿大|多伦多|温哥华|\\bCA\\b/i,'加拿大'],[/澳大利亚|澳洲|悉尼|\\bAU\\b/i,'澳大利亚'],[/俄罗斯|莫斯科|\\bRU\\b/i,'俄罗斯'],[/印度|\\bIN\\b/i,'印度'],[/土耳其|\\bTR\\b/i,'土耳其'],[/巴西|\\bBR\\b/i,'巴西'],[/意大利|米兰|\\bIT\\b/i,'意大利'],[/西班牙|\\bES\\b/i,'西班牙'],[/越南|\\bVN\\b/i,'越南'],[/泰国|\\bTH\\b/i,'泰国'],[/马来|\\bMY\\b/i,'马来西亚'],[/菲律宾|\\bPH\\b/i,'菲律宾'],[/印尼|\\bID\\b/i,'印度尼西亚'],[/阿联酋|迪拜|\\bAE\\b/i,'阿联酋']];
function regionOf(n){n=String(n||'');for(var i=0;i<REGIONS.length;i++){if(REGIONS[i][0].test(n))return REGIONS[i][1]}return '其他'}
function decodeSub(text){text=String(text||'').trim();if(text.indexOf('://')<0){var d=b64dSafe(text.replace(/\\s+/g,''));if(d)return d}return text}
function parseNodes(text){var out=[];decodeSub(text).split(/\\r?\\n/).forEach(function(line){line=line.trim();if(line.indexOf('://')<0)return;var i=line.indexOf('://');var scheme=line.slice(0,i).toLowerCase();var name='';var hash=line.indexOf('#');if(scheme==='vmess'){try{var j=JSON.parse(b64dSafe(line.slice(i+3).split('#')[0]));name=String(j.ps||j.add||'')}catch(e){}}else if(hash>=0){try{name=decodeURIComponent(line.slice(hash+1))}catch(e){name=line.slice(hash+1)}}out.push({scheme:scheme,name:name,line:line})});return out}
`;

export const TOOLS: Tool[] = [
  {
    slug: 'sub-converter',
    name: '订阅转换工具',
    title: 'V2ray 订阅转 Clash 订阅（在线 TXT → YAML 转换） - ClashMint',
    description: '免费在线把 V2ray / v2rayN / 小火箭的 TXT 订阅内容转换为 Clash / Mihomo 可用的 YAML 配置，纯浏览器本地处理，不上传任何数据。',
    h1: 'V2ray 订阅转 Clash（TXT → YAML）',
    summary: '粘贴 Base64 编码的 V2ray 通用订阅内容，一键生成 Clash / Mihomo 可用的 proxies 配置。全部在浏览器本地完成，不会上传你的订阅。',
    body: `
<div class="tool-box">
  <label for="cv-in">粘贴 TXT 订阅内容（Base64 或明文节点链接）</label>
  <textarea id="cv-in" rows="8" placeholder="粘贴 v2rayN / v2rayNG / 小火箭 里的订阅内容或订阅链接下载到的文本…"></textarea>
  <div class="tool-actions"><button class="btn" id="cv-run" type="button">转换为 Clash YAML</button><button class="btn ghost" id="cv-clear" type="button">清空</button><span class="hint" id="cv-msg"></span></div>
  <label for="cv-out">转换结果（Clash / Mihomo YAML）</label>
  <textarea id="cv-out" rows="12" readonly placeholder="转换结果会显示在这里"></textarea>
  <div class="tool-actions"><button class="btn ghost" id="cv-copy" type="button">复制 YAML</button><span class="hint">支持：Shadowsocks、VMess、Trojan、VLESS（基础参数）；不支持的协议会自动跳过并提示。</span></div>
</div>
<h2>使用说明</h2>
<ol><li>在 V2rayN、v2rayNG 或 Shadowrocket 中复制订阅链接，用浏览器打开并全选复制里面的 Base64 文本（或直接粘贴明文节点链接，每行一条）。</li><li>粘贴到上方输入框，点击「转换为 Clash YAML」。</li><li>复制结果，保存为 <code>config.yaml</code> 后在 Clash Verge Rev / Mihomo 中本地导入；也可以直接粘贴到 Clash 配置的 proxies 部分。</li></ol>
<p class="notice">隐私说明：本工具完全在你的浏览器里解析与生成，不会把订阅内容发送到任何服务器。转换结果只包含基础字段，如遇复杂协议建议使用原始 YAML 订阅。</p>`,
    script: `${COMMON_JS}
(function(){var $=function(id){return document.getElementById(id)};var run=$('cv-run'),inp=$('cv-in'),out=$('cv-out'),msg=$('cv-msg');
function yq(s){return JSON.stringify(String(s==null?'':s))}
function convert(text){
  var nodes=parseNodes(text),proxies=[],names=[],skipped={};
  nodes.forEach(function(n){
    var line=n.line,name=n.name||n.scheme,obj=null;
    try{
      if(n.scheme==='vmess'){
        var j=JSON.parse(b64dSafe(line.slice(8).split('#')[0]));
        obj={name:name,type:'vmess',server:String(j.add),port:Number(j.port)||443,uuid:String(j.id),alterId:Number(j.aid)||0,cipher:String(j.scy||'auto'),udp:true};
        var net=j.net||'tcp'; if(net!=='tcp'){obj.network=net; if(net==='ws'){obj['ws-opts']={path:j.path||'/'};if(j.host)obj['ws-opts'].headers={Host:String(j.host)};}}
        if(String(j.tls)==='tls'){obj.tls=true;if(j.sni)obj.servername=String(j.sni)}
      }else if(n.scheme==='ss'){
        var body=line.slice(5).split('#')[0];var at=body.lastIndexOf('@');var user=body.slice(0,at);var host=body.slice(at+1);var ci=host.lastIndexOf(':');var server=host.slice(0,ci),port=host.slice(ci+1);var method,pwd;
        if(user.indexOf(':')>=0){method=user.split(':')[0];pwd=user.slice(method.length+1)}else{var dec=b64dSafe(user);method=dec.slice(0,dec.indexOf(':'));pwd=dec.slice(dec.indexOf(':')+1)}
        obj={name:name,type:'ss',server:server,port:Number(port)||443,cipher:method,password:pwd,udp:true};
      }else if(n.scheme==='trojan'){
        var u=new URL(line);obj={name:name,type:'trojan',server:u.hostname,port:Number(u.port)||443,password:decodeURIComponent(u.username),udp:true,sni:u.searchParams.get('sni')||u.hostname,skipCertVerify:false};
      }else if(n.scheme==='vless'){
        var u2=new URL(line);obj={name:name,type:'vless',server:u2.hostname,port:Number(u2.port)||443,uuid:decodeURIComponent(u2.username),udp:true};
        var sec=u2.searchParams.get('security')||'none';if(sec==='tls'){obj.tls=true;obj.servername=u2.searchParams.get('sni')||u2.hostname}else if(sec==='reality'){obj.tls=true;obj.servername=u2.searchParams.get('sni')||u2.hostname;obj['reality-opts']={'public-key':u2.searchParams.get('pbk')||'','short-id':u2.searchParams.get('sid')||''};obj['client-fingerprint']=u2.searchParams.get('fp')||'chrome'}
        var fl=u2.searchParams.get('flow');if(fl)obj.flow=fl; if((u2.searchParams.get('type')||'tcp')!=='tcp')obj.network=u2.searchParams.get('type');
      }else{skipped[n.scheme]=(skipped[n.scheme]||0)+1;return}
    }catch(e){skipped[n.scheme]=(skipped[n.scheme]||0)+1;return}
    obj.name=String(obj.name||name).replace(/[\\r\\n"\\\\]/g,' ').slice(0,60);
    if(names.indexOf(obj.name)>=0)obj.name=obj.name+'-'+(proxies.length+1);
    names.push(obj.name);proxies.push(obj);
  });
  if(!proxies.length)return {err:'没有解析到可转换的节点。请确认粘贴的是 Base64 编码的订阅文本或明文节点链接。'};
  var L=[];L.push('mixed-port: 7890','allow-lan: false','mode: rule','log-level: info','ipv6: false','');L.push('proxies:');
  proxies.forEach(function(p){L.push('  - '+JSON.stringify(p))});
  L.push('','proxy-groups:');L.push('  - {name: "PROXY", type: select, proxies: ["AUTO", '+names.map(function(n){return yq(n)}).join(', ')+']}');
  L.push('  - {name: "AUTO", type: url-test, url: "https://www.gstatic.com/generate_204", interval: 300, proxies: ['+names.map(function(n){return yq(n)}).join(', ')+']}');
  L.push('','rules:','  - GEOIP,LAN,DIRECT','  - GEOIP,CN,DIRECT','  - MATCH,PROXY','');
  var sk=Object.keys(skipped).map(function(k){return k+'×'+skipped[k]}).join('、');
  return {yaml:L.join('\\n'),count:proxies.length,skipped:sk};
}
run&&run.addEventListener('click',function(){var r=convert(inp.value);if(r.err){msg.textContent=r.err;out.value='';return}out.value=r.yaml;msg.textContent='已转换 '+r.count+' 个节点'+(r.skipped?'，跳过：'+r.skipped:'');msg.className='hint ok'});
$('cv-clear')&&$('cv-clear').addEventListener('click',function(){inp.value='';out.value='';msg.textContent=''});
$('cv-copy')&&$('cv-copy').addEventListener('click',function(){if(!out.value)return;out.select();try{document.execCommand('copy');msg.textContent='已复制 YAML';msg.className='hint ok'}catch(e){}});
})();`,
  },
  {
    slug: 'sub-checker',
    name: '订阅检测工具',
    title: '订阅链接节点检测（协议 / 地区统计） - ClashMint',
    description: '粘贴 V2ray / 小火箭 TXT 订阅内容，在浏览器本地统计节点总数、协议分布与地区分布，不上传任何数据。',
    h1: '订阅内容检测：节点数量、协议与地区统计',
    summary: '粘贴 Base64 订阅内容（或明文节点链接），本地解析并告诉你共有多少节点、各协议多少、地区分布如何，方便判断一份免费订阅值不值得用。',
    body: `
<div class="tool-box">
  <label for="ck-in">粘贴 TXT 订阅内容</label>
  <textarea id="ck-in" rows="8" placeholder="粘贴 Base64 订阅文本或每行一条的 vmess:// / vless:// / ss:// / trojan:// 链接…"></textarea>
  <div class="tool-actions"><button class="btn" id="ck-run" type="button">开始检测</button><span class="hint" id="ck-msg"></span></div>
  <div id="ck-out" class="tool-stats"></div>
</div>
<h2>检测项说明</h2>
<ul><li><strong>节点总数</strong>：能解析出的有效节点链接数量；</li><li><strong>协议分布</strong>：Shadowsocks / VMess / VLESS / Trojan / Hysteria2 等占比；</li><li><strong>地区分布</strong>：根据节点名称中的国家/地区标识统计，仅供参考。</li></ul>
<p class="notice">本工具在浏览器本地解析，不会上传你的订阅内容。检测对象为 TXT 通用订阅（Clash YAML 请直接查看 proxies 数量）。</p>`,
    script: `${COMMON_JS}
(function(){var $=function(id){return document.getElementById(id)};var run=$('ck-run'),inp=$('ck-in'),out=$('ck-out'),msg=$('ck-msg');
var LABEL={ss:'Shadowsocks',ssr:'SSR',vmess:'VMess',vless:'VLESS',trojan:'Trojan',hysteria:'Hysteria',hysteria2:'Hysteria2',hy2:'Hysteria2',tuic:'TUIC',socks:'SOCKS5',socks5:'SOCKS5',http:'HTTP',https:'HTTP',wireguard:'WireGuard',wg:'WireGuard'};
function bars(rec){var ks=Object.keys(rec).sort(function(a,b){return rec[b]-rec[a]});if(!ks.length)return '<p class="hint">无数据</p>';var top=rec[ks[0]]||1;return '<div class="bars">'+ks.slice(0,12).map(function(k){return '<div class="bar"><span class="t">'+k.replace(/</g,'&lt;')+'</span><div class="track"><div class="fill" style="width:'+Math.max(4,Math.round(rec[k]/top*100))+'%"></div></div><span class="n">'+rec[k]+'</span></div>'}).join('')+'</div>'}
run&&run.addEventListener('click',function(){var nodes=parseNodes(inp.value);if(!nodes.length){msg.textContent='未解析到节点，请检查粘贴内容';out.innerHTML='';return}var prot={},reg={};nodes.forEach(function(n){var p=LABEL[n.scheme]||n.scheme.toUpperCase();prot[p]=(prot[p]||0)+1;var r=regionOf(n.name);reg[r]=(reg[r]||0)+1});msg.textContent='共检测到 '+nodes.length+' 个节点';out.innerHTML='<div class="card"><h2>协议分布</h2>'+bars(prot)+'</div><div class="card"><h2>地区分布</h2>'+bars(reg)+'</div>'});
})();`,
  },
  {
    slug: 'rules-generator',
    name: '分流规则生成器',
    title: 'Clash / Mihomo 分流规则生成器（GEOSITE + GEOIP） - ClashMint',
    description: '在线生成 Clash / Mihomo 分流规则 rules 配置片段：广告拦截、国内直连、局域网直连、国外代理，一键复制粘贴到配置中。',
    h1: 'Clash 分流规则生成器',
    summary: '勾选需要的分流策略，一键生成适用于 Clash Verge Rev / Mihomo 的 rules 片段，直接粘贴到配置文件末尾即可。',
    body: `
<div class="tool-box">
  <fieldset class="opts">
    <label><input type="checkbox" id="rg-ads" checked> 广告拦截（GEOSITE,category-ads-all → REJECT）</label>
    <label><input type="checkbox" id="rg-cn" checked> 国内网站直连（GEOSITE,cn → DIRECT）</label>
    <label><input type="checkbox" id="rg-geoip" checked> 国内 IP 直连（GEOIP,CN → DIRECT，含 no-resolve）</label>
    <label><input type="checkbox" id="rg-lan" checked> 局域网直连（GEOIP,LAN / 私有地址）</label>
    <label><input type="checkbox" id="rg-ai"> AI 服务强制走代理（openai / anthropic / claude / gemini）</label>
    <label><input type="checkbox" id="rg-tg"> Telegram 走代理（GEOIP,telegram → PROXY）</label>
    <label><input type="text" id="rg-group" value="PROXY" placeholder="代理策略组名称（默认 PROXY）"> 策略组名称</label>
  </fieldset>
  <div class="tool-actions"><button class="btn" id="rg-run" type="button">生成规则</button></div>
  <label for="rg-out">生成的 rules 片段</label>
  <textarea id="rg-out" rows="14" readonly></textarea>
  <div class="tool-actions"><button class="btn ghost" id="rg-copy" type="button">复制规则</button><span class="hint" id="rg-msg"></span></div>
</div>
<h2>怎么用</h2>
<ol><li>把生成的 <code>rules:</code> 片段替换或合并到你 Clash 配置的 <code>rules:</code> 部分（放在 <code>MATCH</code> 之前）；</li><li>确认配置里已有 <code>GEOSITE</code> / <code>GEOIP</code> 数据库（Clash Verge Rev 与 Mihomo 默认内置，无需额外下载）；</li><li>策略组名称要与你的 <code>proxy-groups</code> 一致，默认 <code>PROXY</code> 可在上方修改。</li></ol>
<div class="notice">模式选择建议：Rule（规则）模式配合本规则日常使用最省流量；遇到个别网站打不开再临时切换全局模式排查。</div>`,
    script: `(function(){var $=function(id){return document.getElementById(id)};var out=$('rg-out'),msg=$('rg-msg');
function gen(){var g=($('rg-group').value||'PROXY').trim().replace(/[^A-Za-z0-9_\\-]/g,'')||'PROXY';var L=['rules:'];
 if($('rg-ads').checked){L.push('  - GEOSITE,category-ads-all,REJECT')}
 if($('rg-ai').checked){L.push('  - GEOSITE,openai,PROXY','  - GEOSITE,anthropic,PROXY','  - GEOSITE,google-gemini,PROXY')}
 if($('rg-tg').checked){L.push('  - GEOIP,telegram,'+g+',no-resolve')}
 if($('rg-lan').checked){L.push('  - GEOIP,LAN,DIRECT,no-resolve','  - IP-CIDR,127.0.0.0/8,DIRECT,no-resolve','  - IP-CIDR,192.168.0.0/16,DIRECT,no-resolve','  - IP-CIDR,10.0.0.0/8,DIRECT,no-resolve','  - IP-CIDR,172.16.0.0/12,DIRECT,no-resolve')}
 if($('rg-cn').checked){L.push('  - GEOSITE,cn,DIRECT')}
 if($('rg-geoip').checked){L.push('  - GEOIP,CN,DIRECT')}
 L.push('  - MATCH,'+g);out.value=L.join('\\n')+'\\n'}
$('rg-run')&&$('rg-run').addEventListener('click',function(){gen();msg.textContent='已生成';msg.className='hint ok'});
$('rg-copy')&&$('rg-copy').addEventListener('click',function(){if(!out.value)gen();out.select();try{document.execCommand('copy');msg.textContent='已复制';msg.className='hint ok'}catch(e){}});
gen()})();`,
  },
];

export const TOOL_BY_SLUG = new Map(TOOLS.map((t) => [t.slug, t]));
