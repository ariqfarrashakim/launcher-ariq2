export function buildStandaloneCalcOsHtml(): string {
  return `<!DOCTYPE html>
<html lang="id" data-theme="lcd">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width,initial-scale=1.0,maximum-scale=1.0,user-scalable=no" />
<title>CALC-OS</title>
<style>
:root,[data-theme="lcd"]{--bg:#c5ccb8;--fg:#1b2217;--alt:#b7bfa8;--grid:rgba(27,34,23,.085);--desk:#262922}
[data-theme="mono"]{--bg:#111111;--fg:#e8e8e8;--alt:#1c1c1c;--grid:rgba(232,232,232,.065);--desk:#050505}
*{box-sizing:border-box;-webkit-tap-highlight-color:transparent;margin:0;padding:0}
html,body{width:100%;height:100dvh;overflow:hidden;background:var(--desk);color:var(--fg);font-family:"Courier New",Courier,monospace;font-variant-numeric:tabular-nums}
.shell{width:100%;max-width:400px;height:100dvh;margin:0 auto;background:var(--bg);color:var(--fg);border-left:2px solid var(--fg);border-right:2px solid var(--fg);display:flex;flex-direction:column;position:relative;overflow:hidden}
@media(max-width:404px){.shell{border:none}}
.grid-ov{position:absolute;inset:0;pointer-events:none;z-index:20;background-image:linear-gradient(to right,var(--grid) 1px,transparent 1px),linear-gradient(to bottom,var(--grid) 1px,transparent 1px);background-size:4px 4px}
.sbar{display:flex;justify-content:space-between;align-items:center;padding:6px 10px;border-bottom:2px solid var(--fg);font-size:11px;font-weight:700;gap:6px;white-space:nowrap}
.tbar{display:flex;justify-content:space-between;align-items:center;padding:6px 10px;border-bottom:1px solid var(--fg);font-size:12px;font-weight:700}
button{font:inherit;color:var(--fg);background:var(--bg);border:2px solid var(--fg);cursor:pointer;user-select:none;touch-action:manipulation;font-weight:700}
button:active{background:var(--fg);color:var(--bg)}
.inv{background:var(--fg);color:var(--bg)}
.inv:active{background:var(--bg);color:var(--fg)}
.screen{flex:1;display:none;flex-direction:column;overflow:hidden;padding:12px;gap:12px}
.screen.active{display:flex}
.clock-box{border:2px solid var(--fg);padding:20px 10px;text-align:center}
.clock-lg{font-size:clamp(40px,13vw,56px);font-weight:700;letter-spacing:2px;line-height:1}
.date-txt{margin-top:8px;font-size:14px;font-weight:700;letter-spacing:1px}
.notif{display:block;width:100%;text-align:left;padding:10px 12px;border:2px solid var(--fg);font-size:14px;margin-top:8px}
.unlock-btn{margin-top:auto;width:100%;padding:16px;font-size:16px;letter-spacing:1px}
.home-head{border:2px solid var(--fg);padding:10px 12px;display:flex;justify-content:space-between;align-items:baseline}
.home-grid{display:grid;grid-template-columns:1fr 1fr;gap:10px;flex:1;align-content:center}
.app-key{padding:18px 8px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:6px;min-height:86px;text-align:center}
.nav-bar{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:auto;padding-top:4px}
.nav-bar button{padding:12px 6px;font-size:13px}
.search-in{width:100%;padding:10px 12px;border:2px solid var(--fg);background:var(--bg);color:var(--fg);font:inherit;font-size:15px;font-weight:700;outline:none}
.search-in::placeholder{color:var(--fg);opacity:.55}
.drawer-list{flex:1;overflow-y:auto;border:2px solid var(--fg)}
.drawer-row{width:100%;text-align:left;padding:12px 12px;border:none;border-bottom:1px solid var(--fg);display:flex;justify-content:space-between;font-size:14px}
.drawer-row:last-child{border-bottom:none}
.modal-bg{position:absolute;inset:0;background:var(--bg);z-index:30;display:none;align-items:center;justify-content:center;padding:16px}
.modal-bg.open{display:flex}
.modal{width:100%;border:2px solid var(--fg);background:var(--bg)}
.modal-hd{background:var(--fg);color:var(--bg);padding:8px 10px;display:flex;justify-content:space-between;font-size:13px;font-weight:700}
.modal-bd{padding:14px;display:flex;flex-direction:column;gap:12px;font-size:15px;font-weight:700}
.calc-disp{border:2px solid var(--fg);padding:10px;text-align:right;min-height:64px;display:flex;flex-direction:column;justify-content:space-between;word-break:break-all}
.calc-pad{display:grid;grid-template-columns:repeat(4,1fr);gap:6px}
.calc-pad button{padding:12px 4px;font-size:16px}
</style>
</head>
<body>
<div class="shell" id="shell">
  <div class="grid-ov"></div>
  <div class="sbar"><span>SIGNAL [||||]</span><span>WIFI [ON]</span><span>BAT [85%]</span></div>
  <div class="tbar"><span>CALC-OS</span><button id="themeBtn" style="padding:4px 8px;font-size:11px">[MODE: LCD]</button></div>

  <section class="screen active" id="s-lock">
    <div style="margin-top:auto;margin-bottom:auto">
      <div class="clock-box">
        <div class="clock-lg" id="lockTime">00:00:00</div>
        <div class="date-txt" id="lockDate">SEL, 29 DES 2026</div>
      </div>
      <div style="margin-top:16px">
        <button class="notif" onclick="openApp('WHATSAPP')">[!] 2 PESAN WA</button>
        <button class="notif" onclick="openApp('INSTAGRAM')">[!] 1 DM IG</button>
      </div>
    </div>
    <button class="unlock-btn inv" onclick="go('home')">[ &gt; ] UNLOCK SYSTEM</button>
  </section>

  <section class="screen" id="s-home">
    <div class="home-head"><span id="homeTime" style="font-size:26px;font-weight:700">00:00</span><span id="homeDate" style="font-size:12px;font-weight:700">SEL, 29 DES 2026</span></div>
    <div class="home-grid">
      <button class="app-key" onclick="openApp('TELEPON')"><span style="font-size:12px">[1]</span><span style="font-size:14px">TELEPON</span></button>
      <button class="app-key" onclick="openApp('PESAN / WA')"><span style="font-size:12px">[2]</span><span style="font-size:14px">PESAN / WA</span></button>
      <button class="app-key" onclick="openApp('KAMERA')"><span style="font-size:12px">[3]</span><span style="font-size:14px">KAMERA</span></button>
      <button class="app-key" onclick="openApp('INSTAGRAM')"><span style="font-size:12px">[4]</span><span style="font-size:14px">INSTAGRAM</span></button>
      <button class="app-key" onclick="openCalc()"><span style="font-size:12px">[5]</span><span style="font-size:14px">KALKULATOR</span></button>
      <button class="app-key" onclick="openSettings()"><span style="font-size:12px">[6]</span><span style="font-size:14px">PENGATURAN</span></button>
    </div>
    <div class="nav-bar"><button onclick="go('drawer')">[=] ALL APPS</button><button onclick="go('lock')">[X] LOCK</button></div>
  </section>

  <section class="screen" id="s-drawer">
    <input class="search-in" id="searchIn" type="text" placeholder="CARI APP..." oninput="renderDrawer()" />
    <div class="drawer-list" id="drawerList"></div>
    <button style="padding:12px;font-size:14px" onclick="go('home')">[&lt;] KEMBALI</button>
  </section>

  <div class="modal-bg" id="modalBg" onclick="if(event.target===this)closeModal()">
    <div class="modal">
      <div class="modal-hd"><span id="modalTitle">SYSTEM</span><button style="padding:0 6px;border-color:var(--bg);background:var(--fg);color:var(--bg)" onclick="closeModal()">[X]</button></div>
      <div class="modal-bd" id="modalBody"></div>
    </div>
  </div>
</div>
<script>
var DAYS=['MIN','SEN','SEL','RAB','KAM','JUM','SAB'],MON=['JAN','FEB','MAR','APR','MEI','JUN','JUL','AGU','SEP','OKT','NOV','DES'];
var APPS=['Browser','File Manager','Galeri','Instagram','Jam/Alarm','Kalkulator','Kamera','Kontak','Maps','Musik','Pengaturan','Pesan','Telepon','WhatsApp','YouTube'].sort();
var expr='',theme=localStorage.getItem('calc_os_theme')==='mono'?'mono':'lcd';
function p(n){return n<10?'0'+n:''+n}
function applyTheme(){document.documentElement.setAttribute('data-theme',theme);document.getElementById('themeBtn').textContent=theme==='lcd'?'[MODE: LCD]':'[MODE: MONO]';localStorage.setItem('calc_os_theme',theme)}
document.getElementById('themeBtn').onclick=function(){theme=theme==='lcd'?'mono':'lcd';applyTheme()};
function tick(){var d=new Date(),ds=DAYS[d.getDay()]+', '+p(d.getDate())+' '+MON[d.getMonth()]+' '+d.getFullYear();document.getElementById('lockTime').textContent=p(d.getHours())+':'+p(d.getMinutes())+':'+p(d.getSeconds());document.getElementById('homeTime').textContent=p(d.getHours())+':'+p(d.getMinutes());document.getElementById('lockDate').textContent=ds;document.getElementById('homeDate').textContent=ds}
function go(id){['lock','home','drawer'].forEach(function(s){document.getElementById('s-'+s).classList.toggle('active',s===id)});if(id==='drawer')renderDrawer()}
function renderDrawer(){var q=document.getElementById('searchIn').value.trim().toLowerCase(),list=document.getElementById('drawerList');var f=APPS.filter(function(a){return a.toLowerCase().indexOf(q)>-1});if(!f.length){list.innerHTML='<div style="padding:14px;font-weight:700">[!] APP TIDAK DITEMUKAN</div>';return}list.innerHTML=f.map(function(a){return'<button class="drawer-row" onclick="launchByName(\\''+a+'\\')"><span>'+a.toUpperCase()+'</span><span>&gt;</span></button>'}).join('')}
function launchByName(n){if(n==='Kalkulator')openCalc();else if(n==='Pengaturan')openSettings();else openApp(n.toUpperCase())}
function openApp(n){document.getElementById('modalTitle').textContent='SYSTEM';document.getElementById('modalBody').innerHTML='<div>MEMBUKA: ['+n+']...</div><button class="inv" style="padding:10px" onclick="closeModal()">[OK]</button>';document.getElementById('modalBg').classList.add('open')}
function openSettings(){document.getElementById('modalTitle').textContent='PENGATURAN';document.getElementById('modalBody').innerHTML='<button style="padding:10px;text-align:left" onclick="theme=theme===\\'lcd\\'?\\'mono\\':\\'lcd\\';applyTheme();openSettings()">TEMA: '+(theme==='lcd'?'LCD CLASSIC':'MONO INVERTED')+'</button><button class="inv" style="padding:10px" onclick="closeModal()">[OK] TUTUP</button>';document.getElementById('modalBg').classList.add('open')}
function safeEval(s){s=s.replace(/[^0-9+\\-*/.%]/g,'').replace(/[+\\-*/]+$/,'');if(!s)return'0';var out=[];for(var i=0;i<s.length;){var c=s[i],prev=out[out.length-1];if((c>='0'&&c<='9')||c==='.'||(c==='-'&&(!prev||typeof prev==='string'))){var n=c==='-'?'-':'';if(c==='-')i++;while(i<s.length&&((s[i]>='0'&&s[i]<='9')||s[i]==='.'))n+=s[i++];var v=parseFloat(n);if(isNaN(v))return'ERR';if(s[i]==='%'){v/=100;i++}out.push(v)}else if('+-*/'.indexOf(c)>-1){out.push(c);i++}else return'ERR'}var r=[];for(var j=0;j<out.length;j++){if(out[j]==='*'||out[j]==='/'){var a=r.pop(),b=out[++j];if(out[j-1]==='/'&&b===0)return'ERR: DIV/0';r.push(out[j-1]==='*'?a*b:a/b)}else r.push(out[j])}var t=r[0];for(var k=1;k<r.length;k+=2){t=r[k]==='+'?t+r[k+1]:t-r[k+1]}return isFinite(t)?String(Number(t.toPrecision(10))):'ERR'}
function calcKey(k){if(k==='C')expr='';else if(k==='DEL')expr=expr.slice(0,-1);else if(k==='=')expr=safeEval(expr);else expr+=k;var d=document.getElementById('cExpr');if(d)d.textContent=expr||'0'}
function openCalc(){expr='';document.getElementById('modalTitle').textContent='KALKULATOR';var keys=['C','DEL','%','/','7','8','9','*','4','5','6','-','1','2','3','+','0','.','='];document.getElementById('modalBody').innerHTML='<div class="calc-disp"><div style="font-size:26px" id="cExpr">0</div></div><div class="calc-pad">'+keys.map(function(k){return'<button class="'+(k==='='?'inv':'')+'" style="'+(k==='0'?'grid-column:span 2':'')+'" onclick="calcKey(\\''+k+'\\')">'+k+'</button>'}).join('')+'</div><button style="padding:8px" onclick="closeModal()">[OK] TUTUP</button>';document.getElementById('modalBg').classList.add('open')}
function closeModal(){document.getElementById('modalBg').classList.remove('open')}
applyTheme();tick();setInterval(tick,1000);
</script>
</body>
</html>`;
}

export function downloadStandaloneHtml(): void {
  const html = buildStandaloneCalcOsHtml();
  const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'calc-os.html';
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
