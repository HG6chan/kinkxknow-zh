class StyleExplorer {
    constructor() {
        this.currentStep = 0;
        this.answers = {};

        // 11 种原型：中文名 + 描述 + 理想搭配 + 安全建议
        this.styleDetails = {
            Submissive: {
                label: '臣服者', en: 'Submissive',
                desc: '在顺从与指引中获得安宁，你欣赏清晰的结构与规则。',
                match: '支配者 / 主人（Dominant / Master）',
                tips: ['明确划出边界。', '坦诚沟通。']
            },
            Brat: {
                label: '叛逆型', en: 'Brat',
                desc: '你享受带着玩心的反抗与挑逗——正是一位坚定引导者的绝佳对手。',
                match: '管教者（Disciplinarian）',
                tips: ['玩得开心，但尊重硬底线。', '确保双方都在积极同意。']
            },
            Little: {
                label: '幼态型', en: 'Little',
                desc: '你乐于扮演无忧无虑、被照顾的角色，渴望宠爱与保护。',
                match: '照顾者 / 滋养者（Caretaker / Nurturer）',
                tips: ['找一位愿意照顾你的伴侣。', '安全地探索。']
            },
            Pet: {
                label: '宠物型', en: 'Pet',
                desc: '你在亲昵、玩耍与归属的象征中如鱼得水。',
                match: '所有者 / 主人（Owner / Master）',
                tips: ['享受你们的非语言默契。', '寻找一段有照护感的关系。']
            },
            'Rope Bunny': {
                label: '绳缚爱好者', en: 'Rope Bunny',
                desc: '你痴迷于被束缚的美感与触感。',
                match: '绳师（Rigger）',
                tips: ['学习安全知识与神经走向。', '搭配一位熟练的绳师。']
            },
            Dominant: {
                label: '支配者', en: 'Dominant',
                desc: '当你自信地引领、并给出清晰期待时，你最闪耀。',
                match: '臣服者（Submissive）',
                tips: ['倾听你的伴侣。', '在掌控与关怀之间保持平衡。']
            },
            Nurturer: {
                label: '滋养者', en: 'Nurturer',
                desc: '你以温暖、支持与情感联结去引导对方。',
                match: '幼态型（Little）',
                tips: ['保持耐心。', '培养深层信任。']
            },
            Master: {
                label: '主人', en: 'Master',
                desc: '你以权威与责任感引领，看重承诺。',
                match: '臣服者 / 奴隶（Submissive / Slave）',
                tips: ['清晰协商。', '建立长期稳定的结构。']
            },
            Rigger: {
                label: '绳师', en: 'Rigger',
                desc: '你以束缚创作艺术，看重技术与手法。',
                match: '绳缚爱好者（Rope Bunny）',
                tips: ['细致钻研安全知识。', '练习绑缚的精准度。']
            },
            Caretaker: {
                label: '照顾者', en: 'Caretaker',
                desc: '你以爱意照护，把伴侣的身心安好放在中心。',
                match: '幼态型（Little）',
                tips: ['始终如一。', '以照护鼓励对方成长。']
            },
            Disciplinarian: {
                label: '管教者', en: 'Disciplinarian',
                desc: '你享受执行规则、给出坚定明确的管教。',
                match: '叛逆型 / 臣服者（Brat / Submissive）',
                tips: ['事先约定清晰规则。', '把重点放在信任与成长上。']
            }
        };

        this.questions = [
            { id: 'safeword', group: '安全', text: '在任何游戏开始之前，约定好安全词（Safeword）体系有多重要？' },
            { id: 'vulnerability', group: '安全', text: '你有多愿意向对方袒露情感上的脆弱？' },
            { id: 'checkin', group: '安全', text: '在高强度游戏过程中，「场景状态确认（scene check-in）」有多关键？' },
            { id: 'public_ack', group: '安全', text: '你如何看待在公开场合承认你们的关系动态？' },
            { id: 'aftercare', group: '安全', text: '你对「善后照护（aftercare，即场景结束后的安抚照顾）」持什么态度？' },
            { id: 'contract', group: '结构', text: '书面契约或成文规则对你有多重要？' },
            { id: 'feedback', group: '结构', text: '你有多愿意接受对方对你行为的反馈？' },
            { id: 'dynamic_type', group: '结构', text: '你更偏好 24/7 全天候的关系动态，还是仅在特定场景中展开的关系动态？' },
            { id: 'autonomy', group: '结构', text: '你愿意让渡——或要求对方让渡——多少自主权？' },
            { id: 'tasking', group: '控制', text: '你对「任务安排（Tasking，布置家务或日常任务）」感觉如何？' },
            { id: 'humiliation', group: '控制', text: '你对羞辱或贬低（Humiliation / Degradation）的接受度如何？' },
            { id: 'collaring', group: '控制', text: '用项圈（collaring）来象征承诺有多重要？' },
            { id: 'findom', group: '控制', text: '你有多愿意参与金钱支配（Financial Domination）？' },
            { id: 'ownership', group: '控制', text: '「归属 / 所有权（ownership）」这个概念对你有多重要？' },
            { id: 'impact', group: '身体', text: '你对冲击类玩法（Impact Play，如打屁股、藤条抽打）的兴趣有多大？' },
            { id: 'bondage', group: '身体', text: '你对束缚（Bondage，绳索、束缚具）的兴趣有多大？' },
            { id: 'sensory_deprivation', group: '身体', text: '你对感官剥夺（Sensory Deprivation）的接受度如何？' },
            { id: 'medical', group: '身体', text: '你对医疗主题玩法（Medical Play / Kink）感觉如何？' },
            { id: 'temp_play', group: '身体', text: '温度玩法（Temperature Play，冷热刺激）对你有多重要？' },
            { id: 'knife', group: '边界', text: '你有多愿意探索刀具玩法（Knife Play）？' },
            { id: 'breath', group: '边界', text: '你对呼吸控制 / 窒息玩法（Breath Play / Choking）的接受度如何？' },
            { id: 'scat_uro', group: '边界', text: '你对尿恋相关玩法（urophilia）感觉如何？' },
            { id: 'blood', group: '边界', text: '你对见血玩法（Blood Play）感觉如何？' },
            { id: 'pain_tolerance', group: '边界', text: '你如何看待不断挑战自己的疼痛耐受上限？' }
        ];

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

        this.init();
    }

    init() { this.renderStep(); }

    renderStep() {
        const q = this.questions[this.currentStep];
        const progress = ((this.currentStep + 1) / this.questions.length) * 100;

        document.getElementById('entry-count').textContent = `第 ${this.romanize(this.currentStep + 1)} 题 / 共 ${this.romanize(this.questions.length)} 题`;
        document.getElementById('progress-text').textContent = `已完成 ${Math.round(progress)}%`;
        document.getElementById('progress-bar').style.width = `${progress}%`;
        document.getElementById('q-category').textContent = q.group;
        document.getElementById('q-text').textContent = q.text;

        const nextBtn = document.getElementById('next-btn');
        if (nextBtn) {
            nextBtn.textContent = this.currentStep === this.questions.length - 1 ? '查看结果' : '下一题';
        }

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
                this.renderStep();
            };
            container.appendChild(btn);
        }
    }

    nextStep() {
        if (this.answers[this.questions[this.currentStep].id] === undefined) {
            alert("这道题还没有作答。");
            return;
        }
        if (this.currentStep < this.questions.length - 1) {
            this.currentStep++;
            this.renderStep();
        } else {
            this.showResults();
        }
    }

    prevStep() { if (this.currentStep > 0) { this.currentStep--; this.renderStep(); } }

    showResults() {
        const scores = this.calculateScores();
        const sortedStyles = Object.entries(scores).sort((a, b) => b[1] - a[1]);
        const topStyle = sortedStyles[0][0];
        const details = this.styleDetails[topStyle];

        confetti({ particleCount: 400, spread: 100, origin: { y: 0.6 }, colors: ['#D4AF37', '#FF1493'] });

        const card = document.getElementById('quiz-card');
        card.innerHTML = `
            <div class="flex flex-col items-center text-center gap-6 fade-in">
                <span class="text-neon-pink text-[12px] font-bold tracking-[0.5em] uppercase">启示</span>
                <h1 class="font-serif-base text-4xl md:text-6xl text-primary font-bold tracking-widest uppercase mb-2">
                    ${details.label}
                </h1>
                <p class="text-primary/60 text-sm tracking-[0.4em] uppercase">${details.en}</p>
                <p class="text-white/80 text-lg md:text-xl font-light italic max-w-2xl">「${details.desc}」</p>

                <div class="w-full grid md:grid-cols-2 gap-8 my-10 text-left">
                    <div class="p-6 rounded border border-primary/20 bg-primary/5">
                        <h4 class="text-primary font-bold uppercase tracking-widest text-xs mb-3">理想关系搭配</h4>
                        <p class="text-white font-medium">${details.match}</p>
                    </div>
                    <div class="p-6 rounded border border-neon-pink/20 bg-neon-pink/5">
                        <h4 class="text-neon-pink font-bold uppercase tracking-widest text-xs mb-3">安全指引</h4>
                        <ul class="text-white/70 text-sm space-y-2">
                            ${details.tips.map(tip => `<li>• ${tip}</li>`).join('')}
                        </ul>
                    </div>
                </div>

                <div class="w-full space-y-4">
                    <h4 class="text-white/30 font-bold uppercase tracking-[0.3em] text-[10px] mb-6">原型共鸣度</h4>
                    ${sortedStyles.slice(0, 5).map(([style, score]) => {
                        const d = this.styleDetails[style];
                        return `
                        <div class="space-y-2">
                            <div class="flex justify-between text-[10px] uppercase font-bold tracking-widest">
                                <span class="text-white/60">${d.label} <span class="text-white/30">${d.en}</span></span>
                                <span class="text-primary">${Math.max(0, Math.round(score))}%</span>
                            </div>
                            <div class="h-1 w-full bg-white/5 rounded-full overflow-hidden">
                                <div class="h-full bg-gradient-to-r from-primary to-neon-pink" style="width: ${Math.max(5, score)}%"></div>
                            </div>
                        </div>
                    `;
                    }).join('')}
                </div>

                <button onclick="window.location.href='calculator.html'" class="mt-6 px-10 py-3 border border-white/20 text-white/60 text-[10px] font-bold uppercase tracking-[0.2em] hover:border-primary hover:text-primary transition-all">
                    重新测评
                </button>
                <button onclick="window.location.href='index.html'" class="mt-4 px-12 py-4 border border-primary text-primary font-bold uppercase tracking-[0.2em] text-[10px] hover:bg-primary hover:text-background-dark transition-all">
                    返回首页
                </button>
            </div>
        `;
    }

    calculateScores() {
        const finalScores = {};
        Object.keys(this.traitWeights).forEach(style => {
            let stylePoints = 0;
            let totalPossible = 0;
            Object.entries(this.traitWeights[style]).forEach(([qid, weight]) => {
                const answer = this.answers[qid] || 0;
                stylePoints += (answer * weight);
                totalPossible += Math.abs(weight) * 10;
            });
            finalScores[style] = totalPossible > 0 ? (stylePoints / totalPossible) * 100 : 0;
        });
        return finalScores;
    }

    romanize(num) {
        const map = { X: 10, IX: 9, V: 5, IV: 4, I: 1 };
        let res = '';
        for (let i in map) { while (num >= map[i]) { res += i; num -= map[i]; } }
        return res;
    }
}
window.styleExplorer = new StyleExplorer();