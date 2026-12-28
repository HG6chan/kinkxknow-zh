/* KinkXKnow 双人对比页控制器：本地解析分享码，四象限（红线冲突/可协商/双向契合/无需尝试）排序 + 交叉配对 */
(function () {
  'use strict';

  var GROUP_ORDER = ['conflict', 'negotiate', 'match', 'skip', 'unanswered'];
  var GROUP_COLOR = { conflict: '#E5484D', negotiate: '#D4AF37', match: '#3DD68C', skip: '#7A8199', unanswered: '#8B92A8' };

  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }
  function hexA(hex, a) {
    var h = String(hex || '#888888').replace('#', '');
    if (h.length === 3) h = h[0] + h[0] + h[1] + h[1] + h[2] + h[2];
    var n = parseInt(h, 16);
    return 'rgba(' + ((n >> 16) & 255) + ',' + ((n >> 8) & 255) + ',' + (n & 255) + ',' + a + ')';
  }
  function pad2(n) { return (n < 10 ? '0' : '') + n; }
  function stamp(d) {
    d = d || new Date();
    return '' + d.getFullYear() + pad2(d.getMonth() + 1) + pad2(d.getDate()) + '-' + pad2(d.getHours()) + pad2(d.getMinutes());
  }
  function fmtDate(ts, lang) {
    var d = new Date(ts);
    var s = d.getFullYear() + '-' + pad2(d.getMonth() + 1) + '-' + pad2(d.getDate());
    return s;
  }

  function CompareUI() {
    this.data = window.KXX_DATA;
    this.slotA = null;       // { kind:'local'|'snap'|'code'|'preset', prefs, name }
    this.result = null;
    this.names = { a: '', b: '' };
    this.lastExport = null;
    this.aSource = 'local';
    this._boot();
  }

  var P = CompareUI.prototype;

  P.lang = function () { return window.KXX ? KXX.getLang() : 'zh'; };
  P.t = function (k) { return window.KXX ? KXX.t(k) : k; };
  P.tf = function (k, v) { return window.KXX ? KXX.tf(k, v) : k; };

  P.levelInfo = function (v) {
    var arr = this.data.levels;
    for (var i = 0; i < arr.length; i++) if (arr[i].v === v) return arr[i];
    return arr[arr.length - 1];
  };
  P.levelName = function (v) {
    var l = this.levelInfo(v);
    return this.lang() === 'en' ? l.en : l.zh;
  };

  P._boot = function () {
    var self = this;
    if (window.KXX) KXX.register(function () { self.refreshLanguage(); });

    var remembered = window.KXXStore ? KXXStore.read(KXXStore.KEYS.COMPARE_A, null) : null;
    this.aSource = 'local';
    if (remembered && remembered.kind === 'snap' && remembered.snapId) {
      if (this.findSnap(remembered.snapId)) this.aSource = 'snap:' + remembered.snapId;
    } else if (remembered && remembered.kind === 'code' && remembered.code) {
      this.aSource = 'code';
      var ta = document.getElementById('a-code-input');
      if (ta) ta.value = remembered.code;
    }
    this.fillSourceSelect();
    this.bind();
    this.applySource();
    this.fillNamesFromSlots();

    // 支持 #b=<code> 或 #b=<含 KXX1 的整段文本> 自动载入 B 并对比
    var hash = location.hash || '';
    var m = hash.match(/[#&]b=([^&]+)/);
    if (m) {
      var raw = '';
      try { raw = decodeURIComponent(m[1]); } catch (e) { raw = m[1]; }
      var code = raw;
      try { if (window.KXXCodec && KXXCodec.extractCode) code = KXXCodec.extractCode(raw) || raw; } catch (e2) { /* keep raw */ }
      var bInput = document.getElementById('b-code-input');
      if (bInput) bInput.value = code;
      var ok = this.run();
      if (!ok) {
        // A 方未就绪时保留 B 码，只提示
        var bs = document.getElementById('b-status');
        if (bs && !bs.textContent) bs.textContent = this.t('cmp.needB');
      }
    }
  };

  P.findSnap = function (id) {
    var list = window.KXXStore ? KXXStore.read(KXXStore.KEYS.SNAPS, []) : [];
    for (var i = 0; i < list.length; i++) if (list[i].id === id) return list[i];
    return null;
  };

  P.readLocal = function () {
    if (!window.KXXStore) return null;
    var raw = KXXStore.read(KXXStore.KEYS.PREFS, null);
    if (!raw || typeof raw !== 'object') return null;
    if (!raw.answers && !raw.enabledCats && !raw.preset) return null;
    return KXXRules.normalizePrefs(this.data, raw);
  };

  P.fillSourceSelect = function () {
    var sel = document.getElementById('a-source');
    if (!sel) return;
    var t = this.t.bind(this);
    var snaps = window.KXXStore ? KXXStore.read(KXXStore.KEYS.SNAPS, []) : [];
    var html = '<option value="local">' + esc(t('cmp.source.local')) + '</option>';
    snaps.forEach(function (s) {
      html += '<option value="snap:' + esc(s.id) + '">' + esc(t('cmp.source.snap')) + ' · ' + esc(s.name) + ' · ' + esc(fmtDate(s.ts)) + '</option>';
    });
    html += '<option value="code">' + esc(t('cmp.source.code')) + '</option>';
    sel.innerHTML = html;
    if (this.aSource.indexOf('snap:') === 0 && !this.findSnap(this.aSource.slice(5))) this.aSource = 'local';
    if (this.aSource === 'preset') this.aSource = 'code';
    sel.value = this.aSource;
    if (sel.value !== this.aSource) sel.value = 'local';
  };

  P.applySource = function () {
    var sel = document.getElementById('a-source');
    var wrap = document.getElementById('a-code-wrap');
    var status = document.getElementById('a-status');
    var kind = sel ? sel.value : 'local';
    this.aSource = kind;
    this.slotA = null;
    if (kind === 'local') {
      if (wrap) wrap.classList.add('hidden');
      var prefs = this.readLocal();
      if (prefs) {
        this.slotA = { kind: 'local', prefs: prefs, name: prefs.nickname || '' };
        var st = KXXRules.countStats(this.data, prefs);
        if (status) status.textContent = this.t('cmp.fromLocal') + ' · ' + this.tf('kl.stats', { a: st.answered, t: st.total, l: st.limits });
      } else if (status) {
        status.textContent = this.t('cmp.needB');
      }
      this.rememberA({ kind: 'local' });
    } else if (kind.indexOf('snap:') === 0) {
      if (wrap) wrap.classList.add('hidden');
      var snap = this.findSnap(kind.slice(5));
      if (snap) {
        var sp = KXXRules.normalizePrefs(this.data, snap.prefs);
        this.slotA = { kind: 'snap', prefs: sp, name: snap.name };
        if (status) status.textContent = this.t('cmp.fromSnapshot') + ' · ' + snap.name;
        this.rememberA({ kind: 'snap', snapId: snap.id });
      } else if (status) status.textContent = this.t('cmp.needB');
    } else {
      // 手动粘贴 A 方码
      if (wrap) wrap.classList.remove('hidden');
      if (status) status.textContent = this.t('cmp.fromCode');
      var ta = document.getElementById('a-code-input');
      if (ta && ta.value.trim()) this.loadAFromInput();
    }
    this.fillNamesFromSlots();
    if (this.result) { this.result = null; this.renderResult(); }
  };

  P.rememberA = function (obj) {
    if (!window.KXXStore) return;
    KXXStore.write(KXXStore.KEYS.COMPARE_A, obj);
  };

  P.loadAFromInput = function (silent) {
    var ta = document.getElementById('a-code-input');
    var status = document.getElementById('a-status');
    var text = ta ? ta.value.trim() : '';
    if (!text) {
      if (status) status.textContent = this.t('cmp.fromCode');
      return false;
    }
    try {
      var prefs = KXXRules.decodePrefs(this.data, text);
      this.slotA = { kind: 'code', prefs: prefs, name: prefs.nickname || '' };
      if (status) status.textContent = this.t('cmp.loadedA');
      this.rememberA({ kind: 'code', code: text });
      this.fillNamesFromSlots();
      return true;
    } catch (e) {
      this.slotA = null;
      if (status) status.textContent = this.t('cmp.err.bad');
      return false;
    }
  };

  P.fillNamesFromSlots = function () {
    var na = document.getElementById('a-name');
    if (!na) return;
    var auto = (this.slotA && this.slotA.name) || '';
    // 只在输入框为空或仍是上次自动填入的名字时更新，避免覆盖用户手动输入
    if (!na.value || na.value === this._autoNameA) {
      na.value = auto;
      this._autoNameA = auto;
    }
  };

  P.bind = function () {
    var self = this;
    var sel = document.getElementById('a-source');
    if (sel) sel.onchange = function () { self.applySource(); };
    var btnA = document.getElementById('btn-load-a');
    if (btnA) btnA.onclick = function () { self.loadAFromInput(); };
    var btnRun = document.getElementById('btn-run');
    if (btnRun) btnRun.onclick = function () { self.run(); };
    var btnClearB = document.getElementById('btn-clear-b');
    if (btnClearB) btnClearB.onclick = function () {
      var ta = document.getElementById('b-code-input');
      var nb = document.getElementById('b-name');
      var bs = document.getElementById('b-status');
      if (ta) ta.value = '';
      if (nb) nb.value = '';
      if (bs) bs.textContent = '';
      self.result = null;
      self.renderResult();
    };
  };

  P.run = function () {
    var bs = document.getElementById('b-status');
    var as = document.getElementById('a-status');
    if (bs) bs.textContent = '';

    // A 方
    var slotA = this.slotA;
    if (!slotA) {
      if (this.aSource === 'code') {
        this.loadAFromInput();
        slotA = this.slotA;
      } else if (this.aSource === 'local') {
        var lp = this.readLocal();
        if (lp) { slotA = this.slotA = { kind: 'local', prefs: lp, name: lp.nickname || '' }; }
      }
    }
    if (!slotA) {
      if (as) as.textContent = this.t('cmp.needB');
      return false;
    }

    // B 方
    var ta = document.getElementById('b-code-input');
    var raw = ta ? ta.value.trim() : '';
    if (!raw) {
      if (bs) bs.textContent = this.t('cmp.err.empty');
      return false;
    }
    var prefsB;
    try {
      prefsB = KXXRules.decodePrefs(this.data, raw);
    } catch (e) {
      if (bs) bs.textContent = this.t('cmp.err.bad');
      return false;
    }

    var aInput = document.getElementById('a-name');
    var bInput = document.getElementById('b-name');
    var nameA = (aInput && aInput.value.trim()) || slotA.name || slotA.prefs.nickname || 'A';
    var nameB = (bInput && bInput.value.trim()) || prefsB.nickname || 'B';
    this.names = { a: nameA, b: nameB };
    this.result = KXXRules.compareProfiles(this.data, slotA.prefs, prefsB);
    this.result.names = { a: nameA, b: nameB };
    this.renderResult();
    var box = document.getElementById('compare-result');
    if (box && box.scrollIntoView) box.scrollIntoView({ behavior: 'smooth', block: 'start' });
    return true;
  };

  P.refreshLanguage = function () {
    this.fillSourceSelect();
    // 重新翻译来源状态
    var status = document.getElementById('a-status');
    if (status && this.slotA) {
      if (this.slotA.kind === 'local') {
        var st = KXXRules.countStats(this.data, this.slotA.prefs);
        status.textContent = this.t('cmp.fromLocal') + ' · ' + this.tf('kl.stats', { a: st.answered, t: st.total, l: st.limits });
      } else if (this.slotA.kind === 'snap') {
        status.textContent = this.t('cmp.fromSnapshot') + ' · ' + this.slotA.name;
      } else {
        status.textContent = this.t('cmp.loadedA');
      }
    }
    if (this.result) this.renderResult();
  };

  /* ---------------- 结果渲染 ---------------- */
  P.pairHTML = function (p, lang) {
    var self = this;
    var la = this.levelInfo(p.a);
    var lb = this.levelInfo(p.b);
    var fa = p.aField ? (lang === 'en' ? p.aField.en : p.aField.zh) : '';
    var fb = p.bField ? (lang === 'en' ? p.bField.en : p.bField.zh) : '';
    var sep = lang === 'en' ? ': ' : '：';
    var aLabel = 'A' + (fa ? ' · ' + fa : '') + sep + (lang === 'en' ? la.en : la.zh);
    var bLabel = 'B' + (fb ? ' · ' + fb : '') + sep + (lang === 'en' ? lb.en : lb.zh);
    return '<div class="flex items-center justify-end gap-2 flex-wrap text-xs">' +
      '<span class="px-2 py-0.5 rounded" style="color:' + la.color + ';background:' + hexA(la.color, 0.12) + ';border:1px solid ' + hexA(la.color, 0.45) + '">' + esc(aLabel) + '</span>' +
      '<span class="text-white/30">↔</span>' +
      '<span class="px-2 py-0.5 rounded" style="color:' + lb.color + ';background:' + hexA(lb.color, 0.12) + ';border:1px solid ' + hexA(lb.color, 0.45) + '">' + esc(bLabel) + '</span>' +
      '</div>';
  };

  P.rowHTML = function (entry, group, lang) {
    var cat = this.data.categoryById[entry.catId];
    var answered = entry.pairs.filter(function (p) { return p.result !== 'unanswered'; });
    var self = this;
    var pairs = answered.map(function (p) { return self.pairHTML(p, lang); });
    if (!pairs.length) pairs = ['<span class="text-white/30 text-xs">—</span>'];
    return '<div class="kxx-cmp-row flex flex-col md:flex-row md:items-center justify-between gap-2 px-4 py-3 border-b border-white/5 last:border-b-0" data-group="' + group + '" data-item="' + entry.item.id + '">' +
      '<div class="min-w-0">' +
        '<div class="text-[10px] text-white/35 tracking-wider">' + esc(cat.name[lang]) + '</div>' +
        '<div class="text-sm text-white/90 leading-snug">' + esc(entry.item.name[lang]) + '</div>' +
      '</div>' +
      '<div class="flex flex-col gap-1 md:items-end shrink-0">' + pairs.join('') + '</div>' +
    '</div>';
  };

  P.sectionHTML = function (group, lang, collapsible) {
    var list = (this.result.groups && this.result.groups[group]) || [];
    var col = GROUP_COLOR[group];
    var t = this.t.bind(this);
    var title = t('cmp.group.' + group);
    var desc = t('cmp.group.' + group + '.desc');
    var count = list.length;
    var body;
    if (group === 'unanswered') {
      body = '<p class="px-4 py-3 text-white/35 text-xs">' + esc(desc) + ' · ' + count + '</p>';
    } else if (!count) {
      body = '<p class="px-4 py-3 text-white/35 text-xs">' + esc(group === 'conflict' ? t('cmp.noConflicts') : t('cmp.none')) + '</p>';
    } else {
      var rows = list.map(function (e) { return this.rowHTML(e, group, lang); }, this).join('');
      body = '<div>' + rows + '</div>';
    }
    var headInner = '<div class="flex items-center gap-3">' +
      '<span class="inline-block w-1 h-5 rounded" style="background:' + col + '"></span>' +
      '<h3 class="font-bold text-base tracking-wider" style="color:' + col + '">' + esc(title) + '</h3>' +
      '<span class="kxx-chip" style="border-color:' + hexA(col, 0.55) + ';color:' + col + '">' + count + '</span>' +
      '<span class="text-white/40 text-xs hidden md:inline">' + esc(desc) + '</span>' +
    '</div>';

    if (collapsible) {
      return '<details class="kxx-card overflow-hidden" data-section="' + group + '"' + (group === 'skip' && count > 0 ? '' : '') + '>' +
        '<summary class="cursor-pointer select-none px-4 py-3" style="list-style:none;-webkit-appearance:none">' + headInner + '</summary>' +
        '<div class="border-t border-white/10">' + body + '</div>' +
      '</details>';
    }
    return '<section class="kxx-card overflow-hidden" data-section="' + group + '">' +
      '<div class="px-4 py-3 border-b border-white/10">' + headInner + '</div>' +
      body +
    '</section>';
  };

  P.renderResult = function () {
    var box = document.getElementById('compare-result');
    if (!box) return;
    if (!this.result) { box.classList.add('hidden'); box.innerHTML = ''; return; }
    var r = this.result;
    var lang = this.lang();
    var t = this.t.bind(this);
    var self = this;

    var stats = [
      { key: 'rate', label: t('cmp.summary.rate'), value: r.matchRate + '%', color: '#D4AF37', id: 'cmp-rate' },
      { key: 'match', label: t('cmp.summary.match'), value: r.counts.match, color: GROUP_COLOR.match },
      { key: 'negotiate', label: t('cmp.summary.negotiate'), value: r.counts.negotiate, color: GROUP_COLOR.negotiate },
      { key: 'conflict', label: t('cmp.summary.conflict'), value: r.counts.conflict, color: GROUP_COLOR.conflict },
      { key: 'skip', label: t('cmp.summary.skip'), value: r.counts.skip, color: GROUP_COLOR.skip },
      { key: 'unanswered', label: t('cmp.summary.unanswered'), value: r.counts.unanswered, color: GROUP_COLOR.unanswered }
    ];
    var summary = '<div class="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2 md:gap-3" id="result-summary">' +
      stats.map(function (s) {
        return '<div class="kxx-card p-3 md:p-4 text-center" data-stat="' + s.key + '"' + (s.id ? ' id="' + s.id + '"' : '') + ' style="border-color:' + hexA(s.color, 0.45) + '">' +
          '<div class="font-bold text-2xl md:text-3xl" style="color:' + s.color + '">' + esc(String(s.value)) + '</div>' +
          '<div class="text-white/40 text-[11px] mt-1 tracking-wider">' + esc(s.label) + '</div>' +
        '</div>';
      }).join('') + '</div>';

    // 原型组合提示
    var archLine = '';
    var comp = (r.archetypes && r.archetypes.a && r.archetypes.b) ? KXXRules.archetypeCompatibility(r.archetypes.a, r.archetypes.b) : null;
    if (comp) {
      var metaA = KXXRules.ARCH_META[r.archetypes.a];
      var metaB = KXXRules.ARCH_META[r.archetypes.b];
      var nameA = metaA ? (lang === 'en' ? metaA.en : metaA.zh) : r.archetypes.a;
      var nameB = metaB ? (lang === 'en' ? metaB.en : metaB.zh) : r.archetypes.b;
      archLine = '<div class="kxx-card p-4 flex flex-col md:flex-row md:items-center gap-2 md:gap-4" id="cmp-arch">' +
        '<span class="text-primary text-xs font-bold tracking-[0.18em] uppercase shrink-0">' + esc(t('cmp.arch.title')) + '</span>' +
        '<span class="text-white/80 text-sm">' + esc(nameA) + ' <span class="text-white/30">×</span> ' + esc(nameB) + '</span>' +
        '<span class="text-white/55 text-xs md:ml-auto">' + esc(t('cmp.arch.' + comp)) + '</span>' +
      '</div>';
    } else {
      archLine = '<div class="kxx-card p-4 text-white/40 text-xs" id="cmp-arch">' + esc(t('cmp.arch.none')) + '</div>';
    }

    var sections = GROUP_ORDER.map(function (g) {
      var collapsible = (g === 'skip' || g === 'unanswered');
      return self.sectionHTML(g, lang, collapsible);
    }).join('');

    var actions = '<div class="flex flex-wrap gap-2">' +
      '<button id="btn-export-compare" type="button" class="kxx-btn kxx-btn-pink" data-i18n="cmp.exportImg">' + esc(t('cmp.exportImg')) + '</button>' +
      '<a href="kinklist.html" class="kxx-btn">' + esc(t('cmp.editA')) + '</a>' +
      '</div>';

    box.innerHTML = '<div class="flex items-center justify-between flex-wrap gap-2">' +
        '<h2 class="font-serif-base text-2xl md:text-3xl text-primary font-bold tracking-[0.15em] uppercase">' + esc(t('cmp.resultTitle')) + '</h2>' +
        '<p class="text-white/40 text-xs">A · ' + esc(this.names.a) + ' <span class="text-white/25">↔</span> B · ' + esc(this.names.b) + '</p>' +
      '</div>' +
      summary + archLine + sections + actions;
    box.classList.remove('hidden');

    var btn = document.getElementById('btn-export-compare');
    if (btn) btn.onclick = function () { self.exportImage(); };
  };

  P.exportImage = function () {
    if (!this.result || !window.KXXExport) return null;
    var canvas = KXXExport.renderCompare({
      data: this.data,
      result: this.result,
      nameA: this.names.a,
      nameB: this.names.b,
      lang: this.lang(),
      date: Date.now()
    });
    var filename = 'kinkxknow-compare-' + stamp() + '.png';
    this.lastExport = KXXExport.download(canvas, filename);
    return this.lastExport;
  };

  window.compareUI = new CompareUI();
  window.CompareUI = CompareUI;
})();