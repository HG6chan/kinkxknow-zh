/* KinkXKnow 本地存储封装（仅 localStorage，不上传；不可用时自动退回内存） */
(function (root) {
  'use strict';

  var PREFIX = 'kxx_';
  var KEYS = {
    DRAFT: 'draft_v1',       // 原型测评答题草稿
    PREFS: 'prefs_v1',       // 偏好清单
    HISTORY: 'history_v1',   // 原型测评历史
    SNAPS: 'snaps_v1',       // 偏好清单快照
    COMPARE_A: 'compare_a_v1' // 对比页 A 方来源（本机 / 快照）
  };
  var mem = {};
  var persistent = (function () {
    try {
      var k = PREFIX + '__probe__';
      root.localStorage.setItem(k, '1');
      root.localStorage.removeItem(k);
      return true;
    } catch (e) { return false; }
  })();

  function read(key, fallback) {
    try {
      var raw = persistent ? root.localStorage.getItem(PREFIX + key) : mem[key];
      if (raw == null) return fallback;
      return JSON.parse(raw);
    } catch (e) { return fallback; }
  }

  function write(key, val) {
    var raw = JSON.stringify(val);
    try {
      if (persistent) root.localStorage.setItem(PREFIX + key, raw);
      else mem[key] = raw;
      return true;
    } catch (e) {
      mem[key] = raw;
      return false;
    }
  }

  function remove(key) {
    try { if (persistent) root.localStorage.removeItem(PREFIX + key); } catch (e) { /* ignore */ }
    delete mem[key];
  }

  function clearAll() {
    Object.keys(KEYS).forEach(function (k) { remove(KEYS[k]); });
  }

  function exportAll() {
    var out = { app: 'KinkXKnow', schema: 1, exportedAt: new Date().toISOString(), data: {} };
    Object.keys(KEYS).forEach(function (k) {
      var v = read(KEYS[k], null);
      if (v !== null) out.data[KEYS[k]] = v;
    });
    return out;
  }

  function importAll(obj) {
    if (!obj || typeof obj !== 'object' || !obj.data || typeof obj.data !== 'object') {
      throw new Error('BACKUP_FORMAT');
    }
    var n = 0;
    Object.keys(KEYS).forEach(function (k) {
      if (Object.prototype.hasOwnProperty.call(obj.data, KEYS[k])) {
        write(KEYS[k], obj.data[KEYS[k]]);
        n++;
      }
    });
    if (!n) throw new Error('BACKUP_EMPTY');
    return n;
  }

  function now() { return Date.now(); }
  function uid() { return Date.now().toString(36) + Math.random().toString(36).slice(2, 8); }

  root.KXXStore = {
    KEYS: KEYS,
    isPersistent: function () { return persistent; },
    read: read,
    write: write,
    remove: remove,
    clearAll: clearAll,
    exportAll: exportAll,
    importAll: importAll,
    now: now,
    uid: uid
  };
})(typeof window !== 'undefined' ? window : globalThis);