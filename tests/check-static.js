/* KinkXKnow 静态检查：node tests/check-static.js
 * 检查本地引用存在、无外链图片/上传接口、无死链 #、启动脚本编码、i18n 双语键对齐
 */
'use strict';
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const ROOT = path.resolve(__dirname, '..');

let passed = 0;
let failed = 0;
function ok(name, cond, detail) {
  if (cond) { passed++; console.log('  ok  ' + name); }
  else { failed++; console.error('  FAIL ' + name + (detail ? ' — ' + detail : '')); process.exitCode = 1; }
}

const htmlFiles = fs.readdirSync(ROOT).filter(f => f.endsWith('.html'));
const jsFiles = [];
['.', 'js', 'data'].forEach(d => {
  const dir = path.join(ROOT, d);
  fs.readdirSync(dir).filter(f => f.endsWith('.js') && f !== 'tailwind.js').forEach(f => {
    if (d === '.' && (f === 'i18n.js' || f === 'script.js')) jsFiles.push(path.join(dir, f));
    if (d === 'js' || d === 'data') jsFiles.push(path.join(dir, f));
  });
});

console.log('\n[1] 页面与本地引用');
ok('7 个页面齐全', ['index.html', 'calculator.html', 'kinklist.html', 'compare.html', 'understanding.html', 'past.html', 'about.html'].every(f => htmlFiles.includes(f)), htmlFiles.join(','));

const missing = [];
const forbiddenHosts = [];
htmlFiles.forEach(f => {
  const html = fs.readFileSync(path.join(ROOT, f), 'utf8');
  const re = /(?:src|href)\s*=\s*["']([^"']+)["']/g;
  let m;
  while ((m = re.exec(html))) {
    const url = m[1].trim();
    if (!url || url.startsWith('#') || url.startsWith('http://') || url.startsWith('https://') || url.startsWith('mailto:') || url.startsWith('javascript:')) continue;
    const clean = url.split('#')[0].split('?')[0];
    if (!clean) continue;
    if (!fs.existsSync(path.join(ROOT, clean))) missing.push(f + ' -> ' + url);
  }
  ['api.imgur.com', 'shutterstock', 'wixstatic', 'dreamstime', 'gstatic', 'domzine', 'imgur.com'].forEach(h => {
    if (html.includes(h)) forbiddenHosts.push(f + ' 含 ' + h);
  });
});
ok('所有本地 src/href 均存在', missing.length === 0, missing.join('; '));
ok('页面不含外链图片/图床/上传域名', forbiddenHosts.length === 0, forbiddenHosts.join('; '));

