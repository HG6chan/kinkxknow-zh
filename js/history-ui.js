/* KinkXKnow 历史档案页控制器：测评记录、偏好快照（恢复/对比/重命名/删除）、JSON 备份导入导出与清空 */
(function () {
  'use strict';

  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }
  function pad2(n) { return (n < 10 ? '0' : '') + n; }
  function stamp(d) {
    d = d || new Date();
    return '' + d.getFullYear() + pad2(d.getMonth() + 1) + pad2(d.getDate()) + '-' + pad2(d.getHours()) + pad2(d.getMinutes());
  }
  function fmtDateTime(ts, lang) {
    var d = new Date(ts || 0);
    if (lang === 'en') return d.getFullYear() + '-' + pad2(d.getMonth() + 1) + '-' + pad2(d.getDate()) + ' ' + pad2(d.getHours()) + ':' + pad2(d.getMinutes());
    return d.getFullYear() + '-' + pad2(d.getMonth() + 1) + '-' + pad2(d.getDate()) + ' ' + pad2(d.getHours()) + ':' + pad2(d.getMinutes());
  }

  function HistoryUI() {
    this.data = window.KXX_DATA;
    this.status = null; // {key, vars}
    this.lastBackup = null;
    this.bind();
    this.renderAll();
  }

  var P = HistoryUI.prototype;

  P.lang = function () { return window.KXX ? KXX.getLang() : 'zh'; };
  P.t = function (k) { return window.KXX ? KXX.t(k) : k; };
  P.tf = function (k, v) { return window.KXX ? KXX.tf(k, v) : k; };

  P.toast = function (msg) {
    var el = document.getElementById('toast');
    if (!el) return;
    el.textContent = msg;
    el.classList.remove('hidden');
    clearTimeout(this._toastTimer);
    this._toastTimer = setTimeout(function () { el.classList.add('hidden'); }, 2000);
  };

  P.renderStatus = function () {
    var el = document.getElementById('backup-status');
    if (!el) return;
    if (!this.status) { el.textContent = ''; return; }
    el.textContent = this.tf(this.status.key, this.status.vars || {});
  };

  P.bind = function () {
    var self = this;
    if (window.KXX) KXX.register(function () { self.refreshLanguage(); });

    var qh = document.getElementById('quiz-history');
    if (qh) qh.addEventListener('click', function (ev) {
      var b = ev.target.closest ? ev.target.closest('[data-del-history]') : null;
      if (!b) return;
      var id = b.getAttribute('data-del-history');
      if (!window.confirm(self.t('past.confirmDelHistory'))) return;
      var list = KXXStore.read(KXXStore.KEYS.HISTORY, []).filter(function (h) { return h.id !== id; });
      KXXStore.write(KXXStore.KEYS.HISTORY, list);
      self.renderQuiz();
    });

    var sl = document.getElementById('snap-list');
    if (sl) sl.addEventListener('click', function (ev) {
      var t = ev.target;
      var restore = t.closest ? t.closest('[data-restore-snap]') : null;
      if (restore) { self.restoreSnap(restore.getAttribute('data-restore-snap')); return; }
      var cmp = t.closest ? t.closest('[data-compare-snap]') : null;
      if (cmp) { self.sendSnapToCompare(cmp.getAttribute('data-compare-snap')); return; }
      var ren = t.closest ? t.closest('[data-rename-snap]') : null;
      if (ren) { self.renameSnap(ren.getAttribute('data-rename-snap')); return; }
      var del = t.closest ? t.closest('[data-del-snap]') : null;
      if (del) { self.deleteSnap(del.getAttribute('data-del-snap')); return; }
    });

    var btnExp = document.getElementById('btn-export-json');
    if (btnExp) btnExp.onclick = function () { self.exportBackup(); };
    var btnImp = document.getElementById('btn-import-json');
    var file = document.getElementById('file-import-json');
    if (btnImp && file) {
      btnImp.onclick = function () { file.value = ''; file.click(); };
      file.onchange = function () {
        if (!file.files || !file.files[0]) return;
        var reader = new FileReader();
        reader.onload = function () {
          try {
            var obj = JSON.parse(String(reader.result || ''));
            self.importBackup(obj);
          } catch (e) {
            self.status = { key: 'past.data.importErr' };
            self.renderStatus();
            self.toast(self.t('past.data.importErr'));
          }
        };
        reader.readAsText(file.files[0]);
      };
    }
    var btnClear = document.getElementById('btn-clear-data');
    if (btnClear) btnClear.onclick = function () {
      if (!window.confirm(self.t('past.data.confirmClear'))) return;
      KXXStore.clearAll();
      self.status = { key: 'past.data.cleared' };
      self.renderAll();
      self.toast(self.t('past.data.cleared'));
    };
  };

  P.refreshLanguage = function () {
    this.renderAll();
  };

  P.renderAll = function () {
    var warn = document.getElementById('local-warning');
    if (warn) warn.classList.toggle('hidden', !window.KXXStore || KXXStore.isPersistent());
    this.renderQuiz();
    this.renderSnaps();
    this.renderStatus();
  };

  /* ---------------- 测评记录 ---------------- */
  P.renderQuiz = function () {
    var box = document.getElementById('quiz-history');
    if (!box) return;
    var list = window.KXXStore ? KXXStore.read(KXXStore.KEYS.HISTORY, []) : [];
    var lang = this.lang();
    var t = this.t.bind(this);
    if (!list.length) {
      box.innerHTML = '';
      var empty = document.getElementById('quiz-empty');
      if (empty) empty.classList.remove('hidden');
      return;
    }
    var emptyEl = document.getElementById('quiz-empty');
    if (emptyEl) emptyEl.classList.add('hidden');

    box.innerHTML = list.map(function (h) {
      var meta = KXXRules.ARCH_META[h.top];
      var topName = meta ? (lang === 'en' ? meta.en : meta.zh) : (h.top || '');
      var modeLabel = t(h.mode === 'deep' ? 'past.mode.deep' : 'past.mode.classic');
      var scores = Object.keys(h.scores || {}).map(function (k) { return [k, h.scores[k]]; }).sort(function (a, b) { return b[1] - a[1]; }).slice(0, 5);
      var bars = scores.map(function (pair) {
        var d = KXXRules.ARCH_META[pair[0]];
        var nm = d ? (lang === 'en' ? d.en : d.zh) : pair[0];
        var sc = Math.max(0, Math.min(100, Math.round(pair[1])));
        return '<div class="space-y-1">' +
          '<div class="flex justify-between text-[10px] uppercase font-bold tracking-widest"><span class="text-white/60">' + esc(nm) + '</span><span class="text-primary">' + sc + '%</span></div>' +
          '<div class="h-1 w-full bg-white/5 rounded-full overflow-hidden"><div class="h-full" style="width:' + Math.max(4, sc) + '%;background:linear-gradient(90deg,#D4AF37,#FF1493)"></div></div>' +
          '</div>';
      }).join('');

      var detail = '';
      if (Array.isArray(h.qa) && h.qa.length) {
        var rows = h.qa.map(function (x) {
          var text = x.t ? (x.t[lang] || x.t.zh || x.id) : x.id;
          return '<div class="flex justify-between gap-3 text-xs py-1.5 border-b border-white/5"><span class="text-white/70 leading-snug">' + esc(text) + '</span><span class="text-primary font-bold shrink-0">' + esc(String(x.a)) + '</span></div>';
        }).join('');
        detail = '<details class="mt-3" data-qa-details><summary class="cursor-pointer text-primary/80 hover:text-primary text-[11px] font-bold tracking-[0.15em] uppercase select-none">' + esc(t('past.view')) + ' · ' + h.qa.length + '</summary><div class="mt-2 max-h-80 overflow-auto kxx-scroll pr-2">' + rows + '</div></details>';
      }

      return '<article class="kxx-card p-4" data-history-id="' + esc(h.id) + '" data-mode="' + esc(h.mode || 'classic') + '">' +
        '<div class="flex flex-wrap items-center gap-2 justify-between">' +
          '<div class="flex items-center gap-2 flex-wrap">' +
            '<span class="kxx-chip" style="border-color:rgba(212,175,55,0.55);color:#D4AF37">' + esc(modeLabel) + '</span>' +
            '<span class="text-primary font-bold text-base">' + esc(topName) + '</span>' +
            '<span class="text-white/35 text-[11px]">' + esc(fmtDateTime(h.ts, lang)) + '</span>' +
          '</div>' +
          '<button type="button" class="kxx-btn !py-1 !px-2.5 !text-[10px]" data-del-history="' + esc(h.id) + '">' + esc(t('past.delete')) + '</button>' +
        '</div>' +
        '<div class="mt-3 space-y-2">' + bars + '</div>' +
        detail +
      '</article>';
    }).join('');
  };

  /* ---------------- 快照 ---------------- */
  P.renderSnaps = function () {
    var box = document.getElementById('snap-list');
    if (!box) return;
    var list = window.KXXStore ? KXXStore.read(KXXStore.KEYS.SNAPS, []) : [];
    var lang = this.lang();
    var t = this.t.bind(this);
    var self = this;
    if (!list.length) {
      box.innerHTML = '';
      var empty = document.getElementById('snap-empty');
      if (empty) empty.classList.remove('hidden');
      return;
    }
    var emptyEl = document.getElementById('snap-empty');
    if (emptyEl) emptyEl.classList.add('hidden');

    box.innerHTML = list.map(function (s) {
      var prefs = KXXRules.normalizePrefs(self.data, s.prefs);
      var st = KXXRules.countStats(self.data, prefs);
      return '<article class="kxx-card p-4" data-snap-id="' + esc(s.id) + '">' +
        '<div class="flex items-start justify-between gap-2">' +
          '<div class="min-w-0">' +
            '<h3 class="text-white font-bold text-sm truncate">' + esc(s.name) + '</h3>' +
            '<p class="text-white/35 text-[11px] mt-0.5">' + esc(fmtDateTime(s.ts, lang)) + '</p>' +
          '</div>' +
          '<span class="kxx-chip">' + esc(t('kl.preset.' + (prefs.preset === 'custom' ? 'custom' : prefs.preset))) + '</span>' +
        '</div>' +
        '<p class="text-white/50 text-xs mt-2">' + esc(t('past.snap.progress')) + (lang === 'en' ? ': ' : '：') + esc(self.tf('kl.stats', { a: st.answered, t: st.total, l: st.limits })) + '</p>' +
        '<div class="flex flex-wrap gap-2 mt-3">' +
          '<button type="button" class="kxx-btn kxx-btn-gold !py-1 !px-2.5 !text-[10px]" data-restore-snap="' + esc(s.id) + '">' + esc(t('past.snap.restore')) + '</button>' +
          '<button type="button" class="kxx-btn kxx-btn-pink !py-1 !px-2.5 !text-[10px]" data-compare-snap="' + esc(s.id) + '">' + esc(t('past.snap.compare')) + '</button>' +
          '<button type="button" class="kxx-btn !py-1 !px-2.5 !text-[10px]" data-rename-snap="' + esc(s.id) + '">' + esc(t('past.snap.rename')) + '</button>' +
          '<button type="button" class="kxx-btn !py-1 !px-2.5 !text-[10px] !text-red-300/80 hover:!border-red-400 hover:!text-red-300" data-del-snap="' + esc(s.id) + '">' + esc(t('past.snap.delete')) + '</button>' +
        '</div>' +
      '</article>';
    }).join('');
  };

  P.getSnaps = function () {
    return window.KXXStore ? KXXStore.read(KXXStore.KEYS.SNAPS, []) : [];
  };

  P.restoreSnap = function (id) {
    var snap = this.getSnaps().filter(function (s) { return s.id === id; })[0];
    if (!snap) return;
    var prefs = KXXRules.normalizePrefs(this.data, snap.prefs);
    KXXStore.write(KXXStore.KEYS.PREFS, prefs);
    this.status = { key: 'past.snap.restored' };
    this.renderStatus();
    this.toast(this.t('past.snap.restored'));
  };

  P.sendSnapToCompare = function (id) {
    var snap = this.getSnaps().filter(function (s) { return s.id === id; })[0];
    if (!snap) return;
    KXXStore.write(KXXStore.KEYS.COMPARE_A, { kind: 'snap', snapId: id });
    this.status = { key: 'past.snap.sent' };
    this.renderStatus();
    window.location.href = 'compare.html';
  };

  P.renameSnap = function (id) {
    var list = this.getSnaps();
    var snap = list.filter(function (s) { return s.id === id; })[0];
    if (!snap) return;
    var name = window.prompt(this.t('past.snap.name'), snap.name);
    if (name === null) return;
    snap.name = String(name).trim().slice(0, 40) || snap.name;
    KXXStore.write(KXXStore.KEYS.SNAPS, list);
    this.renderSnaps();
  };

  P.deleteSnap = function (id) {
    if (!window.confirm(this.t('past.confirmDelSnap'))) return;
    var list = this.getSnaps().filter(function (s) { return s.id !== id; });
    KXXStore.write(KXXStore.KEYS.SNAPS, list);
    this.renderSnaps();
  };

  /* ---------------- 备份 ---------------- */
  P.exportBackup = function () {
    var obj = KXXStore.exportAll();
    var text = JSON.stringify(obj, null, 2);
    var filename = 'kinkxknow-backup-' + stamp() + '.json';
    this.lastBackup = { filename: filename, json: text };
    try {
      var blob = new Blob([text], { type: 'application/json' });
      var url = URL.createObjectURL(blob);
      var a = document.createElement('a');
      a.href = url;
      a.download = filename;
      a.style.display = 'none';
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      setTimeout(function () { URL.revokeObjectURL(url); }, 1500);
      return this.lastBackup;
    } catch (e) {
      return this.lastBackup;
    }
  };

  P.importBackup = function (obj) {
    try {
      var n = KXXStore.importAll(obj);
      this.status = { key: 'past.data.imported', vars: { n: n } };
      this.renderAll();
      this.toast(this.tf('past.data.imported', { n: n }));
      return true;
    } catch (e) {
      this.status = { key: 'past.data.importErr' };
      this.renderStatus();
      this.toast(this.t('past.data.importErr'));
      return false;
    }
  };

  window.historyUI = new HistoryUI();
  window.HistoryUI = HistoryUI;
})();