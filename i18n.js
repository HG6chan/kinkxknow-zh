/* KinkXKnow 中英双语切换：默认中文，可切回 English（选择存 localStorage） */
(function () {
    var I18N = {
        zh: {
            "footer.copy": "版权所有 © 2026 KinkxKnow",

            "nav.home": "首页",
            "nav.calc": "性癖测评",
            "nav.kk": "性癖图鉴",
            "nav.about": "关于",
            "nav.shop": "周边商店",
            "nav.donate": "赞助",

            "index.title": "KinkXKnow · 欲望认知",
            "index.hero_kicker": "神圣的欲望",
            "index.hero_sub": "探索那个一直在等你的世界",
            "index.card.calc.title": "性癖测评",
            "index.card.calc.desc": "回答几道题，看清你心底真正的渴望。",
            "index.card.kk.title": "性癖图鉴",
            "index.card.kk.desc": "遍览各种性癖，深入了解这个领域。",
            "index.card.past.title": "历史结果",
            "index.card.past.desc": "重温你的性癖测评档案。",
            "index.card.about.title": "关于 Kink X Know",
            "index.card.about.desc": "关于这个项目的一切",
            "index.alt.calc": "诱惑艺术",
            "index.alt.kk": "艺术配图",
            "index.alt.past": "档案",
            "index.alt.about": "关于插画",
            "index.cta.title": "准备好踏入这片领域了吗？",
            "index.cta.desc": "了解自己所需的一切，都在这一个地方。",
            "index.cta.btn": "开始探索",

            "calc.title": "KinkXKnow - 性癖测评",
            "calc.category_init": "正在载入",
            "calc.text_init": "正在载入题目…",
            "calc.prev": "上一题",
            "calc.next": "下一题",
            "calc.hint": "0 = 完全不在意 / 完全不愿意　·　10 = 极其重要 / 非常愿意",
            "calc.footer": "版权所有 © 2026 KinkxKnow · Lucifer",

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

            "about.title": "我们的宣言 | KinkXKnow",
            "about.kicker": "一场安静的叛逆",
            "about.h1": "关于我们",
            "about.p1": "Kink X Know 诞生于一次安静的叛逆——它邀请你用智识取代禁忌，用雅致取代遮遮掩掩。这不是藏在阴影里的纵情，而是将自我探索升华为一种艺术。",
            "about.p2": "欲望一旦被精准而优雅地审视，便会成为一张人类心灵的地图。既然如此，我们又何必继续别过头去？我们还要假装自己的好奇并不存在，假装多久？",
            "about.quote": "是时候为性癖加冕，让它成为我们文化语言的一部分——让它在光天化日之下自在呼吸，不羞耻，不辩解，无可否认地属于人性。",
            "about.p4": "流行文化曾经只敢低声议论的事，如今我们坦然说出。",
            "about.anon.title": "匿名至上",
            "about.anon.h": "你的数据，只属于你。",
            "about.anon.sub": "我们计算，我们照亮，然后我们消失。",
            "about.anon.desc": "什么都不存储，什么都不占有。你的真相始终只属于你自己——不被触碰、不被索取、不可侵犯。",
            "about.arch.title": "构建者",
            "about.arch.p1": "由 <span class=\"text-white font-bold tracking-widest\">Dibyanshu（Lucifer）</span> 策划、设计并编写代码。",
            "about.arch.p2": "有意将诱惑、心理学与数据分析融为一体，只为消解羞耻，并以「被看见」取而代之。",
            "about.arch.p3": "这不是纵欲，而是让一切回归正常。",
            "about.arch.p4": "是为了让你意识到：你从未破碎，只是尚未被探索。",
            "about.est": "始于 2025",
            "about.from": "于我的书桌"
        },
        en: {
            "footer.copy": "Copyright - 2026 - KinkxKnow",

            "nav.home": "Home",
            "nav.calc": "Kink Calculator",
            "nav.kk": "Understanding Kinks",
            "nav.about": "About",
            "nav.shop": "Buy Merchandise",
            "nav.donate": "Donate",

            "index.title": "KinkXKnow",
            "index.hero_kicker": "The Sacred Desires",
            "index.hero_sub": "EXPLORE THE WORLD THAT'S WAITING FOR YOU",
            "index.card.calc.title": "Kink Calculator",
            "index.card.calc.desc": "Answer few questions and find out what actually is your secret desire.",
            "index.card.kk.title": "Understanding Kinks",
            "index.card.kk.desc": "Navigate through all the Kinks and learn and become a Kink God.",
            "index.card.past.title": "Past Results",
            "index.card.past.desc": "Revisit your Kink archives.",
            "index.card.about.title": "About Kink x Know",
            "index.card.about.desc": "Everything about the project",
            "index.alt.calc": "Seductive Art",
            "index.alt.kk": "Seductive Art",
            "index.alt.past": "Archives",
            "index.alt.about": "About Art",
            "index.cta.title": "Ready to enter the realm?",
            "index.cta.desc": "Everything you need to understand about yourself, all at one place.",
            "index.cta.btn": "Begin Exploration",

            "calc.title": "KinkXKnow - Kink Calculator",
            "calc.category_init": "Initializing",
            "calc.text_init": "Loading Exploration...",
            "calc.prev": "Back",
            "calc.next": "Next Entry",
            "calc.hint": "0 = Not important at all / Not willing at all　·　10 = Extremely important / Very willing",
            "calc.footer": "Copyright - KinkxKnow (2026 | Lucifer)",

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

            "about.title": "The Manifesto | KinkXKnow",
            "about.kicker": "A Quiet Rebellion",
            "about.h1": "About Us",
            "about.p1": "Kink X Know was conceived as an act of quiet rebellion—an invitation to replace taboo with intellect, and secrecy with refinement. This is not indulgence hidden in shadows, but self-discovery elevated into an art form.",
            "about.p2": "Desire, when examined with precision and grace, becomes a map of the human psyche. Why, then, should we continue to avert our gaze? For how long will we pretend that our curiosities do not exist?",
            "about.quote": "The time has come to crown kinks as part of our cultural language—to let them breathe in the open, unashamed, unapologetic, and undeniably human.",
            "about.p4": "What pop culture once whispered, we now articulate with confidence.",
            "about.anon.title": "Anonymity First",
            "about.anon.h": "Your data is sovereign.",
            "about.anon.sub": "We calculate. We illuminate. We disappear.",
            "about.anon.desc": "Nothing is stored. Nothing is owned. Your truth remains yours alone—untouched, unclaimed, inviolable.",
            "about.arch.title": "The Architect",
            "about.arch.p1": "Curated, designed, and coded by <span class=\"text-white font-bold tracking-widest\">Dibyanshu (Lucifer)</span>.",
            "about.arch.p2": "A deliberate fusion of seduction, psychology, and analytics crafted to dissolve shame and replace it with recognition.",
            "about.arch.p3": "This is not about indulgence. It is about normalization.",
            "about.arch.p4": "About realizing you were never broken—only unexplored.",
            "about.est": "EST. 2025",
            "about.from": "From My Desk"
        }
    };

    // 测评页动态文案（script.js 通过 KXX.ui 读取）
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
            backHome: "返回首页"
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
            backHome: "Return to Sanctuary"
        }
    };

    var KEY = "kxx_lang";
    var styleInjected = false;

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
        document.querySelectorAll(".lang-switch [data-set-lang]").forEach(function (btn) {
            var on = btn.getAttribute("data-set-lang") === lang;
            btn.classList.toggle("active", on);
            btn.setAttribute("aria-pressed", on ? "true" : "false");
        });
        if (window.styleExplorer && typeof window.styleExplorer.refreshLanguage === "function") {
            window.styleExplorer.refreshLanguage();
        }
    }

    function setLang(lang) {
        if (lang !== "zh" && lang !== "en") return;
        try { localStorage.setItem(KEY, lang); } catch (e) { /* ignore */ }
        apply(lang);
    }

    function bind() {
        document.addEventListener("click", function (ev) {
            var btn = ev.target && ev.target.closest ? ev.target.closest("[data-set-lang]") : null;
            if (!btn) return;
            setLang(btn.getAttribute("data-set-lang"));
        });
    }

    window.KXX = { getLang: getLang, setLang: setLang, t: t, apply: apply, ui: UI, dict: I18N };

    injectStyle();
    bind();
    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", function () { apply(getLang()); });
    } else {
        apply(getLang());
    }
})();