const dead = [];
htmlFiles.forEach(f => {
  const html = fs.readFileSync(path.join(ROOT, f), 'utf8');
  if (/href\s*=\s*["']#["']/.test(html)) dead.push(f);
});
ok('不存在 href="#" 死链', dead.length === 0, dead.join(','));
ok('所有页面都引入 styles.css 与 i18n.js', htmlFiles.every(f => {
  const h = fs.readFileSync(path.join(ROOT, f), 'utf8');
  return h.includes('styles.css') && h.includes('i18n.js');
}));
ok('新页面按依赖顺序引入 pako/store/codec/rules', ['kinklist.html', 'compare.html'].every(f => {
  const h = fs.readFileSync(path.join(ROOT, f), 'utf8');
  return h.indexOf('pako.min.js') < h.indexOf('kinks-data.js') && h.indexOf('store.js') < h.indexOf('codec.js') && h.indexOf('codec.js') < h.indexOf('rules.js') && h.indexOf('i18n.js') < h.indexOf('-ui.js');
}));
ok('所有页面包含统一导航（7 个入口）', htmlFiles.every(f => {
  const h = fs.readFileSync(path.join(ROOT, f), 'utf8');
  return ['index.html', 'calculator.html', 'kinklist.html', 'compare.html', 'understanding.html', 'past.html', 'about.html'].every(p => h.includes('href="' + p + '"'));
}));

console.log('\n[2] 脚本无网络上传');
const netHits = [];
jsFiles.forEach(f => {
  const s = fs.readFileSync(f, 'utf8');
  ['XMLHttpRequest', 'fetch(', 'sendBeacon', 'new WebSocket', 'EventSource', 'imgur', 'api.imgur'].forEach(k => {
    if (s.includes(k)) netHits.push(path.basename(f) + ' 含 ' + k);
  });
});
ok('整个站点 JS 不发起任何网络请求', netHits.length === 0, netHits.join('; '));

console.log('\n[3] 启动脚本');
const bat = fs.readFileSync(path.join(ROOT, '启动.bat'));
let bareLF = 0, nonAscii = 0;
for (let i = 0; i < bat.length; i++) {
  if (bat[i] === 10 && (i === 0 || bat[i - 1] !== 13)) bareLF++;
  if (bat[i] > 127) nonAscii++;
}
ok('启动.bat 为纯 ASCII', nonAscii === 0, 'nonAscii=' + nonAscii);
ok('启动.bat 无裸 LF（全 CRLF）', bareLF === 0, 'bareLF=' + bareLF);
const batText = bat.toString('ascii');
ok('启动.bat 前台调用 serve.ps1 且结尾 pause', batText.includes('serve.ps1') && batText.includes('pause >nul'));

const serve = fs.readFileSync(path.join(ROOT, 'serve.ps1'), 'utf8');
ok('serve.ps1 端口 8911-8920 自动避让', serve.includes('8911') && serve.includes('8920') && serve.includes('Test-PortBusy') && serve.includes('for ($p = $StartPort'));
ok('serve.ps1 只监听 127.0.0.1', serve.includes('http://127.0.0.1:$p/') && !serve.includes('http://+') && !serve.includes('http://*'));

console.log('\n[4] i18n 双语对齐');
function loadI18n() {
  const src = fs.readFileSync(path.join(ROOT, 'i18n.js'), 'utf8');
  const stubEl = { style: {}, textContent: '', classList: { toggle() {}, add() {}, remove() {} } };
  const ctx = {
    window: null,
    document: {
      readyState: 'complete',
      documentElement: { lang: '' },
      querySelectorAll: () => [],
      addEventListener: () => {},
      createElement: () => stubEl,
      head: { appendChild: () => {} }
    },
    localStorage: { _d: {}, getItem(k) { return this._d[k] || null; }, setItem(k, v) { this._d[k] = String(v); } },
    console
  };
  ctx.window = ctx;
  vm.createContext(ctx);
  vm.runInContext(src, ctx);
  return ctx.KXX;
}
const KXX = loadI18n();
const zh = Object.keys(KXX.dict.zh);
const en = Object.keys(KXX.dict.en);
ok('zh 与 en 键完全一致', zh.length === en.length && zh.every(k => Object.prototype.hasOwnProperty.call(KXX.dict.en, k)), 'zh=' + zh.length + ' en=' + en.length);
ok('所有词条非空', zh.every(k => String(KXX.dict.zh[k]).trim().length > 0) && en.every(k => String(KXX.dict.en[k]).trim().length > 0));
ok('默认语言为中文且可切换并回调', (() => {
  const calls = [];
  KXX.register(l => calls.push(l));
  if (KXX.getLang() !== 'zh') return false;
  KXX.setLang('en');
  const isEn = KXX.t('nav.home') === 'Home' && KXX.getLang() === 'en' && calls.includes('en');
  KXX.setLang('zh');
  return isEn && KXX.t('nav.home') === '首页';
})());

// HTML 里用到的 data-i18n 键都能在字典里找到
const usedKeys = new Set();
htmlFiles.forEach(f => {
  const h = fs.readFileSync(path.join(ROOT, f), 'utf8');
  const re = /data-i18n(?:-alt|-placeholder|-html)?\s*=\s*["']([^"']+)["']/g;
  let m;
  while ((m = re.exec(h))) usedKeys.add(m[1]);
});
const missingKeys = [...usedKeys].filter(k => !Object.prototype.hasOwnProperty.call(KXX.dict.zh, k));
ok('HTML 引用的 i18n 键全部存在（共 ' + usedKeys.size + ' 个）', missingKeys.length === 0, missingKeys.join(', '));

// 各 UI 脚本里 KXX.t('...') 字面量键
const jsKeys = new Set();
['js/checklist-ui.js', 'js/compare-ui.js', 'js/history-ui.js', 'js/glossary-ui.js', 'script.js'].forEach(rel => {
  const s = fs.readFileSync(path.join(ROOT, rel), 'utf8');
  const re = /\bt\(\s*'([a-zA-Z0-9_.]+)'/g;
  let m;
  while ((m = re.exec(s))) jsKeys.add(m[1]);
});
const missingJsKeys = [...jsKeys].filter(k => !k.endsWith('.')).filter(k => !Object.prototype.hasOwnProperty.call(KXX.dict.zh, k));
ok('JS 字面量文案键全部存在（共 ' + jsKeys.size + ' 个）', missingJsKeys.length === 0, missingJsKeys.join(', '));

console.log('\n----------------------------------------');
console.log(`通过 ${passed} 项，失败 ${failed} 项`);
process.exit(process.exitCode || 0);