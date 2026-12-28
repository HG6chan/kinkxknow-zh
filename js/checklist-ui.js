/* KinkXKnow 偏好清单页控制器：六档勾选、整类态度基线 + 底线折叠、搜索过滤、分享码、快照、本地长图导出 */
(function () {
  'use strict';

  var SHORT_0 = { zh: '—', en: '—' };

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
  function fmtTime(ts, lang) {
    var d = new Date(ts);
    if (lang === 'en') return d.getFullYear() + '-' + pad2(d.getMonth() + 1) + '-' + pad2(d.getDate()) + ' ' + pad2(d.getHours()) + ':' + pad2(d.getMinutes());
    return d.getFullYear() + '-' + pad2(d.getMonth() + 1) + '-' + pad2(d.getDate()) + ' ' + pad2(d.getHours()) + ':' + pad2(d.getMinutes());
  }

  function ChecklistUI() {
    this.data = window.KXX_DATA;
    this.query = '';
    this.filter = 'all';
    this.recOnly = false;
    this.customOpen = false;
    this.openDesc = {};
    this.unfolded = {};
    this.collapsed = {};
    this.shareCode = '';
    this.lastExport = null;
    this.prefs = KXXRules.normalizePrefs(this.data, window.KXXStore ? KXXStore.read(KXXStore.KEYS.PREFS, null) : null);
    this.lastSavedAt = this.prefs.updatedAt || 0;
    this.boot();
  }

  var P = ChecklistUI.prototype;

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

  P.boot = function () {
    var self = this;
    var params = {};
    (location.search || '').replace(/^\?/, '').split('&').forEach(function (kv) {
      if (!kv) return;
      var i = kv.indexOf('=');
      var k = i < 0 ? kv : kv.slice(0, i);
      var v = i < 0 ? '' : decodeURIComponent(kv.slice(i + 1));
      params[k] = v;
    });

    // 语言切换重绘
    if (window.KXX) KXX.register(function () { self.refreshLanguage(); });

    // 1) 原型推荐：kinklist.html?arch=Submissive
    if (params.arch && KXXRules.ARCH_KEYS.indexOf(params.arch) >= 0) {
      this.prefs.archetype = params.arch;
      var rec = KXXRules.recommendedCats(this.data, params.arch);
      if (rec.length) {
        this.prefs.enabledCats = this.data.categories.map(function (c) { return c.id; }).filter(function (id) { return rec.indexOf(id) >= 0; });
        this.prefs.preset = 'custom';
        this.recOnly = true;
      }
      this.savePrefs(true);
    }

    // 2) #k=<code> 导入
    var hash = location.hash || '';
    if (hash.indexOf('#k=') === 0) {
      try {
        var code = decodeURIComponent(hash.slice(3));
        var imported = KXXRules.decodePrefs(this.data, code);
        this.prefs = imported;
        this.savePrefs(true);
        this._pendingToast = this.tf('kl.importOk', { n: Object.keys(imported.answers).length });
        // 导入成功后清掉 #k=，避免刷新页面时旧分享码再次覆盖后续修改
        if (window.history && history.replaceState) history.replaceState(null, '', location.pathname + location.search);
      } catch (e) { /* 忽略坏 hash */ }
    }

    this.bind();
    this.syncInputs();

    // 若通过 #item=<id> 跳转，确保该条目所在分类处于启用状态
    var im = hash.match(/#item=([^&]+)/);
    if (im) {
      var jumpId = decodeURIComponent(im[1]);
      var jumpItem = this.data.itemById[jumpId];
      if (jumpItem) {
        var needCat = this.prefs.enabledCats.indexOf(jumpItem.catId) < 0;
        var needTier = !KXXRules.itemInPreset(this.data, this.prefs, jumpItem);
        if (needCat || needTier) {
          if (needCat) {
            this.prefs.enabledCats = this.data.categories.map(function (c) { return c.id; }).filter(function (cid) {
              return this.prefs.enabledCats.indexOf(cid) >= 0 || cid === jumpItem.catId;
            }, this);
          }
          this.prefs.preset = 'custom';
          this.savePrefs(true);
        }
        // 跳转定位时强制展开该分类（即使整类被设为底线而折叠）
        this.unfolded[jumpItem.catId] = true;
        this.collapsed[jumpItem.catId] = false;
      }
    }

    this.renderAll();

    // 3) #item=<id> 定位高亮
    var m = hash.match(/#item=([^&]+)/);
    if (m) {
      var id = decodeURIComponent(m[1]);
      if (this.data.itemById[id]) this.focusItem(id);
    }
    if (this._pendingToast) { this.toast(this._pendingToast); this._pendingToast = ''; }
  };

  P.syncInputs = function () {
    var role = document.getElementById('role-select');
    var nick = document.getElementById('nickname-input');
    if (role) role.value = this.prefs.role || '';
    if (nick) nick.value = this.prefs.nickname || '';
    ['safeword', 'limits', 'aftercare'].forEach(function (k) {
      var el = document.getElementById('memo-' + k);
      if (el) el.value = (this.prefs.memo && this.prefs.memo[k]) || '';
    }, this);
  };

  /* ---------------- 持久化 ---------------- */
  P.savePrefs = function (silent) {
    if (!window.KXXStore) return;
    this.prefs.updatedAt = Date.now();
    KXXStore.write(KXXStore.KEYS.PREFS, this.prefs);
    this.lastSavedAt = this.prefs.updatedAt;
    this.updateSavedStatus(silent);
  };
  P.updateSavedStatus = function () {
    var el = document.getElementById('save-status');
    if (!el) return;
    var lang = this.lang();
    var mode = (window.KXXStore && !KXXStore.isPersistent()) ? (' · ' + this.t('past.localWarning')) : '';
    el.textContent = this.lastSavedAt
      ? (this.t('kl.saved') + ' · ' + fmtTime(this.lastSavedAt, lang) + mode)
      : (this.t('kl.unsaved') + mode);
  };
  P.toast = function (msg) {
    var el = document.getElementById('toast');
    if (!el) return;
    el.textContent = msg;
    el.classList.remove('hidden');
    clearTimeout(this._toastTimer);
    this._toastTimer = setTimeout(function () { el.classList.add('hidden'); }, 2000);
  };

  /* ---------------- 绑定 ---------------- */
  P.bind = function () {
    var self = this;

    document.querySelectorAll('#preset-pills [data-preset]').forEach(function (btn) {
      btn.onclick = function () {
        var p = btn.getAttribute('data-preset');
        if (p === 'custom') {
          self.toggleCatsPanel(true);
          return;
        }
        KXXRules.applyPreset(self.data, self.prefs, p);
        self.recOnly = false;
        self.unfolded = {};
        self.collapsed = {};
        self.savePrefs();
        self.renderAll();
      };
    });

    var btnCats = document.getElementById('btn-cats');
    if (btnCats) btnCats.onclick = function () { self.toggleCatsPanel(!self.customOpen); };
    var btnCatsDone = document.getElementById('btn-cats-done');
    if (btnCatsDone) btnCatsDone.onclick = function () { self.toggleCatsPanel(false); };
    var btnCatsAll = document.getElementById('btn-cats-all');
    if (btnCatsAll) btnCatsAll.onclick = function () {
      self.prefs.enabledCats = self.data.categories.map(function (c) { return c.id; });
      self.prefs.preset = 'custom';
      self.recOnly = false;
      self.savePrefs();
      self.renderAll();
    };
    var btnCatsNone = document.getElementById('btn-cats-none');
    if (btnCatsNone) btnCatsNone.onclick = function () {
      self.prefs.enabledCats = [self.data.categories[0].id];
      self.prefs.preset = 'custom';
      self.recOnly = false;
      self.savePrefs();
      self.renderAll();
    };

    var roleSel = document.getElementById('role-select');
    if (roleSel) roleSel.onchange = function () { self.prefs.role = roleSel.value; self.savePrefs(); };
    var nickInput = document.getElementById('nickname-input');
    if (nickInput) nickInput.oninput = function () { self.prefs.nickname = nickInput.value.slice(0, 40); self.savePrefs(); };

    var search = document.getElementById('search-input');
    if (search) search.oninput = function () {
      clearTimeout(self._searchTimer);
      self._searchTimer = setTimeout(function () {
        self.query = search.value.trim();
        self.renderCatNav();
        self.renderList();
      }, 100);
    };

    document.querySelectorAll('#filter-pills [data-filter]').forEach(function (btn) {
      btn.onclick = function () {
        self.filter = btn.getAttribute('data-filter');
        self.updateFilterUI();
        self.renderCatNav();
        self.renderList();
      };
    });
    var btnRec = document.getElementById('btn-rec');
    if (btnRec) btnRec.onclick = function () {
      if (!self.prefs.archetype) { self.toast(self.t('kl.noArchetype')); return; }
      self.recOnly = !self.recOnly;
      if (self.recOnly) {
        var rec = KXXRules.recommendedCats(self.data, self.prefs.archetype);
        if (rec.length) {
          self.prefs.enabledCats = self.data.categories.map(function (c) { return c.id; }).filter(function (id) { return rec.indexOf(id) >= 0; });
          self.prefs.preset = 'custom';
          self.savePrefs();
        }
      }
      self.renderAll();
    };

    var colAll = document.getElementById('btn-collapse-all');
    if (colAll) colAll.onclick = function () {
      self.prefs.enabledCats.forEach(function (id) { self.collapsed[id] = true; });
      self.unfolded = {};
      self.renderList();
    };
    var expAll = document.getElementById('btn-expand-all');
    if (expAll) expAll.onclick = function () {
      self.collapsed = {};
      self.prefs.enabledCats.forEach(function (id) {
        if (self.prefs.cat[id] === 1) self.unfolded[id] = true;
      });
      self.renderList();
    };

    var list = document.getElementById('cat-list');
    if (list) list.addEventListener('click', function (ev) {
      var t = ev.target;
      var lvBtn = t.closest ? t.closest('[data-lv]') : null;
      if (lvBtn) { self.onLevelClick(lvBtn); return; }
      var blBtn = t.closest ? t.closest('[data-blv]') : null;
      if (blBtn) { self.onBaselineClick(blBtn); return; }
      var unfoldBtn = t.closest ? t.closest('[data-unfold]') : null;
      if (unfoldBtn) {
        var cid = unfoldBtn.getAttribute('data-unfold');
        self.unfolded[cid] = true;
        self.collapsed[cid] = false;
        self.renderList();
        return;
      }
      var descBtn = t.closest ? t.closest('[data-desc-toggle]') : null;
      if (descBtn) {
        var iid = descBtn.getAttribute('data-desc-toggle');
        self.openDesc[iid] = !self.openDesc[iid];
        var row = list.querySelector('[data-item="' + iid + '"]');
        if (row) {
          var d = row.querySelector('.kxx-desc');
          if (d) d.classList.toggle('hidden', !self.openDesc[iid]);
        }
        return;
      }
    });

    var nav = document.getElementById('cat-nav');
    if (nav) nav.addEventListener('click', function (ev) {
      var a = ev.target.closest ? ev.target.closest('[data-goto-cat]') : null;
      if (!a) return;
      ev.preventDefault();
      var el = document.getElementById('cat-' + a.getAttribute('data-goto-cat'));
      if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });

    var panelList = document.getElementById('cats-panel-list');
    if (panelList) panelList.addEventListener('click', function (ev) {
      var b = ev.target.closest ? ev.target.closest('[data-cat-toggle]') : null;
      if (!b) return;
      var cid = b.getAttribute('data-cat-toggle');
      var on = self.prefs.enabledCats.indexOf(cid) >= 0;
      KXXRules.setCategoryEnabled(self.data, self.prefs, cid, !on);
      self.recOnly = false;
      self.savePrefs();
      self.renderAll();
    });

    // Memo
    ['safeword', 'limits', 'aftercare'].forEach(function (k) {
      var el = document.getElementById('memo-' + k);
      if (el) el.oninput = function () {
        self.prefs.memo[k] = el.value.slice(0, 240);
        self.savePrefs();
      };
    });

    // Share
    var btnShare = document.getElementById('btn-share');
    if (btnShare) btnShare.onclick = function () {
      self.showSharePanel(true);
    };
    ['inc-memo', 'inc-arch', 'inc-nick'].forEach(function (id) {
      var el = document.getElementById(id);
      if (el) el.onchange = function () { if (self.shareCode) self.generateShare(); };
    });
    var btnCopy = document.getElementById('btn-copy-code');
    if (btnCopy) btnCopy.onclick = function () {
      if (!self.shareCode) self.generateShare();
      self.copyText(self.shareCode).then(function (ok) {
        self.toast(ok ? self.t('kl.copied') : self.t('kl.importErr'));
        btnCopy.textContent = self.t('kl.copied');
        clearTimeout(btnCopy._resetTimer);
        btnCopy._resetTimer = setTimeout(function () { btnCopy.textContent = self.t('kl.copy'); }, 1500);
      });
    };
    var btnLink = document.getElementById('btn-copy-link');
    if (btnLink) btnLink.onclick = function () {
      if (!self.shareCode) self.generateShare();
      var base = location.href.split('#')[0];
      self.copyText(base + '#k=' + self.shareCode).then(function (ok) {
        self.toast(ok ? self.t('kl.copied') : self.t('kl.importErr'));
      });
    };

    // Import
    var btnImpToggle = document.getElementById('btn-import-toggle');
    if (btnImpToggle) btnImpToggle.onclick = function () {
      var p = document.getElementById('import-panel');
      if (!p) return;
      p.classList.toggle('hidden');
      var ta = document.getElementById('share-code-input');
      if (ta && !p.classList.contains('hidden')) ta.focus();
    };
    var btnImpClose = document.getElementById('btn-import-close');
    if (btnImpClose) btnImpClose.onclick = function () { document.getElementById('import-panel').classList.add('hidden'); };
    var btnImpConfirm = document.getElementById('btn-import-confirm');
    if (btnImpConfirm) btnImpConfirm.onclick = function () { self.importFromInput(); };

    // Export image
    var btnExport = document.getElementById('btn-export');
    if (btnExport) btnExport.onclick = function () { self.exportImage(); };

    // Snapshot
    var btnSnap = document.getElementById('btn-snapshot');
    if (btnSnap) btnSnap.onclick = function () { self.saveSnapshot(); };

    // Clear
    var btnClear = document.getElementById('btn-clear');
    if (btnClear) btnClear.onclick = function () {
      if (!window.confirm(self.t('kl.confirmClear'))) return;
      var keep = { preset: self.prefs.preset, enabledCats: self.prefs.enabledCats.slice(), role: self.prefs.role, nickname: self.prefs.nickname, archetype: self.prefs.archetype };
      self.prefs = KXXRules.normalizePrefs(self.data, keep);
      self.collapsed = {};
      self.unfolded = {};
      self.savePrefs();
      self.renderAll();
      self.syncInputs();
    };
  };

  /* ---------------- 交互 ---------------- */
  P.onLevelClick = function (btn) {
    var itemId = btn.getAttribute('data-lv-item');
    var field = Number(btn.getAttribute('data-field')) || 0;
    var lv = Number(btn.getAttribute('data-lv')) || 0;
    var item = this.data.itemById[itemId];
    if (!item) return;
    var raw = KXXRules.rawField(this.prefs, item, field);
    // 点击已选中的档位 = 取消该项（回落到整类基线）
    var next = 0;
    if (lv > 0) next = (raw === lv) ? 0 : lv;
    KXXRules.setItemField(this.data, this.prefs, item, field, next);
    this.savePrefs();
    var catId = item.catId;
    var needFull = this.query || this.filter !== 'all' || this.prefs.cat[catId] === 1 || this.collapsed[catId];
    if (needFull) {
      this.renderList();
      this.renderCatNav();
    } else {
      this.updateItemButtons(item);
      this.updateStats();
    }
  };

  P.onBaselineClick = function (btn) {
    var catId = btn.getAttribute('data-baseline');
    var lv = Number(btn.getAttribute('data-blv')) || 0;
    if (!this.data.categoryById[catId]) return;
    var cur = this.prefs.cat[catId] || 0;
    var next = (cur === lv) ? 0 : lv;
    KXXRules.setCategoryBaseline(this.prefs, catId, next);
    if (next !== 1) { /* 基线改变不折叠 */ }
    if (next === 1) delete this.unfolded[catId];
    this.collapsed[catId] = false;
    this.savePrefs();
    this.renderList();
    this.renderCatNav();
  };

  P.updateItemButtons = function (item) {
    var cat = this.data.categoryById[item.catId];
    var two = cat.fields.length === 2;
    var eff = KXXRules.effectiveFields(this.data, this.prefs, item);
    var row = document.querySelector('#cat-list [data-item="' + item.id + '"]');
    if (!row) return;
    var self = this;
    row.querySelectorAll('[data-lv]').forEach(function (b) {
      var f = Number(b.getAttribute('data-field')) || 0;
      var lv = Number(b.getAttribute('data-lv')) || 0;
      var raw = KXXRules.rawField(self.prefs, item, f);
      var inherited = (raw === 0 && lv > 0 && eff[f] === lv);
      b.setAttribute('style', self.levelBtnStyle(lv, raw === lv, inherited));
      b.setAttribute('aria-pressed', raw === lv ? 'true' : 'false');
    });
  };

  P.levelBtnStyle = function (lv, on, inherited) {
    var col = this.levelInfo(lv).color;
    if (lv === 0) {
      return on ? 'border-color:rgba(212,175,55,0.5);color:#ECE9E0;background:rgba(212,175,55,0.08);' : '';
    }
    if (on) return 'background:' + hexA(col, 0.22) + ';border-color:' + col + ';color:' + col + ';font-weight:800;';
    if (inherited) return 'border-color:' + hexA(col, 0.5) + ';border-style:dashed;color:' + hexA(col, 0.85) + ';';
    return '';
  };

  P.toggleCatsPanel = function (open) {
    this.customOpen = !!open;
    var p = document.getElementById('cats-panel');
    if (p) p.classList.toggle('hidden', !this.customOpen);
    if (this.customOpen) this.renderCatsPanel();
  };

  P.renderCatsPanel = function () {
    var box = document.getElementById('cats-panel-list');
    if (!box) return;
    var lang = this.lang();
    var self = this;
    box.innerHTML = this.data.categories.map(function (c) {
      var on = self.prefs.enabledCats.indexOf(c.id) >= 0;
      return '<button type="button" class="kxx-pill' + (on ? ' active' : '') + '" data-cat-toggle="' + c.id + '" aria-pressed="' + (on ? 'true' : 'false') + '">' +
        esc(c.name[lang]) + ' <span class="opacity-50">' + c.items.length + '</span></button>';
    }).join('');
  };

  P.renderSharePanel = function () {};

  P.showSharePanel = function (scroll) {
    var p = document.getElementById('share-panel');
    if (!p) return;
    p.classList.remove('hidden');
    this.generateShare();
    if (scroll && p.scrollIntoView) p.scrollIntoView({ behavior: 'smooth', block: 'center' });
  };

  P.generateShare = function () {
    var incMemo = document.getElementById('inc-memo');
    var incArch = document.getElementById('inc-arch');
    var incNick = document.getElementById('inc-nick');
    var code = KXXRules.encodePrefs(this.data, this.prefs, {
      includeMemo: !!(incMemo && incMemo.checked),
      includeArchetype: !!(incArch && incArch.checked),
      includeNickname: !!(incNick && incNick.checked)
    });
    this.shareCode = code;
    var out = document.getElementById('share-code-output');
    if (out) out.value = code;
    return code;
  };

  P.importFromInput = function () {
    var ta = document.getElementById('share-code-input');
    if (!ta) return;
    try {
      var decoded = KXXRules.decodePrefs(this.data, ta.value);
      this.prefs = decoded;
      this.collapsed = {};
      this.unfolded = {};
      this.recOnly = false;
      this.savePrefs();
      this.syncInputs();
      this.renderAll();
      var panel = document.getElementById('import-panel');
      if (panel) panel.classList.add('hidden');
      this.toast(this.tf('kl.importOk', { n: Object.keys(decoded.answers).length }));
    } catch (e) {
      this.toast(this.t('kl.importErr'));
    }
  };

  P.saveSnapshot = function () {
    var lang = this.lang();
    var def = (lang === 'en' ? 'Snapshot ' : '快照 ') + fmtTime(Date.now(), lang);
    var name = window.prompt(this.t('kl.snapshotPrompt'), def);
    if (name === null) return;
    name = String(name || def).slice(0, 40);
    var list = window.KXXStore ? KXXStore.read(KXXStore.KEYS.SNAPS, []) : [];
    var stats = KXXRules.countStats(this.data, this.prefs);
    list.unshift({
      id: (window.KXXStore ? KXXStore.uid() : 's' + Date.now()),
      ts: Date.now(),
      name: name,
      stats: { answered: stats.answered, total: stats.total, limits: stats.limits },
      prefs: JSON.parse(JSON.stringify(this.prefs))
    });
    if (window.KXXStore) KXXStore.write(KXXStore.KEYS.SNAPS, list.slice(0, 20));
    this.toast(this.t('kl.snapshotSaved'));
  };

  P.exportImage = function () {
    if (!window.KXXExport) return;
    var canvas = KXXExport.renderChecklist({
      data: this.data,
      prefs: this.prefs,
      stats: KXXRules.countStats(this.data, this.prefs),
      lang: this.lang(),
      date: Date.now()
    });
    var filename = 'kinkxknow-checklist-' + stamp() + '.png';
    this.lastExport = KXXExport.download(canvas, filename);
    return this.lastExport;
  };

  P.copyText = function (text) {
    text = String(text || '');
    if (navigator.clipboard && navigator.clipboard.writeText) {
      return navigator.clipboard.writeText(text).then(function () { return true; }).catch(function () { return P._legacyCopy(text); });
    }
    return Promise.resolve(P._legacyCopy(text));
  };
  P._legacyCopy = function (text) {
    try {
      var ta = document.createElement('textarea');
      ta.value = text;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      var ok = document.execCommand('copy');
      document.body.removeChild(ta);
      return ok;
    } catch (e) { return false; }
  };

  P.focusItem = function (id) {
    this._focusId = id;
    this.highlightItem(id, true);
  };
  P.highlightItem = function (id, scroll) {
    var el = document.querySelector('#cat-list [data-item="' + id + '"]');
    if (!el) return;
    if (scroll) el.scrollIntoView({ behavior: 'smooth', block: 'center' });
    el.classList.add('kxx-highlight');
    var self = this;
    clearTimeout(this._hlTimer);
    this._hlTimer = setTimeout(function () {
      var cur = document.querySelector('#cat-list [data-item="' + id + '"]');
      if (cur) cur.classList.remove('kxx-highlight');
      if (self._focusId === id) self._focusId = '';
    }, 4000);
  };

  /* ---------------- 渲染 ---------------- */
  P.refreshLanguage = function () {
    this.renderAll();
    // 语言重绘会重建列表节点，定位高亮需补回
    if (this._focusId) this.highlightItem(this._focusId, false);
  };

  P.renderAll = function () {
    this.updatePresetUI();
    this.updateFilterUI();
    this.updateRecUI();
    this.updateStats();
    this.updateSavedStatus();
    this.renderCatsPanel();
    this.renderCatNav();
    this.renderList();
  };

  P.updatePresetUI = function () {
    var p = this.prefs.preset;
    document.querySelectorAll('#preset-pills [data-preset]').forEach(function (b) {
      var on = b.getAttribute('data-preset') === p;
      b.classList.toggle('active', on);
      b.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
  };

  P.updateFilterUI = function () {
    var f = this.filter;
    document.querySelectorAll('#filter-pills [data-filter]').forEach(function (b) {
      var on = b.getAttribute('data-filter') === f;
      b.classList.toggle('active', on);
      b.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
    var rec = document.getElementById('btn-rec');
    if (rec) {
      rec.classList.toggle('active', !!this.recOnly);
      rec.setAttribute('aria-pressed', this.recOnly ? 'true' : 'false');
    }
  };

  P.updateRecUI = function () {
    var hint = document.getElementById('rec-hint');
    if (!hint) return;
    if ((this.recOnly || this.prefs.archetype) && this.prefs.archetype) {
      var meta = KXXRules.ARCH_META[this.prefs.archetype];
      var name = meta ? (this.lang() === 'en' ? meta.en : meta.zh) : this.prefs.archetype;
      hint.textContent = this.tf('kl.recHint', { name: name });
      hint.classList.remove('hidden');
    } else {
      hint.classList.add('hidden');
    }
  };

  P.updateStats = function () {
    var el = document.getElementById('stats-text');
    if (!el) return;
    var s = KXXRules.countStats(this.data, this.prefs);
    el.textContent = this.tf('kl.stats', { a: s.answered, t: s.total, l: s.limits });
  };

  P.catNameMatch = function (cat, q) {
    if (!q) return true;
    q = q.toLowerCase();
    var langs = ['zh', 'en'];
    for (var i = 0; i < langs.length; i++) {
      if (String(cat.name[langs[i]]).toLowerCase().indexOf(q) >= 0) return true;
      if (cat.desc && String(cat.desc[langs[i]]).toLowerCase().indexOf(q) >= 0) return true;
    }
    return false;
  };

  P.itemMatches = function (item, cat, q) {
    if (q) {
      var hay = [item.name.zh, item.name.en, item.desc ? item.desc.zh : '', item.desc ? item.desc.en : ''].join(' ').toLowerCase();
      if (hay.indexOf(q) < 0) return false;
    }
    var eff = KXXRules.effectiveFields(this.data, this.prefs, item);
    if (this.filter === 'unset') return eff.every(function (v) { return v === 0; });
    if (this.filter === 'done') return eff.some(function (v) { return v > 0; });
    if (this.filter === 'limit') return eff.some(function (v) { return v === 1; });
    return true;
  };

  P.visibleCategories = function () {
    var self = this;
    var q = this.query.toLowerCase();
    var out = [];
    this.data.categories.forEach(function (cat) {
      if (self.prefs.enabledCats.indexOf(cat.id) < 0) return;
      if (self.recOnly && self.prefs.archetype && cat.arch.indexOf(self.prefs.archetype) < 0) return;
      var presetItems = cat.items.filter(function (item) { return KXXRules.itemInPreset(self.data, self.prefs, item); });
      var catHit = self.catNameMatch(cat, q);
      var items = presetItems.filter(function (item) {
        if (q && catHit) return self.itemMatches(item, cat, '');
        return self.itemMatches(item, cat, q);
      });
      if (q && !catHit && !items.length) return;
      if (!q && (self.filter === 'unset' || self.filter === 'done' || self.filter === 'limit') && !items.length) return;
      out.push({ cat: cat, items: items, total: presetItems.length });
    });
    return out;
  };

  P.renderCatNav = function () {
    var nav = document.getElementById('cat-nav');
    if (!nav) return;
    var lang = this.lang();
    var vis = this.visibleCategories();
    nav.innerHTML = vis.map(function (v) {
      return '<a href="#cat-' + v.cat.id + '" data-goto-cat="' + v.cat.id + '" class="kxx-pill shrink-0">' + esc(v.cat.name[lang]) + ' <span class="opacity-50">' + v.items.length + '</span></a>';
    }).join('');
  };

  P.renderList = function () {
    var box = document.getElementById('cat-list');
    if (!box) return;
    var self = this;
    var vis = this.visibleCategories();
    var lang = this.lang();
    var html = vis.map(function (v) {
      return self.categoryHTML(v.cat, v.items, lang, v.total);
    }).join('');
    box.innerHTML = html;
    var empty = document.getElementById('empty-tip');
    if (empty) empty.classList.toggle('hidden', vis.length > 0);
  };

  P.categoryHTML = function (cat, items, lang, totalInPreset) {
    var baseline = this.prefs.cat[cat.id] || 0;
    var totalCount = typeof totalInPreset === 'number' ? totalInPreset : cat.items.length;
    var preFold = baseline === 1 && !this.unfolded[cat.id];
    var manualFold = !!this.collapsed[cat.id];
    var hasQuery = !!this.query;
    var fold = (preFold || manualFold) && !hasQuery && this.filter === 'all';
    var t = this.t.bind(this);

    var baselineBtns = this.data.levels.map(function (l) {
      var lv = l.v;
      var on = baseline === lv && !(lv === 0 && !baseline);
      on = (baseline === lv);
      var name = lang === 'en' ? (lv === 0 ? '—' : l.en) : (lv === 0 ? '—' : l.zh);
      var style = '';
      if (on && lv > 0) style = 'background:' + hexA(l.color, 0.22) + ';border-color:' + l.color + ';color:' + l.color + ';font-weight:800;';
      else if (on) style = 'border-color:rgba(212,175,55,0.5);color:#ECE9E0;';
      return '<button type="button" class="kxx-level !flex-none !px-1.5" data-baseline="' + cat.id + '" data-blv="' + lv + '" aria-pressed="' + (baseline === lv ? 'true' : 'false') + '" title="' + esc(name) + '" style="' + style + '">' + esc(name) + '</button>';
    }).join('');

    var head = '' +
      '<div class="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-3 pb-3 border-b border-white/10">' +
        '<div class="min-w-0">' +
          '<div class="flex items-center gap-2 flex-wrap">' +
            '<h2 class="text-primary font-bold text-base md:text-lg tracking-wider">' + esc(cat.name[lang]) + '</h2>' +
            '<span class="text-white/30 text-[10px] tracking-wider">' + totalCount + '</span>' +
          '</div>' +
          '<p class="text-white/45 text-xs mt-1 leading-relaxed">' + esc(cat.desc ? cat.desc[lang] : '') + '</p>' +
        '</div>' +
        '<div class="flex items-center gap-2 shrink-0 flex-wrap" title="' + esc(t('kl.catInherit')) + '">' +
          '<span class="text-white/45 text-[10px] tracking-wider whitespace-nowrap">' + esc(t('kl.catOverall')) + (lang === 'en' ? ': ' : '：') + '</span>' +
          '<div class="flex gap-1">' + baselineBtns + '</div>' +
        '</div>' +
      '</div>' +
      '<p class="text-white/30 text-[10px] mt-2 leading-relaxed">' + esc(t('kl.catInherit')) + '</p>';

    var body = '';
    if (fold) {
      body = '<div class="flex items-center justify-between gap-3 px-3 py-3 mt-3 rounded border border-red-400/30 bg-red-500/5 text-xs text-red-200/80">' +
        '<span>' + esc(preFold ? t('kl.folded') : t('kl.collapsed')) + '</span>' +
        '<button type="button" class="kxx-btn !py-1 !px-2.5 !text-[10px]" data-unfold="' + cat.id + '">' + esc(t('kl.unfold')) + '</button>' +
        '</div>';
    } else if (!items.length) {
      body = '<p class="text-white/30 text-xs py-4">' + esc(t('kl.empty')) + '</p>';
    } else {
      var self = this;
      body = '<div class="divide-y divide-white/5">' + items.map(function (item) { return self.itemHTML(item, cat, lang); }).join('') + '</div>';
    }

    return '<section class="kxx-card p-4 md:p-6 scroll-mt-32" id="cat-' + cat.id + '" data-cat="' + cat.id + '">' + head + body + '</section>';
  };

  P.itemHTML = function (item, cat, lang) {
    var two = cat.fields.length === 2 ? 2 : 1;
    var eff = KXXRules.effectiveFields(this.data, this.prefs, item);
    var inten = this.data.intensity[item.intensity] || this.data.intensity.m;
    var intenLabel = lang === 'en' ? inten.en : inten.zh;
    var t = this.t.bind(this);
    var open = !!this.openDesc[item.id];

    var fieldRows = '';
    for (var f = 0; f < two; f++) {
      var raw = KXXRules.rawField(this.prefs, item, f);
      var btns = this.data.levels.map(function (l) {
        var lv = l.v;
        var on = raw === lv;
        var inherited = (raw === 0 && lv > 0 && eff[f] === lv);
        var label = lv === 0 ? SHORT_0[lang === 'en' ? 'en' : 'zh'] : (lang === 'en' ? l.en : l.zh);
        var style = this.levelBtnStyle(lv, on, inherited);
        return '<button type="button" class="kxx-level' + (on && lv > 0 ? ' on' : '') + '" data-lv-item="' + item.id + '" data-field="' + f + '" data-lv="' + lv + '" aria-pressed="' + (on ? 'true' : 'false') + '" style="' + style + '">' + esc(label) + '</button>';
      }, this).join('');
      fieldRows += '<div class="flex items-center gap-2">' +
        (two === 2 ? '<span class="w-14 shrink-0 text-[10px] text-white/40 tracking-wider leading-tight">' + esc(cat.fields[f][lang]) + '</span>' : '') +
        '<div class="flex gap-1 flex-1 min-w-0">' + btns + '</div>' +
        '</div>';
    }

    var desc = item.desc ? item.desc[lang] : '';
    return '' +
      '<div class="py-3" data-item="' + item.id + '" id="item-' + item.id + '">' +
        '<div class="flex items-center justify-between gap-2 mb-2 flex-wrap">' +
          '<div class="flex items-center gap-2 min-w-0">' +
            '<span class="text-sm text-white/85 leading-snug">' + esc(item.name[lang]) + '</span>' +
            '<span class="kxx-chip" style="border-color:' + hexA(inten.color, 0.55) + ';color:' + inten.color + '">' + esc(intenLabel) + '</span>' +
          '</div>' +
          (desc ? '<button type="button" class="kxx-chip hover:!border-[#D4AF37] hover:!text-[#D4AF37]" data-desc-toggle="' + item.id + '" aria-expanded="' + (open ? 'true' : 'false') + '">' + esc(t('kl.descToggle')) + '</button>' : '') +
        '</div>' +
        '<div class="space-y-1.5">' + fieldRows + '</div>' +
        (desc ? '<p class="kxx-desc' + (open ? '' : ' hidden') + ' text-xs text-white/50 mt-2 leading-relaxed">' + esc(desc) + '</p>' : '') +
      '</div>';
  };

  window.checklistUI = new ChecklistUI();
  window.ChecklistUI = ChecklistUI;
})();