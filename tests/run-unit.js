/* KinkXKnow 单元测试：node tests/run-unit.js
 * 覆盖：题库数据完整性、深度题权重、原版 24 题回归、分享码编解码与隐私、偏好规则、双人对比四象限与交叉配对
 */
'use strict';
const assert = require('assert');
const path = require('path');
const ROOT = path.resolve(__dirname, '..');

let passed = 0;
function ok(name, fn) {
  try {
    fn();
    passed++;
    console.log('  ok  ' + name);
  } catch (e) {
    console.error('  FAIL ' + name);
    console.error('       ' + (e && e.stack ? e.stack.split('\n').slice(0, 4).join('\n       ') : e));
    process.exitCode = 1;
  }
}

// ---------- 加载环境 ----------
global.window = globalThis;
global.document = { getElementById: function () { return null; }, querySelectorAll: function () { return []; }, addEventListener: function () {} };
global.KXX = { getLang: () => 'zh', ui: { zh: {}, en: {} }, t: k => k, tf: k => k };

const data = require(path.join(ROOT, 'data', 'kinks-data.js'));
require(path.join(ROOT, 'js', 'store.js'));
require(path.join(ROOT, 'js', 'codec.js'));
require(path.join(ROOT, 'js', 'rules.js'));
require(path.join(ROOT, 'js', 'quiz-data.js'));
require(path.join(ROOT, 'script.js'));

const S = global.KXXStore;
const C = global.KXXCodec;
const R = global.KXXRules;
const D = global.KXX_DEEP_QUESTIONS;
const se = global.styleExplorer;

console.log('\n[1] 题库数据');

ok('分类 41 个、条目 839 条', () => {
  assert.strictEqual(data.categories.length, 41);
  assert.strictEqual(data.items.length, 839);
});

ok('条目 id 唯一且与 itemById 一致', () => {
  const seen = new Set();
  data.items.forEach(it => { assert(!seen.has(it.id), '重复 id: ' + it.id); seen.add(it.id); assert.strictEqual(data.itemById[it.id], it); });
  assert.strictEqual(Object.keys(data.itemById).length, 839);
});

ok('分类 id 唯一、分类条目数与 items 匹配', () => {
  const cids = new Set();
  let total = 0;
  data.categories.forEach(c => {
    assert(!cids.has(c.id), '重复分类: ' + c.id);
    cids.add(c.id);
    total += c.items.length;
    assert.strictEqual(c.items.length, data.items.filter(i => i.catId === c.id).length, c.id + ' 条目数不一致');
    c.items.forEach(i => assert.strictEqual(i.catId, c.id));
  });
  assert.strictEqual(total, 839);
  assert.strictEqual(data.categoryById.body.id, 'body');
});

ok('每条目双语名称/说明非空，强度与层级合法', () => {
  const tiers = { 1: 0, 2: 0, 3: 0 };
  data.items.forEach(it => {
    assert(it.name && it.name.zh && it.name.zh.trim() && it.name.en && it.name.en.trim(), '名称为空: ' + it.id);
    assert(it.desc && it.desc.zh && it.desc.zh.trim() && it.desc.en && it.desc.en.trim(), '说明为空: ' + it.id);
    assert(['m', 'd', 'h', 'x'].includes(it.intensity), '强度非法: ' + it.id);
    assert([1, 2, 3].includes(it.tier), 'tier 非法: ' + it.id);
    tiers[it.tier]++;
    const c = data.categoryById[it.catId];
    assert(Array.isArray(c.fields) && (c.fields.length === 0 || c.fields.length === 2), 'fields 非法: ' + c.id);
    if (c.fields.length === 2) {
      c.fields.forEach(f => assert(f.zh && f.en, '字段缺少翻译: ' + c.id));
    }
    assert(c.name.zh && c.name.en && c.desc.zh && c.desc.en, '分类缺翻译: ' + c.id);
  });
  assert.deepStrictEqual(tiers, { 1: 114, 2: 389, 3: 336 });
  assert.strictEqual(tiers[1] + tiers[2] + tiers[3], 839);
});

