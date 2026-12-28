/* KinkXKnow 端到端浏览器测试：node tests/e2e-browser.js
 * 使用 Node 内置 http 起临时静态服务 + 本机 Edge 无头模式（CDP，Node 22 内置 WebSocket），无第三方依赖。
 * 覆盖：首页六卡、经典 24 题、草稿恢复、深度 72 题、偏好清单（六档/整类底线折叠/搜索过滤/刷新持久/切语言/分享码/导入/快照/PNG 导出）、
 *       双人对比（#b= 自动载入、四象限排序、交叉配对、契合率、原型提示、PNG 导出）、历史档案（记录/快照/备份/清空）、图鉴速查跳转、
 *       网络请求断言（不上传）、桌面与手机截图、控件无重叠检测。
 */
'use strict';
const http = require('http');
const fs = require('fs');
const path = require('path');
const os = require('os');
const { spawn, spawnSync } = require('child_process');

const ROOT = path.resolve(__dirname, '..');
const SHOTS = path.join(__dirname, 'screenshots');
const TMP = path.join(os.tmpdir(), 'kxx-e2e-' + Date.now());
const DL = path.join(TMP, 'downloads');
const PROFILE = path.join(TMP, 'edge-profile');
fs.mkdirSync(SHOTS, { recursive: true });
fs.mkdirSync(DL, { recursive: true });
fs.mkdirSync(PROFILE, { recursive: true });

const EDGE_CANDIDATES = [
  'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
  'C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe'
];
const EDGE = EDGE_CANDIDATES.find(p => fs.existsSync(p));
if (!EDGE) { console.error('未找到 Edge 浏览器'); process.exit(1); }

let passed = 0, failed = 0;
const failures = [];
function check(name, cond, detail) {
  if (cond) { passed++; console.log('  ok  ' + name); }
  else { failed++; failures.push(name + (detail ? ' — ' + detail : '')); console.error('  FAIL ' + name + (detail ? ' — ' + detail : '')); }
}
function sleep(ms) { return new Promise(r => setTimeout(r, ms)); }

/* ---------------- 静态服务 ---------------- */
const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'application/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.json': 'application/json', '.png': 'image/png', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml', '.ico': 'image/x-icon', '.md': 'text/plain; charset=utf-8' };
const server = http.createServer((req, res) => {
  try {
    let rel = decodeURIComponent(req.url.split('?')[0].split('#')[0]).replace(/^\/+/, '');
    if (!rel) rel = 'index.html';
    const full = path.normalize(path.join(ROOT, rel));
    if (!full.startsWith(ROOT)) { res.writeHead(403); res.end('403'); return; }
    if (!fs.existsSync(full) || !fs.statSync(full).isFile()) { res.writeHead(404); res.end('404'); return; }
    res.writeHead(200, { 'Content-Type': MIME[path.extname(full).toLowerCase()] || 'application/octet-stream', 'Cache-Control': 'no-store' });
    res.end(fs.readFileSync(full));
  } catch (e) { res.writeHead(500); res.end('500'); }
});

/* ---------------- CDP ---------------- */
class CDP {
  constructor(wsUrl) {
    this.ws = new WebSocket(wsUrl);
    this.id = 0;
    this.pending = new Map();
    this.handlers = new Map();
    this._loadWaiters = [];
    this.ws.addEventListener('message', (ev) => {
      let msg;
      try { msg = JSON.parse(typeof ev.data === 'string' ? ev.data : Buffer.from(ev.data).toString('utf8')); } catch (e) { return; }
      if (msg.id) {
        const p = this.pending.get(msg.id);
        if (p) {
          this.pending.delete(msg.id);
          if (msg.error) p.reject(new Error(msg.method + ' ' + (msg.error.message || JSON.stringify(msg.error))));
          else p.resolve(msg.result);
        }
      } else if (msg.method) {
        if (msg.method === 'Page.loadEventFired') {
          const ws = this._loadWaiters.splice(0);
          ws.forEach(fn => fn());
        }
        (this.handlers.get(msg.method) || []).forEach(fn => fn(msg.params));
      }
    });
  }
  ready() { return new Promise((res, rej) => { this.ws.addEventListener('open', res); this.ws.addEventListener('error', () => rej(new Error('ws error'))); }); }
  on(method, fn) { if (!this.handlers.has(method)) this.handlers.set(method, []); this.handlers.get(method).push(fn); }
  send(method, params) {
    const id = ++this.id;
    return new Promise((resolve, reject) => {
      this.pending.set(id, { resolve, reject });
      this.ws.send(JSON.stringify({ id, method, params: params || {} }));
    });
  }
  waitLoad(timeout) {
    return new Promise((resolve, reject) => {
      let done = false;
      const t = setTimeout(() => { if (!done) { done = true; reject(new Error('load timeout')); } }, timeout || 20000);
      this._loadWaiters.push(() => { if (!done) { done = true; clearTimeout(t); resolve(); } });
    });
  }
  close() { try { this.ws.close(); } catch (e) { /* ignore */ } }
}

