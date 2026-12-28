/* KinkXKnow 本地长图导出：黑金风格 Canvas 绘制，直接浏览器下载 PNG，不经过任何服务器 */
(function (root) {
  'use strict';

  var FONT_SANS = "'Noto Sans SC', 'Microsoft YaHei', 'PingFang SC', Arial, sans-serif";
  var FONT_SERIF = "Cinzel, 'Noto Serif SC', 'Songti SC', 'SimSun', serif";
  var BG = '#050a14';
  var PANEL = '#0b1220';
  var GOLD = '#D4AF37';
  var PINK = '#FF1493';
  var TEXT = '#ECE9E0';
  var MUTED = '#8B92A8';
  var LINE = 'rgba(212,175,55,0.28)';

  var LEVEL_SHORT = {
    zh: { 5: '最爱', 4: '喜欢', 3: '无感', 2: '也许', 1: '底线', 0: '未填' },
    en: { 5: 'Fav', 4: 'Like', 3: 'Neutral', 2: 'Maybe', 1: 'Limit', 0: 'Unset' }
  };
  var FIELD_SHORT = {
    '作为支配方': '支配', '作为臣服方': '臣服', '作为施加方': '施加', '作为承受方': '承受',
    '给予': '给予', '接受': '接受', '自己': '自己', '对方': '对方', '作为主人': '主人', '作为宠物': '宠物',
    '称呼对方': '称呼', '被对方称呼': '被称',
    'As dominant': 'Dom', 'As submissive': 'Sub', 'As giver': 'Give', 'As receiver': 'Recv',
    'Giving': 'Give', 'Receiving': 'Recv', 'Self': 'Self', 'Partner': 'Partner', 'As owner': 'Owner', 'As pet': 'Pet',
    'How I address': 'Address', "How I'm addressed": 'Called'
  };
  var GROUP_COLOR = { conflict: '#E5484D', negotiate: '#D4AF37', match: '#3DD68C', skip: '#7A8199' };
  var GROUP_LABEL = {
    conflict: { zh: '红线冲突', en: 'Red-line conflicts' },
    negotiate: { zh: '可协商空间', en: 'Worth negotiating' },
    match: { zh: '双向契合', en: 'Mutual matches' },
    skip: { zh: '无需尝试', en: 'Not a fit' }
  };
  var GROUP_DESC = {
    conflict: { zh: '一方很喜欢，另一方列为底线：务必先谈清楚，绝不勉强。', en: 'One side loves it, the other sets a limit: talk first, never push.' },
    negotiate: { zh: '兴趣不完全对等，但可以沟通范围与节奏。', en: 'Interest is not fully mutual, but scope and pace can be discussed.' },
    match: { zh: '双方都喜欢或都愿意尝试。', en: 'Both enjoy it or are willing to try.' },
    skip: { zh: '双方都拒绝，或一方底线而另一方也无意愿。', en: 'Both decline, or one sets a limit and the other is not keen.' }
  };

  function hexToRgba(hex, a) {
    var h = String(hex || '#888888').replace('#', '');
    if (h.length === 3) h = h[0] + h[0] + h[1] + h[1] + h[2] + h[2];
    var n = parseInt(h, 16);
    return 'rgba(' + ((n >> 16) & 255) + ',' + ((n >> 8) & 255) + ',' + (n & 255) + ',' + a + ')';
  }

  function roundRect(ctx, x, y, w, h, r) {
    var rr = Math.min(r, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x + rr, y);
    ctx.arcTo(x + w, y, x + w, y + h, rr);
    ctx.arcTo(x + w, y + h, x, y + h, rr);
    ctx.arcTo(x, y + h, x, y, rr);
    ctx.arcTo(x, y, x + w, y, rr);
    ctx.closePath();
  }

  function fitText(ctx, text, maxW) {
    text = String(text == null ? '' : text);
    if (ctx.measureText(text).width <= maxW) return text;
    var t = text;
    while (t.length > 1 && ctx.measureText(t + '…').width > maxW) t = t.slice(0, -1);
    return t + '…';
  }

  function levelColor(data, v) {
    for (var i = 0; i < data.levels.length; i++) {
      if (data.levels[i].v === v) return data.levels[i].color;
    }
    return '#343B4D';
  }

  function levelLabel(data, v, lang) {
    return LEVEL_SHORT[lang === 'en' ? 'en' : 'zh'][v] || '';
  }

  function fieldShort(f, lang) {
    if (!f) return '';
    var key = lang === 'en' ? f.en : f.zh;
    return FIELD_SHORT[key] || key;
  }

  function fmtDate(ts, lang) {
    var d = new Date(ts);
    var p = function (n) { return (n < 10 ? '0' : '') + n; };
    if (lang === 'en') return d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate());
    return d.getFullYear() + '年' + (d.getMonth() + 1) + '月' + d.getDate() + '日';
  }

  function newCanvas(w, h, scale) {
    var c = document.createElement('canvas');
    c.width = Math.round(w * scale);
    c.height = Math.round(h * scale);
    var ctx = c.getContext('2d');
    ctx.scale(scale, scale);
    return { canvas: c, ctx: ctx };
  }

  function drawBrandHeader(ctx, W, padX, opts) {
    var lang = opts.lang === 'en' ? 'en' : 'zh';
    ctx.textBaseline = 'alphabetic';
    ctx.textAlign = 'left';
    ctx.fillStyle = GOLD;
    ctx.font = '700 30px ' + FONT_SERIF;
    ctx.fillText('KINK X KNOW', padX, 62);
    ctx.fillStyle = PINK;
    ctx.font = '600 13px ' + FONT_SANS;
    ctx.fillText(lang === 'en' ? 'PREFERENCE EXPLORER' : '欲望认知 · 自我探索', padX, 86);
    ctx.fillStyle = TEXT;
    ctx.font = '700 22px ' + FONT_SANS;
    ctx.fillText(opts.subtitle, padX, 126);
    if (opts.subLine) {
      ctx.fillStyle = MUTED;
      ctx.font = '400 13px ' + FONT_SANS;
      ctx.fillText(opts.subLine, padX, 148);
    }
    ctx.textAlign = 'right';
    ctx.fillStyle = MUTED;
    ctx.font = '400 12px ' + FONT_SANS;
    ctx.fillText(opts.dateText || '', W - padX, 52);
    if (opts.rightLine) ctx.fillText(opts.rightLine, W - padX, 72);
    if (opts.rightLine2) ctx.fillText(opts.rightLine2, W - padX, 92);
    ctx.textAlign = 'left';
  }

  function drawFooter(ctx, W, H, padX, lang) {
    ctx.strokeStyle = LINE;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(padX, H - 52);
    ctx.lineTo(W - padX, H - 52);
    ctx.stroke();
    ctx.fillStyle = MUTED;
    ctx.font = '400 11.5px ' + FONT_SANS;
    ctx.fillText(lang === 'en'
      ? 'Adults 18+ only · Informed consent (SSC / RACK) · Generated locally in your browser, never uploaded'
      : '仅限 18 岁以上成年人 · 知情同意（SSC / RACK）· 图片由浏览器本地生成，未上传任何服务器', padX, H - 30);
    ctx.textAlign = 'right';
    ctx.fillStyle = GOLD;
    ctx.fillText('kinkxknow', W - padX, H - 30);
    ctx.textAlign = 'left';
  }

  /* ---------- 偏好清单长图 ---------- */
  function renderChecklist(opts) {
    var data = opts.data;
    var prefs = opts.prefs;
    var lang = opts.lang === 'en' ? 'en' : 'zh';
    var now = opts.date || Date.now();
    var cols = 3;
    var padX = 36;
    var gapX = 24;
    var colW = 384;
    var rowH = 27;
    var catHeaderH = 44;
    var catGap = 12;
    var headerH = 178;
    var footerH = 62;
    var padBottom = 16;

    var blocks = [];
    data.categories.forEach(function (cat) {
      if (prefs.enabledCats.indexOf(cat.id) < 0) return;
      var items = cat.items.filter(function (item) {
        return !root.KXXRules || !root.KXXRules.itemInPreset || root.KXXRules.itemInPreset(data, prefs, item);
      });
      if (!items.length) return;
      blocks.push({ cat: cat, items: items, height: catHeaderH + items.length * rowH + catGap });
    });
    var totalBlockH = blocks.reduce(function (a, b) { return a + b.height; }, 0);
    var avg = totalBlockH / cols;
    var colHeight = [0, 0, 0];
    var assigned = [];
    var ci = 0;
    blocks.forEach(function (b) {
      if (ci < cols - 1 && colHeight[ci] + b.height / 2 > avg) ci++;
      assigned.push(ci);
      colHeight[ci] += b.height;
    });
    var contentH = Math.max(colHeight[0], colHeight[1], colHeight[2]);
    var W = padX * 2 + cols * colW + (cols - 1) * gapX;
    var H = Math.ceil(headerH + contentH + footerH + padBottom);
    var scale = H > 6500 ? 1.25 : (H > 3200 ? 1.5 : 2);
    var made = newCanvas(W, H, scale);
    var ctx = made.ctx;

    ctx.fillStyle = BG;
    ctx.fillRect(0, 0, W, H);
    var grad = ctx.createLinearGradient(0, 0, W, 0);
    grad.addColorStop(0, 'rgba(212,175,55,0)');
    grad.addColorStop(0.5, 'rgba(255,20,147,0.55)');
    grad.addColorStop(1, 'rgba(212,175,55,0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, W, 2);

    var rightLine = '';
    if (prefs.nickname) rightLine = (lang === 'en' ? 'By ' : '填写人：') + prefs.nickname;
    drawBrandHeader(ctx, W, padX, {
      lang: lang,
      subtitle: lang === 'en' ? 'Preference Checklist' : '偏好清单',
      subLine: lang === 'en'
        ? ('Filled ' + (opts.stats ? opts.stats.answered : 0) + ' / ' + (opts.stats ? opts.stats.total : 0) + ' items')
        : ('已填写 ' + (opts.stats ? opts.stats.answered : 0) + ' / ' + (opts.stats ? opts.stats.total : 0) + ' 条'),
      dateText: fmtDate(now, lang),
      rightLine: rightLine || undefined,
      rightLine2: prefs.role ? ((lang === 'en' ? 'Role: ' : '角色倾向：') + (data.roleTags[prefs.role] ? data.roleTags[prefs.role][lang] : prefs.role)) : undefined
    });

    // Legend
    var lx = padX;
    var ly = 166;
    ctx.font = '500 12.5px ' + FONT_SANS;
    var legendOrder = [5, 4, 3, 2, 1, 0];
    legendOrder.forEach(function (v) {
      var col = levelColor(data, v);
      ctx.beginPath();
      ctx.arc(lx + 7, ly - 4, 6, 0, Math.PI * 2);
      ctx.fillStyle = col;
      ctx.fill();
      ctx.fillStyle = v === 0 ? MUTED : TEXT;
      var label = lang === 'en' ? levelNameEn(v) : levelNameZh(v);
      ctx.fillText(label, lx + 19, ly);
      lx += 19 + ctx.measureText(label).width + 22;
    });

    // Categories
    var colX = function (c) { return padX + c * (colW + gapX); };
    var offsets = [headerH, headerH, headerH];
    for (var bi = 0; bi < blocks.length; bi++) {
      var b = blocks[bi];
      var c = assigned[bi];
      var x = colX(c);
      var y = offsets[c];
      var cat = b.cat;
      var catItems = b.items || cat.items;

      ctx.fillStyle = GOLD;
      ctx.font = '700 15.5px ' + FONT_SANS;
      ctx.fillText(fitText(ctx, cat.name[lang], colW - 110), x, y + 18);
      if (cat.fields.length === 2) {
        ctx.textAlign = 'right';
        ctx.fillStyle = MUTED;
        ctx.font = '400 11px ' + FONT_SANS;
        ctx.fillText(fieldShort(cat.fields[0], lang) + ' · ' + fieldShort(cat.fields[1], lang), x + colW, y + 17);
        ctx.textAlign = 'left';
      }
      ctx.strokeStyle = LINE;
      ctx.beginPath();
      ctx.moveTo(x, y + 27);
      ctx.lineTo(x + colW, y + 27);
      ctx.stroke();

      var ry = y + 36;
      for (var ii = 0; ii < catItems.length; ii++) {
        var item = catItems[ii];
        var fields = root.KXXRules.effectiveFields(data, prefs, item);
        var two = fields.length === 2;

        // badges
        var badges = [];
        for (var f = 0; f < fields.length; f++) {
          var v = fields[f];
          var short = levelLabel(data, v, lang);
          var prefix = two ? fieldShort(cat.fields[f], lang) + '·' : '';
          var text = prefix + short;
          ctx.font = '600 11px ' + FONT_SANS;
          var bw = Math.ceil(ctx.measureText(text).width) + 16;
          badges.push({ text: text, v: v, w: bw });
        }
        var badgesW = badges.reduce(function (a, b2) { return a + b2.w + 5; }, 0);
        ctx.font = '400 12.5px ' + FONT_SANS;
        ctx.fillStyle = fields.some(function (z) { return z > 0; }) ? TEXT : 'rgba(139,146,168,0.55)';
        ctx.fillText(fitText(ctx, item.name[lang], colW - badgesW - 6), x, ry - 2);

        var bx = x + colW;
        for (var k = badges.length - 1; k >= 0; k--) {
          var bd = badges[k];
          bx -= bd.w;
          var colr = levelColor(data, bd.v);
          roundRect(ctx, bx, ry - 16, bd.w, 19, 9);
          ctx.fillStyle = bd.v === 0 ? 'rgba(255,255,255,0.03)' : hexToRgba(colr, 0.16);
          ctx.fill();
          ctx.strokeStyle = bd.v === 0 ? 'rgba(139,146,168,0.35)' : colr;
          ctx.lineWidth = 1;
          ctx.stroke();
          ctx.fillStyle = bd.v === 0 ? MUTED : colr;
          ctx.font = '600 11px ' + FONT_SANS;
          ctx.textAlign = 'center';
          ctx.fillText(bd.text, bx + bd.w / 2, ry - 2.5);
          ctx.textAlign = 'left';
          bx -= 5;
        }
        ry += rowH;
      }
      offsets[c] = ry + catGap;
    }

    drawFooter(ctx, W, H, padX, lang);
    return made.canvas;
  }

  function levelNameZh(v) {
    return { 5: '最爱', 4: '喜欢', 3: '无感', 2: '也许', 1: '底线', 0: '未填' }[v];
  }
  function levelNameEn(v) {
    return { 5: 'Favorite', 4: 'Like', 3: 'Indifferent', 2: 'Maybe', 1: 'Limit', 0: 'Not set' }[v];
  }

  /* ---------- 双人对比报告长图 ---------- */
  function renderCompare(opts) {
    var data = opts.data;
    var res = opts.result;
    var lang = opts.lang === 'en' ? 'en' : 'zh';
    var now = opts.date || Date.now();
    var padX = 44;
    var W = 1080;
    var headerH = 214;
    var summaryH = 104;
    var footerH = 62;
    var sectionTitleH = 62;
    var topPad = 16;

    var nameA = opts.nameA || res.names.a || (lang === 'en' ? 'Partner A' : 'A 方');
    var nameB = opts.nameB || res.names.b || (lang === 'en' ? 'Partner B' : 'B 方');

    // Build rows
    var sections = ['conflict', 'negotiate', 'match', 'skip'];
    var layout = [];
    var y = 0;
    sections.forEach(function (g) {
      var list = res.groups[g] || [];
      var rows = [];
      var limit = g === 'skip' ? 60 : 9999;
      list.slice(0, limit).forEach(function (e) {
        var answered = e.pairs.filter(function (p) { return p.result !== 'unanswered'; });
        var h = Math.max(44, 14 + answered.length * 22);
        rows.push({ e: e, h: h, answered: answered });
      });
      layout.push({ group: g, rows: rows, extra: list.length > limit ? list.length - limit : 0, empty: list.length === 0 });
    });

    var bodyH = topPad;
    layout.forEach(function (sec) {
      bodyH += sectionTitleH;
      sec.rows.forEach(function (r) { bodyH += r.h + 2; });
      if (sec.empty) bodyH += 34;
      if (sec.extra) bodyH += 30;
      bodyH += 14;
    });
    var H = Math.ceil(headerH + summaryH + bodyH + footerH);
    var scale = H > 6500 ? 1.25 : (H > 3200 ? 1.5 : 2);
    var made = newCanvas(W, H, scale);
    var ctx = made.ctx;
    ctx.fillStyle = BG;
    ctx.fillRect(0, 0, W, H);

    var grad = ctx.createLinearGradient(0, 0, W, 0);
    grad.addColorStop(0, 'rgba(212,175,55,0)');
    grad.addColorStop(0.5, 'rgba(255,20,147,0.55)');
    grad.addColorStop(1, 'rgba(212,175,55,0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, W, 2);

    drawBrandHeader(ctx, W, padX, {
      lang: lang,
      subtitle: lang === 'en' ? 'Two-Player Comparison Report' : '双人偏好对比报告',
      subLine: 'A · ' + nameA + '    ↔    B · ' + nameB,
      dateText: fmtDate(now, lang)
    });

    // Summary boxes
    var stats = [
      { label: lang === 'en' ? 'Match rate' : '契合率', value: res.matchRate + '%', color: GOLD },
      { label: lang === 'en' ? 'Mutual match' : '双向契合', value: res.counts.match, color: GROUP_COLOR.match },
      { label: lang === 'en' ? 'Negotiable' : '可协商', value: res.counts.negotiate, color: GROUP_COLOR.negotiate },
      { label: lang === 'en' ? 'Red-line conflict' : '红线冲突', value: res.counts.conflict, color: GROUP_COLOR.conflict },
      { label: lang === 'en' ? 'Not a fit' : '无需尝试', value: res.counts.skip, color: GROUP_COLOR.skip },
      { label: lang === 'en' ? 'Unanswered' : '未填', value: res.counts.unanswered, color: MUTED }
    ];
    var boxGap = 10;
    var boxW = (W - padX * 2 - boxGap * (stats.length - 1)) / stats.length;
    var bx0 = padX;
    var by0 = headerH - 6;
    stats.forEach(function (s) {
      roundRect(ctx, bx0, by0, boxW, 76, 10);
      ctx.fillStyle = PANEL;
      ctx.fill();
      ctx.strokeStyle = hexToRgba(s.color, 0.45);
      ctx.lineWidth = 1;
      ctx.stroke();
      ctx.textAlign = 'center';
      ctx.fillStyle = s.color;
      ctx.font = '700 26px ' + FONT_SANS;
      ctx.fillText(String(s.value), bx0 + boxW / 2, by0 + 38);
      ctx.fillStyle = MUTED;
      ctx.font = '500 11.5px ' + FONT_SANS;
      ctx.fillText(s.label, bx0 + boxW / 2, by0 + 60);
      ctx.textAlign = 'left';
      bx0 += boxW + boxGap;
    });

    // Sections
    var curY = headerH + summaryH + topPad;
    layout.forEach(function (sec) {
      var col = GROUP_COLOR[sec.group];
      var list = res.groups[sec.group] || [];

      // section title
      ctx.fillStyle = col;
      ctx.fillRect(padX, curY + 6, 4, 26);
      ctx.font = '700 20px ' + FONT_SANS;
      ctx.fillStyle = col;
      ctx.fillText(GROUP_LABEL[sec.group][lang] + '  ·  ' + list.length, padX + 16, curY + 25);
      ctx.font = '400 12.5px ' + FONT_SANS;
      ctx.fillStyle = MUTED;
      ctx.fillText(GROUP_DESC[sec.group][lang], padX + 16, curY + 45);
      curY += sectionTitleH;

      if (sec.empty) {
        ctx.fillStyle = 'rgba(139,146,168,0.6)';
        ctx.font = '400 13px ' + FONT_SANS;
        ctx.fillText(lang === 'en' ? '— None —' : '— 无 —', padX + 16, curY + 16);
        curY += 34 + 14;
        return;
      }

      sec.rows.forEach(function (row) {
        var e = row.e;
        var rh = row.h;
        roundRect(ctx, padX, curY, W - padX * 2, rh - 2, 8);
        ctx.fillStyle = 'rgba(255,255,255,0.025)';
        ctx.fill();
        ctx.fillStyle = hexToRgba(col, 0.85);
        ctx.fillRect(padX, curY + 4, 3, rh - 10);

        var cat = data.categoryById[e.catId];
        ctx.fillStyle = MUTED;
        ctx.font = '500 10.5px ' + FONT_SANS;
        ctx.fillText(cat.name[lang], padX + 16, curY + 15);
        ctx.fillStyle = TEXT;
        ctx.font = '600 14px ' + FONT_SANS;
        var nameMax = W - padX * 2 - 470;
        ctx.fillText(fitText(ctx, e.item.name[lang], nameMax), padX + 16, curY + 33);

        // pairs on right
        var rx0 = padX + (W - padX * 2) - 430;
        var py = curY + (rh - row.answered.length * 22) / 2 + 15;
        row.answered.forEach(function (p) {
          ctx.font = '600 12px ' + FONT_SANS;
          var aTxt, bTxt;
          if (p.aField) {
            aTxt = 'A ' + fieldShort(p.aField, lang) + ':' + levelLabel(data, p.a, lang);
            bTxt = 'B ' + fieldShort(p.bField, lang) + ':' + levelLabel(data, p.b, lang);
          } else {
            aTxt = 'A:' + levelLabel(data, p.a, lang);
            bTxt = 'B:' + levelLabel(data, p.b, lang);
          }
          ctx.fillStyle = levelColor(data, p.a);
          ctx.fillText(aTxt, rx0, py);
          ctx.fillStyle = MUTED;
          ctx.fillText('↔', rx0 + 148, py);
          ctx.fillStyle = levelColor(data, p.b);
          ctx.fillText(bTxt, rx0 + 176, py);
          py += 22;
        });
        curY += rh + 2;
      });

      if (sec.extra) {
        ctx.fillStyle = MUTED;
        ctx.font = '400 12px ' + FONT_SANS;
        ctx.fillText((lang === 'en' ? '… and ' : '… 另有 ') + sec.extra + (lang === 'en' ? ' more items' : ' 条'), padX + 16, curY + 16);
        curY += 30;
      }
      curY += 14;
    });

    drawFooter(ctx, W, H, padX, lang);
    return made.canvas;
  }

  function triggerAnchor(url, filename) {
    var a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.style.display = 'none';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  }

  function download(canvas, filename) {
    var info = {
      filename: filename,
      width: canvas.width,
      height: canvas.height,
      bytesApprox: 0,
      method: '',
      done: false
    };
    root.KXXExport.lastDownload = info;

    function fallback() {
      try {
        var dataUrl = canvas.toDataURL('image/png');
        info.bytesApprox = Math.round(dataUrl.length * 0.75);
        info.method = 'dataurl';
        triggerAnchor(dataUrl, filename);
        info.done = true;
      } catch (e) {
        info.error = e && e.message ? e.message : String(e);
      }
    }

    // 优先 toBlob + object URL：避免生成巨大的 base64 字符串，降低长图导出的内存峰值
    if (typeof canvas.toBlob === 'function' && root.URL && typeof root.URL.createObjectURL === 'function') {
      try {
        canvas.toBlob(function (blob) {
          try {
            if (!blob) { fallback(); return; }
            var url = root.URL.createObjectURL(blob);
            info.bytesApprox = blob.size;
            info.method = 'blob';
            triggerAnchor(url, filename);
            info.done = true;
            setTimeout(function () { try { root.URL.revokeObjectURL(url); } catch (e) {} }, 4000);
          } catch (e) {
            fallback();
          }
        }, 'image/png');
        return info;
      } catch (e) { /* 继续走 dataURL 兜底 */ }
    }
    fallback();
    return info;
  }

  root.KXXExport = {
    renderChecklist: renderChecklist,
    renderCompare: renderCompare,
    download: download,
    lastDownload: null
  };
})(typeof window !== 'undefined' ? window : globalThis);