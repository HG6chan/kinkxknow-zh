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

  function readStored(key) {
    try {
      var raw = persistent ? root.localStorage.getItem(PREFIX + key) : mem[key];
      if (raw == null) return undefined;
      return JSON.parse(raw);
    } catch (e) { return undefined; }
  }

  function read(key, fallback) {
    var val = readStored(key);
    if (val === undefined) return fallback;
    // 形状校验：期望数组时只接受对象数组，期望对象（fallback=null）时只接受普通对象，防止损坏数据让页面崩溃
    if (Array.isArray(fallback)) {
      if (!Array.isArray(val)) return fallback;
      return val.filter(function (x) { return x && typeof x === 'object' && !Array.isArray(x); });
    }
    if (fallback === null) {
      return (val && typeof val === 'object' && !Array.isArray(val)) ? val : fallback;
    }
    return val;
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
      var v = readStored(KEYS[k]);
      if (v !== undefined && v !== null) out.data[KEYS[k]] = v;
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