/* KinkXKnow 中英双语切换：默认中文，可切回 English（选择存 localStorage 的 kxx_lang） */
(function () {
    var I18N = {
        zh: {
            "footer.copy": "版权所有 © 2026 KinkxKnow",
            "footer.disclaimer": "仅限 18 岁以上成年人 · 数据只保存在本机浏览器",

            "nav.home": "首页",
            "nav.calc": "原型测评",
            "nav.checklist": "偏好清单",
            "nav.compare": "双人对比",
            "nav.kk": "性癖图鉴",
            "nav.past": "历史档案",
            "nav.about": "关于",
            "nav.shop": "周边商店",
            "nav.donate": "赞助",
            "nav.menu": "菜单",

            "index.title": "KinkXKnow · 欲望认知",
            "index.hero_kicker": "神圣的欲望",
            "index.hero_sub": "探索那个一直在等你的世界",
            "index.card.calc.title": "原型测评",
            "index.card.calc.desc": "24 题经典或 72 题深度，看清你的 11 种角色原型。",
            "index.card.checklist.title": "偏好清单",
            "index.card.checklist.desc": "41 类 839 条双语清单，六档勾选，支持精简 / 经典 / 完整。",
            "index.card.compare.title": "双人对比",
            "index.card.compare.desc": "交换分享码，生成本地红线冲突与契合报告。",
            "index.card.kk.title": "性癖图鉴",
            "index.card.kk.desc": "概念科普与 839 条词条速查。",
            "index.card.past.title": "历史档案",
            "index.card.past.desc": "回看测评记录，保存偏好快照与备份。",
            "index.card.about.title": "关于 Kink X Know",
            "index.card.about.desc": "项目理念、隐私与来源致谢。",
            "index.alt.calc": "诱惑艺术",
            "index.alt.checklist": "偏好清单",
            "index.alt.compare": "双人对比",
            "index.alt.kk": "艺术配图",
            "index.alt.past": "档案",
            "index.alt.about": "关于插画",
            "index.cta.title": "准备好踏入这片领域了吗？",
            "index.cta.desc": "了解自己所需的一切，都在这一个地方。",
            "index.cta.btn": "开始原型测评",

            "calc.title": "KinkXKnow - 性癖测评",
            "calc.category_init": "正在载入",
            "calc.text_init": "正在载入题目…",
            "calc.prev": "上一题",
            "calc.next": "下一题",
            "calc.hint": "0 = 完全不在意 / 完全不愿意　·　10 = 极其重要 / 非常愿意",
            "calc.footer": "版权所有 © 2026 KinkxKnow · Lucifer",
            "calc.mode.classic": "经典 24 题",
            "calc.mode.deep": "深度 72 题",
            "calc.modeHint": "经典 24 题沿用原版模型与权重；深度 72 题在同一套 11 原型上增加 48 道场景题。",
            "calc.resume": "已恢复上次答题进度",
            "calc.restart": "重新开始",
            "calc.toChecklist": "带着结果去勾选偏好",
            "calc.toHistory": "查看历史档案",
            "calc.backHome": "返回首页",
            "calc.retake": "重新测评",
            "calc.saved": "进度已自动保存在本机",
            "calc.deepBadge": "深度扩展题",
            "calc.confettiHint": "结果仅供自我探索，不构成心理或医疗建议。",

            "und.title": "性癖图鉴 | KinkXKnow",
            "und.h1": "性癖图鉴",
            "und.sub": "了解各种性癖，走进这个世界。",
            "und.c1.title": "恋足（Foot Fetish）",
            "und.c1.desc": "恋足是一种对足部产生强烈吸引的性癖。从按摩、膜拜到挠痒、吮趾，沉浸在这份「足」够迷人的癖好里，方式数之不尽。",
            "und.c2.title": "束缚（Bondage）",
            "und.c2.desc": "束缚是一种通过限制伴侣行动（或自己被限制）来玩味权力关系的性癖。从丝滑的丝巾到结实的绳索，以愉悦之名把自己「绑」进去的可能无穷无尽。",
            "und.c3.title": "支配与臣服（D/s）",
            "und.c3.desc": "支配与臣服（Dominance and Submission，简称 D/s）是一种探索卧室权力关系的性癖。无论你是享受掌控的支配者，还是乐于听命行事的臣服者，这种性癖都能为你的亲密生活增添一个全新的刺激维度。",
            "und.c4.title": "羞辱（Humiliation）",
            "und.c4.desc": "羞辱是一种在双方同意的前提下，玩弄贬低与难堪的性癖。从言语羞辱到各种令人脸红的情境，它可以成为探索权力关系、推高彼此边界的刺激方式。",
            "und.gloss.title": "分类科普与词条速查",
            "und.gloss.sub": "覆盖 41 个分类、839 条双语词条；点击条目可跳到偏好清单对应位置。",
            "und.gloss.search": "搜索名称或说明…",
            "und.gloss.all": "全部分类",
            "und.gloss.count": "共 {n} 条",
            "und.gloss.view": "去清单勾选 →",
            "und.gloss.empty": "没有找到匹配词条",
            "und.gloss.safety": "安全提示",

            "about.title": "我们的宣言 | KinkXKnow",
            "about.kicker": "一场安静的叛逆",
            "about.h1": "关于我们",
            "about.p1": "Kink X Know 诞生于一次安静的叛逆——它邀请你用智识取代禁忌，用雅致取代遮遮掩掩。这不是藏在阴影里的纵情，而是将自我探索升华为一种艺术。",
            "about.p2": "欲望一旦被精准而优雅地审视，便会成为一张人类心灵的地图。既然如此，我们又何必继续别过头去？我们还要假装自己的好奇并不存在，假装多久？",
            "about.quote": "是时候为性癖加冕，让它成为我们文化语言的一部分——让它在光天化日之下自在呼吸，不羞耻，不辩解，无可否认地属于人性。",
            "about.p4": "流行文化曾经只敢低声议论的事，如今我们坦然说出。",
            "about.anon.title": "匿名至上",
            "about.anon.h": "你的数据，只属于你。",
            "about.anon.sub": "我们计算，我们照亮，数据留在你手里。",
            "about.anon.desc": "所有计算与存储都只发生在你的浏览器里，没有任何数据离开本机。",
            "about.arch.title": "构建者",
            "about.arch.p1": "由 <span class=\"text-white font-bold tracking-widest\">Dibyanshu（Lucifer）</span> 策划、设计并编写代码。",
            "about.arch.p2": "有意将诱惑、心理学与数据分析融为一体，只为消解羞耻，并以「被看见」取而代之。",
            "about.arch.p3": "这不是纵欲，而是让一切回归正常。",
            "about.arch.p4": "是为了让你意识到：你从未破碎，只是尚未被探索。",
            "about.est": "始于 2025",
            "about.from": "于我的书桌",
            "about.fusion.title": "融合与完善",
            "about.fusion.p1": "在保留原版 24 题原型测评与黑金视觉的基础上，KinkXKnow 新增了 72 题深度测评、41 类 839 条双语偏好清单、双人四象限对比报告、本地长图导出与历史档案，并补充了图鉴的词条速查。",
            "about.fusion.p2": "机制灵感来自 SCLeoX/sm-contract（整体态度与子项、双角色视角、分享码与对比）与 adhesivecheese/kinklist（六档清单、长图导出）；偏好清单扩充时还吸收并改写了两个项目的部分条目，并参考本地归档的《双方选择》整理稿增补称呼、服务礼仪、游戏奖惩、姿势展示、场所氛围、体位节奏与剧情桥段等条目；全部按本分类与 tier 重新归类，双语说明均为本项目独立改写，中英一一对应。极端与重度项目统一归入「极限与极端玩法」分类；跨分类重复条目已合并去重。",
            "about.fusion.p3": "分享码与长图都在浏览器本地生成，绝不会上传到第三方图床或服务器。",
            "about.fusion.p4": "仅面向 18 岁以上成年人；任何玩法都以知情同意（SSC / RACK）、安全词与事后照护为前提。",
            "about.fusion.repo": "开源仓库（非官方中文衍生版）",
            "about.fusion.orig": "原版：dkconnect/kinkxknow",
            "about.fusion.inspContract": "机制灵感：SCLeoX/sm-contract",
            "about.fusion.inspKinklist": "机制灵感：adhesivecheese/kinklist",

            "common.close": "关闭",
            "common.cancel": "取消",
            "common.ok": "确定",
            "common.delete": "删除",
            "common.back": "返回",

            "kl.title": "偏好清单 | KinkXKnow",
            "kl.h1": "偏好清单",
            "kl.sub": "41 类 · 839 条双语条目；六档勾选，数据只保存在你的浏览器。",
            "kl.presetLabel": "清单档位",
            "kl.preset.quick": "精简",
            "kl.preset.classic": "经典",
            "kl.preset.deep": "完整",
            "kl.preset.custom": "自定义",
            "kl.preset.quick.desc": "每类核心条目，几分钟勾完",
            "kl.preset.classic.desc": "覆盖日常与常见玩法",
            "kl.preset.deep.desc": "全部条目，含重度与极限分类",
            "kl.customCats": "自定义分类",
            "kl.catsTitle": "选择要显示的分类",
            "kl.catsAll": "全选",
            "kl.catsNone": "全部取消",
            "kl.catsDone": "完成",
            "kl.roleLabel": "我的角色倾向",
            "kl.role.S": "主导方",
            "kl.role.M": "臣服方",
            "kl.role.switch": "可切换",
            "kl.role.none": "不填",
            "kl.search": "搜索条目…",
            "kl.filter.all": "全部",
            "kl.filter.unset": "未填",
            "kl.filter.done": "已填",
            "kl.filter.limit": "底线",
            "kl.filter.rec": "按原型推荐",
            "kl.stats": "已填 {a} / {t} · 底线 {l}",
            "kl.catOverall": "整类态度",
            "kl.catInherit": "子项未单独填写时继承整类态度；设为「底线」时自动折叠子项。",
            "kl.folded": "本类已设为底线并折叠，展开可逐项覆盖。",
            "kl.unfold": "展开逐项设置",
            "kl.fold": "折叠",
            "kl.descToggle": "说明",
            "kl.memo": "备注与安全词（默认不随分享码发送）",
            "kl.memo.safeword": "安全词",
            "kl.memo.limits": "硬底线",
            "kl.memo.aftercare": "照护需求",
            "kl.nickname": "昵称（可选）",
            "kl.includeMemo": "分享码附带备注",
            "kl.includeArch": "分享码附带我的原型标签",
            "kl.includeNick": "分享码附带昵称",
            "kl.btn.snapshot": "保存快照",
            "kl.btn.exportImg": "导出长图 PNG",
            "kl.btn.shareCode": "生成分享码",
            "kl.btn.importCode": "导入分享码",
            "kl.btn.goCompare": "去双人对比",
      "kl.btn.clear": "清空清单",
            "kl.btn.copyLink": "复制链接",
            "kl.collapsed": "本类已收起，展开后可继续勾选。",
            "kl.btn.collapseAll": "全部收起",
            "kl.btn.expandAll": "全部展开",
            "kl.shareTitle": "分享码（发给搭档，在「双人对比」粘贴）",
            "kl.importTitle": "粘贴对方或自己的分享码",
            "kl.importBtn": "导入并覆盖当前清单",
            "kl.copy": "复制",
            "kl.copied": "已复制",
            "kl.importOk": "已导入 {n} 条偏好",
            "kl.importErr": "分享码无效或已损坏",
            "kl.snapshotPrompt": "给这次快照起个名字",
            "kl.snapshotSaved": "快照已保存到历史档案",
            "kl.confirmClear": "确定清空本机偏好清单吗？此操作不可撤销。",
            "kl.privacy": "所有数据只保存在本机浏览器；导出图片由本地生成，绝不上传。",
            "kl.empty": "没有匹配的条目",
            "kl.baselineNone": "未设",
            "kl.saved": "已自动保存",
            "kl.recHint": "已按你的原型「{name}」优先展示相关分类（可随时切回档位）。",
            "kl.recApplied": "已筛选推荐分类",
            "kl.unsaved": "未保存",
            "kl.notes": "备注已隐藏",
            "kl.noArchetype": "还没有原型结果，先去做一次测评即可解锁「按原型推荐」。",

            "cmp.title": "双人对比 | KinkXKnow",
            "cmp.h1": "双人对比",
            "cmp.sub": "各自填写偏好清单、交换分享码，在本地生成红线冲突与契合报告。",
            "cmp.sideA": "A 方（你）",
            "cmp.sideB": "B 方（搭档）",
            "cmp.source.local": "使用本机当前偏好",
            "cmp.source.snap": "选择已保存的快照",
            "cmp.source.code": "粘贴 A 方分享码",
            "cmp.loadA": "载入 A 方码",
            "cmp.loadedA": "已载入 A 方偏好",
            "cmp.pasteB": "粘贴 B 方分享码，或含 #b= 的链接",
            "cmp.namePlaceholder": "昵称（可选）",
            "cmp.run": "开始对比",
            "cmp.reset": "清空 B 方",
            "cmp.err.empty": "请先粘贴 B 方的分享码。",
            "cmp.err.bad": "分享码无效或已损坏，请检查是否复制完整。",
            "cmp.needB": "本机还没有 A 方偏好，请先填写偏好清单，或粘贴 A 方的分享码。",
            "cmp.privacy": "对比完全在浏览器本地完成，不上传任何内容。",
            "cmp.summary.rate": "契合率",
            "cmp.summary.match": "双向契合",
            "cmp.summary.negotiate": "可协商",
            "cmp.summary.conflict": "红线冲突",
            "cmp.summary.skip": "无需尝试",
            "cmp.summary.unanswered": "未填",
            "cmp.group.conflict": "红线冲突",
            "cmp.group.conflict.desc": "一方很喜欢、另一方列为底线：先谈清楚，绝不勉强。",
            "cmp.group.negotiate": "可协商空间",
            "cmp.group.negotiate.desc": "兴趣不完全对等，可以沟通范围与节奏。",
            "cmp.group.match": "双向契合",
            "cmp.group.match.desc": "双方都喜欢或都愿意尝试。",
            "cmp.group.skip": "无需尝试",
            "cmp.group.skip.desc": "双方都拒绝，或一方底线而另一方也无意愿。",
            "cmp.group.unanswered": "未填",
            "cmp.group.unanswered.desc": "至少一方还没有填写对应条目。",
            "cmp.exportImg": "导出对比报告 PNG",
            "cmp.editA": "去修改我的偏好",
            "cmp.arch.title": "原型组合",
            "cmp.arch.same": "你们是同一种原型：更容易彼此理解，也别忘了差异。",
            "cmp.arch.match": "你们的原型互补度很高，是经典的搭配。",
            "cmp.arch.other": "原型并非经典互补，但真实偏好清单比标签更重要。",
            "cmp.arch.none": "双方没有附带原型标签。",
            "cmp.noConflicts": "没有红线冲突，继续保持沟通。",
            "cmp.none": "— 无 —",
            "cmp.resultTitle": "对比结果",
            "cmp.source.note": "隐私提示：分享码只包含勾选状态与你选择附带的内容。",
            "cmp.fromSnapshot": "（来自快照）",
            "cmp.fromCode": "（来自分享码）",
            "cmp.fromLocal": "（本机当前清单）",
            "cmp.role": "角色倾向",
            "cmp.noSide": "未选择",

            "past.title": "历史档案 | KinkXKnow",
            "past.h1": "历史档案",
            "past.sub": "测评记录、偏好快照与数据备份全部只存在本机浏览器。",
            "past.quiz.title": "原型测评记录",
            "past.quiz.empty": "还没有测评记录，去做一次测评吧。",
            "past.snap.title": "偏好清单快照",
            "past.snap.empty": "还没有保存过快照，可在偏好清单页保存。",
            "past.snap.restore": "恢复",
            "past.snap.compare": "送去对比",
            "past.snap.delete": "删除",
            "past.snap.rename": "重命名",
            "past.snap.restored": "已恢复到当前偏好清单",
            "past.snap.sent": "已设为对比页 A 方",
            "past.data.title": "数据备份",
            "past.data.desc": "导出 JSON 备份，或从备份文件恢复。",
            "past.data.export": "导出 JSON 备份",
            "past.data.import": "导入 JSON 备份",
            "past.data.clear": "清空全部本机数据",
            "past.data.imported": "已导入 {n} 项数据",
            "past.data.importErr": "备份文件格式不正确",
            "past.data.cleared": "已清空本机数据",
            "past.data.confirmClear": "确定清空本机的全部测评与偏好数据吗？此操作不可撤销。",
            "past.mode.classic": "经典 24 题",
            "past.mode.deep": "深度 72 题",
            "past.view": "查看详情",
            "past.hide": "收起",
            "past.delete": "删除",
            "past.confirmDelHistory": "确定删除这条测评记录吗？",
            "past.confirmDelSnap": "确定删除这个快照吗？此操作不可撤销。",
            "past.answered": "已填 {a} / {t} · 底线 {l}",
            "past.top": "主要原型",
            "past.localWarning": "当前浏览器无法持久保存（可能处于无痕模式或 file:// 打开），关闭后数据会丢失。",
            "past.quiz.mode": "模式",
            "past.quiz.date": "时间",
            "past.snap.name": "名称",
            "past.snap.time": "保存时间",
            "past.snap.progress": "进度",
            "past.snap.actions": "操作"
        },
        en: {
            "footer.copy": "Copyright - 2026 - KinkxKnow",
            "footer.disclaimer": "Adults 18+ only · Data stays in your browser",

            "nav.home": "Home",
            "nav.calc": "Archetype Quiz",
            "nav.checklist": "Checklist",
            "nav.compare": "Compare",
            "nav.kk": "Glossary",
            "nav.past": "Archive",
            "nav.about": "About",
            "nav.shop": "Buy Merchandise",
            "nav.donate": "Donate",
            "nav.menu": "Menu",

            "index.title": "KinkXKnow",
            "index.hero_kicker": "The Sacred Desires",
            "index.hero_sub": "EXPLORE THE WORLD THAT'S WAITING FOR YOU",
            "index.card.calc.title": "Archetype Quiz",
            "index.card.calc.desc": "24 classic or 72 deep questions to reveal your 11 archetypes.",
            "index.card.checklist.title": "Preference Checklist",
            "index.card.checklist.desc": "41 categories, 839 bilingual items, six levels, three presets.",
            "index.card.compare.title": "Two-Player Compare",
            "index.card.compare.desc": "Swap share codes and get a local red-line and match report.",
            "index.card.kk.title": "Understanding Kinks",
            "index.card.kk.desc": "Concept guides plus a searchable 839-item glossary.",
            "index.card.past.title": "Archive",
            "index.card.past.desc": "Review quiz history, saved snapshots and backups.",
            "index.card.about.title": "About Kink x Know",
            "index.card.about.desc": "Philosophy, privacy and credits.",
            "index.alt.calc": "Seductive Art",
            "index.alt.checklist": "Checklist",
            "index.alt.compare": "Compare",
            "index.alt.kk": "Seductive Art",
            "index.alt.past": "Archives",
            "index.alt.about": "About Art",
            "index.cta.title": "Ready to enter the realm?",
            "index.cta.desc": "Everything you need to understand about yourself, all at one place.",
            "index.cta.btn": "Start the Quiz",

            "calc.title": "KinkXKnow - Kink Calculator",
            "calc.category_init": "Initializing",
            "calc.text_init": "Loading Exploration...",
            "calc.prev": "Back",
            "calc.next": "Next Entry",
            "calc.hint": "0 = Not important at all / Not willing at all · 10 = Extremely important / Very willing",
            "calc.footer": "Copyright - KinkxKnow (2026 | Lucifer)",
            "calc.mode.classic": "Classic · 24",
            "calc.mode.deep": "Deep · 72",
            "calc.modeHint": "Classic keeps the original 24 questions and weights; deep adds 48 scenario questions on the same 11 archetypes.",
            "calc.resume": "Restored your last progress",
            "calc.restart": "Start over",
            "calc.toChecklist": "Continue to checklist",
            "calc.toHistory": "View archive",
            "calc.backHome": "Back to home",
            "calc.retake": "Retake",
            "calc.saved": "Progress saved in this browser",
            "calc.deepBadge": "Extended question",
            "calc.confettiHint": "For self-exploration only; not psychological or medical advice.",

            "und.title": "Understanding Kinks | KinkXKnow",
            "und.h1": "Understanding Kinks",
            "und.sub": "Learn about the kinks and delve into this world.",
            "und.c1.title": "Feet Fetish",
            "und.c1.desc": "A foot fetish is a kink that involves a strong attraction to feet. From massaging and worshiping to tickling and toe-sucking, there are endless ways to indulge in this foot-tastic kink.",
            "und.c2.title": "Bondage",
            "und.c2.desc": "Bondage is a kink that involves restraining your partner (or being restrained yourself) for the ultimate power play. From silky scarves to sturdy ropes, there are endless possibilities for getting all tied up in the name of pleasure.",
            "und.c3.title": "Dominance and Submission",
            "und.c3.desc": "Dominance and submission (D/s) is a kink that explores power dynamics in the bedroom. Whether you're a dominant who loves to take charge or a submissive who enjoys being told what to do, this kink can add a whole new level of excitement to your sex life.",
            "und.c4.title": "Humiliation",
            "und.c4.desc": "Humiliation is a kink that involves consensual degradation and embarrassment. From verbal humiliation to small penis humiliation, this kink can be a thrilling way to explore power dynamics and push your boundaries.",
            "und.gloss.title": "Category Guides & Item Index",
            "und.gloss.sub": "41 categories and 839 bilingual items; click an item to jump to it in the checklist.",
            "und.gloss.search": "Search name or description…",
            "und.gloss.all": "All categories",
            "und.gloss.count": "{n} items",
            "und.gloss.view": "Rate in checklist →",
            "und.gloss.empty": "No matching items",
            "und.gloss.safety": "Safety note",

            "about.title": "The Manifesto | KinkXKnow",
            "about.kicker": "A Quiet Rebellion",
            "about.h1": "About Us",
            "about.p1": "Kink X Know was conceived as an act of quiet rebellion—an invitation to replace taboo with intellect, and secrecy with refinement. This is not indulgence hidden in shadows, but self-discovery elevated into an art form.",
            "about.p2": "Desire, when examined with precision and grace, becomes a map of the human psyche. Why, then, should we continue to avert our gaze? For how long will we pretend that our curiosities do not exist?",
            "about.quote": "The time has come to crown kinks as part of our cultural language—to let them breathe in the open, unashamed, unapologetic, and undeniably human.",
            "about.p4": "What pop culture once whispered, we now articulate with confidence.",
            "about.anon.title": "Anonymity First",
            "about.anon.h": "Your data is sovereign.",
            "about.anon.sub": "We calculate. We illuminate. Your data stays with you.",
            "about.anon.desc": "Everything runs and stays in your browser; nothing ever leaves your device.",
            "about.arch.title": "The Architect",
            "about.arch.p1": "Curated, designed, and coded by <span class=\"text-white font-bold tracking-widest\">Dibyanshu (Lucifer)</span>.",
            "about.arch.p2": "A deliberate fusion of seduction, psychology, and analytics crafted to dissolve shame and replace it with recognition.",
            "about.arch.p3": "This is not about indulgence. It is about normalization.",
            "about.arch.p4": "About realizing you were never broken—only unexplored.",
            "about.est": "EST. 2025",
            "about.from": "From My Desk",
            "about.fusion.title": "Fusion & Extensions",
            "about.fusion.p1": "Keeping the original 24-question quiz and the black-gold look, KinkXKnow now adds a 72-question deep quiz, a 41-category 839-item bilingual checklist, a two-player comparison report, local PNG export and an archive, plus a searchable glossary.",
            "about.fusion.p2": "Interaction ideas are inspired by SCLeoX/sm-contract (category baselines, two-role answers, share codes and comparison) and adhesivecheese/kinklist (six-level checklist and image export). The checklist expansion also absorbs and rewrites selected items from both projects and adds names, service rituals, games, poses, places, positions and scenario tropes from a local archive compilation; everything is re-sorted into our categories and tiers with original bilingual descriptions. Extreme and heavy items are grouped under Extreme & Edge Play; duplicate entries across categories have been merged.",
            "about.fusion.p3": "Share codes and images are generated locally in your browser and never uploaded to any third-party host or server.",
            "about.fusion.p4": "Adults 18+ only. Every practice rests on informed consent (SSC / RACK), safe words and aftercare.",
            "about.fusion.repo": "Source repository (unofficial Chinese derivative)",
            "about.fusion.orig": "Original: dkconnect/kinkxknow",
            "about.fusion.inspContract": "Inspiration: SCLeoX/sm-contract",
            "about.fusion.inspKinklist": "Inspiration: adhesivecheese/kinklist",

            "common.close": "Close",
            "common.cancel": "Cancel",
            "common.ok": "OK",
            "common.delete": "Delete",
            "common.back": "Back",

            "kl.title": "Preference Checklist | KinkXKnow",
            "kl.h1": "Preference Checklist",
            "kl.sub": "41 categories · 839 bilingual items. Six levels, stored only in your browser.",
            "kl.presetLabel": "Preset",
            "kl.preset.quick": "Quick",
            "kl.preset.classic": "Classic",
            "kl.preset.deep": "Full",
            "kl.preset.custom": "Custom",
            "kl.preset.quick.desc": "Core items, done in minutes",
            "kl.preset.classic.desc": "Daily and common interests",
            "kl.preset.deep.desc": "Every item, incl. heavy and extreme",
            "kl.customCats": "Custom categories",
            "kl.catsTitle": "Choose categories to show",
            "kl.catsAll": "Select all",
            "kl.catsNone": "Clear all",
            "kl.catsDone": "Done",
            "kl.roleLabel": "My role tendency",
            "kl.role.S": "Dominant",
            "kl.role.M": "Submissive",
            "kl.role.switch": "Switch",
            "kl.role.none": "Not set",
            "kl.search": "Search items…",
            "kl.filter.all": "All",
            "kl.filter.unset": "Unset",
            "kl.filter.done": "Filled",
            "kl.filter.limit": "Limits",
            "kl.filter.rec": "For my archetype",
            "kl.stats": "Filled {a} / {t} · Limits {l}",
            "kl.catOverall": "Category baseline",
            "kl.catInherit": "Items inherit this unless set individually; Limit folds them automatically.",
            "kl.folded": "This category is set to Limit and folded. Expand to override items.",
            "kl.unfold": "Expand items",
            "kl.fold": "Fold",
            "kl.descToggle": "Info",
            "kl.memo": "Notes & safeword (not shared by default)",
            "kl.memo.safeword": "Safeword",
            "kl.memo.limits": "Hard limits",
            "kl.memo.aftercare": "Aftercare needs",
            "kl.nickname": "Nickname (optional)",
            "kl.includeMemo": "Include notes in share code",
            "kl.includeArch": "Include my archetype tag",
            "kl.includeNick": "Include my nickname",
            "kl.btn.snapshot": "Save snapshot",
            "kl.btn.exportImg": "Export PNG",
            "kl.btn.shareCode": "Share code",
            "kl.btn.importCode": "Import code",
            "kl.btn.goCompare": "Go to compare",
            "kl.btn.copyLink": "Copy link",
            "kl.collapsed": "This category is collapsed. Expand to keep rating.",
            "kl.btn.clear": "Clear checklist",
            "kl.btn.collapseAll": "Collapse all",
            "kl.btn.expandAll": "Expand all",
            "kl.shareTitle": "Share code (send to your partner, paste in Compare)",
            "kl.importTitle": "Paste a share code",
            "kl.importBtn": "Import and replace checklist",
            "kl.copy": "Copy",
            "kl.copied": "Copied",
            "kl.importOk": "Imported {n} preferences",
            "kl.importErr": "Invalid or corrupted share code",
            "kl.snapshotPrompt": "Name this snapshot",
            "kl.snapshotSaved": "Snapshot saved to Archive",
            "kl.confirmClear": "Clear the checklist on this device? This cannot be undone.",
            "kl.privacy": "Everything stays in your browser; images are generated locally and never uploaded.",
            "kl.empty": "No matching items",
            "kl.baselineNone": "None",
            "kl.saved": "Saved",
            "kl.recHint": "Showing categories recommended for your archetype \"{name}\" (you can switch preset anytime).",
            "kl.recApplied": "Recommended categories applied",
            "kl.unsaved": "Not saved",
            "kl.notes": "Notes hidden",
            "kl.noArchetype": "No archetype yet: take the quiz to unlock recommendations.",

            "cmp.title": "Two-Player Compare | KinkXKnow",
            "cmp.h1": "Two-Player Compare",
            "cmp.sub": "Each fills the checklist, swap share codes, and get a local red-line and match report.",
            "cmp.sideA": "Side A (you)",
            "cmp.sideB": "Side B (partner)",
            "cmp.source.local": "Use this device's checklist",
            "cmp.source.snap": "Pick a saved snapshot",
            "cmp.source.code": "Paste a code for A",
            "cmp.loadA": "Load code for A",
            "cmp.loadedA": "Loaded side A",
            "cmp.pasteB": "Paste side B share code or a link containing #b=",
            "cmp.namePlaceholder": "Nickname (optional)",
            "cmp.run": "Compare",
            "cmp.reset": "Clear B",
            "cmp.err.empty": "Paste side B share code first.",
            "cmp.err.bad": "Invalid or corrupted share code. Check that it was copied fully.",
            "cmp.needB": "No local checklist for A yet. Fill the checklist first or paste a code for A.",
            "cmp.privacy": "Comparison runs entirely in your browser; nothing is uploaded.",
            "cmp.summary.rate": "Match rate",
            "cmp.summary.match": "Mutual matches",
            "cmp.summary.negotiate": "Negotiable",
            "cmp.summary.conflict": "Red-line conflicts",
            "cmp.summary.skip": "Not a fit",
            "cmp.summary.unanswered": "Unanswered",
            "cmp.group.conflict": "Red-line conflicts",
            "cmp.group.conflict.desc": "One side loves it, the other sets a limit: talk first, never push.",
            "cmp.group.negotiate": "Worth negotiating",
            "cmp.group.negotiate.desc": "Interest is not fully mutual; discuss scope and pace.",
            "cmp.group.match": "Mutual matches",
            "cmp.group.match.desc": "Both enjoy it or are willing to try.",
            "cmp.group.skip": "Not a fit",
            "cmp.group.skip.desc": "Both decline, or one sets a limit and the other is not keen.",
            "cmp.group.unanswered": "Unanswered",
            "cmp.group.unanswered.desc": "At least one side has not answered this item.",
            "cmp.exportImg": "Export report PNG",
            "cmp.editA": "Edit my checklist",
            "cmp.arch.title": "Archetype pairing",
            "cmp.arch.same": "Same archetype: easy to relate, remember differences too.",
            "cmp.arch.match": "Your archetypes complement each other well.",
            "cmp.arch.other": "Not a classic pairing, but the checklist matters more than labels.",
            "cmp.arch.none": "No archetype tags attached.",
            "cmp.noConflicts": "No red-line conflicts. Keep talking.",
            "cmp.none": "— None —",
            "cmp.resultTitle": "Comparison result",
            "cmp.source.note": "Privacy: share codes include only answers and what you opt to attach.",
            "cmp.fromSnapshot": "(from snapshot)",
            "cmp.fromCode": "(from share code)",
            "cmp.fromLocal": "(local checklist)",
            "cmp.role": "Role tendency",
            "cmp.noSide": "Not selected",

            "past.title": "Archive | KinkXKnow",
            "past.h1": "Archive",
            "past.sub": "Quiz history, checklist snapshots and backups live only in this browser.",
            "past.quiz.title": "Quiz history",
            "past.quiz.empty": "No quiz records yet. Take the quiz to start your archive.",
            "past.snap.title": "Checklist snapshots",
            "past.snap.empty": "No snapshots yet. Save one from the checklist page.",
            "past.snap.restore": "Restore",
            "past.snap.compare": "Use for compare",
            "past.snap.delete": "Delete",
            "past.snap.rename": "Rename",
            "past.snap.restored": "Restored to current checklist",
            "past.snap.sent": "Set as side A in Compare",
            "past.data.title": "Backup",
            "past.data.desc": "Export a JSON backup or restore from a file.",
            "past.data.export": "Export JSON backup",
            "past.data.import": "Import JSON backup",
            "past.data.clear": "Clear all local data",
            "past.data.imported": "Imported {n} items",
            "past.data.importErr": "Invalid backup file",
            "past.data.cleared": "Local data cleared",
            "past.data.confirmClear": "Clear all quiz and checklist data on this device? This cannot be undone.",
            "past.mode.classic": "Classic · 24",
            "past.mode.deep": "Deep · 72",
            "past.view": "View details",
            "past.hide": "Hide",
            "past.delete": "Delete",
            "past.confirmDelHistory": "Delete this quiz record?",
            "past.confirmDelSnap": "Delete this snapshot? This cannot be undone.",
            "past.answered": "Filled {a} / {t} · Limits {l}",
            "past.top": "Top archetype",
            "past.localWarning": "This browser cannot persist data (private mode or file://); data will be lost on close.",
            "past.quiz.mode": "Mode",
            "past.quiz.date": "Time",
            "past.snap.name": "Name",
            "past.snap.time": "Saved",
            "past.snap.progress": "Progress",
            "past.snap.actions": "Actions"
        }
    };

    // 各页动态文案（script.js 等通过 KXX.ui / KXX.t 读取）
    var UI = {
        zh: {
            entry: function (cur, total) { return "第 " + cur + " 题 / 共 " + total + " 题"; },
            progress: function (p) { return "已完成 " + p + "%"; },
            next: "下一题",
            view: "查看结果",
            incomplete: "这道题还没有作答。",
            reveal: "启示",
            ideal: "理想关系搭配",
            guidance: "安全指引",
            resonance: "原型共鸣度",
            retake: "重新测评",
            backHome: "返回首页",
            topStyle: "主要原型",
            secondary: "其他高共鸣原型",
            modeClassic: "经典 24 题",
            modeDeep: "深度 72 题"
        },
        en: {
            entry: function (cur, total) { return "Entry " + cur + " of " + total; },
            progress: function (p) { return p + "% Complete"; },
            next: "Next Entry",
            view: "View Results",
            incomplete: "The entry remains incomplete.",
            reveal: "The Revelation",
            ideal: "Ideal Dynamic Match",
            guidance: "Sacred Guidance",
            resonance: "Archetype Resonance",
            retake: "Retake",
            backHome: "Return to Sanctuary",
            topStyle: "Top Archetype",
            secondary: "Other Resonant Archetypes",
            modeClassic: "Classic · 24",
            modeDeep: "Deep · 72"
        }
    };

    var KEY = "kxx_lang";
    var styleInjected = false;
    var hooks = [];

    function getLang() {
        try {
            var v = localStorage.getItem(KEY);
            if (v === "zh" || v === "en") return v;
        } catch (e) { /* file:// 下 localStorage 可能不可用 */ }
        return "zh";
    }

    function t(key) {
        var lang = getLang();
        if (I18N[lang] && I18N[lang][key] != null) return I18N[lang][key];
        return I18N.zh[key] != null ? I18N.zh[key] : key;
    }

    function tf(key, vars) {
        var s = t(key);
        if (vars) {
            Object.keys(vars).forEach(function (k) {
                s = s.split("{" + k + "}").join(String(vars[k]));
            });
        }
        return s;
    }

    function pick(obj) {
        if (obj == null) return "";
        if (typeof obj === "string") return obj;
        var lang = getLang();
        return obj[lang] != null ? obj[lang] : (obj.zh != null ? obj.zh : "");
    }

    function injectStyle() {
        if (styleInjected) return;
        styleInjected = true;
        var css = "" +
            ".lang-switch{display:inline-flex;align-items:center;border:1px solid rgba(212,175,55,.5);border-radius:9999px;overflow:hidden;font-size:10px;font-weight:700;letter-spacing:.12em;line-height:1;white-space:nowrap;flex-shrink:0}" +
            ".lang-switch button{padding:6px 10px;color:rgba(255,255,255,.55);background:transparent;border:0;cursor:pointer;font:inherit;letter-spacing:inherit;transition:all .3s}" +
            ".lang-switch button:hover{color:#FF1493}" +
            ".lang-switch button.active{background:#D4AF37;color:#050a14}";
        var s = document.createElement("style");
        s.textContent = css;
        document.head.appendChild(s);
    }

    function apply(lang) {
        var dict = I18N[lang] || I18N.zh;
        document.documentElement.lang = lang === "zh" ? "zh-CN" : "en";
        document.querySelectorAll("[data-i18n]").forEach(function (el) {
            var k = el.getAttribute("data-i18n");
            if (dict[k] != null) el.textContent = dict[k];
        });
        document.querySelectorAll("[data-i18n-html]").forEach(function (el) {
            var k = el.getAttribute("data-i18n-html");
            if (dict[k] != null) el.innerHTML = dict[k];
        });
        document.querySelectorAll("[data-i18n-alt]").forEach(function (el) {
            var k = el.getAttribute("data-i18n-alt");
            if (dict[k] != null) el.setAttribute("alt", dict[k]);
        });
        document.querySelectorAll("[data-i18n-placeholder]").forEach(function (el) {
            var k = el.getAttribute("data-i18n-placeholder");
            if (dict[k] != null) el.setAttribute("placeholder", dict[k]);
        });
        document.querySelectorAll(".lang-switch [data-set-lang]").forEach(function (btn) {
            var on = btn.getAttribute("data-set-lang") === lang;
            btn.classList.toggle("active", on);
            btn.setAttribute("aria-pressed", on ? "true" : "false");
        });
        if (window.styleExplorer && typeof window.styleExplorer.refreshLanguage === "function") {
            try { window.styleExplorer.refreshLanguage(); } catch (e) { /* ignore */ }
        }
        hooks.forEach(function (fn) {
            try { fn(lang); } catch (e) { /* ignore */ }
        });
    }

    function setLang(lang) {
        if (lang !== "zh" && lang !== "en") return;
        try { localStorage.setItem(KEY, lang); } catch (e) { /* ignore */ }
        apply(lang);
    }

    function register(fn) {
        if (typeof fn === "function" && hooks.indexOf(fn) < 0) hooks.push(fn);
    }

    function bind() {
        document.addEventListener("click", function (ev) {
            var btn = ev.target && ev.target.closest ? ev.target.closest("[data-set-lang]") : null;
            if (!btn) return;
            setLang(btn.getAttribute("data-set-lang"));
        });
    }

    window.KXX = {
        getLang: getLang,
        setLang: setLang,
        t: t,
        tf: tf,
        pick: pick,
        apply: apply,
        register: register,
        ui: UI,
        dict: I18N
    };

    injectStyle();
    bind();
    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", function () { apply(getLang()); });
    } else {
        apply(getLang());
    }
})();