ok('六档定义与预设完整', () => {
  assert.deepStrictEqual(data.levels.map(l => l.v), [5, 4, 3, 2, 1, 0]);
  data.levels.forEach(l => { assert(l.zh && l.en && /^#[0-9A-Fa-f]{6}$/.test(l.color)); });
  ['quick', 'classic', 'deep'].forEach(k => { assert(data.presets[k] && data.presets[k].zh && data.presets[k].en); });
  assert.strictEqual(data.presets.quick.maxTier, 1);
  assert.strictEqual(data.presets.classic.maxTier, 2);
  assert.strictEqual(data.presets.deep.maxTier, 3);
});

ok('带安全提示的分类含双语 safety', () => {
  const withSafety = data.categories.filter(c => c.safety);
  assert(withSafety.length >= 8, '安全提示分类太少: ' + withSafety.length);
  withSafety.forEach(c => assert(c.safety.zh && c.safety.en));
});

ok('扩充条目：英文无中文残留，新分类与极端分类合并完整', () => {
  const cjk = /[\u4e00-\u9fff]/;
  data.categories.forEach(c => {
    assert(!cjk.test(c.name.en) && !cjk.test(c.desc.en), '分类英文含中文: ' + c.id);
    if (c.safety) assert(!cjk.test(c.safety.en), 'safety 英文含中文: ' + c.id);
    c.items.forEach(it => { assert(!cjk.test(it.name.en) && !cjk.test(it.desc.en), '条目英文含中文: ' + it.id); });
  });
  ['gender', 'fantasy', 'vore', 'waste'].forEach(id => {
    const c = data.categoryById[id];
    assert(c, '缺新分类 ' + id);
    assert(c.items.length >= 11, id + ' 条目过少');
  });
  ['titles', 'service', 'games', 'poses', 'places', 'positions'].forEach(id => {
    const c = data.categoryById[id];
    assert(c, '缺归档新分类 ' + id);
    assert(c.items.length >= 15, id + ' 条目过少');
  });
  ['fantasy', 'vore', 'waste', 'edge'].forEach(id => {
    const c = data.categoryById[id];
    assert(c.safety && c.safety.zh && c.safety.en, id + ' 缺 safety');
  });
  // 极端/折磨合并且 torture 不再单独成类
  assert(!data.categoryById.torture, 'torture 应并入 edge');
  assert.strictEqual(data.categoryById.edge.items.length, 39);
  assert.strictEqual(data.itemById['edge.castration'].tier, 3);
  assert.strictEqual(data.itemById['edge.nose_hook'].tier, 3);
  assert.strictEqual(data.categoryById.edge.name.zh, '极限与极端玩法');
  assert.strictEqual(data.categoryById.fantasy.items.length, 28);
  assert.strictEqual(data.itemById['bondage.ebi'].tier, 3);
  assert.strictEqual(data.itemById['body.circumcised'].tier, 2);
  assert.strictEqual(data.itemById['vanilla.condom'].tier, 1);
  assert.strictEqual(data.itemById['titles.pet_names'].tier, 1);
  assert.strictEqual(data.itemById['games.dice'].tier, 1);
});

ok('跨分类去重：条目名称无重复，旧 id 兼容映射完整', () => {
  const zh = new Map(), en = new Map();
  data.items.forEach(it => {
    const zk = it.name.zh.trim();
    assert(!zh.has(zk), '中文名重复: ' + zk + ' @ ' + zh.get(zk) + ' / ' + it.id);
    zh.set(zk, it.id);
    const ek = it.name.en.trim().toLowerCase();
    assert(!en.has(ek), '英文名重复: ' + ek + ' @ ' + en.get(ek) + ' / ' + it.id);
    en.set(ek, it.id);
  });
  const removed = ['body.tattoo', 'pain.tattoo', 'body.piercing', 'vanilla.squirting', 'digital.remote_toy', 'humiliation.object', 'language.negotiate', 'language.debrief', 'language.count', 'roles.teacher'];
  removed.forEach(id => assert(!data.itemById[id], '应已移除重复条目: ' + id));
  assert.strictEqual(data.itemById['praise.eye'].name.zh, '眼神接触');
  const aliases = R.LEGACY_ITEM_ALIASES;
  removed.forEach(id => {
    assert(aliases[id], '缺少旧 id 映射: ' + id);
    assert(data.itemById[aliases[id].to], '映射目标不存在: ' + aliases[id].to);
  });
  // 单项 → 双字段：映射到「对方 / 接受」侧
  const a = R.normalizePrefs(data, { preset: 'deep', answers: { 'body.piercing': 4 } });
  assert.deepStrictEqual(a.answers['bodyart.piercing'], [0, 4]);
  // 双字段互换
  const b = R.normalizePrefs(data, { preset: 'deep', answers: { 'pain.tattoo': [2, 5] } });
  assert.deepStrictEqual(b.answers['bodyart.tattoo'], [5, 2]);
  // 双字段 → 单字段取较大值
  const c = R.normalizePrefs(data, { preset: 'deep', answers: { 'roles.teacher': [2, 5] } });
  assert.strictEqual(c.answers['roleplay.teacher'], 5);
  // 显式新 id 优先于旧 id
  const d = R.normalizePrefs(data, { preset: 'deep', answers: { 'bodyart.tattoo': [3, 2], 'pain.tattoo': [2, 5] } });
  assert.deepStrictEqual(d.answers['bodyart.tattoo'], [3, 2]);
  // 同序复制
  const e = R.normalizePrefs(data, { preset: 'deep', answers: { 'language.count': [4, 1], 'humiliation.object': [1, 4] } });
  assert.deepStrictEqual(e.answers['impact.counting'], [4, 1]);
  assert.deepStrictEqual(e.answers['dominance.objectify'], [1, 4]);
});

console.log('\n[2] 深度题与原型测评');

ok('深度题 48 道，id d01..d48，双语齐全', () => {
  assert.strictEqual(D.length, 48);
  D.forEach((q, i) => {
    assert.strictEqual(q.id, 'd' + String(i + 1).padStart(2, '0'));
    assert(q.group && q.group.zh && q.group.en);
    assert(q.text && q.text.zh && q.text.en);
  });
});

ok('深度题权重：原型合法、权重为 ±1/±2、每个原型至少覆盖 3 题', () => {
  const cov = {}; R.ARCH_KEYS.forEach(a => cov[a] = 0);
  D.forEach(q => {
    assert(q.weights && Object.keys(q.weights).length >= 1, q.id + ' 缺权重');
    Object.entries(q.weights).forEach(([k, w]) => {
      assert(R.ARCH_KEYS.includes(k), q.id + ' 未知原型 ' + k);
      assert([-2, -1, 1, 2].includes(w), q.id + ' 权重非法 ' + w);
      cov[k]++;
    });
  });
  R.ARCH_KEYS.forEach(a => assert(cov[a] >= 3, a + ' 覆盖不足: ' + cov[a]));
});

ok('经典 24 题保持原版 id 顺序，深度模式共 72 题', () => {
  const ids = se.classicQuestions.map(q => q.id);
  assert.deepStrictEqual(ids, ['safeword', 'vulnerability', 'checkin', 'public_ack', 'aftercare', 'contract', 'feedback', 'dynamic_type', 'autonomy', 'tasking', 'humiliation', 'collaring', 'findom', 'ownership', 'impact', 'bondage', 'sensory_deprivation', 'medical', 'temp_play', 'knife', 'breath', 'scat_uro', 'blood', 'pain_tolerance']);
  assert.strictEqual(se.traitWeights.Submissive.safeword, 1);
  assert.strictEqual(se.traitWeights.Disciplinarian.feedback, 2);
  assert.strictEqual(se.deepQuestions.length, 48);
  // 切换到深度模式
  se.mode = 'deep'; se.applyModeQuestions();
  assert.strictEqual(se.questions.length, 72);
  se.mode = 'classic'; se.applyModeQuestions();
  assert.strictEqual(se.questions.length, 24);
});

ok('经典模式算分与原版公式逐项一致', () => {
  se.mode = 'classic'; se.applyModeQuestions();
  const answers = { safeword: 10, vulnerability: 8, checkin: 9, aftercare: 7, contract: 6, feedback: 5, dynamic_type: 4, autonomy: 2, tasking: 3, humiliation: 1, collaring: 8, ownership: 6, impact: 4, bondage: 7, sensory_deprivation: 5, medical: 2, temp_play: 3, knife: 1, breath: 0, public_ack: 9, findom: 2 };
  se.answers = answers;
  const got = se.calculateScores();
  // 独立复算原版公式
  const expected = {};
  Object.keys(se.traitWeights).forEach(style => {
    let pts = 0, tot = 0;
    Object.entries(se.traitWeights[style]).forEach(([qid, w]) => { pts += (answers[qid] || 0) * w; tot += Math.abs(w) * 10; });
    expected[style] = tot > 0 ? (pts / tot) * 100 : 0;
  });
  Object.keys(expected).forEach(k => assert(Math.abs(got[k] - expected[k]) < 1e-9, k + ': ' + got[k] + ' vs ' + expected[k]));
  assert.strictEqual(Object.keys(got).length, 11);
});

ok('深度模式 72 题作答分数在 [-100,100] 且非全 0', () => {
  se.mode = 'deep'; se.applyModeQuestions();
  const answers = {};
  se.questions.forEach((q, i) => { answers[q.id] = (i % 7 === 0) ? 0 : 3 + (i % 8); });
  se.answers = answers;
  const got = se.calculateScores();
  Object.keys(got).forEach(k => {
    assert(got[k] >= -100 && got[k] <= 100, k + ' 越界: ' + got[k]);
  });
  assert(Object.values(got).some(v => Math.abs(v) > 0.01));
  se.mode = 'classic'; se.answers = {};
});

console.log('\n[3] 分享码编解码');

ok('encode/decode 往返一致且只含 URL 安全字符', () => {
  const payload = { v: 1, k: 'p', a: { 'bondage.rope': [5, 0] }, c: {}, e: ['bondage'] };
  const code = C.encode(payload);
  assert(code.startsWith('KXX1:'));
  assert(/^KXX1:[A-Za-z0-9\-_]+$/.test(code), '非法字符');
  const back = C.decode(code);
  assert.deepStrictEqual(back, payload);
});

ok('extractCode 能从整段 URL / 文本截取分享码', () => {
  const code = C.encode({ v: 1, k: 'p', a: {} });
  const fromUrl = C.extractCode('https://x.y/kinklist.html#k=' + code);
  assert.strictEqual(fromUrl, code);
  const fromText = C.extractCode('给你 ' + code + ' 请查收');
  assert.strictEqual(fromText, code);
  assert.strictEqual(C.extractCode('没有码'), '');
});

ok('损坏/篡改/空输入报错', () => {
  assert.throws(() => C.decode(''));
  assert.throws(() => C.decode('HELLO'));
  assert.throws(() => C.decode('KXX1:@@@'));
  const code = C.encode({ v: 1, k: 'p', a: { 'bondage.rope': 5 } });
  assert.throws(() => C.decode(code.slice(0, 24)));
  const mid = code.slice(0, 30) + (code[30] === 'A' ? 'B' : 'A') + code.slice(31);
  assert.throws(() => C.decode(mid));
  assert.throws(() => C.decode('KXX1:AAAA'));
});

console.log('\n[4] 偏好规则引擎');

ok('归一化：丢弃非法档位、双字段数组校验、默认值', () => {
  const p = R.normalizePrefs(data, null);
  assert.strictEqual(p.schema, 1);
  assert.strictEqual(p.preset, 'classic');
  assert(p.enabledCats.length > 0);
  const two = data.items.find(i => data.categoryById[i.catId].fields.length === 2);
  const raw = { answers: { [two.id]: [9, 3], badid: 5 }, cat: { body: 4, nope: 5 }, memo: { safeword: 'x'.repeat(300) } };
  raw.answers[two.id] = [9, 3]; // 9 非法 → 0，保留 [0, 3]
  const p2 = R.normalizePrefs(data, raw);
  assert.deepStrictEqual(p2.answers[two.id], [0, 3]);
  assert.strictEqual(p2.cat.body, 4);
  assert.strictEqual(p2.cat.nope, undefined);
  assert.strictEqual(p2.memo.safeword.length, 240);
  assert.strictEqual(p2.answers.badid, undefined);
});

ok('整类态度基线继承 + 显式覆盖', () => {
  const p = R.normalizePrefs(data, { preset: 'deep' });
  const item = data.categoryById.body.items[0];
  const item2 = data.categoryById.body.items[1];
  R.setItemField(data, p, item, 0, 5);
  R.setCategoryBaseline(p, 'body', 3);
  assert.deepStrictEqual(R.effectiveFields(data, p, item), [5]);
  assert.deepStrictEqual(R.effectiveFields(data, p, item2), [3]);
  R.setCategoryBaseline(p, 'body', 0);
  assert.deepStrictEqual(R.effectiveFields(data, p, item2), [0]);
});

ok('整类底线折叠：未显式条目折叠，显式条目仍显示', () => {
  const p = R.normalizePrefs(data, { preset: 'deep' });
  const cat = data.categoryById.bondage;
  const a = cat.items[0], b = cat.items[1];
  assert.strictEqual(cat.fields.length, 2);
  R.setCategoryBaseline(p, 'bondage', 1);
  assert.strictEqual(R.isItemFolded(p, a), true);
  assert.deepStrictEqual(R.effectiveFields(data, p, a), [1, 1]);
  R.setItemField(data, p, b, 0, 4);
  assert.strictEqual(R.isItemFolded(p, b), false);
  assert.deepStrictEqual(R.effectiveFields(data, p, b), [4, 1]);
  // 取消显式后回到折叠
  R.setItemField(data, p, b, 0, 0);
  assert.strictEqual(R.isItemFolded(p, b), true);
  // 基线改为非 1 后不再折叠
  R.setCategoryBaseline(p, 'bondage', 4);
  assert.strictEqual(R.isItemFolded(p, a), false);
});

ok('三档预设：精简 114 / 经典 503 / 完整 839', () => {
  ['quick', 'classic', 'deep'].forEach((preset, idx) => {
    const p = R.normalizePrefs(data, { preset });
    const st = R.countStats(data, p);
    assert.strictEqual(st.total, [114, 503, 839][idx], preset + '=' + st.total);
  });
});

ok('自定义分类：启停切换并保持非空', () => {
  const p = R.normalizePrefs(data, { preset: 'deep' });
  R.setCategoryEnabled(data, p, 'bondage', false);
  assert.strictEqual(p.preset, 'custom');
  assert(!p.enabledCats.includes('bondage'));
  R.setCategoryEnabled(data, p, 'bondage', true);
  assert(p.enabledCats.includes('bondage'));
  assert.strictEqual(p.enabledCats.length, 41);
  // 顺序始终按 data.categories
  const order = data.categories.map(c => c.id).filter(id => p.enabledCats.includes(id));
  assert.deepStrictEqual(p.enabledCats, order);
});

ok('每个原型都有推荐分类，且推荐分类都合法', () => {
  R.ARCH_KEYS.forEach(a => {
    const rec = R.recommendedCats(data, a);
    assert(rec.length >= 3, a + ' 推荐不足');
    rec.forEach(id => assert(data.categoryById[id]));
  });
});

ok('countStats 正确统计底线/最爱', () => {
  const p = R.normalizePrefs(data, { preset: 'deep' });
  const a = data.categoryById.vanilla.items[0];
  R.setItemField(data, p, a, 0, 5);
  const b = data.categoryById.body.items[0];
  R.setItemField(data, p, b, 0, 1);
  const st = R.countStats(data, p);
  assert.strictEqual(st.total, 839);
  assert.strictEqual(st.favorites, 1);
  assert.strictEqual(st.limits, 1);
  assert(st.answered >= 1);
});

console.log('\n[5] 双人对比四象限');

ok('classifyPair 真值表', () => {
  const cases = [
    [0, 5, 'unanswered'], [5, 0, 'unanswered'], [0, 0, 'unanswered'],
    [1, 1, 'skip'], [5, 1, 'conflict'], [1, 4, 'conflict'], [4, 1, 'conflict'],
    [1, 2, 'skip'], [1, 3, 'skip'], [2, 1, 'skip'],
    [4, 4, 'match'], [5, 5, 'match'], [4, 5, 'match'],
    [5, 3, 'negotiate'], [3, 4, 'negotiate'], [3, 2, 'negotiate'], [2, 2, 'negotiate'],
    [3, 3, 'skip']
  ];
  cases.forEach(([x, y, exp]) => assert.strictEqual(R.classifyPair(x, y), exp, `(${x},${y}) 期望 ${exp}`));
});

function basePrefs() {
  return R.normalizePrefs(data, { preset: 'deep' });
}

ok('单字段：冲突 / 契合 / 协商 / 跳过 / 未填 分组正确', () => {
  const singles = data.items.filter(i => data.categoryById[i.catId].fields.length !== 2).slice(0, 5);
  const A = basePrefs(), B = basePrefs();
  R.setItemField(data, A, singles[0], 0, 5); R.setItemField(data, B, singles[0], 0, 1); // conflict
  R.setItemField(data, A, singles[1], 0, 5); R.setItemField(data, B, singles[1], 0, 5); // match
  R.setItemField(data, A, singles[2], 0, 5); R.setItemField(data, B, singles[2], 0, 2); // negotiate
  R.setItemField(data, A, singles[3], 0, 1); R.setItemField(data, B, singles[3], 0, 1); // skip
  // singles[4] 双方未填 → unanswered
  const r = R.compareProfiles(data, A, B);
  const groupOf = id => r.entries.find(e => e.item.id === id).group;
  assert.strictEqual(groupOf(singles[0].id), 'conflict');
  assert.strictEqual(groupOf(singles[1].id), 'match');
  assert.strictEqual(groupOf(singles[2].id), 'negotiate');
  assert.strictEqual(groupOf(singles[3].id), 'skip');
  assert.strictEqual(groupOf(singles[4].id), 'unanswered');
  assert.strictEqual(r.counts.conflict, 1);
  assert.strictEqual(r.counts.match, 1);
  assert.strictEqual(r.counts.negotiate, 1);
  assert.strictEqual(r.counts.skip, 1);
  assert.strictEqual(r.counts.unanswered, 839 - 4);
  assert.strictEqual(r.matchRate, 33); // 1 / (1+1+1)
});

ok('双字段交叉配对：A 给予5/接受1 与 B 给予5/接受1 → 红线冲突（非匹配）', () => {
  const two = data.items.find(i => data.categoryById[i.catId].fields.length === 2);
  const A = basePrefs(), B = basePrefs();
  R.setItemField(data, A, two, 0, 5); R.setItemField(data, A, two, 1, 1);
  R.setItemField(data, B, two, 0, 5); R.setItemField(data, B, two, 1, 1);
  const r = R.compareProfiles(data, A, B);
  const e = r.entries.find(x => x.item.id === two.id);
  assert.strictEqual(e.group, 'conflict');
  assert.strictEqual(e.pairs.length, 2);
  assert.strictEqual(e.pairs[0].aField.zh, data.categoryById[two.catId].fields[0].zh);
  assert.strictEqual(e.pairs[0].bField.zh, data.categoryById[two.catId].fields[1].zh);
  assert.strictEqual(e.pairs[0].a, 5);
  assert.strictEqual(e.pairs[0].b, 1);
  assert.strictEqual(e.pairs[0].result, 'conflict');
  assert.strictEqual(e.pairs[1].result, 'conflict');
});

ok('双字段交叉配对：A 给予5/接受4 与 B 给予4/接受5 → 双向契合', () => {
  const two = data.items.find(i => data.categoryById[i.catId].fields.length === 2);
  const A = basePrefs(), B = basePrefs();
  R.setItemField(data, A, two, 0, 5); R.setItemField(data, A, two, 1, 4);
  R.setItemField(data, B, two, 0, 4); R.setItemField(data, B, two, 1, 5);
  const r = R.compareProfiles(data, A, B);
  const e = r.entries.find(x => x.item.id === two.id);
  assert.strictEqual(e.group, 'match');
});

ok('双字段取两组中最严重结果（conflict > negotiate > match）', () => {
  const two = data.items.find(i => data.categoryById[i.catId].fields.length === 2);
  const A = basePrefs(), B = basePrefs();
  R.setItemField(data, A, two, 0, 5); R.setItemField(data, A, two, 1, 2);
  R.setItemField(data, B, two, 0, 4); R.setItemField(data, B, two, 1, 1);
  // p0: A.f0=5 vs B.f1=1 → conflict；p1: A.f1=2 vs B.f0=4 → negotiate
  const r = R.compareProfiles(data, A, B);
  const e = r.entries.find(x => x.item.id === two.id);
  assert.strictEqual(e.pairs[0].result, 'conflict');
  assert.strictEqual(e.pairs[1].result, 'negotiate');
  assert.strictEqual(e.group, 'conflict');
});

ok('整类基线参与对比：A 类基线 5，B 单条 1 → 该条 conflict；B 未填条目计入未填', () => {
  const cat = data.categoryById.vanilla;
  const A = basePrefs(), B = basePrefs();
  R.setCategoryBaseline(A, 'vanilla', 5);
  R.setItemField(data, B, cat.items[0], 0, 1);
  const r = R.compareProfiles(data, A, B);
  const e0 = r.entries.find(x => x.item.id === cat.items[0].id);
  const e1 = r.entries.find(x => x.item.id === cat.items[1].id);
  assert.strictEqual(e0.group, 'conflict');
  assert.strictEqual(e1.group, 'unanswered');
});

ok('契合率排除未填，只按 match/(match+negotiate+conflict)', () => {
  const A = basePrefs(), B = basePrefs();
  const r0 = R.compareProfiles(data, A, B);
  assert.strictEqual(r0.counts.unanswered, 839);
  assert.strictEqual(r0.matchRate, 0);
  const singles = data.items.filter(i => data.categoryById[i.catId].fields.length !== 2);
  R.setItemField(data, A, singles[0], 0, 4); R.setItemField(data, B, singles[0], 0, 4); // match
  R.setItemField(data, A, singles[1], 0, 4); R.setItemField(data, B, singles[1], 0, 2); // negotiate
  R.setItemField(data, A, singles[2], 0, 4); R.setItemField(data, B, singles[2], 0, 1); // conflict
  R.setItemField(data, A, singles[3], 0, 4); // B 未填 → unanswered，不计入分母
  const r = R.compareProfiles(data, A, B);
  assert.strictEqual(r.matchRate, 33);
  assert.strictEqual(r.counts.unanswered, 839 - 3);
});

ok('分享码不泄露备注/昵称/原型，除非显式勾选', () => {
  const p = basePrefs();
  p.memo.safeword = 'RUBY-SECRET';
  p.memo.limits = 'NO-BLOOD';
  p.nickname = 'Alice';
  p.archetype = 'Dominant';
  const single = data.items.find(i => data.categoryById[i.catId].fields.length !== 2);
  R.setItemField(data, p, single, 0, 5);

  const codeMin = R.encodePrefs(data, p, {});
  const payloadMin = C.decode(codeMin);
  assert.strictEqual(payloadMin.m, undefined, '默认不应带备注');
  assert.strictEqual(payloadMin.t, undefined, '默认不应带原型');
  assert.strictEqual(payloadMin.n, undefined, '默认不应带昵称');
  const backMin = R.decodePrefs(data, codeMin);
  assert.strictEqual(backMin.memo.safeword, '');
  assert.strictEqual(backMin.memo.limits, '');
  assert.strictEqual(backMin.nickname, '');
  assert.strictEqual(backMin.archetype, '');
  assert.strictEqual(backMin.answers[single.id], 5);

  const codeFull = R.encodePrefs(data, p, { includeMemo: true, includeArchetype: true, includeNickname: true });
  const payloadFull = C.decode(codeFull);
  assert.strictEqual(payloadFull.m.safeword, 'RUBY-SECRET');
  assert.strictEqual(payloadFull.t, 'Dominant');
  assert.strictEqual(payloadFull.n, 'Alice');
  const backFull = R.decodePrefs(data, codeFull);
  assert.strictEqual(backFull.memo.safeword, 'RUBY-SECRET');
  assert.strictEqual(backFull.nickname, 'Alice');
  assert.strictEqual(backFull.archetype, 'Dominant');
});

ok('分享码解码后对比结果与本地对象完全一致（含双字段与基线）', () => {
  const A = basePrefs(), B = basePrefs();
  const two = data.items.find(i => data.categoryById[i.catId].fields.length === 2);
  R.setItemField(data, A, two, 0, 5); R.setItemField(data, A, two, 1, 2);
  R.setItemField(data, B, two, 0, 4); R.setItemField(data, B, two, 1, 1);
  R.setCategoryBaseline(B, 'vanilla', 1);
  const local = R.compareProfiles(data, A, B);
  const a2 = R.decodePrefs(data, R.encodePrefs(data, A, {}));
  const b2 = R.decodePrefs(data, R.encodePrefs(data, B, {}));
  const remote = R.compareProfiles(data, a2, b2);
  assert.deepStrictEqual(remote.counts, local.counts);
  assert.strictEqual(remote.matchRate, local.matchRate);
  const ga = local.groups, gb = remote.groups;
  ['conflict', 'negotiate', 'match', 'skip', 'unanswered'].forEach(g => {
    assert.strictEqual(gb[g].length, ga[g].length, g + ' 数量不一致');
    ga[g].forEach((e, i) => assert.strictEqual(gb[g][i].item.id, e.item.id));
  });
});

ok('decodePrefs 拒绝非偏好载荷与坏版本', () => {
  assert.throws(() => R.decodePrefs(data, C.encode({ v: 2, k: 'p' })));
  assert.throws(() => R.decodePrefs(data, C.encode({ v: 1, k: 'x' })));
  assert.throws(() => R.decodePrefs(data, 'garbage'));
});

ok('archetypeCompatibility', () => {
  assert.strictEqual(R.archetypeCompatibility('Submissive', 'Submissive'), 'same');
  assert.strictEqual(R.archetypeCompatibility('Submissive', 'Dominant'), 'match');
  assert.strictEqual(R.archetypeCompatibility('Rope Bunny', 'Rigger'), 'match');
  assert.strictEqual(R.archetypeCompatibility('Brat', 'Little'), 'other');
  assert.strictEqual(R.archetypeCompatibility('', 'Dominant'), null);
});

console.log('\n[6] 本地存储与备份');

ok('exportAll/importAll 往返，格式错误抛错', () => {
  S.write(S.KEYS.PREFS, { preset: 'quick' });
  S.write(S.KEYS.SNAPS, [{ id: 's1', name: 'n', ts: 1, prefs: {} }]);
  const dump = S.exportAll();
  assert.strictEqual(dump.app, 'KinkXKnow');
  assert(dump.data[S.KEYS.PREFS]);
  S.clearAll();
  assert.strictEqual(S.read(S.KEYS.PREFS, null), null);
  const n = S.importAll(dump);
  assert(n >= 2);
  assert.deepStrictEqual(S.read(S.KEYS.PREFS, null), { preset: 'quick' });
  assert.throws(() => S.importAll({}));
  assert.throws(() => S.importAll({ data: {} }));
  S.clearAll();
});

ok('存储读取形状校验：非数组/非对象/混杂条目回退安全默认值', () => {
  S.clearAll();
  S.write(S.KEYS.SNAPS, 'oops');
  assert.deepStrictEqual(S.read(S.KEYS.SNAPS, ['fallback']), ['fallback']);
  S.write(S.KEYS.SNAPS, [null, 1, 'x', { id: 'ok', name: 'n', ts: 1, prefs: {} }, ['arr']]);
  assert.deepStrictEqual(S.read(S.KEYS.SNAPS, []).map(s => s.id), ['ok']);
  S.write(S.KEYS.HISTORY, [1, 2]);
  assert.strictEqual(S.read(S.KEYS.HISTORY, null), null);
  S.write(S.KEYS.PREFS, 'bad');
  assert.strictEqual(S.read(S.KEYS.PREFS, null), null);
  // 形状不安全时 normalized 仍回退默认档
  const p = R.normalizePrefs(data, S.read(S.KEYS.PREFS, null));
  assert.strictEqual(p.preset, 'classic');
  S.clearAll();
});

console.log('\n----------------------------------------');
console.log(`通过 ${passed} 项` + (process.exitCode ? '（存在失败）' : '，全部通过'));
process.exit(process.exitCode || 0);