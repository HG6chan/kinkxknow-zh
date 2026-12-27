/* KinkXKnow 图鉴词条速查：搜索 31 类 445 条双语条目，点击跳到偏好清单对应条目 */
(function () {
  'use strict';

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

  function GlossaryUI() {
    this.data = window.KXX_DATA;
    this.query = '';
    this.cat = '';
    this.boot();
  }

  var P = GlossaryUI.prototype;
  P.lang = function () { return window.KXX ? KXX.getLang() : 'zh'; };
  P.t = function (k) { return window.KXX ? KXX.t(k) : k; };
  P.tf = function (k, v) { return window.KXX ? KXX.tf(k, v) : k; };

  P.boot = function () {
    var self = this;
    if (window.KXX) KXX.register(function () { self.refreshLanguage(); });
    this.fillCats();
    var search = document.getElementById('gloss-search');
    if (search) search.oninput = function () {
      clearTimeout(self._timer);
      self._timer = setTimeout(function () { self.query = search.value.trim(); self.render(); }, 90);
    };
    var sel = document.getElementById('gloss-cat');
    if (sel) sel.onchange = function () { self.cat = sel.value; self.render(); };
    this.render();
  };

  P.fillCats = function () {
    var sel = document.getElementById('gloss-cat');
    if (!sel) return;
    var lang = this.lang();
    var cur = this.cat;
    var html = '<option value="">' + esc(this.t('und.gloss.all')) + '</option>';
    this.data.categories.forEach(function (c) {
      html += '<option value="' + c.id + '">' + esc(c.name[lang]) + ' (' + c.items.length + ')</option>';
    });
    sel.innerHTML = html;
    if (cur && this.data.categoryById[cur]) sel.value = cur; else { sel.value = ''; this.cat = ''; }
  };

  P.refreshLanguage = function () {
    this.fillCats();
    this.render();
  };

  P.filtered = function () {
    var lang = this.lang();
    var q = this.query.toLowerCase();
    var out = [];
    var self = this;
    this.data.items.forEach(function (item) {
      if (self.cat && item.catId !== self.cat) return;
      if (q) {
        var hay = [item.name.zh, item.name.en, item.desc ? item.desc.zh : '', item.desc ? item.desc.en : ''].join(' ').toLowerCase();
        if (hay.indexOf(q) < 0) return;
      }
      out.push(item);
    });
    return out;
  };

  P.render = function () {
    var box = document.getElementById('gloss-list');
    if (!box) return;
    var lang = this.lang();
    var list = this.filtered();
    var count = document.getElementById('gloss-count');
    if (count) count.textContent = this.tf('und.gloss.count', { n: list.length });
    var empty = document.getElementById('gloss-empty');
    if (empty) empty.classList.toggle('hidden', list.length > 0);
    var t = this.t.bind(this);
    var self = this;
    box.innerHTML = list.map(function (item) {
      var cat = self.data.categoryById[item.catId];
      var inten = self.data.intensity[item.intensity] || self.data.intensity.m;
      var name = lang === 'en' ? item.name.en : item.name.zh;
      var catName = lang === 'en' ? cat.name.en : cat.name.zh;
      var intenLabel = lang === 'en' ? inten.en : inten.zh;
      return '<a href="kinklist.html#item=' + encodeURIComponent(item.id) + '" data-gloss-item="' + item.id + '" class="gloss-card rounded-lg px-3 py-2.5 flex items-center justify-between gap-2 !no-underline">' +
        '<div class="min-w-0">' +
          '<div class="text-sm text-white/90 truncate">' + esc(name) + '</div>' +
          '<div class="text-[10px] text-white/40 tracking-wider mt-0.5">' + esc(catName) + '</div>' +
        '</div>' +
        '<div class="flex items-center gap-1.5 shrink-0">' +
          '<span class="kxx-chip" style="border-color:' + hexA(inten.color, 0.55) + ';color:' + inten.color + '">' + esc(intenLabel) + '</span>' +
          '<span class="text-primary/60 text-xs" aria-hidden="true">→</span>' +
        '</div>' +
      '</a>';
    }).join('');
  };

  window.glossaryUI = new GlossaryUI();
  window.GlossaryUI = GlossaryUI;
})();