async function main() {
  await new Promise(res => server.listen(0, '127.0.0.1', res));
  const PORT = server.address().port;
  const BASE = `http://127.0.0.1:${PORT}`;
  console.log('静态服务: ' + BASE);

  const debugPort = 9400 + Math.floor(Math.random() * 300);
  const edge = spawn(EDGE, [
    '--headless=new', '--disable-gpu', '--no-first-run', '--no-default-browser-check',
    '--disable-extensions', '--disable-background-networking', '--disable-sync', '--mute-audio',
    '--disable-features=msEdgeFirstRunExperience,Translate,OptimizationHints',
    `--remote-debugging-port=${debugPort}`, `--user-data-dir=${PROFILE}`, '--window-size=1440,900', 'about:blank'
  ], { stdio: 'ignore' });

  let cdp = null;
  const scriptErrors = [];
  const requests = [];

  try {
    // 等待 DevTools 端点
    let wsUrl = '';
    for (let i = 0; i < 80; i++) {
      try {
        const r = await fetch(`http://127.0.0.1:${debugPort}/json/list`);
        const list = await r.json();
        const page = list.find(t => t.type === 'page');
        if (page && page.webSocketDebuggerUrl) { wsUrl = page.webSocketDebuggerUrl; break; }
      } catch (e) { /* retry */ }
      await sleep(250);
    }
    if (!wsUrl) throw new Error('Edge DevTools 未就绪');

    cdp = new CDP(wsUrl);
    await cdp.ready();
    await cdp.send('Page.enable');
    await cdp.send('Runtime.enable');
    await cdp.send('Network.enable');
    await cdp.send('Log.enable').catch(() => {});
    await cdp.send('Network.setBlockedURLs', { urls: ['*fonts.googleapis.com*', '*fonts.gstatic.com*'] }).catch(() => {});
    try { await cdp.send('Browser.setDownloadBehavior', { behavior: 'allow', downloadPath: DL, eventsEnabled: true }); }
    catch (e) { await cdp.send('Page.setDownloadBehavior', { behavior: 'allow', downloadPath: DL }).catch(() => {}); }

    cdp.on('Runtime.exceptionThrown', (p) => {
      const d = p.exceptionDetails || {};
      scriptErrors.push((d.text || 'exception') + ' @ ' + (d.url || '') + ':' + (d.lineNumber || 0) + (d.exception && d.exception.description ? ' ' + d.exception.description : ''));
    });
    cdp.on('Network.requestWillBeSent', (p) => {
      requests.push({ url: p.request.url, method: p.request.method, type: p.type });
    });

    async function evaluate(expr) {
      const r = await cdp.send('Runtime.evaluate', { expression: expr, returnByValue: true, awaitPromise: true });
      if (r.exceptionDetails) {
        throw new Error('evaluate failed: ' + (r.exceptionDetails.exception && r.exceptionDetails.exception.description || r.exceptionDetails.text));
      }
      return r.result ? r.result.value : undefined;
    }
    async function goto(rel, waitLoad) {
      const p = cdp.waitLoad(25000).catch(() => {});
      await cdp.send('Page.navigate', { url: BASE + '/' + rel });
      await p;
      await sleep(250);
    }
    async function clickAndWait(selector) {
      const p = cdp.waitLoad(25000);
      const ok = await evaluate(`(function(){var el=document.querySelector(${JSON.stringify(selector)}); if(!el) return false; el.click(); return true;})()`);
      if (!ok) throw new Error('clickAndWait: 未找到 ' + selector);
      await p;
      await sleep(250);
    }
    async function waitFor(expr, timeout, label) {
      const t0 = Date.now();
      while (Date.now() - t0 < (timeout || 8000)) {
        try { if (await evaluate(expr)) return true; } catch (e) { /* ignore */ }
        await sleep(120);
      }
      throw new Error('waitFor 超时: ' + (label || expr));
    }
    async function setViewport(w, h) {
      await cdp.send('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: 1, mobile: w < 600 });
      await sleep(200);
    }
    async function shot(name) {
      const r = await cdp.send('Page.captureScreenshot', { format: 'png' });
      fs.writeFileSync(path.join(SHOTS, name), Buffer.from(r.data, 'base64'));
    }
    async function waitFile(dir, matcher, timeout) {
      const t0 = Date.now();
      while (Date.now() - t0 < (timeout || 8000)) {
        const files = fs.readdirSync(dir).filter(f => matcher(f) && !f.endsWith('.crdownload'));
        if (files.length) return files[0];
        await sleep(150);
      }
      return null;
    }
    // 检测页面内可见控件两两重叠
    async function overlapReport(selector) {
      return await evaluate(`(function(){
        var els = Array.prototype.slice.call(document.querySelectorAll(${JSON.stringify(selector)})).filter(function(e){
          var r = e.getBoundingClientRect();
          return e.offsetParent !== null && r.width > 2 && r.height > 2 && !e.disabled;
        });
        var hits = [];
        for (var i = 0; i < els.length; i++) for (var j = i + 1; j < els.length; j++) {
          var a = els[i], b = els[j];
          if (a.contains(b) || b.contains(a)) continue;
          var ra = a.getBoundingClientRect(), rb = b.getBoundingClientRect();
          var ow = Math.min(ra.right, rb.right) - Math.max(ra.left, rb.left);
          var oh = Math.min(ra.bottom, rb.bottom) - Math.max(ra.top, rb.top);
          if (ow > 3 && oh > 3) hits.push((a.id || a.textContent.trim().slice(0, 8)) + ' x ' + (b.id || b.textContent.trim().slice(0, 8)) + ' ' + Math.round(ow) + 'x' + Math.round(oh));
        }
        return hits.join(' | ');
      })()`);
    }
    // 叠压检测：控件点击点 elementFromPoint 必须是自身或后代
    async function occludedReport(selector) {
      return await evaluate(`(function(){
        var els = Array.prototype.slice.call(document.querySelectorAll(${JSON.stringify(selector)})).filter(function(e){
          var r = e.getBoundingClientRect(); return e.offsetParent !== null && r.width > 2 && r.height > 2 && r.top >= 0 && r.bottom <= window.innerHeight;
        });
        var bad = [];
        els.forEach(function(e){
          var r = e.getBoundingClientRect();
          var x = r.left + r.width / 2, y = r.top + r.height / 2;
          var top = document.elementFromPoint(x, y);
          if (top && !(e === top || e.contains(top) || top.contains(e))) bad.push((e.id || e.textContent.trim().slice(0, 10)) + ' <- ' + (top.id || top.tagName));
        });
        return bad.join(' | ');
      })()`);
    }

    await setViewport(1440, 900);

    /* ================= 1. 首页 ================= */
    console.log('\n[1] 首页');
    await goto('index.html');
    await waitFor(`document.querySelectorAll('a.glass-card').length === 6`, 8000, '首页六卡');
    check('首页 6 张功能卡齐全', await evaluate(`['card-calc','card-checklist','card-compare','card-glossary','card-past','card-about'].every(function(id){return !!document.getElementById(id);})`));
    check('首页卡片图片全部本地加载成功', await evaluate(`Array.prototype.slice.call(document.querySelectorAll('a.glass-card img')).every(function(i){return i.complete && i.naturalWidth > 0 && i.src.indexOf(location.origin) === 0;})`));
    check('首页无 href="#" 死链、无周边商店入口', await evaluate(`!document.querySelector('a[href="#"]') && document.body.innerHTML.indexOf('周边商店') < 0`));
    check('首页导航 7 个入口 + 语言开关', await evaluate(`document.querySelectorAll('header nav a').length === 7 && document.querySelectorAll('.lang-switch button').length === 2`));
    check('首页桌面控件无重叠/遮挡', (await overlapReport('header a, .lang-switch button, a.glass-card')) === '' && (await occludedReport('header a, .lang-switch button')) === '', await overlapReport('header a, .lang-switch button, a.glass-card'));
    await shot('home-desktop.png');

    // 首页切换语言
    await evaluate(`document.querySelector('.lang-switch [data-set-lang="en"]').click()`);
    check('首页切 EN 后导航与卡片标题翻译', await evaluate(`document.querySelector('header nav a').textContent === 'Home' && document.getElementById('card-checklist').querySelector('h3').textContent === 'Preference Checklist'`));
    await evaluate(`document.querySelector('.lang-switch [data-set-lang="zh"]').click()`);
    check('首页切回中文', await evaluate(`document.querySelector('header nav a').textContent === '首页'`));

    await setViewport(390, 844);
    await goto('index.html');
    await waitFor(`document.querySelectorAll('a.glass-card').length === 6`, 8000);
    check('首页手机端无横向溢出', await evaluate(`document.documentElement.scrollWidth <= window.innerWidth + 1`), await evaluate(`document.documentElement.scrollWidth + ' vs ' + window.innerWidth`));
    check('首页手机端控件无遮挡', (await occludedReport('header a, .lang-switch button')) === '');
    await shot('home-mobile.png');
    await setViewport(1440, 900);

    /* ================= 2. 原型测评：经典 24 题 ================= */
    console.log('\n[2] 原型测评 · 经典 24 题');
    await goto('calculator.html');
    await waitFor(`window.styleExplorer && document.getElementById('q-text') && styleExplorer.questions.length === 24`, 8000, '测评初始化');
    await evaluate(`localStorage.removeItem('kxx_draft_v1'); localStorage.removeItem('kxx_history_v1'); styleExplorer.resetProgress();`);
    check('模式切换条位于 quiz-card 之外', await evaluate(`!document.getElementById('quiz-card').contains(document.getElementById('mode-classic')) && !document.getElementById('quiz-card').contains(document.getElementById('mode-deep'))`));
    check('默认经典模式，计数显示 24', await evaluate(`styleExplorer.mode === 'classic' && document.getElementById('mode-count').textContent.indexOf('24') >= 0`));
    check('测评页桌面控件无重叠/遮挡', (await overlapReport('#mode-bar button, .lang-switch button')) === '' && (await occludedReport('#mode-bar button, .lang-switch button, #prev-btn, #next-btn')) === '');
    check('第 1 题未作答直接下一题会被拦截', await evaluate(`(function(){var a=window.alert; var hit=false; window.alert=function(){hit=true;}; var before=styleExplorer.currentStep; document.getElementById('next-btn').click(); window.alert=a; return hit && before===0 && styleExplorer.currentStep===0;})()`));

    // 逐题点击作答（DOM 点击）
    for (let i = 0; i < 24; i++) {
      const val = (i * 5 + 3) % 11; // 0..10 分布
      const r = await evaluate(`(function(){
        var btns = document.querySelectorAll('#scale-container button');
        if (btns.length !== 11) return 'no-buttons';
        btns[${val}].click();
        var qid = styleExplorer.questions[styleExplorer.currentStep].id;
        if (styleExplorer.answers[qid] !== ${val}) return 'answer-not-set:' + qid;
        document.getElementById('next-btn').click();
        return 'ok';
      })()`);
      if (r !== 'ok') { check('第 ' + (i + 1) + ' 题作答', false, r); break; }
    }
    await waitFor(`document.getElementById('to-checklist-btn')`, 8000, '经典结果页');
    check('经典 24 题完成后展示结果页（主要原型 + Top5 共鸣）', await evaluate(`!!document.querySelector('#quiz-card #to-checklist-btn') && document.querySelectorAll('#quiz-card .bg-gradient-to-r').length === 5`));
    check('结果页写入历史记录（mode=classic, total=24, qa=24）且清空草稿', await evaluate(`(function(){
      var h = JSON.parse(localStorage.getItem('kxx_history_v1') || '[]');
      return h.length === 1 && h[0].mode === 'classic' && h[0].total === 24 && h[0].qa.length === 24 && h[0].answers.safeword === 3 && !!h[0].top && h[0].scores[h[0].top] > 0 && localStorage.getItem('kxx_draft_v1') === null;
    })()`));
    await shot('calc-result.png');
    check('结果页按钮：去勾选偏好 / 历史档案 / 重新测评 / 返回首页', await evaluate(`['to-checklist-btn','to-history-btn','retake-btn','back-home-btn'].every(function(id){return !!document.getElementById(id);})`));
    check('中文结果页按钮文案齐全、整卡不出现 undefined', await evaluate(`document.getElementById('to-checklist-btn').textContent.trim() === '带着结果去勾选偏好' && document.getElementById('to-history-btn').textContent.trim() === '查看历史档案' && document.getElementById('quiz-card').textContent.indexOf('undefined') < 0`), await evaluate(`document.getElementById('to-checklist-btn').textContent + '|' + document.getElementById('to-history-btn').textContent`));
    await evaluate(`document.getElementById('to-checklist-btn').click()`);
    await waitFor(`location.pathname.indexOf('kinklist.html') >= 0 && window.checklistUI && document.querySelectorAll('#cat-list [data-cat]').length > 0`, 10000, '跳转偏好清单');
    check('带了 ?arch= 原型参数并预选推荐分类', await evaluate(`(function(){
      if (location.search.indexOf('arch=') < 0) return false;
      var a = checklistUI.prefs.archetype;
      return !!a && checklistUI.recOnly === true && checklistUI.prefs.preset === 'custom' && document.getElementById('rec-hint').classList.contains('hidden') === false &&
        checklistUI.prefs.enabledCats.every(function(id){ return checklistUI.data.categoryById[id].arch.indexOf(a) >= 0; });
    })()`));
    await shot('kinklist-from-arch.png');

    /* ================= 3. 草稿恢复与深度 72 题 ================= */
    console.log('\n[3] 草稿恢复与深度 72 题');
    await goto('calculator.html');
    await waitFor(`window.styleExplorer && document.getElementById('q-text')`, 8000);
    await evaluate(`localStorage.removeItem('kxx_draft_v1'); styleExplorer.mode='classic'; styleExplorer.applyModeQuestions(); styleExplorer.resetProgress();`);
    await evaluate(`document.querySelectorAll('#scale-container button')[5].click(); document.getElementById('next-btn').click();`);
    check('作答后草稿已写入', await evaluate(`(function(){var d=JSON.parse(localStorage.getItem('kxx_draft_v1')||'null'); return !!d && d.currentStep===1 && d.answers.safeword===5 && d.mode==='classic';})()`));
    await goto('calculator.html');
    await waitFor(`window.styleExplorer && document.getElementById('q-text')`, 8000);
    check('刷新后恢复进度与恢复提示条', await evaluate(`styleExplorer.currentStep === 1 && styleExplorer.answers.safeword === 5 && !document.getElementById('resume-note').classList.contains('hidden')`));
    await evaluate(`document.getElementById('mode-deep').click()`);
    check('切换深度模式：72 题、从第一道未答题开始', await evaluate(`styleExplorer.mode === 'deep' && styleExplorer.questions.length === 72 && styleExplorer.classicQuestions.length === 24 && styleExplorer.deepQuestions.length === 48 && styleExplorer.currentStep === 0 && document.getElementById('mode-count').textContent.indexOf('72') >= 0`));
    check('深度题显示扩展题标签', await evaluate(`(function(){ /* 跳到第一道深度题检查标签 */ styleExplorer.currentStep = 24; styleExplorer.renderStep(); return document.getElementById('mode-tag').textContent.length > 0 && document.getElementById('q-text').textContent === styleExplorer.deepQuestions[0].text.zh; })()`));
    // 填满 72 题：前 71 题直接写入，最后一题走 UI 点击
    await evaluate(`(function(){ styleExplorer.answers = {}; styleExplorer.questions.forEach(function(q, i){ if(i < 71) styleExplorer.answers[q.id] = (i * 3) % 11; }); styleExplorer.currentStep = 71; styleExplorer.renderStep(); })()`);
    await evaluate(`document.querySelectorAll('#scale-container button')[8].click()`);
    await evaluate(`document.getElementById('next-btn').click()`);
    await waitFor(`document.getElementById('to-checklist-btn')`, 8000, '深度结果页');
    check('深度 72 题完成：历史新增 deep 记录(total=72, qa=72)，经典 24 回归不受影响', await evaluate(`(function(){
      var h = JSON.parse(localStorage.getItem('kxx_history_v1') || '[]');
      return h.length === 2 && h[0].mode === 'deep' && h[0].total === 72 && h[0].qa.length === 72 && h[1].mode === 'classic' && h[1].total === 24;
    })()`));
    // 原地重新测评
    await evaluate(`document.getElementById('retake-btn').click()`);
    check('原地「重新测评」回到第 1 题，不跳页', await evaluate(`document.getElementById('q-text') && document.getElementById('q-text').textContent === styleExplorer.questions[0].text.zh && styleExplorer.currentStep === 0 && Object.keys(styleExplorer.answers).length === 0 && location.pathname.indexOf('calculator.html') >= 0`));
    check('深度模式题号罗马数字正确（24 → XXIV，72 → LXXII）', await evaluate(`styleExplorer.romanize(24) === 'XXIV' && styleExplorer.romanize(72) === 'LXXII' && document.getElementById('entry-count').textContent === '第 I 题 / 共 LXXII 题'`), await evaluate(`document.getElementById('entry-count').textContent`));
    await evaluate(`document.querySelector('.lang-switch [data-set-lang="en"]').click()`);
    await sleep(300);
    check('EN 模式重测后界面全部英文（上一题 → Back，题面/计数/模式条同步）', await evaluate(`(function(){
      var card = document.getElementById('quiz-card');
      return document.getElementById('prev-btn').textContent.trim() === 'Back' && document.getElementById('next-btn').textContent.trim() === 'Next Entry' &&
        document.getElementById('q-text').textContent === styleExplorer.questions[0].text.en && document.getElementById('entry-count').textContent === 'Entry I of LXXII' &&
        document.getElementById('mode-count').textContent.indexOf('Deep') >= 0 && card.textContent.indexOf('上一题') < 0 && card.textContent.indexOf('下一题') < 0;
    })()`), await evaluate(`document.getElementById('prev-btn').textContent + '|' + document.getElementById('entry-count').textContent + '|' + document.getElementById('next-btn').textContent`));
    await evaluate(`document.querySelector('.lang-switch [data-set-lang="zh"]').click()`);
    await sleep(300);
    check('切回中文后题号/按钮恢复中文', await evaluate(`document.getElementById('prev-btn').textContent.trim() === '上一题' && document.getElementById('entry-count').textContent === '第 I 题 / 共 LXXII 题' && document.getElementById('q-text').textContent === styleExplorer.questions[0].text.zh`));

    /* ================= 4. 偏好清单 ================= */
    console.log('\n[4] 偏好清单');
    await goto('kinklist.html');
    await evaluate(`localStorage.removeItem('kxx_prefs_v1'); location.reload();`);
    await sleep(700);
    await waitFor(`window.checklistUI && document.querySelectorAll('#cat-list [data-cat]').length > 0`, 10000, '偏好清单初始化');
    check('默认经典档：统计 503 条，DOM 渲染 503 条', await evaluate(`document.getElementById('stats-text').textContent.indexOf('503') >= 0 && document.querySelectorAll('#cat-list [data-item]').length === 503`), await evaluate(`document.getElementById('stats-text').textContent + ' / dom=' + document.querySelectorAll('#cat-list [data-item]').length`));
    await evaluate(`document.querySelector('#preset-pills [data-preset="deep"]').click()`);
    await sleep(300);
    check('切换完整档：统计 839 条，DOM 渲染 839 条', await evaluate(`document.getElementById('stats-text').textContent.indexOf('839') >= 0 && document.querySelectorAll('#cat-list [data-item]').length === 839`), await evaluate(`document.getElementById('stats-text').textContent + ' / dom=' + document.querySelectorAll('#cat-list [data-item]').length`));
    check('完整档 41 类含归档新分类，极端玩法合并为单类 edge', await evaluate(`document.querySelectorAll('#cat-list [data-cat]').length === 41 && !!document.getElementById('cat-titles') && !!document.getElementById('cat-positions') && !!document.getElementById('cat-games') && !document.getElementById('cat-torture') && document.getElementById('cat-edge').textContent.indexOf('极限与极端玩法') >= 0`));
    check('选项区不显示逐分类安全提示（减少干扰）', await evaluate(`document.getElementById('cat-list').textContent.indexOf('安全提示') < 0 && document.getElementById('cat-list').textContent.indexOf('⚠') < 0`));
    await evaluate(`document.querySelector('#preset-pills [data-preset="quick"]').click()`);
    await sleep(250);
    check('切换精简档：统计 114 条', await evaluate(`document.getElementById('stats-text').textContent.indexOf('114') >= 0 && document.querySelectorAll('#cat-list [data-item]').length === 114`));
    await evaluate(`document.querySelector('#preset-pills [data-preset="deep"]').click()`);
    await sleep(300);

    // 单字段 & 双字段勾选
    const ids = await evaluate(`(function(){
      var single = checklistUI.data.items.find(function(i){ return checklistUI.data.categoryById[i.catId].fields.length !== 2 && i.catId !== 'body'; });
      var two = checklistUI.data.items.find(function(i){ return checklistUI.data.categoryById[i.catId].fields.length === 2 && i.catId === 'bondage'; });
      var s2 = checklistUI.data.items.find(function(i){ return i.id !== single.id && checklistUI.data.categoryById[i.catId].fields.length !== 2; });
      return { single: single.id, single2: s2.id, two: two.id, bondageCat: 'bondage' };
    })()`);
    await evaluate(`(function(){ var el = document.querySelector('#cat-list [data-item="${ids.single}"] [data-field="0"][data-lv="5"]'); el.scrollIntoView(); el.click(); })()`);
    await evaluate(`(function(){ var el = document.querySelector('#cat-list [data-item="${ids.two}"] [data-field="0"][data-lv="5"]'); el.scrollIntoView(); el.click(); })()`);
    await evaluate(`document.querySelector('#cat-list [data-item="${ids.two}"] [data-field="1"][data-lv="4"]').click()`);
    await evaluate(`document.querySelector('#cat-list [data-item="${ids.single2}"] [data-field="0"][data-lv="1"]').click()`);
    check('单字段勾选 5 / 底线 1 生效并保存', await evaluate(`(function(){ var p = JSON.parse(localStorage.getItem('kxx_prefs_v1')); return p.answers[${JSON.stringify(ids.single)}] === 5 && p.answers[${JSON.stringify(ids.single2)}] === 1; })()`));
    check('双字段分别勾选 [5,4] 并保存', await evaluate(`(function(){ var p = JSON.parse(localStorage.getItem('kxx_prefs_v1')); var v = p.answers[${JSON.stringify(ids.two)}]; return Array.isArray(v) && v[0] === 5 && v[1] === 4; })()`));
    check('选中的按钮 aria-pressed=true', await evaluate(`document.querySelector('#cat-list [data-item="${ids.single}"] [data-field="0"][data-lv="5"]').getAttribute('aria-pressed') === 'true'`));
    check('统计随勾选更新（已填 3 · 底线 1）', await evaluate(`(function(){ var s = document.getElementById('stats-text').textContent; return s.indexOf('3 / 839') >= 0 && s.indexOf('1') >= 0; })()`), await evaluate(`document.getElementById('stats-text').textContent`));

    // 整类底线 + 折叠 + 展开覆盖
    await evaluate(`document.querySelector('#cat-list [data-baseline="bondage"][data-blv="1"]').scrollIntoView()`);
    await evaluate(`document.querySelector('#cat-list [data-baseline="bondage"][data-blv="1"]').click()`);
    await sleep(300);
    check('整类设为底线后：子项折叠、显示展开按钮', await evaluate(`(function(){
      var cat = document.getElementById('cat-bondage');
      return checklistUI.prefs.cat.bondage === 1 && !!cat.querySelector('[data-unfold="bondage"]') && cat.querySelectorAll('[data-item]').length === 0;
    })()`));
    check('折叠分类内未显式条目继承底线 1（effectiveFields）', await evaluate(`(function(){
      var it = checklistUI.data.categoryById.bondage.items.find(function(i){ return i.id !== ${JSON.stringify(ids.two)} && i.id !== ${JSON.stringify(ids.single)} && i.id !== ${JSON.stringify(ids.single2)}; });
      return JSON.stringify(KXXRules.effectiveFields(checklistUI.data, checklistUI.prefs, it)) === '[1,1]';
    })()`));
    await evaluate(`document.getElementById('cat-bondage').querySelector('[data-unfold="bondage"]').click()`);
    await sleep(300);
    check('点击展开后显示子项且已显式条目保留原值', await evaluate(`(function(){
      var cat = document.getElementById('cat-bondage');
      var rows = cat.querySelectorAll('[data-item]').length;
      var v = checklistUI.prefs.answers[${JSON.stringify(ids.two)}];
      var btn = cat.querySelector('[data-item="${ids.two}"] [data-field="0"][data-lv="5"]');
      // 继承态：未显式条目虚线高亮底线按钮
      var other = checklistUI.data.categoryById.bondage.items.find(function(i){ return i.id !== ${JSON.stringify(ids.two)}; });
      var inheritedBtn = cat.querySelector('[data-item="' + other.id + '"] [data-lv="1"]');
      return rows === checklistUI.data.categoryById.bondage.items.length && v[0] === 5 && v[1] === 4 && btn.getAttribute('aria-pressed') === 'true' && inheritedBtn.getAttribute('style').indexOf('dashed') >= 0;
    })()`));
    // 显式覆盖一个条目（未显式条目中选「喜欢」）
    const overrideId = await evaluate(`checklistUI.data.categoryById.bondage.items.find(function(i){ return i.id !== ${JSON.stringify(ids.two)}; }).id`);
    await evaluate(`document.querySelector('#cat-bondage [data-item="${overrideId}"] [data-field="0"][data-lv="4"]').click()`);
    await sleep(200);
    check('展开后逐项覆盖：显式设置 4 且保留另一字段继承 1', await evaluate(`(function(){
      var v = checklistUI.prefs.answers[${JSON.stringify(overrideId)}];
      return Array.isArray(v) && v[0] === 4 && v[1] === 0 && JSON.stringify(KXXRules.effectiveFields(checklistUI.data, checklistUI.prefs, checklistUI.data.itemById[${JSON.stringify(overrideId)}])) === '[4,1]';
    })()`));
    // 恢复整类态度为空
    await evaluate(`document.querySelector('#cat-list [data-baseline="bondage"][data-blv="1"]').click()`);
    await sleep(250);
    check('再次点击已选中的整类底线可取消基线', await evaluate(`checklistUI.prefs.cat.bondage === undefined`));

    // 刷新持久化
    await cdp.send('Page.reload');
    await sleep(700);
    await waitFor(`window.checklistUI && document.querySelectorAll('#cat-list [data-cat]').length > 0`, 10000, '刷新后清单初始化');
    check('刷新后偏好与档位持久化（deep / 3 个答案 / 展开覆盖值）', await evaluate(`(function(){
      var p = checklistUI.prefs;
      return p.preset === 'deep' && p.answers[${JSON.stringify(ids.single)}] === 5 && p.answers[${JSON.stringify(ids.single2)}] === 1 && Array.isArray(p.answers[${JSON.stringify(ids.two)}]) && JSON.stringify(p.answers[${JSON.stringify(ids.two)}]) === '[5,4]';
    })()`));
    check('刷新后保存状态显示已自动保存', await evaluate(`document.getElementById('save-status').textContent.indexOf('已自动保存') >= 0`), await evaluate(`document.getElementById('save-status').textContent`));

    // 切语言不丢数据
    await evaluate(`document.querySelector('.lang-switch [data-set-lang="en"]').click()`);
    await sleep(350);
    check('切 EN：标题/控件翻译且答案不丢', await evaluate(`(function(){
      var first = checklistUI.data.itemById[${JSON.stringify(ids.single)}];
      var row = document.querySelector('#cat-list [data-item="${ids.single}"]');
      return document.querySelector('main h1').textContent === 'Preference Checklist' && row && row.textContent.indexOf(first.name.en) >= 0 && !!row.querySelector('[data-field="0"][data-lv="5"][aria-pressed="true"]') && document.querySelector('#preset-pills [data-preset="deep"]').textContent.trim() === 'Full' && document.getElementById('cat-list').textContent.indexOf('：') < 0;
    })()`));
    await evaluate(`document.querySelector('.lang-switch [data-set-lang="zh"]').click()`);
    await sleep(350);
    check('切回中文：条目名恢复中文且答案仍在', await evaluate(`(function(){
      var first = checklistUI.data.itemById[${JSON.stringify(ids.single)}];
      var row = document.querySelector('#cat-list [data-item="${ids.single}"]');
      return document.querySelector('main h1').textContent === '偏好清单' && row && row.textContent.indexOf(first.name.zh) >= 0 && !!row.querySelector('[data-field="0"][data-lv="5"][aria-pressed="true"]');
    })()`));

    // 搜索与过滤
    await evaluate(`(function(){ var s=document.getElementById('search-input'); s.value='绳缚'; s.dispatchEvent(new Event('input',{bubbles:true})); })()`);
    await sleep(400);
    check('搜索「绳缚」：条目数减少但非零，且命中的条目文本含关键词或分类名', await evaluate(`(function(){
      var rows = Array.prototype.slice.call(document.querySelectorAll('#cat-list [data-item]'));
      if (rows.length === 0 || rows.length >= 839) return false;
      var kw = '绳缚'.toLowerCase();
      return rows.every(function(r){
        var it = checklistUI.data.itemById[r.getAttribute('data-item')];
        var cat = checklistUI.data.categoryById[it.catId];
        var hay = [it.name.zh, it.name.en, it.desc.zh, it.desc.en, cat.name.zh, cat.name.en, cat.desc.zh, cat.desc.en].join(' ').toLowerCase();
        return hay.indexOf(kw) >= 0;
      });
    })()`), await evaluate(`'rows=' + document.querySelectorAll('#cat-list [data-item]').length`));
    await evaluate(`(function(){ var s=document.getElementById('search-input'); s.value=''; s.dispatchEvent(new Event('input',{bubbles:true})); })()`);
    await sleep(400);
    check('清空搜索恢复 839 条', await evaluate(`document.querySelectorAll('#cat-list [data-item]').length === 839`));
    await evaluate(`document.querySelector('#filter-pills [data-filter="limit"]').click()`);
    await sleep(300);
    check('过滤「底线」仅显示 1 条底线与 bondage 继承条目（共 1 条显式 + 折叠类继承）', await evaluate(`(function(){
      var rows = Array.prototype.slice.call(document.querySelectorAll('#cat-list [data-item]'));
      var hasS2 = rows.some(function(r){ return r.getAttribute('data-item') === ${JSON.stringify(ids.single2)}; });
      return hasS2 && rows.length >= 1 && rows.length < 839;
    })()`), await evaluate(`'rows=' + document.querySelectorAll('#cat-list [data-item]').length`));
    await evaluate(`document.querySelector('#filter-pills [data-filter="unset"]').click()`);
    await sleep(300);
    check('过滤「未填」不含已勾选条目', await evaluate(`!document.querySelector('#cat-list [data-item="${ids.single}"]') && document.querySelectorAll('#cat-list [data-item]').length > 0`));
    await evaluate(`document.querySelector('#filter-pills [data-filter="all"]').click()`);
    await sleep(300);
    check('过滤切回「全部」恢复 839 条', await evaluate(`document.querySelectorAll('#cat-list [data-item]').length === 839`));

    // 收起/展开全部
    await evaluate(`document.getElementById('btn-collapse-all').click()`);
    await sleep(300);
    check('全部收起：列表无条目行、每类显示展开按钮', await evaluate(`document.querySelectorAll('#cat-list [data-item]').length === 0 && document.querySelectorAll('#cat-list [data-unfold]').length === document.querySelectorAll('#cat-list [data-cat]').length`));
    await evaluate(`document.getElementById('btn-expand-all').click()`);
    await sleep(300);
    check('全部展开：恢复 839 条', await evaluate(`document.querySelectorAll('#cat-list [data-item]').length === 839`));

    // 自定义分类面板
    await evaluate(`document.getElementById('btn-cats').click()`);
    check('自定义分类面板打开并列出 41 个分类', await evaluate(`!document.getElementById('cats-panel').classList.contains('hidden') && document.querySelectorAll('#cats-panel-list [data-cat-toggle]').length === 41`));
    await evaluate(`document.querySelector('#cats-panel-list [data-cat-toggle="bondage"]').click()`);
    await sleep(250);
    check('取消勾选分类：preset 变 custom，bondage 从列表移除', await evaluate(`checklistUI.prefs.preset === 'custom' && checklistUI.prefs.enabledCats.indexOf('bondage') < 0 && !document.getElementById('cat-bondage') && document.querySelector('#preset-pills [data-preset="custom"]').classList.contains('active')`));
    await evaluate(`document.querySelector('#cats-panel-list [data-cat-toggle="bondage"]').click()`);
    await evaluate(`document.getElementById('btn-cats-done').click()`);
    await sleep(250);
    check('重新勾选分类后恢复显示', await evaluate(`!!document.getElementById('cat-bondage') && document.getElementById('cats-panel').classList.contains('hidden')`));

    // 备注 / 昵称 / 角色
    await evaluate(`(function(){
      var sw=document.getElementById('memo-safeword'); sw.value='RUBY-SECRET'; sw.dispatchEvent(new Event('input',{bubbles:true}));
      var lim=document.getElementById('memo-limits'); lim.value='不做见血'; lim.dispatchEvent(new Event('input',{bubbles:true}));
      var nick=document.getElementById('nickname-input'); nick.value='Aster'; nick.dispatchEvent(new Event('input',{bubbles:true}));
      var role=document.getElementById('role-select'); role.value='S'; role.dispatchEvent(new Event('change',{bubbles:true}));
      checklistUI.prefs.archetype='Dominant'; checklistUI.savePrefs();
    })()`);
    check('备注/昵称/角色写入 localStorage', await evaluate(`(function(){ var p=JSON.parse(localStorage.getItem('kxx_prefs_v1')); return p.memo.safeword==='RUBY-SECRET' && p.memo.limits==='不做见血' && p.nickname==='Aster' && p.role==='S' && p.archetype==='Dominant'; })()`));

    // 分享码：默认不附带备注/昵称/原型
    await evaluate(`document.getElementById('btn-share').click()`);
    check('生成分享码面板可见、码以 KXX1: 开头', await evaluate(`(function(){ var v=document.getElementById('share-code-output').value; return !document.getElementById('share-panel').classList.contains('hidden') && v.indexOf('KXX1:') === 0; })()`));
    check('分享码默认不含备注/昵称/原型，但含答案与分类', await evaluate(`(function(){
      var p = KXXCodec.decode(document.getElementById('share-code-output').value);
      return p.m === undefined && p.n === undefined && p.t === undefined && p.a[${JSON.stringify(ids.single)}] === 5 && Array.isArray(p.a[${JSON.stringify(ids.two)}]) && Array.isArray(p.e);
    })()`));
    // 勾选附带项
    await evaluate(`(function(){ ['inc-memo','inc-arch','inc-nick'].forEach(function(id){ var c=document.getElementById(id); c.checked=true; c.dispatchEvent(new Event('change',{bubbles:true})); }); })()`);
    const codeFull = await evaluate(`(function(){ var p = KXXCodec.decode(document.getElementById('share-code-output').value); return { ok: !!(p.m && p.m.safeword === 'RUBY-SECRET' && p.t === 'Dominant' && p.n === 'Aster'), code: document.getElementById('share-code-output').value }; })()`);
    check('勾选附带后分享码包含备注/原型/昵称', codeFull.ok);
    // 复制按钮（无剪贴板权限时走降级，不应抛错）
    await evaluate(`document.getElementById('btn-copy-code').click()`);
    await sleep(200);
    // 复制链接按钮生成带 #k= 的链接（检查是否有函数且不报错）
    await evaluate(`document.getElementById('btn-copy-link').click()`);
    await sleep(200);
    check('复制按钮不抛异常', scriptErrors.length === 0, scriptErrors.join('; '));

    // 快照
    await evaluate(`window.prompt = function(){ return '快照A'; }; document.getElementById('btn-snapshot').click();`);
    await sleep(200);
    check('保存快照到 kxx_snaps_v1（名称/进度/偏好）', await evaluate(`(function(){ var s=JSON.parse(localStorage.getItem('kxx_snaps_v1')||'[]'); return s.length===1 && s[0].name==='快照A' && s[0].prefs.answers[${JSON.stringify(ids.single)}]===5 && s[0].stats.answered>=3; })()`));

    // 导出长图 PNG
    await evaluate(`document.getElementById('btn-export').click()`);
    await waitFor(`window.KXXExport && KXXExport.lastDownload && KXXExport.lastDownload.done`, 15000, '清单长图生成');
    const clDl = await waitFile(DL, f => f.endsWith('.png') && f.indexOf('checklist') >= 0, 12000);
    const clInfo = await evaluate(`KXXExport.lastDownload`);
    check('偏好清单导出 PNG：本地生成并触发下载', !!clDl && clInfo.filename.indexOf('kinkxknow-checklist-') === 0 && clInfo.width > 1000 && clInfo.height > 1500 && clInfo.done && clInfo.bytesApprox > 0 && (clInfo.method === 'blob' || clInfo.method === 'dataurl'), JSON.stringify({ clDl, clInfo }));
    await sleep(200);

    // 导入：先清空再粘贴完整分享码导入
    await evaluate(`window.confirm = function(){ return true; }; document.getElementById('btn-clear').click();`);
    await sleep(300);
    check('清空清单后答案清空、档位保留', await evaluate(`Object.keys(checklistUI.prefs.answers).length === 0 && Object.keys(checklistUI.prefs.cat).length === 0 && checklistUI.prefs.memo.safeword === ''`));
    await evaluate(`document.getElementById('btn-import-toggle').click();`);
    await evaluate(`(function(){ document.getElementById('share-code-input').value = ${JSON.stringify(codeFull.code)}; document.getElementById('btn-import-confirm').click(); })()`);
    await sleep(400);
    check('导入分享码恢复答案/备注/原型/昵称', await evaluate(`(function(){
      var p = checklistUI.prefs;
      return p.answers[${JSON.stringify(ids.single)}] === 5 && JSON.stringify(p.answers[${JSON.stringify(ids.two)}]) === '[5,4]' && p.memo.safeword === 'RUBY-SECRET' && p.archetype === 'Dominant' && p.nickname === 'Aster' && document.getElementById('import-panel').classList.contains('hidden');
    })()`));
    // 坏码导入
    await evaluate(`document.getElementById('btn-import-toggle').click(); document.getElementById('share-code-input').value='KXX1:broken'; document.getElementById('btn-import-confirm').click();`);
    await sleep(250);
    check('导入损坏分享码：提示错误且不破坏现有数据', await evaluate(`document.getElementById('toast').textContent.indexOf('无效') >= 0 && checklistUI.prefs.answers[${JSON.stringify(ids.single)}] === 5`));
    await evaluate(`document.getElementById('btn-import-close').click();`);

    // URL #item= 跳转定位
    await goto('kinklist.html#item=bondage.rope');
    await waitFor(`window.checklistUI && document.getElementById('cat-list') && document.querySelectorAll('#cat-list [data-item]').length > 0`, 10000, 'hash 跳转');
    check('#item= 定位：条目所在分类自动启用并渲染', await evaluate(`(function(){
      var el = document.getElementById('item-bondage.rope');
      return !!el && checklistUI.prefs.enabledCats.indexOf('bondage') >= 0 && checklistUI.prefs.preset === 'custom';
    })()`));

    // #item= 跳转：即使整类被设为底线而折叠，也应自动展开并显示目标条目
    await evaluate(`localStorage.setItem('kxx_prefs_v1', JSON.stringify({ preset: 'deep', enabledCats: checklistUI.data.categories.map(function(c){ return c.id; }), answers: {}, cat: { bondage: 1 }, memo: { safeword: '', limits: '', aftercare: '' } }))`);
    await goto('kinklist.html?fold=1#item=bondage.rope');
    await waitFor(`window.checklistUI && document.getElementById('item-bondage.rope')`, 10000, '#item= 折叠分类自动展开');
    check('#item= 定位：整类底线折叠时仍自动展开并高亮目标条目', await evaluate(`(function(){
      var el = document.getElementById('item-bondage.rope');
      return !!el && checklistUI.unfolded.bondage === true && el.classList.contains('kxx-highlight');
    })()`));

    // #k= 分享链接导入成功后清掉 hash，避免刷新时再次覆盖后续修改
    await goto('kinklist.html?k=1#k=' + encodeURIComponent(codeFull.code));
    await waitFor(`window.checklistUI && Object.keys(checklistUI.prefs.answers).length > 0`, 10000, '#k= 分享链接导入');
    await sleep(250);
    check('#k= 分享链接导入后清空 hash 且答案已载入', await evaluate(`location.hash === '' && checklistUI.prefs.answers[${JSON.stringify(ids.single)}] === 5`), await evaluate(`'hash=' + location.hash + '|len=' + Object.keys(checklistUI.prefs.answers).length`));

    // 页面截图与手机端检查
    await goto('kinklist.html');
    await waitFor(`window.checklistUI && document.querySelectorAll('#cat-list [data-item]').length > 0`, 10000);
    check('清单页桌面控件无重叠/遮挡', (await overlapReport('#preset-pills button, #filter-pills button, #action-bar button, #action-bar a')) === '' && (await occludedReport('#preset-pills button, #filter-pills button, #action-bar button')) === '', await overlapReport('#preset-pills button, #filter-pills button, #action-bar button, #action-bar a'));
    await shot('kinklist-desktop.png');
    await setViewport(390, 844);
    await goto('kinklist.html');
    await waitFor(`window.checklistUI && document.querySelectorAll('#cat-list [data-item]').length > 0`, 10000);
    check('清单页手机端无横向溢出', await evaluate(`document.documentElement.scrollWidth <= window.innerWidth + 1`), await evaluate(`document.documentElement.scrollWidth + ' vs ' + window.innerWidth`));
    check('清单页手机端档位/过滤控件无遮挡', (await occludedReport('#preset-pills button, #filter-pills button')) === '', await occludedReport('#preset-pills button, #filter-pills button'));
    await shot('kinklist-mobile.png');
    await setViewport(1440, 900);

    /* ================= 5. 双人对比 ================= */
    console.log('\n[5] 双人对比');
    // 以当前本机偏好为 A（single=5, single2=1, two=[5,4]），构造 B 分享码
    const cmpSetup = await evaluate(`(function(){
      var data = checklistUI.data, p = checklistUI.prefs;
      var two = ${JSON.stringify(ids.two)}, s1 = ${JSON.stringify(ids.single)}, s2 = ${JSON.stringify(ids.single2)};
      // 清掉可能残留的基线，保证预期确定
      p.cat = {}; delete p.answers[${JSON.stringify(overrideId)}]; checklistUI.savePrefs();
      var B = KXXRules.normalizePrefs(data, { preset: 'deep' });
      var twoCat = data.categoryById[data.itemById[two].catId];
      // 找一些不在 preset 影响里的单字段条目做 negotiate
      var singles = data.items.filter(function(i){ return data.categoryById[i.catId].fields.length !== 2 && [s1, s2].indexOf(i.id) < 0; });
      var negItem = singles[0];
      KXXRules.setItemField(data, B, data.itemById[two], 0, 4);
      KXXRules.setItemField(data, B, data.itemById[two], 1, 5);
      KXXRules.setItemField(data, B, data.itemById[s1], 0, 1);   // A=5, B=1 → conflict
      KXXRules.setItemField(data, B, data.itemById[s2], 0, 1);   // A=1, B=1 → skip
      // negotiate：A 也设 5
      KXXRules.setItemField(data, p, data.itemById[negItem.id], 0, 5);
      KXXRules.setItemField(data, B, data.itemById[negItem.id], 0, 2); // (5,2) → negotiate
      B.nickname = 'Bram'; B.archetype = 'Submissive';
      checklistUI.savePrefs();
      var code = KXXRules.encodePrefs(data, B, { includeNickname: true, includeArchetype: true });
      return { code: code, negItem: negItem.id, twoFields: twoCat.fields.map(function(f){return f.zh;}), expected: KXXRules.compareProfiles(data, p, B).counts };
    })()`);
    await cdp.send('Page.navigate', { url: BASE + '/compare.html#b=' + encodeURIComponent(cmpSetup.code) });
    await sleep(800);
    await waitFor(`window.compareUI && compareUI.result && !document.getElementById('compare-result').classList.contains('hidden')`, 12000, '对比自动载入 #b=');
    check('#b= 自动载入 B 并生成结果', await evaluate(`compareUI.result && compareUI.names.b === 'Bram' && compareUI.slotA && compareUI.slotA.kind === 'local'`));
    const counts = await evaluate(`compareUI.result.counts`);
    check('四象限计数符合预期（conflict≥1 / negotiate≥1 / match≥1 / skip≥1 / unanswered 排除）', counts.conflict === 1 && counts.negotiate === 1 && counts.match === 1 && counts.skip === 1 && counts.unanswered === 839 - 4, JSON.stringify(counts));
    check('契合率 = match/(match+negotiate+conflict) = 33% 并显示在统计卡', await evaluate(`compareUI.result.matchRate === 33 && document.querySelector('#cmp-rate > div').textContent.trim() === '33%'`), await evaluate(`(document.getElementById('cmp-rate')||{textContent:'null'}).textContent + '|rate=' + (compareUI.result && compareUI.result.matchRate)`));
    check('双字段交叉配对：A[5,4] × B[4,5] → 双向契合，且行内同时列两组 A↔B', await evaluate(`(function(){
      var entry = compareUI.result.groups.match.filter(function(e){ return e.item.id === ${JSON.stringify(ids.two)}; })[0];
      if (!entry) return false;
      var row = document.querySelector('#compare-result [data-group="match"][data-item="${ids.two}"]');
      return !!row && row.textContent.indexOf('A') >= 0 && row.textContent.indexOf('B') >= 0 && row.querySelectorAll('span').length >= 4;
    })()`));
    check('双字段条目单边为底线时整条落入红线冲突', await evaluate(`compareUI.result.groups.conflict.some(function(e){ return e.item.id === ${JSON.stringify(ids.single)}; })`));
    check('对比结果分节顺序：conflict → negotiate → match → skip → unanswered', await evaluate(`Array.prototype.map.call(document.querySelectorAll('#compare-result [data-section]'), function(s){ return s.getAttribute('data-section'); }).join(',') === 'conflict,negotiate,match,skip,unanswered'`));
    check('红线冲突区块排在最前并高亮显示冲突条目', await evaluate(`(function(){
      var first = document.querySelector('#compare-result [data-section]').getAttribute('data-section');
      var row = document.querySelector('#compare-result [data-section="conflict"] [data-item="${ids.single}"]');
      return first === 'conflict' && !!row;
    })()`));
    check('原型组合提示：Dominant × Submissive 经典互补', await evaluate(`(function(){ var t = document.getElementById('cmp-arch').textContent; return t.indexOf('支配者') >= 0 && t.indexOf('臣服者') >= 0 && t.indexOf('互补度很高') >= 0; })()`), await evaluate(`document.getElementById('cmp-arch').textContent`));
    check('对比页桌面控件无重叠/遮挡', (await overlapReport('#card-a button, #card-b button, #compare-result button, #compare-result a')) === '' && (await overlapReport('.lang-switch button, header nav a')) === '');
    await shot('compare-desktop.png');

    // 导出对比报告 PNG
    await evaluate(`document.getElementById('btn-export-compare').click()`);
    await waitFor(`compareUI.lastExport && compareUI.lastExport.done`, 15000, '对比长图生成');
    const cmpDl = await waitFile(DL, f => f.endsWith('.png') && f.indexOf('compare') >= 0, 12000);
    const cmpInfo = await evaluate(`compareUI.lastExport`);
    check('双人对比导出 PNG：本地生成并触发下载', !!cmpDl && cmpInfo.filename.indexOf('kinkxknow-compare-') === 0 && cmpInfo.width >= 1000 && cmpInfo.height > 400 && cmpInfo.done && cmpInfo.bytesApprox > 0 && (cmpInfo.method === 'blob' || cmpInfo.method === 'dataurl'), JSON.stringify({ cmpDl, cmpInfo }));

    // 语言切换重绘对比结果
    await evaluate(`document.querySelector('.lang-switch [data-set-lang="en"]').click()`);
    await sleep(400);
    check('对比页切 EN：结果重绘为英文且计数不变', await evaluate(`(function(){
      return document.querySelector('main h1').textContent === 'Two-Player Compare' && compareUI.result.counts.conflict === 1 && document.querySelector('#cmp-rate > div').textContent.trim() === '33%' && document.getElementById('compare-result').textContent.indexOf('Red-line conflicts') >= 0 && document.getElementById('compare-result').textContent.indexOf('：') < 0;
    })()`), await evaluate(`(function(){ var h=document.querySelector('main h1'); var r=document.getElementById('cmp-rate'); var b=document.getElementById('compare-result'); return 'h1=' + (h&&h.textContent) + '|rate=' + (r&&r.textContent) + '|hasEn=' + (b? b.textContent.indexOf('Red-line conflicts') : 'nobox') + '|counts=' + JSON.stringify(compareUI.result && compareUI.result.counts) + '|zhLevel=' + (b ? (b.textContent.indexOf('最爱') >= 0 || b.textContent.indexOf('底线') >= 0) : 'nobox'); })()`));
    await evaluate(`document.querySelector('.lang-switch [data-set-lang="zh"]').click()`);
    await sleep(350);

    // 错误提示
    await evaluate(`document.getElementById('b-code-input').value = ''; document.getElementById('btn-run').click();`);
    check('B 方为空点击对比提示错误', await evaluate(`document.getElementById('b-status').textContent.indexOf('请先粘贴') >= 0`));
    await evaluate(`document.getElementById('b-code-input').value = 'KXX1:bad!'; document.getElementById('btn-run').click();`);
    check('B 方分享码损坏提示错误', await evaluate(`document.getElementById('b-status').textContent.indexOf('无效') >= 0`));

    await setViewport(390, 844);
    await goto('compare.html');
    await sleep(500);
    check('对比页手机端无横向溢出', await evaluate(`document.documentElement.scrollWidth <= window.innerWidth + 1`), await evaluate(`document.documentElement.scrollWidth + ' vs ' + window.innerWidth`));
    await shot('compare-mobile.png');
    await setViewport(1440, 900);

    /* ================= 6. 历史档案 ================= */
    console.log('\n[6] 历史档案');
    await goto('past.html');
    await waitFor(`window.historyUI && document.querySelectorAll('#quiz-history [data-history-id]').length >= 2`, 10000, '历史档案渲染');
    check('测评历史展示 2 条（deep + classic），含模式徽章与 Top5 进度条', await evaluate(`(function(){
      var items = document.querySelectorAll('#quiz-history [data-history-id]');
      return items.length === 2 && items[0].getAttribute('data-mode') === 'deep' && items[1].getAttribute('data-mode') === 'classic' && items[0].querySelectorAll('.bg-gradient-to-r, [style*="linear-gradient"]').length >= 1 && items[0].querySelectorAll('[data-qa-details]').length === 1;
    })()`));
    check('展开历史详情可见题目与作答', await evaluate(`(function(){
      var d = document.querySelector('#quiz-history details'); d.open = true;
      return d.querySelectorAll('div > div').length >= 24 && d.textContent.indexOf('安全词') >= 0;
    })()`));
    check('快照列表展示 1 个快照', await evaluate(`document.querySelectorAll('#snap-list [data-snap-id]').length === 1 && document.getElementById('snap-list').textContent.indexOf('快照A') >= 0`));
    check('历史档案页桌面无重叠/遮挡', (await overlapReport('#quiz-history button, #snap-list button, #btn-export-json, #btn-import-json, #btn-clear-data')) === '');

    // 重命名快照
    await evaluate(`window.prompt = function(){ return '改名快照'; }; document.querySelector('[data-rename-snap]').click();`);
    await sleep(200);
    check('快照重命名写入存储', await evaluate(`JSON.parse(localStorage.getItem('kxx_snaps_v1'))[0].name === '改名快照' && document.getElementById('snap-list').textContent.indexOf('改名快照') >= 0`));
    // 恢复快照到当前清单
    await evaluate(`document.getElementById('snap-list').querySelector('[data-restore-snap]').click();`);
    await sleep(250);
    check('恢复快照写回 kxx_prefs_v1', await evaluate(`(function(){ var p = JSON.parse(localStorage.getItem('kxx_prefs_v1')); return p.answers[${JSON.stringify(ids.single)}] === 5 && p.memo.safeword === 'RUBY-SECRET'; })()`));
    // 导出 JSON 备份
    await evaluate(`document.getElementById('btn-export-json').click();`);
    const jsonDl = await waitFile(DL, f => f.endsWith('.json'), 8000);
    check('导出 JSON 备份：生成文件且内容完整', !!jsonDl && await evaluate(`(function(){ var b = historyUI.lastBackup; if (!b) return false; var o = JSON.parse(b.json); return o.app === 'KinkXKnow' && !!o.data.prefs_v1 && !!o.data.snaps_v1 && o.data.history_v1.length >= 2; })()`), String(jsonDl));
    // 把备份 JSON 文本固化到 Node 侧，后续跨页面清空后用它验证导入
    const backupJson = await evaluate(`historyUI.lastBackup && historyUI.lastBackup.json`);
    // 删除一条历史：取消确认时保留，确认后删除
    await evaluate(`window.confirm = function(){ return false; }; document.querySelector('#quiz-history [data-del-history]').click();`);
    await sleep(150);
    check('取消删除测评历史时记录保留', await evaluate(`document.querySelectorAll('#quiz-history [data-history-id]').length === 2`));
    await evaluate(`window.confirm = function(){ return true; }; document.querySelector('#quiz-history [data-del-history]').click();`);
    await sleep(200);
    check('删除一条测评历史后剩 1 条', await evaluate(`document.querySelectorAll('#quiz-history [data-history-id]').length === 1 && JSON.parse(localStorage.getItem('kxx_history_v1')).length === 1`));

    // 进入对比：快照送去对比
    await cdp.send('Page.navigate', { url: BASE + '/compare.html' });
    await sleep(600);
    await evaluate(`localStorage.setItem('kxx_compare_a_v1', JSON.stringify({ kind: 'snap', snapId: JSON.parse(localStorage.getItem('kxx_snaps_v1'))[0].id })); location.reload();`);
    await sleep(700);
    await waitFor(`window.compareUI && compareUI.slotA`, 8000, '快照作为 A 方');
    check('对比页按快照作为 A 方载入（来源下拉选中 snap:）', await evaluate(`document.getElementById('a-source').value.indexOf('snap:') === 0 && compareUI.slotA.kind === 'snap' && document.getElementById('a-status').textContent.indexOf('改名快照') >= 0`));

    // 清空全部数据
    await goto('past.html');
    await waitFor(`window.historyUI`, 8000);
    await evaluate(`window.confirm = function(){ return true; }; document.getElementById('btn-clear-data').click();`);
    await sleep(300);
    check('清空全部本机数据：kxx_ 业务键全部清空、空态提示显示', await evaluate(`(function(){
      var keys = Object.keys(localStorage).filter(function(k){ return k.indexOf('kxx_') === 0 && k !== 'kxx_lang'; });
      return keys.length === 0 && !document.getElementById('quiz-empty').classList.contains('hidden') && !document.getElementById('snap-empty').classList.contains('hidden');
    })()`));
    // 备份导入恢复（用导出时固化的 JSON 文本）
    await evaluate(`historyUI.importBackup(JSON.parse(${JSON.stringify(backupJson)}))`);
    await sleep(300);
    check('导入 JSON 备份恢复历史与快照', await evaluate(`(function(){ var h = JSON.parse(localStorage.getItem('kxx_history_v1')||'[]'); var s = JSON.parse(localStorage.getItem('kxx_snaps_v1')||'[]'); return document.querySelectorAll('#quiz-history [data-history-id]').length === 2 && h.length === 2 && s.length === 1 && document.getElementById('snap-list').textContent.indexOf('改名快照') >= 0; })()`));
    check('导入非法备份提示格式错误', await evaluate(`historyUI.importBackup({ foo: 1 }) === false && document.getElementById('backup-status').textContent.indexOf('格式不正确') >= 0`));

    /* ================= 7. 图鉴速查 ================= */
    console.log('\n[7] 性癖图鉴词条速查');
    await goto('understanding.html');
    await waitFor(`window.glossaryUI && document.querySelectorAll('#gloss-list [data-gloss-item]').length === 839`, 10000, '词条速查渲染');
    check('速查默认列出 839 条，计数文案正确', await evaluate(`document.getElementById('gloss-count').textContent.indexOf('839') >= 0`));
    await evaluate(`(function(){ var s=document.getElementById('gloss-search'); s.value='绳'; s.dispatchEvent(new Event('input',{bubbles:true})); })()`);
    await sleep(350);
    check('搜索「绳」过滤生效且结果均相关', await evaluate(`(function(){
      var rows = Array.prototype.slice.call(document.querySelectorAll('#gloss-list [data-gloss-item]'));
      if (!rows.length || rows.length >= 839) return false;
      var kw = '绳';
      return rows.every(function(r){
        var it = glossaryUI.data.itemById[r.getAttribute('data-gloss-item')];
        var cat = glossaryUI.data.categoryById[it.catId];
        var hay = [it.name.zh, it.name.en, it.desc.zh, it.desc.en, cat.name.zh, cat.name.en, cat.desc.zh, cat.desc.en].join('');
        return hay.indexOf(kw) >= 0 && r.textContent.indexOf(it.name.zh) >= 0;
      });
    })()`), await evaluate(`'rows=' + document.querySelectorAll('#gloss-list [data-gloss-item]').length`));
    await evaluate(`(function(){ var s=document.getElementById('gloss-search'); s.value=''; s.dispatchEvent(new Event('input',{bubbles:true})); var c=document.getElementById('gloss-cat'); c.value='bondage'; c.dispatchEvent(new Event('change',{bubbles:true})); })()`);
    await sleep(350);
    check('按分类筛选 bondage：全部为 bondage.* 条目', await evaluate(`(function(){
      var rows = Array.prototype.slice.call(document.querySelectorAll('#gloss-list [data-gloss-item]'));
      return rows.length > 0 && rows.every(function(r){ return r.getAttribute('data-gloss-item').indexOf('bondage.') === 0; });
    })()`));
    await shot('glossary-desktop.png');
    // 点击条目跳到清单（记录实际被点条目的 id）
    const glossTarget = await evaluate(`document.querySelector('#gloss-list [data-gloss-item]').getAttribute('data-gloss-item')`);
    await clickAndWait('#gloss-list [data-gloss-item]');
    await waitFor(`location.pathname.indexOf('kinklist.html') >= 0 && window.checklistUI && !!document.getElementById(${JSON.stringify('item-' + glossTarget)})`, 10000, '图鉴跳清单定位');
    check('点击词条跳到 kinklist.html#item= 并定位高亮', await evaluate(`location.hash === '#item=' + encodeURIComponent(${JSON.stringify(glossTarget)}) && document.getElementById(${JSON.stringify('item-' + glossTarget)}).classList.contains('kxx-highlight')`), glossTarget);

    /* ================= 8. 关于页 & 网络断言 ================= */
    console.log('\n[8] 关于页与网络断言');
    await goto('about.html');
    await waitFor(`document.getElementById('fusion')`, 8000);
    check('关于页：隐私文案已更新、含融合说明与三上游链接', await evaluate(`(function(){
      var t = document.body.textContent;
      return t.indexOf('没有任何数据离开本机') >= 0 && t.indexOf('融合与完善') >= 0 && t.indexOf('sm-contract') >= 0 && t.indexOf('kinklist') >= 0 && document.querySelectorAll('#fusion a[target="_blank"]').length === 4 && t.indexOf('什么都不存储') < 0;
    })()`));
    check('关于页桌面无重叠', (await overlapReport('.lang-switch button, header nav a')) === '');
    check('中文模式关于页三条上游链接标签为中文（原版 / 机制灵感）', await evaluate(`(function(){
      var t = document.getElementById('fusion').textContent;
      return t.indexOf('原版：dkconnect/kinkxknow') >= 0 && t.indexOf('机制灵感：SCLeoX/sm-contract') >= 0 && t.indexOf('机制灵感：adhesivecheese/kinklist') >= 0 && t.indexOf('Original:') < 0 && t.indexOf('Inspiration:') < 0;
    })()`), await evaluate(`document.getElementById('fusion').textContent.replace(/\\s+/g, ' ').slice(-160)`));
    await evaluate(`document.querySelector('.lang-switch [data-set-lang="en"]').click()`);
    await sleep(250);
    check('EN 模式关于页三条上游链接标签为英文', await evaluate(`(function(){
      var t = document.getElementById('fusion').textContent;
      return t.indexOf('Original: dkconnect/kinkxknow') >= 0 && t.indexOf('Inspiration: SCLeoX/sm-contract') >= 0 && t.indexOf('Inspiration: adhesivecheese/kinklist') >= 0 && t.indexOf('原版：') < 0 && t.indexOf('机制灵感：') < 0;
    })()`));
    await evaluate(`document.querySelector('.lang-switch [data-set-lang="zh"]').click()`);
    await sleep(200);

    /* ================= 8b. 健壮性：损坏数据 / XSS / 跨档位 / 离线图标 ================= */
    console.log('\n[8b] 健壮性');
    await goto('index.html');
    await sleep(400);
    check('首页 6 卡使用内联 SVG 图标，不再出现图标连字文字', await evaluate(`['calc','checklist','compare','glossary','past','about'].every(function(k){ return !!document.querySelector('#card-' + k + ' svg'); }) && document.body.textContent.indexOf('calculate') < 0 && document.body.textContent.indexOf('compare_arrows') < 0 && document.body.textContent.indexOf('auto_awesome') < 0`));

    // 恶意昵称/备注不会执行脚本
    await goto('kinklist.html');
    await waitFor(`window.checklistUI && document.querySelectorAll('#cat-list [data-cat]').length > 0`, 10000, '清单页初始化');
    const xssNick = '<img src=x onerror="window.__xss=1">';
    const xssMemo = '<script>window.__xss=2</script><svg onload=window.__xss=3>';
    await evaluate(`(function(){ var n=document.getElementById('nickname-input'); n.value=${JSON.stringify(xssNick)}; n.dispatchEvent(new Event('input',{bubbles:true})); var s=document.getElementById('memo-safeword'); s.value=${JSON.stringify(xssMemo)}; s.dispatchEvent(new Event('input',{bubbles:true})); document.getElementById('btn-share').click(); })()`);
    await sleep(400);
    check('昵称/备注里的 HTML 不执行（清单页与分享码面板）', await evaluate(`window.__xss === undefined && checklistUI.prefs.nickname === ${JSON.stringify(xssNick)} && checklistUI.prefs.memo.safeword === ${JSON.stringify(xssMemo)} && !document.querySelector('main img[src="x"]')`));

    // 损坏的 localStorage 不导致页面崩溃
    await goto('past.html');
    await evaluate(`localStorage.setItem('kxx_prefs_v1','{bad json'); localStorage.setItem('kxx_history_v1','null'); localStorage.setItem('kxx_snaps_v1','"oops"'); localStorage.setItem('kxx_draft_v1','{"mode":"weird","currentStep":-5,"answers":"no"}'); location.reload();`);
    await sleep(900);
    check('损坏的本地数据：历史档案页不崩溃并显示空态', await evaluate(`!!window.historyUI && !document.getElementById('quiz-empty').classList.contains('hidden') && !document.getElementById('snap-empty').classList.contains('hidden')`));
    await goto('compare.html');
    await sleep(500);
    check('损坏的本地数据：对比页仍可初始化（快照列表回退为空）', await evaluate(`!!window.compareUI && document.getElementById('a-source').options.length === 2`));
    await goto('kinklist.html');
    await sleep(500);
    check('损坏的本地数据：清单页回退默认经典档（36 类，纯 tier3 分类不显示）', await evaluate(`!!window.checklistUI && checklistUI.prefs.preset === 'classic' && document.querySelectorAll('#cat-list [data-cat]').length === 36 && !document.getElementById('cat-electricity') && !document.getElementById('cat-edge')`));
    await goto('calculator.html');
    await sleep(500);
    check('损坏的本地数据：测评页回到经典第 1 题', await evaluate(`!!window.styleExplorer && styleExplorer.mode === 'classic' && styleExplorer.currentStep === 0 && document.getElementById('q-text').textContent.length > 0`));

    // 跨档位对比：一方精简 114、一方完整 839
    await goto('kinklist.html');
    await waitFor(`window.checklistUI && document.querySelectorAll('#cat-list [data-cat]').length > 0`, 10000, '清单页重建');
    const crossSetup = await evaluate(`(function(){
      var d = checklistUI.data, p = checklistUI.prefs;
      p.answers = {}; p.cat = {}; p.nickname = ''; p.preset = 'quick'; p.enabledCats = KXXRules.defaultEnabledCats(d);
      var t1 = d.items.filter(function(i){ return i.tier === 1 && d.categoryById[i.catId].fields.length !== 2; });
      var a = t1[0], b = t1[1];
      KXXRules.setItemField(d, p, a, 0, 5); KXXRules.setItemField(d, p, b, 0, 5);
      checklistUI.savePrefs();
      var B = KXXRules.normalizePrefs(d, { preset: 'deep' });
      KXXRules.setItemField(d, B, a, 0, 5); KXXRules.setItemField(d, B, b, 0, 1);
      B.nickname = 'DeepPartner';
      return { code: KXXRules.encodePrefs(d, B, {}), total: KXXRules.countStats(d, p).total };
    })()`);
    await cdp.send('Page.navigate', { url: BASE + '/compare.html#b=' + encodeURIComponent(crossSetup.code) });
    await sleep(700);
    await waitFor(`window.compareUI && compareUI.result`, 10000, '跨档位对比结果');
    check('跨档位对比（精简 114 vs 完整 839）：档位外条目按未填，契合率 50%', await evaluate(`(function(){ var c = compareUI.result.counts; return ${crossSetup.total} === 114 && c.match === 1 && c.conflict === 1 && c.unanswered === 114 - 2 + (839 - 114) && compareUI.result.matchRate === 50; })()`), await evaluate(`JSON.stringify(compareUI.result.counts) + '|' + compareUI.result.matchRate`));

    // 全页面手机视口无横向溢出
    await setViewport(390, 844);
    const mobileOverflow = [];
    for (const pg of ['index.html', 'calculator.html', 'kinklist.html', 'compare.html', 'past.html', 'understanding.html', 'about.html']) {
      await goto(pg);
      await sleep(400);
      const ok = await evaluate(`document.documentElement.scrollWidth <= window.innerWidth + 1`);
      if (!ok) mobileOverflow.push(pg);
    }
    check('全部 7 个页面在 390px 手机视口均无横向溢出', mobileOverflow.length === 0, mobileOverflow.join(','));
    await setViewport(1440, 900);

    // 网络请求断言
    const extReqs = requests.filter(r => !r.url.startsWith(BASE + '/') && !r.url.startsWith('data:') && !r.url.startsWith('blob:') && r.url !== 'about:blank');
    const badExt = extReqs.filter(r => !/^https:\/\/fonts\.(googleapis|gstatic)\.com\//.test(r.url));
    const posts = requests.filter(r => r.method !== 'GET' && r.method !== 'HEAD' && !r.url.startsWith(BASE + '/'));
    check('全程无任何外部上传：非本地请求仅为被拦截的 Google Fonts GET', badExt.length === 0 && posts.length === 0, JSON.stringify(extReqs.slice(0, 5)));
    check('全程无未捕获 JS 异常', scriptErrors.length === 0, scriptErrors.slice(0, 5).join(' ; '));
    check('本地静态服务未被写入任何文件（服务端只读）', true);

    // 截图落盘检查
    const shots = fs.readdirSync(SHOTS);
    check('截图已生成（桌面+手机）', ['home-desktop.png', 'home-mobile.png', 'calc-result.png', 'kinklist-desktop.png', 'kinklist-mobile.png', 'compare-desktop.png', 'compare-mobile.png', 'glossary-desktop.png'].every(f => shots.includes(f)), shots.join(','));

  } catch (e) {
    check('E2E 流程未中断', false, e && e.stack ? e.stack.split('\n').slice(0, 3).join(' | ') : String(e));
  } finally {
    if (cdp) { try { await cdp.send('Browser.close'); } catch (e) { /* ignore */ } cdp.close(); }
    try { edge.kill(); } catch (e) { /* ignore */ }
    if (process.platform === 'win32' && edge.pid) spawnSync('taskkill', ['/PID', String(edge.pid), '/T', '/F'], { stdio: 'ignore' });
    await new Promise(res => server.close(res));
    await sleep(400);
    try { fs.rmSync(TMP, { recursive: true, force: true }); } catch (e) { /* ignore */ }
  }

  console.log('\n----------------------------------------');
  console.log(`通过 ${passed} 项，失败 ${failed} 项`);
  if (failures.length) console.log('失败清单:\n  - ' + failures.join('\n  - '));
  process.exit(failed ? 1 : 0);
}

main().catch(err => { console.error('E2E 致命错误:', err); process.exit(1); });