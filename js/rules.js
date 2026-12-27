/* KinkXKnow 偏好清单规则引擎：档位继承、底线折叠、预设切换、分享码、双人四象限对比 */
(function (root) {
  'use strict';

  var ARCH_KEYS = ['Submissive', 'Brat', 'Little', 'Pet', 'Rope Bunny', 'Dominant', 'Nurturer', 'Master', 'Rigger', 'Caretaker', 'Disciplinarian'];
  var PRESET_KEYS = ['quick', 'classic', 'deep'];
  var GROUP_PRIORITY = { unanswered: 0, skip: 1, match: 2, negotiate: 3, conflict: 4 };
  var GROUP_ORDER = ['conflict', 'negotiate', 'match', 'skip', 'unanswered'];

  function cleanLevel(v) {
    v = Number(v);
    return (v >= 1 && v <= 5 && Math.floor(v) === v) ? v : 0;
  }

  function maxTierOf(data, preset) {
    var p = data.presets[preset] || data.presets.classic;
    return p.maxTier;
  }

  function defaultEnabledCats(data, preset) {
    var maxTier = maxTierOf(data, preset === 'custom' ? 'deep' : preset);
    return data.categories.filter(function (c) {
      return c.items.some(function (i) { return i.tier <= maxTier; });
    }).map(function (c) { return c.id; });
  }

  function normalizePrefs(data, raw) {
    raw = (raw && typeof raw === 'object') ? raw : {};
    var preset = ['quick', 'classic', 'deep', 'custom'].indexOf(raw.preset) >= 0 ? raw.preset : 'classic';
    var enabled = Array.isArray(raw.enabledCats)
      ? raw.enabledCats.filter(function (id) { return !!data.categoryById[id]; })
      : null;
    if (!enabled || !enabled.length) {
      enabled = defaultEnabledCats(data, preset === 'custom' ? 'classic' : preset);
      if (preset === 'custom') preset = 'classic';
    }
    var prefs = {
      schema: 1,
      preset: preset,
      enabledCats: enabled,
      role: (raw.role === 'S' || raw.role === 'M' || raw.role === 'switch') ? raw.role : '',
      nickname: typeof raw.nickname === 'string' ? raw.nickname.slice(0, 40) : '',
      answers: {},
      cat: {},
      memo: { safeword: '', limits: '', aftercare: '' },
      archetype: (typeof raw.archetype === 'string' && ARCH_KEYS.indexOf(raw.archetype) >= 0) ? raw.archetype : '',
      updatedAt: typeof raw.updatedAt === 'number' ? raw.updatedAt : 0
    };
    if (raw.answers && typeof raw.answers === 'object') {
      Object.keys(raw.answers).forEach(function (id) {
        var item = data.itemById[id];
        if (!item) return;
        var two = data.categoryById[item.catId].fields.length === 2;
        var v = raw.answers[id];
        if (two) {
          if (!Array.isArray(v) || v.length !== 2) return;
          var a = cleanLevel(v[0]);
          var b = cleanLevel(v[1]);
          if (a || b) prefs.answers[id] = [a, b];
        } else {
          var x = cleanLevel(v);
          if (x) prefs.answers[id] = x;
        }
      });
    }
    if (raw.cat && typeof raw.cat === 'object') {
      Object.keys(raw.cat).forEach(function (cid) {
        if (!data.categoryById[cid]) return;
        var v = cleanLevel(raw.cat[cid]);
        if (v) prefs.cat[cid] = v;
      });
    }
    if (raw.memo && typeof raw.memo === 'object') {
      ['safeword', 'limits', 'aftercare'].forEach(function (k) {
        if (typeof raw.memo[k] === 'string') prefs.memo[k] = raw.memo[k].slice(0, 240);
      });
    }
    return prefs;
  }

  function isEnabled(prefs, item) {
    return prefs.enabledCats.indexOf(item.catId) >= 0;
  }

  // 档位过滤：quick/classic 只显示对应 tier 以内的条目，custom 显示所选分类全部条目
  function itemInPreset(data, prefs, item) {
    if (!prefs || prefs.preset === 'custom') return true;
    var p = data.presets[prefs.preset] || data.presets.classic;
    return item.tier <= p.maxTier;
  }

  function enabledItems(data, prefs) {
    return data.items.filter(function (item) { return isEnabled(prefs, item) && itemInPreset(data, prefs, item); });
  }

  function hasExplicit(prefs, item) {
    var a = prefs.answers[item.id];
    if (a === undefined) return false;
    if (Array.isArray(a)) return (cleanLevel(a[0]) || cleanLevel(a[1])) > 0;
    return cleanLevel(a) > 0;
  }

  function rawField(prefs, item, idx) {
    var a = prefs.answers[item.id];
    if (a === undefined) return 0;
    if (Array.isArray(a)) return cleanLevel(a[idx]);
    return idx === 0 ? cleanLevel(a) : 0;
  }

  function effectiveField(prefs, item, idx) {
    var r = rawField(prefs, item, idx);
    if (r) return r;
    var c = prefs.cat[item.catId];
    return c ? cleanLevel(c) : 0;
  }

  function effectiveFields(data, prefs, item) {
    var n = data.categoryById[item.catId].fields.length === 2 ? 2 : 1;
    var out = [];
    for (var i = 0; i < n; i++) out.push(effectiveField(prefs, item, i));
    return out;
  }

  function isItemFolded(prefs, item) {
    return prefs.cat[item.catId] === 1 && !hasExplicit(prefs, item);
  }

  function setItemField(data, prefs, item, fieldIdx, level) {
    level = cleanLevel(level);
    var two = data.categoryById[item.catId].fields.length === 2;
    if (!two) {
      if (level) prefs.answers[item.id] = level; else delete prefs.answers[item.id];
      return;
    }
    var cur = prefs.answers[item.id];
    var arr = Array.isArray(cur) ? cur.slice(0, 2) : [0, 0];
    arr[fieldIdx] = level;
    if (arr[0] || arr[1]) prefs.answers[item.id] = arr; else delete prefs.answers[item.id];
  }

  function setCategoryBaseline(prefs, catId, level) {
    level = cleanLevel(level);
    if (level) prefs.cat[catId] = level; else delete prefs.cat[catId];
  }

  function applyPreset(data, prefs, preset) {
    if (PRESET_KEYS.indexOf(preset) < 0) return prefs;
    prefs.preset = preset;
    prefs.enabledCats = defaultEnabledCats(data, preset);
    return prefs;
  }

  function setCategoryEnabled(data, prefs, catId, on) {
    if (!data.categoryById[catId]) return prefs;
    var set = prefs.enabledCats.slice();
    var i = set.indexOf(catId);
    if (on && i < 0) set.push(catId);
    if (!on && i >= 0) set.splice(i, 1);
    prefs.enabledCats = data.categories.map(function (c) { return c.id; }).filter(function (id) { return set.indexOf(id) >= 0; });
    if (!prefs.enabledCats.length) prefs.enabledCats = [catId];
    prefs.preset = 'custom';
    return prefs;
  }

  function recommendedCats(data, arch) {
    return data.categories.filter(function (c) { return c.arch.indexOf(arch) >= 0; }).map(function (c) { return c.id; });
  }

  function countStats(data, prefs) {
    var items = enabledItems(data, prefs);
    var total = items.length, answered = 0, limits = 0, favorites = 0, likes = 0, maybes = 0;
    items.forEach(function (item) {
      var f = effectiveFields(data, prefs, item);
      var any = false, lim = false, fav = false, like = false, may = false;
      f.forEach(function (v) {
        if (v) any = true;
        if (v === 1) lim = true;
        if (v === 5) fav = true;
        if (v === 4) like = true;
        if (v === 2) may = true;
      });
      if (any) answered++;
      if (lim) limits++;
      if (fav) favorites++;
      if (like) likes++;
      if (may) maybes++;
    });
    return { total: total, answered: answered, limits: limits, favorites: favorites, likes: likes, maybes: maybes };
  }

  function classifyPair(x, y) {
    if (x === 0 || y === 0) return 'unanswered';
    if (x === 1 && y === 1) return 'skip';
    if (x === 1 || y === 1) {
      var other = x === 1 ? y : x;
      return other >= 4 ? 'conflict' : 'skip';
    }
    if (x >= 4 && y >= 4) return 'match';
    if (x >= 4 || y >= 4) return 'negotiate';
    return (x === 2 || y === 2) ? 'negotiate' : 'skip';
  }

  function compareProfiles(data, prefsARaw, prefsBRaw) {
    var prefsA = normalizePrefs(data, prefsARaw);
    var prefsB = normalizePrefs(data, prefsBRaw);
    var counts = { conflict: 0, negotiate: 0, match: 0, skip: 0, unanswered: 0 };
    var entries = [];
    data.categories.forEach(function (cat) {
      var enA = prefsA.enabledCats.indexOf(cat.id) >= 0;
      var enB = prefsB.enabledCats.indexOf(cat.id) >= 0;
      if (!enA && !enB) return;
      cat.items.forEach(function (item) {
        var actA = enA && itemInPreset(data, prefsA, item);
        var actB = enB && itemInPreset(data, prefsB, item);
        if (!actA && !actB) return;
        var zero = cat.fields.length === 2 ? [0, 0] : [0];
        var af = actA ? effectiveFields(data, prefsA, item) : zero;
        var bf = actB ? effectiveFields(data, prefsB, item) : zero;
        var pairs = [];
        if (cat.fields.length === 2) {
          pairs.push({
            aField: cat.fields[0], bField: cat.fields[1],
            a: af[0], b: bf[1], result: classifyPair(af[0], bf[1])
          });
          pairs.push({
            aField: cat.fields[1], bField: cat.fields[0],
            a: af[1], b: bf[0], result: classifyPair(af[1], bf[0])
          });
        } else {
          pairs.push({ aField: null, bField: null, a: af[0], b: bf[0], result: classifyPair(af[0], bf[0]) });
        }
        var answeredPairs = pairs.filter(function (p) { return p.result !== 'unanswered'; });
        if (!answeredPairs.length) {
          counts.unanswered++;
          entries.push({ item: item, catId: cat.id, group: 'unanswered', pairs: pairs });
          return;
        }
        var group = 'unanswered';
        answeredPairs.forEach(function (p) {
          if (GROUP_PRIORITY[p.result] > GROUP_PRIORITY[group]) group = p.result;
        });
        counts[group]++;
        entries.push({ item: item, catId: cat.id, group: group, pairs: pairs });
      });
    });
    var groups = { conflict: [], negotiate: [], match: [], skip: [], unanswered: [] };
    entries.forEach(function (e) { groups[e.group].push(e); });
    var comparable = counts.conflict + counts.negotiate + counts.match;
    return {
      counts: counts,
      groups: groups,
      entries: entries,
      matchRate: comparable ? Math.round((counts.match / comparable) * 100) : 0,
      archetypes: { a: prefsA.archetype || '', b: prefsB.archetype || '' },
      names: { a: prefsA.nickname || '', b: prefsB.nickname || '' },
      roles: { a: prefsA.role || '', b: prefsB.role || '' }
    };
  }

  function encodePrefs(data, prefsRaw, opts) {
    opts = opts || {};
    var prefs = normalizePrefs(data, prefsRaw);
    var payload = { v: 1, k: 'p', r: prefs.role || '', p: prefs.preset, e: prefs.enabledCats.slice(), a: {}, c: {} };
    Object.keys(prefs.answers).forEach(function (id) {
      if (!data.itemById[id]) return;
      var v = prefs.answers[id];
      payload.a[id] = Array.isArray(v) ? [v[0] || 0, v[1] || 0] : v;
    });
    Object.keys(prefs.cat).forEach(function (cid) { payload.c[cid] = prefs.cat[cid]; });
    if (opts.includeMemo && prefs.memo && (prefs.memo.safeword || prefs.memo.limits || prefs.memo.aftercare)) {
      payload.m = { safeword: prefs.memo.safeword, limits: prefs.memo.limits, aftercare: prefs.memo.aftercare };
    }
    if (opts.includeArchetype && prefs.archetype) payload.t = prefs.archetype;
    if (opts.includeNickname && prefs.nickname) payload.n = prefs.nickname;
    return root.KXXCodec.encode(payload);
  }

  function decodePrefs(data, input) {
    var p = root.KXXCodec.decode(input);
    if (p.v !== 1 || p.k !== 'p') throw new Error('CODE_KIND');
    var raw = {
      preset: ['quick', 'classic', 'deep', 'custom'].indexOf(p.p) >= 0 ? p.p : 'classic',
      role: p.r,
      answers: p.a,
      cat: p.c
    };
    if (Array.isArray(p.e)) {
      var list = p.e.filter(function (id) { return !!data.categoryById[id]; });
      if (list.length) raw.enabledCats = list;
    }
    if (typeof p.n === 'string') raw.nickname = p.n;
    if (p.m && typeof p.m === 'object') raw.memo = p.m;
    if (typeof p.t === 'string' && ARCH_KEYS.indexOf(p.t) >= 0) raw.archetype = p.t;
    return normalizePrefs(data, raw);
  }

  // 原型搭配提示（用于对比页/历史页展示）
  var ARCH_META = {
    Submissive: { zh: '臣服者', en: 'Submissive', match: ['Dominant', 'Master', 'Disciplinarian'] },
    Brat: { zh: '叛逆型', en: 'Brat', match: ['Disciplinarian', 'Dominant'] },
    Little: { zh: '幼态型', en: 'Little', match: ['Caretaker', 'Nurturer'] },
    Pet: { zh: '宠物型', en: 'Pet', match: ['Master', 'Dominant', 'Caretaker'] },
    'Rope Bunny': { zh: '绳缚爱好者', en: 'Rope Bunny', match: ['Rigger'] },
    Dominant: { zh: '支配者', en: 'Dominant', match: ['Submissive', 'Brat'] },
    Nurturer: { zh: '滋养者', en: 'Nurturer', match: ['Little', 'Pet'] },
    Master: { zh: '主人', en: 'Master', match: ['Submissive', 'Pet'] },
    Rigger: { zh: '绳师', en: 'Rigger', match: ['Rope Bunny'] },
    Caretaker: { zh: '照顾者', en: 'Caretaker', match: ['Little', 'Pet'] },
    Disciplinarian: { zh: '管教者', en: 'Disciplinarian', match: ['Brat', 'Submissive'] }
  };

  function archetypeCompatibility(a, b) {
    if (!a || !b || !ARCH_META[a] || !ARCH_META[b]) return null;
    if (a === b) return 'same';
    if (ARCH_META[a].match.indexOf(b) >= 0 || ARCH_META[b].match.indexOf(a) >= 0) return 'match';
    return 'other';
  }

  root.KXXRules = {
    ARCH_KEYS: ARCH_KEYS,
    PRESET_KEYS: PRESET_KEYS,
    GROUP_ORDER: GROUP_ORDER,
    GROUP_PRIORITY: GROUP_PRIORITY,
    ARCH_META: ARCH_META,
    cleanLevel: cleanLevel,
    defaultEnabledCats: defaultEnabledCats,
    normalizePrefs: normalizePrefs,
    isEnabled: isEnabled,
    itemInPreset: itemInPreset,
    enabledItems: enabledItems,
    hasExplicit: hasExplicit,
    rawField: rawField,
    effectiveField: effectiveField,
    effectiveFields: effectiveFields,
    isItemFolded: isItemFolded,
    setItemField: setItemField,
    setCategoryBaseline: setCategoryBaseline,
    applyPreset: applyPreset,
    setCategoryEnabled: setCategoryEnabled,
    recommendedCats: recommendedCats,
    countStats: countStats,
    classifyPair: classifyPair,
    compareProfiles: compareProfiles,
    encodePrefs: encodePrefs,
    decodePrefs: decodePrefs,
    archetypeCompatibility: archetypeCompatibility
  };
})(typeof window !== 'undefined' ? window : globalThis);