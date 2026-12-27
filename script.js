class StyleExplorer {
    constructor() {
        this.mode = 'classic';
        this.currentStep = 0;
        this.answers = {};
        this.answersByMode = { classic: {}, deep: {} };
        this.showingResults = false;
        this.shellHTML = '';
        this.shellReplaced = false;

        this.styleDetails = {
            Submissive: {
                label: { zh: '臣服者', en: 'Submissive' },
                en: 'Submissive',
                desc: {
                    zh: '在顺从与指引中获得安宁，你欣赏清晰的结构与规则。',
                    en: 'You find peace in yielding to guidance and appreciate structure.'
                },
                match: {
                    zh: '支配者 / 主人（Dominant / Master）',
                    en: 'Dominant/Master'
                },
                tips: {
                    zh: ['明确划出边界。', '坦诚沟通。'],
                    en: ['Set clear boundaries.', 'Communicate openly.']
                }
            },
            Brat: {
                label: { zh: '叛逆型', en: 'Brat' },
                en: 'Brat',
                desc: {
                    zh: '你享受带着玩心的反抗与挑逗——正是一位坚定引导者的绝佳对手。',
                    en: 'You love playful resistance and teasing—a perfect foil for a firm leader.'
                },
                match: {
                    zh: '管教者（Disciplinarian）',
                    en: 'Disciplinarian'
                },
                tips: {
                    zh: ['玩得开心，但尊重硬底线。', '确保双方都在积极同意。'],
                    en: ['Keep it fun but respect hard limits.', 'Ensure consent is active.']
                }
            },
            Little: {
                label: { zh: '幼态型', en: 'Little' },
                en: 'Little',
                desc: {
                    zh: '你乐于扮演无忧无虑、被照顾的角色，渴望宠爱与保护。',
                    en: 'You embrace a carefree, nurtured role, craving affection and protection.'
                },
                match: {
                    zh: '照顾者 / 滋养者（Caretaker / Nurturer）',
                    en: 'Caretaker/Nurturer'
                },
                tips: {
                    zh: ['找一位愿意照顾你的伴侣。', '安全地探索。'],
                    en: ['Find a nurturing partner.', 'Explore safely.']
                }
            },
            Pet: {
                label: { zh: '宠物型', en: 'Pet' },
                en: 'Pet',
                desc: {
                    zh: '你在亲昵、玩耍与归属的象征中如鱼得水。',
                    en: 'You thrive on affection, play, and symbols of ownership.'
                },
                match: {
                    zh: '所有者 / 主人（Owner / Master）',
                    en: 'Owner/Master'
                },
                tips: {
                    zh: ['享受你们的非语言默契。', '寻找一段有照护感的关系。'],
                    en: ['Enjoy your non-verbal cues.', 'Seek a caring dynamic.']
                }
            },
            'Rope Bunny': {
                label: { zh: '绳缚爱好者', en: 'Rope Bunny' },
                en: 'Rope Bunny',
                desc: {
                    zh: '你痴迷于被束缚的美感与触感。',
                    en: 'You love the art and sensation of being physically bound.'
                },
                match: {
                    zh: '绳师（Rigger）',
                    en: 'Rigger'
                },
                tips: {
                    zh: ['学习安全知识与神经走向。', '搭配一位熟练的绳师。'],
                    en: ['Learn safety and nerve awareness.', 'Pair with a skilled rigger.']
                }
            },
            Dominant: {
                label: { zh: '支配者', en: 'Dominant' },
                en: 'Dominant',
                desc: {
                    zh: '当你自信地引领、并给出清晰期待时，你最闪耀。',
                    en: 'You shine when leading with confidence and clear expectations.'
                },
                match: {
                    zh: '臣服者（Submissive）',
                    en: 'Submissive'
                },
                tips: {
                    zh: ['倾听你的伴侣。', '在掌控与关怀之间保持平衡。'],
                    en: ['Listen to your partner.', 'Balance control with care.']
                }
            },
            Nurturer: {
                label: { zh: '滋养者', en: 'Nurturer' },
                en: 'Nurturer',
                desc: {
                    zh: '你以温暖、支持与情感联结去引导对方。',
                    en: 'You guide with warmth, support, and emotional connection.'
                },
                match: {
                    zh: '幼态型（Little）',
                    en: 'Little'
                },
                tips: {
                    zh: ['保持耐心。', '培养深层信任。'],
                    en: ['Be patient.', 'Foster deep trust.']
                }
            },
            Master: {
                label: { zh: '主人', en: 'Master' },
                en: 'Master',
                desc: {
                    zh: '你以权威与责任感引领，看重承诺。',
                    en: 'You lead with authority and responsibility, valuing commitment.'
                },
                match: {
                    zh: '臣服者 / 奴隶（Submissive / Slave）',
                    en: 'Submissive/Slave'
                },
                tips: {
                    zh: ['清晰协商。', '建立长期稳定的结构。'],
                    en: ['Negotiate clearly.', 'Build long-term structure.']
                }
            },
            Rigger: {
                label: { zh: '绳师', en: 'Rigger' },
                en: 'Rigger',
                desc: {
                    zh: '你以束缚创作艺术，看重技术与手法。',
                    en: 'You create art through restraint, valuing technical skill.'
                },
                match: {
                    zh: '绳缚爱好者（Rope Bunny）',
                    en: 'Rope Bunny'
                },
                tips: {
                    zh: ['细致钻研安全知识。', '练习绑缚的精准度。'],
                    en: ['Study safety meticulously.', 'Practice precision in your ties.']
                }
            },
            Caretaker: {
                label: { zh: '照顾者', en: 'Caretaker' },
                en: 'Caretaker',
                desc: {
                    zh: '你以爱意照护，把伴侣的身心安好放在中心。',
                    en: "You nurture with love, focusing on a partner's well-being."
                },
                match: {
                    zh: '幼态型（Little）',
                    en: 'Little'
                },
                tips: {
                    zh: ['始终如一。', '以照护鼓励对方成长。'],
                    en: ['Be consistent.', 'Encourage growth through care.']
                }
            },
            Disciplinarian: {
                label: { zh: '管教者', en: 'Disciplinarian' },
                en: 'Disciplinarian',
                desc: {
                    zh: '你享受执行规则、给出坚定明确的管教。',
                    en: 'You enjoy enforcing rules and providing firm guidance.'
                },
                match: {
                    zh: '叛逆型 / 臣服者（Brat / Submissive）',
                    en: 'Brat/Submissive'
                },
                tips: {
                    zh: ['事先约定清晰规则。', '把重点放在信任与成长上。'],
                    en: ['Agree on clear rules.', 'Focus on trust and development.']
                }
            }
        };

        // 原版 24 题：文本与顺序保持不变
        this.classicQuestions = [
            { id: 'safeword', group: { zh: '安全', en: 'Safety' }, text: { zh: '在任何游戏开始之前，约定好安全词（Safeword）体系有多重要？', en: 'How important is a Safeword system established before any play?' } },
            { id: 'vulnerability', group: { zh: '安全', en: 'Safety' }, text: { zh: '你有多愿意向对方袒露情感上的脆弱？', en: 'How open are you to sharing emotional vulnerabilities?' } },
            { id: 'checkin', group: { zh: '安全', en: 'Safety' }, text: { zh: '在高强度游戏过程中，「场景状态确认（scene check-in）」有多关键？', en: 'How crucial is a "scene check-in" mechanism during intense play?' } },
            { id: 'public_ack', group: { zh: '安全', en: 'Safety' }, text: { zh: '你如何看待在公开场合承认你们的关系动态？', en: 'How do you feel about publicly acknowledging the dynamic?' } },
            { id: 'aftercare', group: { zh: '安全', en: 'Safety' }, text: { zh: '你对「善后照护（aftercare，即场景结束后的安抚照顾）」持什么态度？', en: 'What is your stance on "aftercare" (nurturing after a scene)?' } },
            { id: 'contract', group: { zh: '结构', en: 'Structure' }, text: { zh: '书面契约或成文规则对你有多重要？', en: 'How much do you value having a written contract or rules?' } },
            { id: 'feedback', group: { zh: '结构', en: 'Structure' }, text: { zh: '你有多愿意接受对方对你行为的反馈？', en: 'How open are you to receiving feedback about your behavior?' } },
            { id: 'dynamic_type', group: { zh: '结构', en: 'Structure' }, text: { zh: '你更偏好 24/7 全天候的关系动态，还是仅在特定场景中展开的关系动态？', en: 'Do you prefer a 24/7 dynamic or a scene-based dynamic?' } },
            { id: 'autonomy', group: { zh: '结构', en: 'Structure' }, text: { zh: '你愿意让渡——或要求对方让渡——多少自主权？', en: 'How much autonomy are you willing to relinquish or demand?' } },
            { id: 'tasking', group: { zh: '控制', en: 'Control' }, text: { zh: '你对「任务安排（Tasking，布置家务或日常任务）」感觉如何？', en: 'How do you feel about Tasking (assigning chores)?' } },
            { id: 'humiliation', group: { zh: '控制', en: 'Control' }, text: { zh: '你对羞辱或贬低（Humiliation / Degradation）的接受度如何？', en: 'How open are you to Humiliation or Degradation?' } },
            { id: 'collaring', group: { zh: '控制', en: 'Control' }, text: { zh: '用项圈（collaring）来象征承诺有多重要？', en: 'How important is the use of collaring to signify commitment?' } },
            { id: 'findom', group: { zh: '控制', en: 'Control' }, text: { zh: '你有多愿意参与金钱支配（Financial Domination）？', en: 'How willing are you to engage in Financial Domination?' } },
            { id: 'ownership', group: { zh: '控制', en: 'Control' }, text: { zh: '「归属 / 所有权（ownership）」这个概念对你有多重要？', en: 'How important is the concept of "ownership"?' } },
            { id: 'impact', group: { zh: '身体', en: 'Physical' }, text: { zh: '你对冲击类玩法（Impact Play，如打屁股、藤条抽打）的兴趣有多大？', en: 'How interested are you in Impact Play (spanking, caning)?' } },
            { id: 'bondage', group: { zh: '身体', en: 'Physical' }, text: { zh: '你对束缚（Bondage，绳索、束缚具）的兴趣有多大？', en: 'How interested are you in Bondage (rope, restraints)?' } },
            { id: 'sensory_deprivation', group: { zh: '身体', en: 'Physical' }, text: { zh: '你对感官剥夺（Sensory Deprivation）的接受度如何？', en: 'How open are you to Sensory Deprivation?' } },
            { id: 'medical', group: { zh: '身体', en: 'Physical' }, text: { zh: '你对医疗主题玩法（Medical Play / Kink）感觉如何？', en: 'How do you feel about Medical Play/Kink?' } },
            { id: 'temp_play', group: { zh: '身体', en: 'Physical' }, text: { zh: '温度玩法（Temperature Play，冷热刺激）对你有多重要？', en: 'How important is Temperature Play?' } },
            { id: 'knife', group: { zh: '边界', en: 'Edge' }, text: { zh: '你有多愿意探索刀具玩法（Knife Play）？', en: 'How open are you to exploring Knife Play?' } },
            { id: 'breath', group: { zh: '边界', en: 'Edge' }, text: { zh: '你对呼吸控制 / 窒息玩法（Breath Play / Choking）的接受度如何？', en: 'How open are you to Breath Play/Choking?' } },
            { id: 'scat_uro', group: { zh: '边界', en: 'Edge' }, text: { zh: '你对尿恋相关玩法（urophilia）感觉如何？', en: 'How comfortable are you with urophilic play?' } },
            { id: 'blood', group: { zh: '边界', en: 'Edge' }, text: { zh: '你对见血玩法（Blood Play）感觉如何？', en: 'How do you feel about Blood Play?' } },
            { id: 'pain_tolerance', group: { zh: '边界', en: 'Edge' }, text: { zh: '你如何看待不断挑战自己的疼痛耐受上限？', en: 'How do you feel about pushing Pain Tolerance?' } }
        ];
        this.questions = this.classicQuestions;

        // 原版 11 原型权重矩阵：保持不变
        this.traitWeights = {
            Submissive: { safeword: 1, vulnerability: 2, contract: 1, autonomy: 1 },
            Brat: { autonomy: -1, humiliation: 1, impact: 1, feedback: -1 },
            Little: { vulnerability: 2, aftercare: 2, medical: 1 },
            Pet: { public_ack: 2, collaring: 2, ownership: 2, bondage: 1 },
            'Rope Bunny': { bondage: 2, sensory_deprivation: 2, temp_play: 1 },
            Dominant: { contract: 2, autonomy: -1, tasking: 1 },
            Nurturer: { safeword: 2, vulnerability: 1, checkin: 2, aftercare: 2 },
            Master: { contract: 2, dynamic_type: 2, ownership: 2, collaring: 2 },
            Rigger: { bondage: 2, sensory_deprivation: 1, temp_play: 1 },
            Caretaker: { checkin: 2, aftercare: 2, medical: 1 },
            Disciplinarian: { contract: 2, tasking: 2, impact: 2, feedback: 2 }
        };

        this.deepQuestions = Array.isArray(window.KXX_DEEP_QUESTIONS) ? window.KXX_DEEP_QUESTIONS : [];

        this.init();
    }

    lang() { return window.KXX ? KXX.getLang() : 'zh'; }
    ui() { const l = this.lang(); return KXX.ui[l] || KXX.ui.zh; }

    init() {
        const card = document.getElementById('quiz-card');
        if (card) this.shellHTML = card.innerHTML;
        this.restoreDraft();
        this.applyModeQuestions();
        this.bindModeBar();
        this.renderModeBar();
        this.renderStep();
    }

    /* ---------- 模式与题库 ---------- */
    applyModeQuestions() {
        this.questions = this.mode === 'deep'
            ? this.classicQuestions.concat(this.deepQuestions)
            : this.classicQuestions;
    }

    setMode(mode) {
        if (mode !== 'classic' && mode !== 'deep') return;
        if (mode === this.mode) return;
        this.answersByMode[this.mode] = Object.assign({}, this.answers);
        this.mode = mode;
        this.answers = Object.assign({}, this.answersByMode[mode] || {});
        this.currentStep = 0;
        this.showingResults = false;
        this.applyModeQuestions();
        // 找到第一个未作答的题，方便继续
        let firstUnanswered = -1;
        for (let i = 0; i < this.questions.length; i++) {
            if (this.answers[this.questions[i].id] === undefined) { firstUnanswered = i; break; }
        }
        this.currentStep = firstUnanswered === -1 ? 0 : firstUnanswered;
        this.saveDraft();
        this.renderModeBar();
        this.renderStep();
    }

    bindModeBar() {
        const bc = document.getElementById('mode-classic');
        const bd = document.getElementById('mode-deep');
        if (bc) bc.onclick = () => this.setMode('classic');
        if (bd) bd.onclick = () => this.setMode('deep');
        const rr = document.getElementById('resume-restart');
        if (rr) rr.onclick = () => this.resetProgress();
    }

    renderModeBar() {
        const bc = document.getElementById('mode-classic');
        const bd = document.getElementById('mode-deep');
        const hint = document.getElementById('mode-hint');
        const L = this.ui();
        const base = 'flex-1 px-3 py-2 text-[11px] md:text-xs font-bold tracking-[0.15em] uppercase border rounded transition-all';
        const on = 'border-primary bg-primary/15 text-primary shadow-[0_0_18px_rgba(212,175,55,0.25)]';
        const off = 'border-white/10 text-white/45 hover:border-primary/60 hover:text-primary/80';
        if (bc) {
            bc.className = base + ' ' + (this.mode === 'classic' ? on : off);
            bc.setAttribute('aria-pressed', this.mode === 'classic' ? 'true' : 'false');
        }
        if (bd) {
            bd.className = base + ' ' + (this.mode === 'deep' ? on : off);
            bd.setAttribute('aria-pressed', this.mode === 'deep' ? 'true' : 'false');
        }
        if (hint) hint.textContent = window.KXX ? KXX.t('calc.modeHint') : '';
        const note = document.getElementById('mode-count');
        if (note) note.textContent = (this.mode === 'deep' ? L.modeDeep : L.modeClassic) + ' · ' + this.questions.length;
    }

    /* ---------- 草稿持久化 ---------- */
    saveDraft() {
        if (!window.KXXStore) return;
        this.answersByMode[this.mode] = Object.assign({}, this.answers);
        KXXStore.write(KXXStore.KEYS.DRAFT, {
            mode: this.mode,
            currentStep: this.currentStep,
            answers: this.answers,
            byMode: this.answersByMode,
            updatedAt: KXXStore.now()
        });
        const el = document.getElementById('save-note');
        if (el) {
            el.textContent = this.ui().saved || '';
            el.classList.remove('opacity-0');
            clearTimeout(this._saveTimer);
            this._saveTimer = setTimeout(() => el.classList.add('opacity-0'), 1400);
        }
    }

    restoreDraft() {
        if (!window.KXXStore) return;
        const d = KXXStore.read(KXXStore.KEYS.DRAFT, null);
        if (!d || typeof d !== 'object') return;
        const hasAnswers = d.answers && typeof d.answers === 'object' && Object.keys(d.answers).length > 0;
        const hasProgress = typeof d.currentStep === 'number' && d.currentStep > 0;
        if (!hasAnswers && !hasProgress) return;
        if (d.mode === 'deep' || d.mode === 'classic') this.mode = d.mode;
        this.answersByMode = Object.assign({ classic: {}, deep: {} }, d.byMode || {});
        this.answers = Object.assign({}, d.answers || this.answersByMode[this.mode] || {});
        this.answersByMode[this.mode] = Object.assign({}, this.answers);
        this.currentStep = Math.max(0, Math.min(Number(d.currentStep) || 0, (this.mode === 'deep' ? this.classicQuestions.length + this.deepQuestions.length : this.classicQuestions.length) - 1));
        const note = document.getElementById('resume-note');
        if (note) {
            note.classList.remove('hidden');
            note.classList.add('flex');
        }
    }

    resetProgress() {
        this.answers = {};
        this.answersByMode[this.mode] = {};
        this.currentStep = 0;
        this.showingResults = false;
        if (window.KXXStore) KXXStore.remove(KXXStore.KEYS.DRAFT);
        const note = document.getElementById('resume-note');
        if (note) { note.classList.add('hidden'); note.classList.remove('flex'); }
        this.renderStep();
    }

    /* ---------- 做题 ---------- */
    renderStep() {
        const card = document.getElementById('quiz-card');
        if (!card) return;
        this.showingResults = false;
        if (this.shellReplaced) {
            card.innerHTML = this.shellHTML;
            this.shellReplaced = false;
            // shellHTML 是页面初始（默认中文）的骨架，重新注入后要按当前语言补译一次
            if (window.KXX) {
                card.querySelectorAll('[data-i18n]').forEach((el) => {
                    el.textContent = KXX.t(el.getAttribute('data-i18n'));
                });
            }
        }
        const L = this.ui();
        const q = this.questions[this.currentStep];
        if (!q) return;
        const progress = ((this.currentStep + 1) / this.questions.length) * 100;

        document.getElementById('entry-count').textContent = L.entry(this.romanize(this.currentStep + 1), this.romanize(this.questions.length));
        document.getElementById('progress-text').textContent = L.progress(Math.round(progress));
        document.getElementById('progress-bar').style.width = `${progress}%`;
        document.getElementById('q-category').textContent = q.group[this.lang()];
        document.getElementById('q-text').textContent = q.text[this.lang()];

        const nextBtn = document.getElementById('next-btn');
        if (nextBtn) {
            nextBtn.textContent = this.currentStep === this.questions.length - 1 ? L.view : L.next;
        }
        const prevBtn = document.getElementById('prev-btn');
        if (prevBtn) prevBtn.disabled = this.currentStep === 0;

        const container = document.getElementById('scale-container');
        container.innerHTML = '';
        for (let i = 0; i <= 10; i++) {
            const btn = document.createElement('button');
            const active = this.answers[q.id] === i;
            btn.className = active
                ? "size-12 md:size-14 rounded border-2 border-neon-pink bg-neon-pink/10 text-primary font-bold text-xl shadow-[0_0_20px_rgba(255,20,147,0.3)] scale-110"
                : "size-10 md:size-12 rounded border border-white/10 text-white/40 hover:border-primary transition-all";
            btn.textContent = i;
            btn.onclick = () => {
                this.answers[q.id] = i;
                this.saveDraft();
                this.renderStep();
            };
            container.appendChild(btn);
        }
        const modeTag = document.getElementById('mode-tag');
        if (modeTag) {
            const isDeepQ = q.id && q.id.charAt(0) === 'd' && q.id.length === 3 && this.mode === 'deep';
            modeTag.textContent = isDeepQ && window.KXX ? KXX.t('calc.deepBadge') : '';
        }
    }

    nextStep() {
        if (this.answers[this.questions[this.currentStep].id] === undefined) {
            alert(this.ui().incomplete);
            return;
        }
        if (this.currentStep < this.questions.length - 1) {
            this.currentStep++;
            this.saveDraft();
            this.renderStep();
        } else {
            this.showResults(true, true);
        }
    }

    prevStep() {
        if (this.currentStep > 0) {
            this.currentStep--;
            this.saveDraft();
            this.renderStep();
        }
    }

    // 语言切换后刷新当前视图：做题中重绘当前题，结果页重绘结果（不重放彩带、不重复写历史）
    refreshLanguage() {
        this.renderModeBar();
        if (this.showingResults) {
            this.showResults(false, false);
        } else {
            this.renderStep();
        }
    }

    aggregateWeights() {
        const merged = {};
        Object.keys(this.styleDetails).forEach((style) => {
            merged[style] = Object.assign({}, this.traitWeights[style] || {});
        });
        if (this.mode === 'deep' && this.deepQuestions.length) {
            this.deepQuestions.forEach((q) => {
                if (!q.weights) return;
                Object.keys(q.weights).forEach((style) => {
                    if (!merged[style]) merged[style] = {};
                    merged[style][q.id] = (merged[style][q.id] || 0) + q.weights[style];
                });
            });
        }
        return merged;
    }

    calculateScores() {
        const weights = this.aggregateWeights();
        const finalScores = {};
        Object.keys(weights).forEach(style => {
            let stylePoints = 0;
            let totalPossible = 0;
            Object.entries(weights[style]).forEach(([qid, weight]) => {
                const answer = this.answers[qid] || 0;
                stylePoints += (answer * weight);
                totalPossible += Math.abs(weight) * 10;
            });
            finalScores[style] = totalPossible > 0 ? (stylePoints / totalPossible) * 100 : 0;
        });
        return finalScores;
    }

    recordHistory(scores, topStyle) {
        if (!window.KXXStore) return;
        const list = KXXStore.read(KXXStore.KEYS.HISTORY, []);
        const rounded = {};
        Object.keys(scores).forEach((k) => { rounded[k] = Math.round(scores[k] * 10) / 10; });
        const qa = [];
        this.questions.forEach((q) => {
            if (this.answers[q.id] !== undefined) {
                qa.push({ id: q.id, g: q.group, t: q.text, a: this.answers[q.id] });
            }
        });
        list.unshift({
            id: KXXStore.uid(),
            ts: KXXStore.now(),
            mode: this.mode,
            top: topStyle,
            scores: rounded,
            total: this.questions.length,
            answers: Object.assign({}, this.answers),
            qa: qa
        });
        KXXStore.write(KXXStore.KEYS.HISTORY, list.slice(0, 20));
    }

    showResults(celebrate = true, record = true) {
        this.showingResults = true;
        const card = document.getElementById('quiz-card');
        if (!card) return;
        const lang = this.lang();
        const L = this.ui();
        const scores = this.calculateScores();
        const sortedStyles = Object.entries(scores).sort((a, b) => b[1] - a[1]);
        const topStyle = sortedStyles[0][0];
        const details = this.styleDetails[topStyle];

        if (record) {
            this.recordHistory(scores, topStyle);
            if (window.KXXStore) KXXStore.remove(KXXStore.KEYS.DRAFT);
            const note = document.getElementById('resume-note');
            if (note) { note.classList.add('hidden'); note.classList.remove('flex'); }
        }

        if (celebrate && typeof confetti === 'function') {
            confetti({ particleCount: 400, spread: 100, origin: { y: 0.6 }, colors: ['#D4AF37', '#FF1493'] });
        }

        const subtitle = lang === 'zh'
            ? `<p class="text-primary/60 text-sm tracking-[0.4em] uppercase">${details.en}</p>`
            : '';

        const modeBadge = `<span class="inline-flex items-center px-3 py-1 rounded-full border border-primary/40 bg-primary/10 text-primary text-[10px] font-bold tracking-[0.25em] uppercase">${this.mode === 'deep' ? L.modeDeep : L.modeClassic}</span>`;

        const quoteOpen = lang === 'zh' ? '「' : '“';
        const quoteClose = lang === 'zh' ? '」' : '”';
        // 这两个按钮文案此前误取 UI 里不存在的键，页面上会直接显示 undefined
        const toChecklistLabel = window.KXX ? KXX.t('calc.toChecklist') : '带着结果去勾选偏好';
        const toHistoryLabel = window.KXX ? KXX.t('calc.toHistory') : '查看历史档案';
        card.innerHTML = `
            <div class="flex flex-col items-center text-center gap-6 fade-in">
                <div class="flex items-center gap-3">${modeBadge}<span id="mode-tag" class="text-white/35 text-[10px] tracking-[0.2em] uppercase"></span></div>
                <span class="text-neon-pink text-[12px] font-bold tracking-[0.5em] uppercase">${L.reveal}</span>
                <h1 class="font-serif-base text-4xl md:text-6xl text-primary font-bold tracking-widest uppercase mb-2">
                    ${details.label[lang]}
                </h1>
                ${subtitle}
                <p class="text-white/80 text-lg md:text-xl font-light italic max-w-2xl">${quoteOpen}${details.desc[lang]}${quoteClose}</p>

                <div class="w-full grid md:grid-cols-2 gap-8 my-10 text-left">
                    <div class="p-6 rounded border border-primary/20 bg-primary/5">
                        <h4 class="text-primary font-bold uppercase tracking-widest text-xs mb-3">${L.ideal}</h4>
                        <p class="text-white font-medium">${details.match[lang]}</p>
                    </div>
                    <div class="p-6 rounded border border-neon-pink/20 bg-neon-pink/5">
                        <h4 class="text-neon-pink font-bold uppercase tracking-widest text-xs mb-3">${L.guidance}</h4>
                        <ul class="text-white/70 text-sm space-y-2">
                            ${details.tips[lang].map(tip => `<li>• ${tip}</li>`).join('')}
                        </ul>
                    </div>
                </div>

                <div class="w-full space-y-4">
                    <h4 class="text-white/30 font-bold uppercase tracking-[0.3em] text-[10px] mb-6">${L.resonance}</h4>
                    ${sortedStyles.slice(0, 5).map(([style, score]) => {
                        const d = this.styleDetails[style];
                        const name = lang === 'zh'
                            ? `${d.label.zh} <span class="text-white/30">${d.en}</span>`
                            : `${d.label.en}`;
                        return `
                        <div class="space-y-2">
                            <div class="flex justify-between text-[10px] uppercase font-bold tracking-widest">
                                <span class="text-white/60">${name}</span>
                                <span class="text-primary">${Math.max(0, Math.round(score))}%</span>
                            </div>
                            <div class="h-1 w-full bg-white/5 rounded-full overflow-hidden">
                                <div class="h-full bg-gradient-to-r from-primary to-neon-pink" style="width: ${Math.max(5, Math.min(100, Math.round(score)))}%"></div>
                            </div>
                        </div>
                    `;
                    }).join('')}
                </div>

                <div class="w-full mt-8 pt-6 border-t border-white/10 flex flex-col sm:flex-row sm:flex-wrap justify-center gap-3">
                    <button id="to-checklist-btn" type="button" class="px-8 py-4 bg-primary text-background-dark font-bold uppercase tracking-[0.2em] text-[10px] hover:bg-gold-glow transition-all">
                        ${toChecklistLabel}
                    </button>
                    <button id="to-history-btn" type="button" class="px-8 py-4 border border-neon-pink/60 text-neon-pink font-bold uppercase tracking-[0.2em] text-[10px] hover:bg-neon-pink hover:text-background-dark transition-all">
                        ${toHistoryLabel}
                    </button>
                    <button id="retake-btn" type="button" class="px-8 py-4 border border-white/20 text-white/60 text-[10px] font-bold uppercase tracking-[0.2em] hover:border-primary hover:text-primary transition-all">
                        ${L.retake}
                    </button>
                    <button id="back-home-btn" type="button" class="px-8 py-4 border border-white/20 text-white/50 text-[10px] font-bold uppercase tracking-[0.2em] hover:border-primary hover:text-primary transition-all">
                        ${L.backHome}
                    </button>
                </div>
                <p class="text-white/25 text-[11px]">${window.KXX ? KXX.t('calc.confettiHint') : ''}</p>
            </div>
        `;
        this.shellReplaced = true;

        const toChecklist = document.getElementById('to-checklist-btn');
        if (toChecklist) toChecklist.onclick = () => this.goChecklist(topStyle);
        const toHistory = document.getElementById('to-history-btn');
        if (toHistory) toHistory.onclick = () => this.goHistory();
        const retake = document.getElementById('retake-btn');
        if (retake) retake.onclick = () => this.restart();
        const backHome = document.getElementById('back-home-btn');
        if (backHome) backHome.onclick = () => { window.location.href = 'index.html'; };
    }

    goChecklist(archetype) {
        const q = archetype ? ('?arch=' + encodeURIComponent(archetype)) : '';
        window.location.href = 'kinklist.html' + q;
    }

    goHistory() {
        window.location.href = 'past.html';
    }

    restart() {
        this.answers = {};
        this.answersByMode[this.mode] = {};
        this.currentStep = 0;
        this.showingResults = false;
        if (window.KXXStore) KXXStore.remove(KXXStore.KEYS.DRAFT);
        this.renderStep();
        const card = document.getElementById('quiz-card');
        if (card && card.scrollIntoView) card.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }

    romanize(num) {
        // 需覆盖深度版 72 题：补上 100/90/50/40，避免 70 被写成 XXXXXXX
        const map = { C: 100, XC: 90, L: 50, XL: 40, X: 10, IX: 9, V: 5, IV: 4, I: 1 };
        let n = Math.max(0, Math.floor(Number(num) || 0));
        let res = '';
        for (let i in map) { while (n >= map[i]) { res += i; n -= map[i]; } }
        return res;
    }
}
window.styleExplorer = new StyleExplorer();