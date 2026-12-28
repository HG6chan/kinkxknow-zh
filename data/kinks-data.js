/* KinkXKnow 偏好清单题库（中英双语）
 * 说明：参考了 SCLeoX/sm-contract 的「整体态度 + 子项、双角色视角」与 adhesivecheese/kinklist 的
 * 「六档勾选、分类清单」交互思路；并在扩充时吸收了 KinkXKnow 之外的 kinklist 与 sm-contract 条目，按本分类与 tier 重新归类，双语说明均为本项目独立改写，中英一一对应。
 * 仅面向 18 岁以上成年人；一切玩法以知情同意（SSC / RACK）为前提。
 * 层级 tier：1 = 精简必备，2 = 经典，3 = 完整（深度/重度）。
 */
(function (root) {
  'use strict';

  var LEVELS = [
    { v: 5, key: 'favorite', zh: '最爱', en: 'Favorite', color: '#FF1493' },
    { v: 4, key: 'like', zh: '喜欢', en: 'Like', color: '#D4AF37' },
    { v: 3, key: 'indifferent', zh: '无感', en: 'Indifferent', color: '#8A8FA3' },
    { v: 2, key: 'maybe', zh: '也许', en: 'Maybe', color: '#7B68EE' },
    { v: 1, key: 'limit', zh: '底线', en: 'Limit', color: '#E5484D' },
    { v: 0, key: 'unset', zh: '未填', en: 'Not set', color: '#343B4D' }
  ];

  var INTENSITY = {
    m: { key: 'mild', zh: '温和', en: 'Mild', color: '#6FCF97' },
    d: { key: 'medium', zh: '中等', en: 'Medium', color: '#D4AF37' },
    h: { key: 'heavy', zh: '重度', en: 'Heavy', color: '#F2994A' },
    x: { key: 'extreme', zh: '极限', en: 'Extreme', color: '#E5484D' }
  };

  var PRESETS = {
    quick: { zh: '精简', en: 'Quick', descZh: '每类挑出核心条目，几分钟勾完', descEn: 'Core items only, done in minutes', maxTier: 1 },
    classic: { zh: '经典', en: 'Classic', descZh: '覆盖日常与常见玩法的均衡版本', descEn: 'Balanced daily and common interests', maxTier: 2 },
    deep: { zh: '完整', en: 'Full', descZh: '全部条目，含重度与极限分类', descEn: 'Every item, including heavy and extreme', maxTier: 3 }
  };

  var ROLE_TAGS = {
    S: { zh: '主导方', en: 'Dominant side' },
    M: { zh: '臣服方', en: 'Submissive side' },
    switch: { zh: '可切换', en: 'Switch' },
    '': { zh: '不填', en: 'Prefer not to say' }
  };

  // 分类字段：null = 通用单列；[aZh, aEn, bZh, bEn] = 双视角两列
  var F = {
    self: ['自己', 'Self', '对方', 'Partner'],
    dom: ['作为支配方', 'As dominant', '作为臣服方', 'As submissive'],
    give: ['作为施加方', 'As giver', '作为承受方', 'As receiver'],
    act: ['给予', 'Giving', '接受', 'Receiving'],
    owner: ['作为主人', 'As owner', '作为宠物', 'As pet']
  };

  var RAW = [
    ['body', '身体与外貌', 'Body & Appearance', null,
      '对伴侣（或自己）身体特征的偏爱。', 'Which physical traits draw your eye.',
      ['Pet', 'Little', 'Nurturer'], [
        ['face', '颜值与气质', 'Face & vibe', '对好看的脸与整体气质有好感。', 'Attraction to a handsome face and overall vibe.', 'm', 1],
        ['slim', '偏瘦', 'Slim', '喜欢瘦削纤细的体型。', 'Prefers a slim, slender build.', 'm', 2],
        ['curvy', '丰腴', 'Curvy', '喜欢丰满有肉感的体型。', 'Prefers a fuller, curvy figure.', 'm', 2],
        ['fit', '肌肉线条', 'Fit & toned', '喜欢紧实有力量感的身体。', 'Attracted to a toned, athletic body.', 'm', 2],
        ['tall', '个子高', 'Tall', '喜欢高挑的身材。', 'Prefers a tall partner.', 'm', 3],
        ['petite', '个子娇小', 'Petite', '喜欢娇小玲珑的身材。', 'Prefers a petite partner.', 'm', 3],
        ['chest', '胸部', 'Chest', '对胸部的大小与形状有偏好。', 'Has a preference for chest size and shape.', 'm', 2],
        ['legs', '双腿', 'Legs', '喜欢修长或有线条的双腿。', 'Loves long or shapely legs.', 'm', 2],
        ['feet', '足部', 'Feet', '对脚踝、脚背与脚趾的线条有特别喜爱。', 'Has a special fondness for feet and toes.', 'm', 2],
        ['hands', '手部', 'Hands', '喜欢修长好看的手。', 'Likes graceful, attractive hands.', 'm', 3],
        ['voice', '声音', 'Voice', '对低沉或温柔的声线很敏感。', 'Sensitive to a deep or gentle voice.', 'm', 2],
        ['scent', '气息', 'Scent', '喜欢对方身上干净好闻的味道。', 'Loves a clean, pleasant scent on a partner.', 'm', 2],
        ['hair', '头发', 'Hair', '在意发质、发型或长短发。', 'Cares about hair texture and style.', 'm', 3],
        ['tattoo', '纹身', 'Tattoos', '觉得纹身很有吸引力。', 'Finds tattoos very attractive.', 'm', 3],
        ['piercing', '穿孔饰品', 'Piercings', '喜欢耳钉、体环等饰品。', 'Likes earrings, body rings and piercings.', 'm', 3],
        ['hairbody', '体毛', 'Body hair', '对体毛浓密或修剪干净有偏好。', 'Has a preference about body hair.', 'm', 3],
        ['skin', '肤质', 'Skin', '喜欢细腻或有健康光泽的肤质。', 'Likes smooth or glowing skin.', 'm', 2],
        ['eyes', '眼神', 'Eyes', '被对方的眼神深深吸引。', 'Drawn in by a partner\'s gaze.', 'm', 2]
      ]],
    ['clothing', '穿着与装扮', 'Dress & Attire', F.self,
      '服装、材质与装扮带来的吸引力。', 'Clothing, fabrics and dress-up.',
      ['Dominant', 'Pet', 'Submissive'], [
        ['stay', '保持衣着', 'Stay dressed', '互动时不全脱，保留衣着。', 'Keeping clothes on during play.', 'm', 2],
        ['lingerie', '内衣', 'Lingerie', '蕾丝或成套内衣。', 'Lace or matching lingerie.', 'm', 1],
        ['stockings', '长袜与丝袜', 'Stockings', '丝袜、过膝袜等。', 'Stockings, thigh-highs and the like.', 'm', 1],
        ['heels', '高跟鞋', 'High heels', '细高跟或厚底鞋。', 'Stilettos or platform heels.', 'm', 2],
        ['uniform', '制服', 'Uniform', '护士、职场等制服（成年人角色）。', 'Nurse, office and other adult uniforms.', 'm', 2],
        ['office', '职场装扮', 'Office wear', '西装、套装等职业打扮。', 'Suits and professional outfits.', 'm', 2],
        ['school', '校园风穿搭', 'Preppy style', '成年人的学院风穿搭。', 'Adult preppy or collegiate style.', 'm', 3],
        ['leather', '皮革', 'Leather', '皮衣、皮裤或皮裙。', 'Leather jackets, trousers or skirts.', 'm', 2],
        ['latex', '乳胶', 'Latex', '乳胶或漆皮材质。', 'Latex or patent leather outfits.', 'm', 3],
        ['cosplay', '角色服装', 'Cosplay', '动漫或游戏角色的服装。', 'Anime or game character costumes.', 'm', 2],
        ['crossdress', '变装', 'Crossdressing', '换上异性风格的服装。', 'Wearing clothing styled for another gender.', 'm', 3],
        ['maid', '女仆与管家装', 'Maid & butler', '服务生风格的装扮。', 'Maid or butler style outfits.', 'm', 3],
        ['nun', '神职风装扮', 'Nun-style', '带有禁欲感的宗教风装扮。', 'Ascetic religious-style costume.', 'm', 3],
        ['gloves', '手套', 'Gloves', '长手套或皮手套。', 'Long or leather gloves.', 'm', 3],
        ['mask', '面具', 'Mask', '眼罩、口罩或面具。', 'Eye masks, face masks or masquerade masks.', 'm', 3],
        ['collarwear', '项圈配饰', 'Collar accessory', '可日常佩戴的项圈式饰物。', 'A collar-style accessory for daily wear.', 'm', 2],
        ['bare', '完全赤裸', 'Bare skin', '一丝不挂的亲密。', 'Being completely undressed together.', 'm', 2]
      ]],
    ['roles', '角色与称呼', 'Roles & Honorifics', F.dom,
      '关系中的身份、称谓与角色扮演。', 'Titles, names and the roles you enjoy.',
      ['Master', 'Submissive', 'Disciplinarian'], [
        ['master', '主人 / 女王', 'Master / Mistress', '被称呼为主人、女王等。', 'Being called Master, Mistress and so on.', 'm', 1],
        ['daddy', '爸爸 / 妈妈', 'Daddy / Mommy', '带有照护感的权威称呼（成年人之间）。', 'A caring authority title between adults.', 'm', 2],
        ['owner', '所有者', 'Owner', '被视为拥有对方身份的所有者。', 'Being regarded as the owner of a partner.', 'm', 2],
        ['title', '正式敬称', 'Sir / Madam', '正式而克制的称呼。', 'Formal and restrained forms of address.', 'm', 2],
        ['slave', '奴隶 / 仆从', 'Slave / servant', '被称呼为奴、仆从等。', 'Being addressed as slave or servant.', 'm', 2],
        ['petname', '宠物昵称', 'Pet name', '被冠以小狗、小猫等昵称。', 'Being given puppy, kitten or similar names.', 'm', 2],
        ['brat', '叛逆小恶魔', 'Brat', '叛逆挑逗的称呼。', 'A teasing, rebellious nickname.', 'm', 2],
        ['teacher', '老师 / 学生', 'Teacher / student', '师生身份的扮演（均为成年人）。', 'Teacher and student roleplay between adults.', 'm', 2],
        ['doctor', '医生 / 病人', 'Doctor / patient', '医疗情景的角色扮演。', 'Medical scenario roleplay.', 'm', 2],
        ['boss', '上司 / 下属', 'Boss / subordinate', '职场权力关系的扮演。', 'Workplace power-dynamic roleplay.', 'm', 2],
        ['coach', '教练 / 学员', 'Coach / trainee', '训练督导式的关系。', 'A coaching and training relationship.', 'm', 3],
        ['custom', '专属称呼', 'Custom title', '只属于两人的秘密约定称呼。', 'A secret title only the two of you use.', 'm', 3]
      ]],
    ['partners', '伴侣与关系形式', 'Partners & Dynamics', null,
      '你期待的是一段怎样的关系。', 'What kind of relationship you are looking for.',
      ['Master', 'Submissive', 'Nurturer'], [
        ['mono', '一对一专属', 'Exclusive', '排他的单一伴侣关系。', 'A committed, exclusive partnership.', 'm', 1],
        ['ds', '主奴关系', 'D/s dynamic', '长期的主从动态。', 'A lasting dominant-submissive dynamic.', 'm', 1],
        ['switch', '可切换角色', 'Switch', '根据状态切换主导与臣服。', 'Switching between dominant and submissive roles.', 'm', 1],
        ['247', '全天候动态', '24/7 dynamic', '24/7 持续的角色关系。', 'A dynamic that runs around the clock.', 'm', 2],
        ['scene', '场景式动态', 'Scene-based', '只在约定的时间与场景进入角色。', 'Roles only within agreed times and scenes.', 'm', 2],
        ['playmate', '玩伴关系', 'Play partners', '轻松、不绑定长期承诺的玩伴。', 'Lighthearted play without long-term commitment.', 'm', 2],
        ['open', '开放式关系', 'Open relationship', '双方知情同意下的多元关系。', 'A consensually non-monogamous relationship.', 'm', 2],
        ['love', '以感情为前提', 'Romance first', '先有感情再探索玩法。', 'Emotional connection before play.', 'm', 2],
        ['online', '线上为主', 'Online dynamic', '以网络互动为主的关系。', 'A relationship mostly conducted online.', 'm', 2],
        ['longterm', '长期稳定承诺', 'Long-term commitment', '看重长期经营与承诺。', 'Values long-term effort and commitment.', 'm', 2],
        ['contract', '书面约定', 'Written agreement', '把规则与共识写下来。', 'Putting rules and agreements in writing.', 'm', 3],
        ['mentor', '引导式关系', 'Guided mentorship', '有经验的一方带新手。', 'An experienced partner guiding a newcomer.', 'm', 3]
      ]],
    ['vanilla', '常规亲密', 'Vanilla & Intimacy', F.act,
      '不以权力交换为核心的常规亲密互动。', 'Everyday intimacy outside power exchange.',
      ['Nurturer', 'Caretaker', 'Dominant'], [
        ['kiss', '亲吻', 'Kissing', '唇吻与深吻。', 'Soft kisses and deep kisses.', 'm', 1],
        ['cuddle', '拥抱依偎', 'Cuddling', '贴靠、拥抱与依偎。', 'Holding and snuggling together.', 'm', 1],
        ['foreplay', '前戏爱抚', 'Foreplay', '互相抚摸与调情。', 'Touching and teasing each other.', 'm', 1],
        ['oral_give', '为对方口交', 'Giving oral', '用口部侍奉对方。', 'Pleasuring a partner with the mouth.', 'm', 1],
        ['oral_receive', '被口交', 'Receiving oral', '接受对方的口部侍奉。', 'Receiving oral pleasure from a partner.', 'm', 1],
        ['handjob', '手部刺激', 'Hand job', '用手给予或接受刺激。', 'Stimulating or being stimulated by hand.', 'm', 2],
        ['fingering', '手指进入', 'Fingering', '用手指进行进入式刺激。', 'Penetration with fingers.', 'm', 2],
        ['mutual', '相互自慰', 'Mutual masturbation', '彼此抚慰或一起自慰。', 'Touching yourselves together.', 'm', 2],
        ['dry_hump', '隔衣摩擦', 'Grinding', '不脱衣的贴靠摩擦。', 'Grinding with clothes on.', 'm', 2],
        ['slow', '缓慢绵长', 'Slow intimacy', '慢慢来、重过程的亲密。', 'Unhurried, process-focused intimacy.', 'm', 1],
        ['rough', '激烈粗犷', 'Rough sex', '节奏强烈、用力。', 'Intense, vigorous intimacy.', 'm', 2],
        ['quickie', '快速亲密', 'Quickie', '短时间快速完成。', 'A fast, spontaneous session.', 'm', 2],
        ['vaginal', '阴道插入', 'Vaginal sex', '常规的插入式亲密。', 'Penetrative vaginal intimacy.', 'm', 1],
        ['anal', '肛交', 'Anal sex', '后穴的插入式亲密。', 'Penetrative anal intimacy.', 'm', 2],
        ['rimming', '舔肛', 'Rimming', '用口部刺激后穴。', 'Oral stimulation of the anus.', 'm', 3],
        ['69', '相互口交', '69', '同时为对方口交。', 'Simultaneous oral pleasure.', 'm', 2],
        ['deepthroat', '深喉', 'Deep throat', '较深的口部容纳。', 'Taking a partner deeper in the mouth.', 'm', 3],
        ['swallow', '吞精', 'Swallowing', '口交后吞下精液。', 'Swallowing after oral sex.', 'm', 3],
        ['facial', '颜射', 'Facial', '射在脸上。', 'Ejaculating on the face.', 'm', 3],
        ['creampie', '体内射精', 'Creampie', '在双方同意下的体内射精。', 'Internal ejaculation with full consent.', 'm', 2],
        ['face_sit', '骑脸', 'Face-sitting', '坐在对方脸上。', 'Sitting on a partner\'s face.', 'm', 3],
        ['edging', '延后高潮', 'Edging', '反复接近高潮再停下。', 'Repeatedly nearing orgasm and stopping.', 'm', 3],
        ['denial', '高潮控制', 'Orgasm denial', '由对方决定是否允许高潮。', 'A partner decides if orgasm is allowed.', 'm', 2],
        ['forced', '强制高潮', 'Forced orgasm', '在敏感状态下被要求高潮。', 'Being made to climax while overstimulated.', 'm', 3],
        ['squirting', '潮吹', 'Squirting', '追求潮吹反应。', 'Exploring squirting responses.', 'm', 3],
        ['outdoor', '户外亲密', 'Outdoor intimacy', '在可能被听到的户外亲近。', 'Intimacy outdoors where you might be heard.', 'h', 3]
      ]],
    ['oral', '口部与口塞', 'Oral & Gags', F.self,
      '口部的限制、填充与言语控制。', 'Restricting, filling and silencing the mouth.',
      ['Rope Bunny', 'Submissive', 'Disciplinarian'], [
        ['ball', '口球', 'Ball gag', '堵住嘴部的球形口塞。', 'A ball that keeps the mouth occupied.', 'm', 2],
        ['ring', '环形口塞', 'Ring gag', '让嘴保持张开的环形口塞。', 'A ring that holds the mouth open.', 'm', 2],
        ['bit', '口衔', 'Bit gag', '类似马嚼子的口衔。', 'A bit-style gag.', 'm', 3],
        ['cloth', '布团口塞', 'Cloth gag', '用干净布料堵住嘴部。', 'A clean cloth stuffed in the mouth.', 'm', 2],
        ['tape', '胶带封口', 'Tape gag', '用专用胶带封住嘴部。', 'Sealing the mouth with safe tape.', 'm', 2],
        ['mask', '面罩式口塞', 'Gag mask', '带面罩结构的口塞。', 'A mask combined with a gag.', 'm', 3],
        ['inflatable', '充气口塞', 'Inflatable gag', '可充气膨胀的口塞。', 'A gag that inflates inside the mouth.', 'm', 3],
        ['dildo', '口塞式玩具', 'Dildo gag', '带口内填充结构的口塞。', 'A gag with an oral filling.', 'm', 3],
        ['open', '开口器', 'Mouth spreader', '让嘴无法合拢的器械。', 'A device that keeps the jaw open.', 'm', 3],
        ['finger', '手指压舌', 'Finger play', '把手指放进对方嘴里。', 'Putting fingers in a partner\'s mouth.', 'm', 2],
        ['silence', '禁止说话', 'Silence rules', '场景中不许出声或说话。', 'No talking during a scene.', 'm', 2],
        ['drool', '允许流涎', 'Drooling', '口塞带来的失控感。', 'The loss of control from a gag.', 'm', 3]
      ]],
    ['bondage', '绑缚与拘束', 'Bondage & Restraints', F.give,
      '用绳索、束缚具或器具限制身体活动。', 'Limiting movement with rope, cuffs or gear.',
      ['Rigger', 'Rope Bunny'], [
        ['rope', '绳索绑缚', 'Rope bondage', '用绳子进行身体束缚。', 'Restraining the body with rope.', 'm', 1],
        ['cuffs', '手铐', 'Handcuffs', '金属或软质手铐。', 'Metal or padded handcuffs.', 'm', 1],
        ['rope_basic', '基础捆扎', 'Basic ties', '手腕、脚踝等基础固定。', 'Simple wrist or ankle ties.', 'm', 2],
        ['collar_leash', '项圈与牵引绳', 'Collar and leash', '戴着项圈被牵引。', 'Wearing a collar and being led on a leash.', 'm', 2],
        ['rope_deco', '龟甲缚', 'Karada', '具有装饰性的经典绳缚图案。', 'A decorative classic rope pattern.', 'm', 2],
        ['rope_box', '后手缚', 'Wrists behind back', '双手背到身后的绑法。', 'Tying the hands behind the back.', 'm', 2],
        ['spreader', '分腿器', 'Spreader bar', '保持双腿张开的横杆。', 'A bar keeping the legs apart.', 'm', 2],
        ['shackles', '脚镣', 'Leg irons', '限制行走的脚镣。', 'Leg restraints that limit walking.', 'm', 2],
        ['furniture', '家具固定', 'Furniture bondage', '用床柱、椅背或绳索固定。', 'Being secured to furniture or bedposts.', 'm', 2],
        ['blindfold_rope', '蒙眼捆绑', 'Blindfold bondage', '在看不见的状态下被束缚。', 'Being bound while blindfolded.', 'm', 2],
        ['tape', '胶带束缚', 'Tape bondage', '用安全胶带固定肢体。', 'Securing limbs with safe tape.', 'm', 2],
        ['rope_crotch', '胯缚', 'Hip harness', '经过髋部与腿根的绑法。', 'A rope harness around hips and thighs.', 'm', 3],
        ['armbinder', '单手套', 'Armbinder', '把双臂固定在身后的束缚套。', 'A sleeve that holds both arms behind the back.', 'm', 3],
        ['stocks', '束缚架', 'Stocks', '木枷或固定架。', 'Stocks or a pillory-style frame.', 'm', 3],
        ['mummify', '包裹束缚', 'Mummification', '用布带或专用薄膜把人裹住。', 'Being wrapped up in bandages or safe wrap.', 'm', 3],
        ['cage', '笼中拘束', 'Cage confinement', '被关在笼子或小空间里。', 'Being kept in a cage or small space.', 'm', 3],
        ['freeuse_bound', '固定后随意处置', 'Free use while bound', '被固定后任由对方处置。', 'Being at a partner\'s disposal while restrained.', 'm', 3],
        ['self', '自我束缚', 'Self-bondage', '自己把自己绑起来。', 'Restraining yourself without a partner present.', 'h', 3],
        ['rope_susp', '部分悬吊', 'Partial suspension', '在专业保护下的低空局部悬吊。', 'Low partial suspension with expert safety backup.', 'h', 3],
        ['rope_full', '完全悬吊', 'Full suspension', '高风险的全身悬吊。', 'High-risk full-body suspension.', 'x', 3]
      ],
      ['绳缚、悬吊与自我束缚存在神经压迫、循环受阻风险。请先学习安全知识，控制时长并备好安全剪；高风险项目务必有经验者在场。', 'Rope, suspension and self-bondage carry nerve and circulation risks. Learn safety first, keep sessions short and have safety shears ready; high-risk items need an experienced spotter.']],
    ['toys', '玩具与器具', 'Toys & Devices', F.self,
      '震动、夹持、插入或感官类玩具。', 'Vibrating, clamping, insertable or sensory toys.',
      ['Rope Bunny', 'Rigger', 'Pet'], [
        ['vibe', '震动棒', 'Vibrator', '常规震动玩具。', 'A standard vibrator.', 'm', 1],
        ['bullet', '跳蛋', 'Bullet vibrator', '小巧的震动玩具。', 'A small vibrating toy.', 'm', 2],
        ['blindfold', '眼罩', 'Blindfold', '遮蔽视线的眼罩。', 'A blindfold that blocks sight.', 'm', 1],
        ['feather', '羽毛与软刷', 'Feather tickler', '轻柔的触感玩具。', 'Light, teasing touch tools.', 'm', 1],
        ['remote', '遥控跳蛋', 'Remote toy', '可远程控制的穿戴玩具。', 'A wearable toy controlled remotely.', 'm', 2],
        ['anal_toy', '后穴玩具', 'Anal toy', '肛塞或后穴震动器。', 'A plug or anal vibrator.', 'm', 2],
        ['plug', '肛塞', 'Butt plug', '佩戴在体内的塞子。', 'A plug worn internally.', 'm', 2],
        ['dildo', '假阳具', 'Dildo', '插入或口部使用的假阳具。', 'A dildo for insertion or oral use.', 'm', 2],
        ['clamp', '乳头夹', 'Nipple clamps', '夹在乳头上的夹具。', 'Clamps worn on the nipples.', 'm', 2],
        ['restraint_kit', '束缚套装', 'Restraint kit', '床柱绑带、眼罩等组合。', 'Under-bed straps, cuffs and more.', 'm', 2],
        ['ice', '冰块', 'Ice play', '用冰块带来的冷感。', 'The cold sensation of ice.', 'm', 2],
        ['wax', '低温蜡烛', 'Low-temp wax', '专用低温蜡烛滴落。', 'Drips from low-temperature wax candles.', 'm', 2],
        ['tickling', '挠痒', 'Tickling', '通过怕痒来互动。', 'Playing with ticklishness.', 'm', 2],
        ['mouth_toy', '口部玩具', 'Oral toy', '供口部含咬的玩具。', 'A toy made for the mouth.', 'm', 2],
        ['strap', '穿戴式假阳具', 'Strap-on', '用于伴侣的穿戴玩具。', 'A wearable toy for a partner.', 'm', 3],
        ['weight', '负重夹', 'Weighted clamps', '带配重的夹子。', 'Clamps with added weight.', 'm', 3],
        ['earplug', '隔音耳罩', 'Noise isolation', '遮蔽听觉的耳罩或耳塞。', 'Earmuffs or plugs that block sound.', 'm', 3],
        ['pump', '负压泵', 'Pump', '用于局部充血的负压器具。', 'A suction device for localized swelling.', 'h', 3],
        ['milking', '榨取装置', 'Milking device', '长时间刺激的拘束式装置。', 'A restraint-style device for prolonged stimulation.', 'h', 3],
        ['machine', '自动抽插机', 'Fucking machine', '机械式刺激设备。', 'A mechanical stimulation device.', 'h', 3]
      ]],
    ['sensory', '感官与温度', 'Sensory & Temperature', F.give,
      '触感、温度、视听剥夺与质感探索。', 'Touch, temperature, deprivation and texture.',
      ['Rigger', 'Rope Bunny'], [
        ['warm_oil', '温热精油', 'Warm oil massage', '用温热精油按摩。', 'Massage with warm oil.', 'm', 1],
        ['feather', '羽毛拂过', 'Feather touch', '轻柔的羽毛刺激。', 'Soft feather-light strokes.', 'm', 1],
        ['ice', '冰块冷感', 'Ice sensation', '让冰块在皮肤上滑动。', 'Sliding ice across the skin.', 'm', 2],
        ['wax', '低温蜡滴', 'Wax drips', '蜡滴落下的热感。', 'The heat of wax drips.', 'm', 2],
        ['whip_light', '轻拍触感', 'Light strokes', '用软鞭或皮拍轻轻扫过。', 'Light sweeps with a soft flogger or paddle.', 'm', 2],
        ['contrast', '冰火交替', 'Contrast temperature', '冷热交替的感官刺激。', 'Alternating cold and warm sensations.', 'm', 2],
        ['tickle', '挠痒刺激', 'Tickle play', '通过挠痒进行支配。', 'Dominating through tickling.', 'm', 2],
        ['water', '水感刺激', 'Water play', '冰水、温水或淋浴。', 'Cold water, warm water or showers.', 'm', 2],
        ['texture', '质感探索', 'Texture play', '不同布料、手套的触感。', 'Different fabrics, gloves and textures.', 'm', 2],
        ['deprivation', '感官剥夺', 'Sensory deprivation', '同时遮蔽视听等多重感官。', 'Blocking sight, sound and more at once.', 'm', 3],
        ['hood', '头套遮蔽', 'Head hood', '蒙住整个头部。', 'A hood covering the whole head.', 'm', 3],
        ['pinwheel', '滚轮针刺', 'Wartenberg wheel', '用滚轮在皮肤上滚动。', 'A spiked wheel rolled over the skin.', 'm', 3],
        ['chest_press', '轻压胸口', 'Chest pressure', '适当力度的按压感（非窒息）。', 'Firm pressure on the chest (not breath play).', 'm', 3],
        ['aroma', '气味刺激', 'Scent play', '蒙眼闻香或熟悉的气味。', 'Blindfolded scent exploration.', 'm', 3],
        ['fire', '火焰轻掠', 'Fire play', '极快的火苗掠过皮肤，需专业指导。', 'A quick pass of flame, with expert guidance.', 'x', 3]
      ],
      ['温度与感官玩法注意防烫伤、冻伤与过敏；火焰类项目必须经过专业培训。', 'Temperature play can cause burns, frostbite or allergies; fire play requires professional training.']],
    ['impact', '冲击与拍打', 'Impact Play', F.give,
      '拍打、鞭击与钝击带来的冲击感。', 'Spanking, flogging and impact sensations.',
      ['Disciplinarian', 'Dominant'], [
        ['hand', '手拍臀部', 'Spanking by hand', '用手掌拍打臀部。', 'Spanking with the palm.', 'm', 1],
        ['after', '事后抚慰', 'After-impact care', '冲击后立刻安抚与检查。', 'Soothing and checking in right after impact.', 'm', 1],
        ['paddle', '拍子拍打', 'Paddling', '用拍子拍打臀部。', 'Spanking with a paddle.', 'm', 2],
        ['flogger', '散鞭', 'Flogging', '多股皮鞭抽打。', 'Strikes with a multi-tail flogger.', 'm', 2],
        ['crop', '马术鞭', 'Riding crop', '短鞭轻抽。', 'Light strikes with a riding crop.', 'm', 2],
        ['belt', '皮带', 'Belt spanking', '折叠皮带抽打。', 'Spanking with a folded belt.', 'm', 2],
        ['slap_face', '轻扇耳光', 'Face slapping', '受控力度的掌掴。', 'A controlled slap to the face.', 'm', 2],
        ['nipple_slap', '拍打胸部', 'Nipple slapping', '对乳头或胸部的拍打。', 'Slapping the nipples or chest.', 'm', 2],
        ['marks', '留痕', 'Marks', '追求暂时的红痕或淤青。', 'Seeking temporary redness or bruises.', 'm', 2],
        ['counting', '报数', 'Counting strokes', '每一下必须报数。', 'Counting each stroke aloud.', 'm', 2],
        ['direct', '指定部位', 'Direct targeting', '只针对指定部位或工具。', 'Only specific spots or tools.', 'm', 2],
        ['cane', '藤条', 'Caning', '细长的藤条抽打。', 'Strikes with a slender cane.', 'm', 3],
        ['punch', '拳击式冲击', 'Punching', '有保护的沉闷击打。', 'Padded, controlled punches.', 'm', 3],
        ['kick', '踢打', 'Kicking', '受控的踢击。', 'Controlled kicks.', 'm', 3],
        ['genital_slap', '拍打私处', 'Genital slapping', '对私密部位的轻拍。', 'Light slaps to intimate areas.', 'm', 3],
        ['thud', '钝击', 'Thud impact', '用厚重道具产生深沉的冲击。', 'Deep impact from heavy implements.', 'm', 3],
        ['sting', '锐痛', 'Sting impact', '用细鞭产生表浅的刺痛。', 'Sharp surface sting from thin implements.', 'm', 3],
        ['trampling', '踩踏', 'Trampling', '被脚踩踏身体。', 'Being stepped on with feet.', 'm', 3]
      ],
      ['冲击玩法应避开尾部、关节、脏器与头颈；出现异常疼痛或麻木立即停止。', 'Avoid the tailbone, joints, organs, head and neck; stop immediately on sharp pain or numbness.']],
    ['pain', '疼痛与穿刺', 'Pain & Needles', F.give,
      '夹、咬、穿刺等更直接的身体痛感。', 'More direct pain such as pinching, biting and needles.',
      ['Disciplinarian', 'Rigger'], [
        ['pinch', '捏掐', 'Pinching', '用指甲或手指的掐捏。', 'Pinching with nails or fingers.', 'm', 1],
        ['bite', '咬', 'Biting', '轻咬皮肤或留下齿痕。', 'Biting gently or leaving tooth marks.', 'm', 1],
        ['hair_pull', '扯发', 'Hair pulling', '抓扯头发控制方向。', 'Pulling hair to guide a partner.', 'm', 1],
        ['clothespegs', '衣夹', 'Clothes pegs', '用衣夹夹住敏感部位。', 'Using clothes pegs on sensitive spots.', 'm', 2],
        ['hot_wax', '热蜡', 'Hot wax', '蜡滴带来的灼热感。', 'The burning heat of wax drops.', 'm', 2],
        ['cold_ice', '冷刺激', 'Cold pain', '极冷温度带来的刺痛。', 'Sharp cold from extreme chill.', 'm', 2],
        ['cockring', '束缚环', 'Cock ring', '佩戴束缚环。', 'Wearing a constriction ring.', 'm', 2],
        ['ear_pull', '扯耳', 'Ear pulling', '拉扯耳朵。', 'Pulling the ears.', 'm', 2],
        ['massage', '深层按压', 'Deep pressure', '深度按压带来的酸胀感。', 'The ache of deep pressure massage.', 'm', 2],
        ['tattoo', '纹身', 'Tattoos', '对纹身或一起纹身的兴趣。', 'Interest in tattoos or getting one together.', 'm', 2],
        ['cbt', '睾丸束缚', 'Ball bondage', '对睾丸的束缚感。', 'Restraining the testicles.', 'm', 3],
        ['cbt_pain', '睾丸挤压', 'Testicle squeezing', '受控的挤压疼痛。', 'Controlled squeezing pain.', 'm', 3],
        ['sounding', '尿道刺激', 'Urethral play', '对尿道的探索。', 'Exploring the urethra.', 'h', 3],
        ['needles', '针刺', 'Needle play', '用消毒针头穿刺皮肤。', 'Piercing the skin with sterile needles.', 'h', 3],
        ['play_pierce', '临时穿刺', 'Temporary piercing', '可移除的临时穿刺。', 'Removable temporary piercings.', 'h', 3],
        ['lip_clamp', '夹嘴', 'Lip clamping', '夹住嘴唇或舌头。', 'Clamping lips or tongue.', 'm', 3],
        ['abrasion', '摩擦刺激', 'Abrasion', '用粗糙质地摩擦皮肤。', 'Rubbing the skin with rough textures.', 'm', 3],
        ['electro_pain', '电击痛感', 'Electric sting', '电流带来的刺痛。', 'The sting of electric current.', 'h', 3],
        ['branding', '烙印', 'Branding', '永久性的身体标记。', 'A permanent body mark.', 'x', 3]
      ],
      ['穿刺、针刺、尿道与烙印等项目必须由专业人员使用无菌器械操作，严禁自行尝试。', 'Needles, urethral play and branding must be performed by trained professionals with sterile equipment. Never attempt them yourself.']],
    ['electricity', '电击与特殊刺激', 'Electricity & E-stim', F.give,
      '使用专用低压设备的电流刺激。', 'Electrical stimulation with dedicated low-voltage devices.',
      ['Rigger', 'Dominant'], [
        ['low', '低强度电击', 'Low-intensity e-stim', '专用低压器具的低强度刺激。', 'Low-level stimulation from dedicated devices.', 'm', 3],
        ['clip', '电极夹', 'Electro clips', '夹在皮肤上的电极贴片。', 'Electrode pads clipped to the skin.', 'm', 3],
        ['violet', '紫电棒', 'Violet wand', '用于局部轻刺的静电器具。', 'A static wand for local tingling.', 'm', 3],
        ['anal_plug', '后穴电极', 'Anal electrode', '后穴专用电极。', 'An electrode designed for anal use.', 'm', 3],
        ['vaginal', '内部电极', 'Vaginal electrode', '专用内部电极。', 'A dedicated internal electrode.', 'm', 3],
        ['nipple', '乳头电击', 'Nipple e-stim', '乳头部位的电流刺激。', 'Electrical stimulation on the nipples.', 'm', 3],
        ['remote', '遥控电击', 'Remote e-stim', '由对方控制强度。', 'A partner controls the intensity.', 'm', 3],
        ['tens', '肌肉收缩', 'Muscle contraction', '让肌肉不自主抽动。', 'Involuntary muscle contractions.', 'm', 3],
        ['discipline', '电击惩罚', 'E-stim discipline', '以电击作为约定惩罚。', 'Using e-stim as an agreed punishment.', 'm', 3]
      ],
      ['仅使用经过认证的专用低压设备；禁止在心脏附近、颈部、头部使用；有心脏疾病或植入电子设备（如起搏器）者禁用。', 'Use certified low-voltage devices only. Never use near the heart, neck or head; avoid entirely with heart conditions or implanted electronics such as pacemakers.']],
    ['dominance', '权力交换与支配', 'Power Exchange & Dominance', F.dom,
      '主导、臣服、控制与放权的具体方式。', 'Leading, yielding, control and surrender.',
      ['Dominant', 'Submissive', 'Master'], [
        ['direct', '直接命令', 'Direct commands', '用明确指令指挥对方。', 'Directing a partner with clear commands.', 'm', 1],
        ['lead', '引导带领', 'Leading the scene', '引导对方进入状态。', 'Guiding a partner into the headspace.', 'm', 1],
        ['follow', '放权跟随', 'Surrendering control', '把主导权交给对方。', 'Handing control over to a partner.', 'm', 1],
        ['protocol', '仪式化礼节', 'Protocol', '见面、请示等固定礼节。', 'Fixed rituals such as greetings and requests.', 'm', 2],
        ['decide', '代为决定', 'Making decisions', '在约定范围内替对方做决定。', 'Deciding for a partner within agreed limits.', 'm', 2],
        ['control', '日常控制', 'Daily control', '对起居、行程的适度掌控。', 'Moderate control over daily routines.', 'm', 2],
        ['permission', '请示许可', 'Permission rules', '做某些事之前需要请示。', 'Asking permission before certain things.', 'm', 2],
        ['possession', '占有宣告', 'Claiming ownership', '宣示对对方的归属。', 'Declaring a partner as owned.', 'm', 2],
        ['worship', '身体崇拜', 'Body worship', '对对方身体的膜拜式关注。', 'Devoted attention to a partner\'s body.', 'm', 2],
        ['worship_self', '被崇拜', 'Being worshipped', '自己的身体被虔诚对待。', 'Having your body treated with devotion.', 'm', 2],
        ['service_top', '服务式主导', 'Service top', '以服务对方的方式行使主导。', 'Leading by serving a partner\'s needs.', 'm', 2],
        ['service_bottom', '服务式臣服', 'Service submission', '以服侍对方的方式表达臣服。', 'Submitting by serving a partner.', 'm', 2],
        ['org_control', '高潮权限', 'Orgasm control', '由对方掌握自己的高潮许可。', 'A partner controls your orgasm permission.', 'm', 2],
        ['chastity_moral', '禁欲约定', 'Abstinence rules', '约定一段时间禁止释放。', 'Agreeing to a period without release.', 'm', 2],
        ['free_use', '随意使用', 'Free use', '在约定时间内对方需配合。', 'Being available to a partner in agreed windows.', 'm', 3],
        ['objectify', '物化对待', 'Objectification', '把对方当作物品般使用。', 'Using a partner like an object.', 'm', 3],
        ['objectify_self', '被物化', 'Being objectified', '被当作所有物对待。', 'Being treated as a possession.', 'm', 3],
        ['switch_scene', '场景内切换', 'In-scene switching', '在同一场景中互换主导权。', 'Swapping control within one scene.', 'm', 3],
        ['chastity', '贞洁锁', 'Chastity device', '长期穿戴贞洁装置。', 'Wearing a chastity device for extended periods.', 'm', 3],
        ['tpe', '完全主导', 'Total power exchange', '将生活大部分决策权交给对方。', 'Giving most life decisions to a partner.', 'm', 3]
      ]],
    ['protocol', '规则、任务与管教', 'Rules, Tasks & Discipline', F.dom,
      '规则、任务、惩罚与规矩带来的结构感。', 'Rules, assignments, punishments and structure.',
      ['Disciplinarian', 'Master'], [
        ['rules', '明确规则', 'Clear rules', '事先写清规则与后果。', 'Clear rules and consequences agreed in advance.', 'm', 1],
        ['chores', '家务任务', 'Chores', '被安排做家务或琐事。', 'Being assigned chores or errands.', 'm', 1],
        ['report', '每日汇报', 'Daily reporting', '每天汇报行程或状态。', 'Reporting plans or status daily.', 'm', 2],
        ['diary', '任务日记', 'Task journal', '按要求记录感受或行动。', 'Keeping a journal as instructed.', 'm', 2],
        ['self_control', '限制自我满足', 'Self-pleasure control', '禁止或限制自我满足。', 'Being restricted from self-pleasure.', 'm', 2],
        ['wear', '指定穿戴', 'Wearing instructions', '按指示穿指定衣物或佩戴玩具。', 'Wearing chosen clothes or toys as told.', 'm', 2],
        ['posing', '保持姿势', 'Holding position', '维持指定姿势一段时间。', 'Holding a pose for a set time.', 'm', 2],
        ['wait', '等待指令', 'Waiting in place', '被放置等待对方指令。', 'Waiting for a partner\'s command.', 'm', 2],
        ['ignoring', '放置不理', 'Ignoring', '一段时间内被故意忽略。', 'Being deliberately ignored for a while.', 'm', 2],
        ['punish', '约定惩罚', 'Punishment', '违反规则后的约定惩罚。', 'Agreed consequences for breaking rules.', 'm', 2],
        ['reward', '奖励机制', 'Reward system', '服从后获得夸奖或奖励。', 'Praise or rewards for obedience.', 'm', 2],
        ['lecture', '说教训导', 'Verbal discipline', '被认真训斥或教导。', 'Being seriously scolded or lectured.', 'm', 2],
        ['corner', '面壁反省', 'Corner time', '被要求反省或罚站。', 'Standing in the corner to reflect.', 'm', 2],
        ['inspection', '检查验收', 'Inspection', '被检查任务完成度。', 'Having tasks inspected.', 'm', 2],
        ['repeat', '重复练习', 'Repetition training', '反复练习某个动作或口令。', 'Practising a phrase or action repeatedly.', 'm', 2],
        ['manners', '礼貌训练', 'Manner training', '培养特定措辞与礼仪。', 'Learning specific wording and etiquette.', 'm', 2],
        ['collar_rule', '佩戴规则', 'Collar rules', '规定何时必须佩戴项圈或饰物。', 'Rules on when to wear a collar or token.', 'm', 2],
        ['timed', '限时任务', 'Timed tasks', '在规定时间内完成任务。', 'Completing tasks within a time limit.', 'm', 2],
        ['points', '积分制度', 'Point system', '用积分累计换取奖励或惩罚。', 'Earning points toward rewards or punishments.', 'm', 3],
        ['weekly', '周计划', 'Weekly assignments', '按周制定并执行任务。', 'Weekly plans and assignments.', 'm', 3]
      ]],
    ['collaring', '项圈、归属与承诺', 'Collaring & Commitment', F.self,
      '项圈、信物与归属感带来的承诺象征。', 'Collars, tokens and symbols of belonging.',
      ['Pet', 'Master', 'Submissive'], [
        ['collar', '佩戴项圈', 'Wearing a collar', '佩戴象征归属的项圈。', 'Wearing a collar that signals belonging.', 'm', 1],
        ['choose', '共同挑选', 'Choosing together', '一起去挑选项圈。', 'Picking a collar together.', 'm', 1],
        ['temporary', '场景项圈', 'Temporary collar', '只在场景中佩戴。', 'Worn only during scenes.', 'm', 1],
        ['ceremony', '仪式感', 'Collaring ceremony', '正式而郑重的承诺仪式。', 'A formal ceremony of commitment.', 'm', 2],
        ['symbol', '象征意义', 'Symbolic collar', '把项圈当作关系象征。', 'A collar as a symbol of the relationship.', 'm', 2],
        ['leash', '牵引', 'Leash walking', '用牵引绳带着走。', 'Being led on a leash.', 'm', 2],
        ['name', '专属称谓', 'Special names', '只属于彼此的名字与称呼。', 'Names only the two of you share.', 'm', 2],
        ['key', '钥匙保管', 'Key holding', '保管对方项圈的钥匙。', 'Holding the key to a partner\'s collar.', 'm', 2],
        ['dailywear', '日常佩戴', 'Discreet everyday collar', '日常中也佩戴可隐藏的项圈。', 'Wearing a discreet collar day to day.', 'm', 2],
        ['promise', '长期约定', 'Long-term ownership', '约定长期甚至永久的归属。', 'A long-term or permanent commitment.', 'm', 2],
        ['token', '信物', 'Token of ownership', '用手环、戒指等作为替代信物。', 'A bracelet or ring as a token.', 'm', 2],
        ['locked', '锁住项圈', 'Locked collar', '用锁具固定项圈。', 'A collar secured with a lock.', 'm', 3]
      ]],
    ['humiliation', '羞辱与贬低', 'Humiliation & Degradation', F.act,
      '在双方同意的范围内体验羞耻与贬低。', 'Consensual shame and degradation.',
      ['Disciplinarian', 'Brat'], [
        ['verbal', '言语羞辱', 'Verbal humiliation', '用语言贬低对方。', 'Using words to belittle a partner.', 'm', 2],
        ['pet', '宠物化对待', 'Pet treatment', '用宠物般的称呼与对待。', 'Being treated or named like a pet.', 'm', 2],
        ['degrade', '轻蔑语气', 'Contemptuous tone', '被轻蔑地命令与对待。', 'Being addressed with disdain.', 'm', 2],
        ['ignore', '冷落', 'Being ignored', '被故意忽视或晾在一边。', 'Being deliberately left out.', 'm', 2],
        ['writing', '身体书写', 'Body writing', '在身上写羞耻的字句。', 'Shameful words written on the body.', 'm', 2],
        ['beg', '乞求', 'Begging', '被要求开口乞求。', 'Being made to beg aloud.', 'm', 2],
        ['worship', '卑微取悦', 'Worshipful pleading', '以卑微姿态取悦对方。', 'Pleasing a partner from a lowly posture.', 'm', 2],
        ['journal', '羞耻反省', 'Shame journaling', '写下羞耻或反省文字。', 'Writing down shame or reflections.', 'm', 2],
        ['object', '物品化', 'Objectification', '被当成物品而非平等的人。', 'Being treated as an object rather than a person.', 'm', 3],
        ['body', '身体调侃', 'Body teasing', '针对身材或外貌的调侃。', 'Teasing about body or appearance.', 'm', 3],
        ['size', '尺寸贬低', 'Size humiliation', '针对身体尺寸的贬低。', 'Belittling about body size.', 'm', 3],
        ['public', '公开露怯', 'Public embarrassment', '在他人面前被安排尴尬处境。', 'Being put in an awkward spot in front of others.', 'm', 3],
        ['spit', '唾液羞辱', 'Spitting', '被吐口水或吐在嘴里。', 'Being spat on or in the mouth.', 'm', 3],
        ['blind', '蒙眼评头论足', 'Blindfold teasing', '在看不见时被评头论足。', 'Being talked about while blindfolded.', 'm', 3],
        ['expose', '暴露威胁感', 'Exposure threat', '以暴露相威胁的羞耻感。', 'The thrill of a pretend exposure threat.', 'm', 3],
        ['names', '过激称呼', 'Harsh names', '使用约定好的过激称呼。', 'Using agreed harsh names.', 'm', 3]
      ],
      ['羞辱与贬低必须事先确认具体用词与禁区，避免触及真实的创伤与自卑点。', 'Agree on exact words and forbidden topics in advance; never touch real trauma or insecurities.']],
    ['language', '言语与支配对话', 'Verbal Play & Negotiation', F.act,
      '对话、沟通与声音在互动中的角色。', 'Talk, negotiation and voice in play.',
      ['Dominant', 'Submissive'], [
        ['commands', '口头命令', 'Verbal commands', '用话语下达指令。', 'Giving instructions out loud.', 'm', 1],
        ['safe', '安全词沟通', 'Safe-word communication', '随时清楚说出安全词与状态。', 'Clearly stating safe words and status at any time.', 'm', 1],
        ['negotiate', '事前协商', 'Prior negotiation', '详细谈清界限与期待。', 'Discussing limits and expectations in detail.', 'm', 1],
        ['debrief', '事后复盘', 'Debriefing', '结束后交流感受。', 'Talking through feelings afterwards.', 'm', 2],
        ['dirty', '露骨情话', 'Dirty talk', '互相说煽情露骨的话。', 'Sharing explicit, arousing words.', 'm', 2],
        ['tease', '言语挑逗', 'Verbal teasing', '用语言撩拨对方。', 'Teasing with words.', 'm', 2],
        ['story', '情景讲述', 'Scenario narration', '用语言描绘场景。', 'Describing a scene in words.', 'm', 2],
        ['order', '口头指示', 'Spoken orders', '用简短明确的语句指挥。', 'Short, clear spoken directions.', 'm', 2],
        ['count', '报数', 'Counting aloud', '被要求大声报数。', 'Counting out loud on request.', 'm', 2],
        ['ask', '出声请求', 'Asking aloud', '被要求出声请求允许。', 'Asking permission out loud.', 'm', 2],
        ['text', '文字调情', 'Text-based dominance', '短信或聊天中的支配互动。', 'Dominance through messages.', 'm', 2],
        ['voice', '语音指令', 'Voice commands', '语音消息或电话中的指令。', 'Commands by voice note or call.', 'm', 2]
      ]],
    ['praise', '赞美、肯定与情感', 'Praise & Affection', F.act,
      '夸奖、感谢与温柔的身体接触。', 'Praise, gratitude and gentle touch.',
      ['Nurturer', 'Caretaker', 'Little'], [
        ['verbal', '口头夸奖', 'Verbal praise', '真诚地称赞对方。', 'Sincere compliments.', 'm', 1],
        ['affirm', '魅力肯定', 'Body affirmation', '肯定对方的外貌与魅力。', 'Affirming a partner\'s looks and charm.', 'm', 2],
        ['thank', '表达感谢', 'Gratitude', '对对方的配合表达感谢。', 'Thanking a partner for their trust.', 'm', 2],
        ['cuddle', '依偎', 'Cuddle time', '靠在一起休息与亲昵。', 'Resting and snuggling together.', 'm', 1],
        ['massage', '按摩', 'Massage', '为对方按摩放松。', 'Massaging a partner to relax.', 'm', 2],
        ['eye', '眼神', 'Eye contact', '长时间的眼神接触。', 'Long, steady eye contact.', 'm', 2],
        ['kiss', '额头与手背吻', 'Forehead & hand kisses', '温柔的额头或手背吻。', 'Gentle kisses on the forehead or hand.', 'm', 1],
        ['touch', '非性抚摸', 'Non-sexual touch', '不带性意味的温柔碰触。', 'Tender touch without sexual intent.', 'm', 1],
        ['after', '事后温柔', 'Aftercare warmth', '场景后格外温柔。', 'Extra tenderness after a scene.', 'm', 2],
        ['good', '乖乖表扬', 'Good praise', '用疼爱的语气夸奖对方。', 'Affectionate praise for being good.', 'm', 2],
        ['gift', '小礼物', 'Small gifts', '用小惊喜表达心意。', 'Small surprises to show care.', 'm', 2],
        ['date', '约会', 'Romantic dates', '像情侣一样安排约会。', 'Planning romantic dates.', 'm', 2]
      ]],
    ['care', '照护与善后', 'Care & Aftercare', F.act,
      '场景结束后的安抚、恢复与照顾。', 'Comfort, recovery and care after a scene.',
      ['Caretaker', 'Nurturer', 'Little'], [
        ['blanket', '毯子与玩偶', 'Blanket & plushies', '事后裹上毯子或毛绒玩具。', 'Wrapping up in a blanket or with plushies.', 'm', 1],
        ['water', '递水与能量', 'Water & snacks', '事后递水与补充能量。', 'Bringing water and snacks afterwards.', 'm', 1],
        ['talk', '事后谈心', 'Debrief talk', '聊刚才的感受与情绪。', 'Talking through feelings from the scene.', 'm', 1],
        ['check', '身体检查', 'Checking for marks', '检查是否有不适或损伤。', 'Checking for soreness or marks.', 'm', 1],
        ['shower', '一起清洗', 'Shower together', '一起洗澡或清理身体。', 'Showering or cleaning up together.', 'm', 2],
        ['drop', '照顾情绪低落', 'Care for drop', '察觉并陪伴对方的事后低落。', 'Noticing and staying with a partner\'s drop.', 'm', 2],
        ['subdrop', '被安抚', 'Being comforted', '情绪低落时被耐心安抚。', 'Being patiently comforted when low.', 'm', 2],
        ['stay', '陪伴过夜', 'Staying overnight', '事后留在身边或通宵陪伴。', 'Staying the night after a scene.', 'm', 2],
        ['meal', '做饭', 'Cooking a meal', '事后为对方准备食物。', 'Preparing food for a partner afterwards.', 'm', 2],
        ['med', '急救准备', 'First-aid ready', '备好急救用品与药物。', 'Keeping first-aid supplies and meds ready.', 'm', 2],
        ['winddown', '收尾放松', 'Wind-down routine', '按约定做收尾或放松活动。', 'A planned calming routine afterwards.', 'm', 2],
        ['restday', '休整日', 'Rest day', '留出整段时间恢复与休息。', 'Setting aside time to rest and recover.', 'm', 2]
      ]],
    ['public', '公共场合与露出', 'Public & Exhibition', F.self,
      '在公共或半公共场合的隐秘互动。', 'Discreet play in public or semi-public settings.',
      ['Pet', 'Dominant', 'Brat'], [
        ['hold', '牵手挽手', 'Holding hands', '公共场合牵手或挽手。', 'Holding hands or linking arms in public.', 'm', 1],
        ['affection', '公开亲昵', 'Public affection', '温和公开的肢体亲昵。', 'Mild public affection.', 'm', 2],
        ['whisper', '低语命令', 'Quiet commands', '在人群中低声下达指令。', 'Quiet commands in a crowd.', 'm', 2],
        ['dressing', '指定穿着', 'Outfit chosen by partner', '按对方要求穿衣出门。', 'Going out dressed as a partner chooses.', 'm', 2],
        ['no_underwear', '不穿内衣', 'No underwear', '外出时不穿内衣。', 'Going out without underwear.', 'm', 3],
        ['hidden_plug', '佩戴肛塞出门', 'Going out with a plug', '日常中佩戴肛塞。', 'Wearing a plug during the day.', 'm', 3],
        ['hidden_toy', '公共场合佩戴玩具', 'Toy in public', '在公共场合佩戴远程玩具。', 'Wearing a remote toy in public.', 'm', 3],
        ['task', '公共场合完成任务', 'Public task', '在人前隐秘完成指定任务。', 'Secretly completing a task in public.', 'm', 3],
        ['display', '被展示', 'Being displayed', '被带着展示给他人看见。', 'Being shown off to others.', 'm', 3],
        ['marks_out', '带着痕迹出门', 'Visible marks out', '带着痕迹或吻痕出门。', 'Going out with visible marks or love bites.', 'm', 3]
      ],
      ['公共场合相关玩法请注意当地法律与他人隐私，避免对不知情的第三方造成困扰或触犯法律。', 'Follow local laws and respect bystanders; never involve non-consenting third parties.']],
    ['media', '影像与记录', 'Media & Recording', F.self,
      '拍照、录像与声音记录。', 'Photos, videos and voice recordings.',
      ['Dominant', 'Pet'], [
        ['consent', '影像知情同意', 'Photo consent rules', '清楚约定拍摄内容与保存方式。', 'Agreeing clearly on what is captured and kept.', 'm', 1],
        ['photo_own', '自己拍照', 'Taking private photos', '为自己或对方拍私密照。', 'Taking intimate photos for each other.', 'm', 2],
        ['photo_be', '被拍摄', 'Being photographed', '被对方拍下照片。', 'Being photographed by a partner.', 'm', 2],
        ['mirror', '镜子', 'Mirror play', '对着镜子互动。', 'Playing in front of a mirror.', 'm', 2],
        ['send', '发送照片', 'Sending requested photos', '按要求发送照片给对方。', 'Sending photos on request.', 'm', 2],
        ['kept', '被珍藏', 'Photos kept by partner', '自己的照片被对方珍藏。', 'Having your photos treasured by a partner.', 'm', 2],
        ['video', '录像', 'Recording videos', '记录场景过程。', 'Recording a scene.', 'm', 3],
        ['audio', '录音', 'Voice recording', '留下声音记录。', 'Keeping an audio recording.', 'm', 3],
        ['video_call', '视频通话互动', 'Video-call play', '视频通话中的支配互动。', 'Dominance over a video call.', 'm', 3]
      ],
      ['任何影像记录都应在清醒、明确、可随时撤回的同意下进行，并约定保存与删除方式。', 'Any recording needs sober, explicit and revocable consent, plus agreed storage and deletion rules.']],
    ['group', '多人关系形式', 'Group & Multi-Partner', null,
      '多人参与或观看的关系与场景。', 'Scenes or relationships with more than two people.',
      ['Pet', 'Dominant', 'Brat'], [
        ['pair', '一对一', 'Two people', '只有两个人。', 'Just the two of you.', 'm', 1],
        ['watch', '被观看', 'Being watched', '被对方或被他人观看。', 'Being watched by a partner or others.', 'm', 2],
        ['voyeur', '旁观', 'Voyeurism', '旁观他人互动。', 'Watching others play.', 'm', 2],
        ['three', '三人行', 'Threesome', '三人共同参与。', 'Three people together.', 'm', 2],
        ['swap', '交换伴侣', 'Swinging', '双方同意的换伴。', 'Consensual partner swapping.', 'm', 3],
        ['group', '多人互动', 'Group play', '多人共同参与。', 'Several people playing together.', 'm', 3],
        ['show', '展示表演', 'Exhibitionism', '向他人展示或表演。', 'Performing for others.', 'm', 3],
        ['shared', '共享伴侣', 'Shared partner dynamic', '在同意下共享伴侣。', 'Sharing a partner with consent.', 'm', 3],
        ['online_group', '线上多人互动', 'Online group play', '线上多人的互动。', 'Multi-person play online.', 'm', 3]
      ],
      ['多人场景需要所有参与者事先知情同意，并明确各自的边界与安全词。', 'Group scenes require informed consent from everyone and clear boundaries and safe words for each person.']],
    ['fluids', '体液与卫生', 'Fluids & Cleanup', F.act,
      '唾液、精液等体液以及清洁卫生。', 'Saliva, semen and other fluids, plus hygiene.',
      ['Submissive', 'Dominant'], [
        ['lube', '润滑液', 'Lubricant', '使用润滑液以及清理。', 'Using lube and cleaning up.', 'm', 1],
        ['oil', '按摩油', 'Massage oil', '用油按摩全身。', 'Full-body oil massage.', 'm', 2],
        ['shower', '一起淋浴', 'Showering together', '互相清洗身体。', 'Washing each other in the shower.', 'm', 1],
        ['saliva', '唾液', 'Saliva', '接吻或口部接触中的唾液。', 'Saliva during kissing or oral contact.', 'm', 2],
        ['sweat', '汗水', 'Sweat', '亲密后的汗水与气息。', 'Sweat and scent after intimacy.', 'm', 2],
        ['semen', '精液接触', 'Semen contact', '对精液的接触或涂抹。', 'Touching or spreading semen.', 'm', 2],
        ['wam', '湿身游戏', 'Wet play', '弄湿衣物或身体的游戏。', 'Getting clothes or bodies wet.', 'm', 2],
        ['swallow', '吞咽精液', 'Swallowing semen', '吞下对方的精液。', 'Swallowing a partner\'s semen.', 'm', 3],
        ['squirt', '潮吹液体', 'Squirting', '接受潮吹带来的湿意。', 'Welcoming a partner\'s squirting.', 'm', 3],
        ['watersports', '尿液玩法', 'Watersports', '尿液相关玩法，仅限双方自愿并注意卫生。', 'Urine play, fully consensual with strict hygiene.', 'h', 3],
        ['scat', '排泄物玩法', 'Scat', '排泄物相关玩法，须严格卫生防护。', 'Scat play with strict hygiene and protection.', 'x', 3]
      ],
      ['涉及体液与排泄物时务必做好卫生防护与清洁，任何一方不适即停止。', 'Practise strict hygiene with body fluids. Stop if either side is uncomfortable.']],
    ['pet', '宠物扮演', 'Pet Play', F.owner,
      '扮演宠物或被当作宠物疼爱的游戏。', 'Roleplaying as or caring for a pet.',
      ['Pet', 'Master'], [
        ['pet', '扮演宠物', 'Pet role', '模仿小狗、小猫等。', 'Acting as a puppy, kitten or similar.', 'm', 2],
        ['collar', '宠物项圈', 'Pet collar', '佩戴带名字牌的宠物项圈。', 'A pet collar with a name tag.', 'm', 2],
        ['praise', '宠物夸奖', 'Pet praise', '完成任务后获得抚摸与夸奖。', 'Earning petting and praise.', 'm', 2],
        ['ears', '耳朵尾巴饰品', 'Ears & tail', '佩戴耳朵、尾巴或项圈。', 'Wearing ears, a tail or a collar.', 'm', 2],
        ['leash', '牵引散步', 'Walks on a leash', '被牵着走或散步。', 'Being walked on a leash.', 'm', 2],
        ['train', '宠物训练', 'Trick training', '学习并执行指令。', 'Learning and performing tricks.', 'm', 2],
        ['cage', '宠物笼', 'Crate', '待在笼子或指定区域。', 'Staying in a crate or designated spot.', 'm', 3],
        ['feed', '被喂食', 'Hand feeding', '由主人喂食或禁止用手。', 'Being hand-fed by an owner.', 'm', 3],
        ['sleep', '睡在脚边', 'Sleeping at feet', '睡在主人脚边或指定位置。', 'Sleeping at the owner\'s feet or a set spot.', 'm', 3],
        ['treat', '零食奖励', 'Treat rewards', '用零食作为奖励。', 'Using treats as rewards.', 'm', 3]
      ]],
    ['roleplay', '情景与角色扮演', 'Roleplay & Scenarios', null,
      '通过设定情景和角色进入状态。', 'Entering headspace through scenarios and roles.',
      ['Brat', 'Little', 'Dominant'], [
        ['scene', '情景设定', 'Scene setting', '设定具体的故事与角色。', 'Setting a story and characters.', 'm', 2],
        ['teacher', '师生扮演', 'Teacher & student', '成年人之间的师生扮演。', 'Teacher and student roleplay between adults.', 'm', 2],
        ['medical', '医疗情景', 'Medical roleplay', '医生与病人的体检式扮演。', 'Doctor and patient check-up roleplay.', 'm', 2],
        ['boss', '职场扮演', 'Boss & subordinate', '上司与下属的扮演。', 'Boss and subordinate roleplay.', 'm', 2],
        ['service', '服务人员', 'Service roleplay', '服务员、管家等角色扮演。', 'Waiter, butler and similar roles.', 'm', 2],
        ['hero', '英雄与反派', 'Hero & villain', '英雄、反派或女王的扮演。', 'Hero, villain or queen roleplay.', 'm', 2],
        ['costume', '换装入戏', 'Costume play', '通过换装进入角色。', 'Getting into character with costumes.', 'm', 2],
        ['improv', '即兴剧情', 'Improvised scenes', '不写剧本即兴发挥。', 'Making it up as you go.', 'm', 2],
        ['fantasy', '奇幻设定', 'Fantasy setting', '魔法、契约等奇幻设定。', 'Magical or contract-based fantasy settings.', 'm', 2],
        ['officer', '制服执法', 'Officer roleplay', '警官或制服人员的扮演。', 'Officer or uniformed roleplay.', 'm', 3],
        ['monster', '怪物与猎物', 'Monster & prey', '怪物与猎物的幻想扮演。', 'Monster and prey fantasy roleplay.', 'm', 3],
        ['ritual', '仪式感扮演', 'Ritual play', '借仪式与符号营造庄严感。', 'Creating solemnity with ritual and symbols.', 'm', 3],
        ['cnc', '知情同意的“非合意”幻想', 'Consensual non-consent (CNC)', '事先充分协商的角色扮演情节。', 'A pre-negotiated non-consent fantasy.', 'h', 3],
        ['pretend_threat', '虚构威胁扮演', 'Pretend blackmail', '虚构的威胁与控制幻想，须事先约定严禁越界。', 'A fictional threat fantasy with strict agreed limits.', 'h', 3]
      ],
      ['所有角色扮演均建立在成年人之间的事先同意之上；任何“非合意”或威胁情节都只是虚构剧本，安全词始终有效。', 'All roleplay is between consenting adults; any non-consent theme is fiction only and safe words always apply.']],
    ['edge', '高边缘玩法', 'Edge & High-Risk', F.give,
      '呼吸、见血、刀具等高风险项目。务必先读安全提示。', 'Breath, blood, knife and other high-risk play. Read the safety note first.',
      ['Brat', 'Dominant', 'Rigger'], [
        ['breath', '呼吸限制', 'Breath play', '呼吸受限玩法，风险极高。', 'Restricting breathing, extremely high risk.', 'x', 3],
        ['breath_hand', '徒手控制呼吸', 'Manual breath control', '用手控制呼吸节奏，极高风险。', 'Controlling breath by hand, extremely high risk.', 'x', 3],
        ['knife', '刀具玩法', 'Knife play', '用刀具在皮肤表面轻划或制造惊悚感。', 'Light tracing with a knife or the thrill of it.', 'h', 3],
        ['blood', '见血玩法', 'Blood play', '见血带来的刺激感。', 'Excitement from the sight of blood.', 'x', 3],
        ['hot_wax', '高温蜡', 'High-temp wax', '较高温度蜡滴，有烫伤风险。', 'Hotter wax with a real burn risk.', 'x', 3],
        ['extreme_temp', '极端冷热', 'Extreme temperature', '极端冷热刺激。', 'Extreme hot or cold stimulation.', 'x', 3],
        ['hypno', '催眠引导', 'Hypnosis', '通过引导进入意识变化状态。', 'Entering an altered state through suggestion.', 'h', 3],
        ['scratch', '划痕', 'Scratching', '用安全器具在皮肤留下浅痕。', 'Leaving light scratches with safe tools.', 'h', 3],
        ['body_mod', '极端身体改造', 'Extreme body modification', '植入、极端穿刺等不可逆改造。', 'Irreversible mods such as implants or extreme piercing.', 'x', 3],
        ['fear', '恐惧刺激', 'Fear play', '通过惊吓或威胁感制造刺激。', 'Thrill from fright or a sense of threat.', 'h', 3],
        ['endurance', '疼痛忍耐挑战', 'Endurance challenge', '持续挑战疼痛耐受上限。', 'Pushing pain tolerance to the limit.', 'h', 3],
        ['substance', '借助物质进入状态', 'Substance-assisted play', '借助酒精或药物进入状态，强烈不建议。', 'Using alcohol or drugs for play: strongly discouraged.', 'x', 3],
        ['sleep', '睡眠中的触碰', 'Sleep play', '在对方睡着时进行事先约定的互动。', 'Pre-agreed play while a partner sleeps.', 'x', 3],
        ['deep_needle', '深度穿刺', 'Deep needle play', '较深的穿刺玩法，须专业人员操作。', 'Deeper needle play by professionals only.', 'x', 3],
        ['stacked_risk', '高风险叠加', 'Stacked high risk', '把多种极限项目叠加，强烈不建议。', 'Combining several extreme practices: strongly discouraged.', 'x', 3]
      ],
      ['本类为高风险或极限玩法，仅限充分知情同意的成年人；许多项目无法安全地自助完成，请先接受专业安全培训并准备应急预案。呼吸限制、见血、药物辅助等项目强烈不建议自行尝试。', 'High-risk or extreme play for informed, consenting adults only. Many items cannot be done safely alone: get proper training and have an emergency plan. Breath play, blood play and substance use are strongly discouraged.']],
    ['mind', '心理与情感', 'Psychological & Emotional', F.act,
      '信任、脆弱、臣服空间感与情绪起伏。', 'Trust, vulnerability, headspace and emotional waves.',
      ['Submissive', 'Nurturer', 'Caretaker'], [
        ['trust', '深度信任', 'Deep trust', '把安全感交给对方。', 'Handing your sense of safety to a partner.', 'm', 1],
        ['vulnerable', '展露脆弱', 'Vulnerability', '在互动中表露脆弱与需要。', 'Showing fragility and needs during play.', 'm', 2],
        ['seen', '被看见', 'Being seen', '被对方真正看见与接纳。', 'Being truly seen and accepted.', 'm', 2],
        ['boundary', '表达边界', 'Setting boundaries', '清楚说出自己的边界与意愿。', 'Clearly stating boundaries and wishes.', 'm', 1],
        ['needs', '说出需求', 'Expressing needs', '坦白说出自己的需要。', 'Honestly naming what you need.', 'm', 1],
        ['repair', '冲突修复', 'Repair after conflict', '发生分歧后一起修复关系。', 'Repairing the relationship after disagreement.', 'm', 2],
        ['subspace', '臣服空间感', 'Subspace', '进入沉浸而恍惚的状态。', 'Entering a deep, floaty headspace.', 'm', 2],
        ['topspace', '主导空间感', 'Topspace', '主导时高度专注的状态。', 'A focused headspace while leading.', 'm', 2],
        ['drop', '情绪低谷', 'Drop', '事后情绪回落，需要被照顾。', 'The emotional low after a scene.', 'm', 2],
        ['safe_fear', '安全的恐惧', 'Safe fear', '在安全环境里体验恐惧。', 'Feeling fear inside a safe container.', 'm', 2],
        ['shame_relief', '羞耻与释然', 'Shame and relief', '触碰羞耻感之后的释然。', 'Relief that follows touching shame.', 'm', 2],
        ['devotion', '奉献感', 'Devotion', '强烈的付出与奉献感。', 'A strong sense of devotion and giving.', 'm', 2],
        ['focus', '专一专注', 'Intense focus', '关系中强烈而排他的专注。', 'Intense, exclusive focus in a relationship.', 'm', 2],
        ['space', '独处空间', 'Space and autonomy', '关系之外保留独处与自我。', 'Keeping personal space and autonomy.', 'm', 2]
      ]],
    ['meta', '节奏、时长与边界管理', 'Pacing, Ritual & Boundaries', F.self,
      '安全词、协商、过程确认与场景节奏。', 'Safe words, negotiation, check-ins and pacing.',
      ['Rigger', 'Caretaker', 'Nurturer'], [
        ['safeword', '安全词', 'Safe-word system', '约定安全词与停止信号。', 'Agreeing on safe words and stop signals.', 'm', 1],
        ['signals', '分级信号', 'Traffic-light signals', '用红黄绿等信号沟通状态。', 'Using red, amber and green to signal status.', 'm', 2],
        ['negotiate', '事前协商', 'Pre-scene negotiation', '详细谈清界限与期待。', 'Talking through limits and hopes beforehand.', 'm', 1],
        ['checkin', '过程确认', 'Check-ins', '过程中随时确认对方状态。', 'Checking in on each other during play.', 'm', 1],
        ['debrief', '事后复盘', 'Debrief', '结束后交流感受。', 'Talking about the experience afterwards.', 'm', 2],
        ['aftercare', '固定善后', 'Aftercare routine', '固定的善后流程。', 'A familiar aftercare routine.', 'm', 1],
        ['no_record', '不拍照', 'No recording', '场景中不记录影像。', 'Not recording anything during play.', 'm', 2],
        ['emergency', '风险预案', 'Emergency plan', '出现不适时的应对预案。', 'A plan for when something goes wrong.', 'm', 2],
        ['pause', '冷静暂停', 'Pausing without judgment', '随时可以暂停与休息。', 'Being able to pause and rest at any time.', 'm', 1],
        ['short', '短场景', 'Short scenes', '30 到 60 分钟左右的短场景。', 'A scene of roughly 30 to 60 minutes.', 'm', 1],
        ['long', '长场景', 'Long scenes', '数小时的完整场景。', 'A scene lasting several hours.', 'm', 2],
        ['ritual', '开场仪式', 'Opening ritual', '开始前的固定仪式。', 'A fixed ritual before starting.', 'm', 2],
        ['daily_ritual', '日常仪式', 'Daily rituals', '日常中的固定仪式。', 'Small fixed rituals in daily life.', 'm', 2],
        ['time_limit', '时间限制', 'Time limits', '事先约定结束时间。', 'Agreeing on an end time in advance.', 'm', 2],
        ['safe_call', '安全报备', 'Safe call', '告知信任的人或留好安全备忘。', 'Telling a trusted person or leaving a safety note.', 'm', 2]
      ]],
    ['taboo', '禁忌与羞耻联想', 'Taboo & Shame', F.act,
      '禁忌感、秘密、罪恶感带来的兴奋。', 'Excitement from taboo, secrecy and guilt.',
      ['Brat', 'Submissive'], [
        ['forbidden', '禁忌游戏', 'Forbidden play', '明知被禁止的刺激。', 'The thrill of something forbidden.', 'm', 2],
        ['secret', '秘密关系', 'Secret dynamic', '不能公开的秘密关系。', 'A relationship kept from others.', 'm', 2],
        ['tease_deny', '吊胃口', 'Tease and denial', '被反复吊胃口又得不到满足。', 'Being teased and left wanting.', 'm', 2],
        ['ownership', '物主感', 'Owned', '被当作某人的所有物般对待。', 'Being treated as someone\'s property.', 'm', 2],
        ['forbidden_words', '禁用词', 'Forbidden words', '被禁止说某些词。', 'Words you are not allowed to say.', 'm', 2],
        ['shame', '羞耻感', 'Embarrassment', '享受羞耻感本身。', 'Enjoying embarrassment itself.', 'm', 2],
        ['confession', '忏悔', 'Confession', '用忏悔形式表达羞耻。', 'Confessing in a shameful format.', 'm', 2],
        ['guilt', '罪恶感', 'Guilt play', '把罪恶感转化为兴奋。', 'Turning guilt into excitement.', 'm', 2],
        ['naughty', '坏孩子管教', 'Naughty roleplay', '被当作犯错的孩子般管教（成年人之间）。', 'Being disciplined like a naughty kid, between adults.', 'm', 2],
        ['secrets', '秘密共享', 'Shared secrets', '共享只属于彼此的秘密。', 'Sharing secrets only you two know.', 'm', 2],
        ['religious', '宗教禁欲联想', 'Religious taboo', '借宗教符号营造禁忌感。', 'Using religious symbolism for taboo thrills.', 'm', 3],
        ['dark', '黑暗幻想', 'Dark fantasy', '探索黑暗题材的幻想。', 'Exploring dark-themed fantasies.', 'm', 3]
      ]],
    ['digital', '远程与线上互动', 'Remote & Digital', F.act,
      '通过网络、消息与远程玩具进行的互动。', 'Play through messages, calls and remote toys.',
      ['Dominant', 'Pet'], [
        ['commands', '文字指令', 'Text commands', '用文字下达任务与指令。', 'Tasks and orders sent as text.', 'm', 1],
        ['shared_list', '共享清单', 'Shared rules list', '一起维护偏好与约定清单。', 'Keeping a shared list of preferences and rules.', 'm', 1],
        ['photo_task', '拍照任务', 'Photo tasks', '按要求拍照汇报。', 'Sending photos as instructed.', 'm', 2],
        ['video_call', '视频通话', 'Video call play', '视频中互相观看与互动。', 'Watching and playing over video.', 'm', 2],
        ['remote_toy', '远程遥控玩具', 'Remote toy', '把玩具控制权交给对方。', 'Giving a partner control of a toy.', 'm', 2],
        ['checkin_msg', '定时打卡', 'Check-in messages', '按规定时间发消息汇报。', 'Messaging at set times to check in.', 'm', 2],
        ['voice_note', '语音消息', 'Voice notes', '留下语音指令或回应。', 'Leaving voice commands or replies.', 'm', 2],
        ['online_scene', '线上场景', 'Online scene', '通过语音或视频完成一次场景。', 'Running a whole scene by voice or video.', 'm', 2],
        ['long_distance', '异地关系', 'Long-distance dynamic', '异地相处中的支配与信任。', 'Dominance and trust across distance.', 'm', 2],
        ['surprise', '远程惊喜', 'Remote surprise', '远程安排礼物或惊喜。', 'Arranging gifts or surprises remotely.', 'm', 2],
        ['playlist', '共享歌单', 'Shared playlist', '一起制作场景音乐。', 'Building a scene playlist together.', 'm', 3],
        ['account', '账号与日程共享', 'Shared calendar or accounts', '共享部分账号或日程，体现信任。', 'Sharing calendars or accounts as a sign of trust.', 'm', 3]
      ]],
    ['bodyart', '身体改造与装饰', 'Body Art & Modification', F.self,
      '纹身、饰品、造型与外在形象的变化。', 'Tattoos, piercings, styling and transformation.',
      ['Rigger', 'Pet'], [
        ['tattoo', '纹身', 'Tattoos', '纹身或一起设计纹身。', 'Getting tattoos or designing one together.', 'm', 2],
        ['piercing', '穿刺饰品', 'Piercings', '佩戴耳钉、鼻环等饰品。', 'Wearing earrings, rings and other piercings.', 'm', 2],
        ['nails', '美甲', 'Nails', '指甲颜色与长度。', 'Nail color and length.', 'm', 2],
        ['makeup', '妆容', 'Makeup', '特定妆容或浓淡变化。', 'Specific looks or changes in makeup.', 'm', 2],
        ['corset', '束腰', 'Corset', '束腰或腰封。', 'A corset or waist cincher.', 'm', 2],
        ['scent', '香水', 'Perfume', '特定气味带来的氛围。', 'The mood of a signature scent.', 'm', 2],
        ['ring', '指环信物', 'Matching rings', '佩戴指环象征承诺。', 'Rings that symbolize commitment.', 'm', 2],
        ['collar_jewelry', '珠宝项圈', 'Collar jewelry', '珠宝质感的项圈。', 'A collar styled as fine jewelry.', 'm', 2],
        ['marks', '身体印记', 'Body marks', '用装饰性的方式留下印记。', 'Leaving marks in a decorative way.', 'm', 3],
        ['haircut', '改变发型', 'Haircut', '为对方改变发型或剃发。', 'Changing or shaving hair for a partner.', 'm', 3],
        ['latex_suit', '紧身胶衣', 'Latex bodysuit', '紧身胶衣或塑身衣。', 'A tight latex or shaping bodysuit.', 'm', 3],
        ['glasses', '眼镜配饰', 'Glasses', '眼镜或墨镜配饰。', 'Glasses or sunglasses as an accessory.', 'm', 3]
      ]]
  ];




  /* ===== 融合扩充：吸收 adhesivecheese/kinklist 与 SCLeoX/sm-contract 的条目，按本分类与 tier 重新归类；双语说明为独立改写 ===== */
  var MERGED_NEW_CATEGORIES = [
    ["gender","配对与性别","Pairing & Gender",["自己","Self","对方","Partner"],"你希望以怎样的性别身份或组合进入关系。","Which gender identities or pairings you want in the dynamic.",["Dominant","Submissive","Pet"],[["male","男性","Male","以男性身份参与，或偏好男性对象。","Being or being with a male partner.","m",2],["female","女性","Female","以女性身份参与，或偏好女性对象。","Being or being with a female partner.","m",2],["fem_man","女性化男性","Feminine man","女性化、气质偏柔的男性。","A soft, feminine-presenting man.","m",2],["tomboy","男性化女性","Tomboy","举止或外貌偏中性、利落的女性。","A woman with a boyish or androgynous style.","m",3],["futa","扶她","Futanari","女性形体同时拥有两套生殖器。","A feminine body with both sets of genitals.","d",3],["trans_woman","跨性别女性","Trans woman","跨性别女性作为自己或对方。","A trans woman as self or partner.","m",2],["trans_man","跨性别男性","Trans man","跨性别男性作为自己或对方。","A trans man as self or partner.","m",2],["mf_pair","一男一女","One man & one woman","一男一女的二人组合。","A one-man, one-woman pairing.","m",2],["multi_men","多名男性","Multiple men","与两名或以上男性互动。","Playing with two or more men.","d",2],["multi_women","多名女性","Multiple women","与两名或以上女性互动。","Playing with two or more women.","d",2],["mixed_group","男女多人","Mixed group","男女都有的多人组合。","A group with both men and women.","d",2]]],
    ["fantasy","虚构与超现实","Fantasy & Surreal",["自己","Self","对方","Partner"],"魔法、变形、体型变化与非人角色等超现实幻想。","Surreal fantasies: magic, transformation, body growth and non-human partners.",["Rigger","Brat","Dominant"],[["breast_growth","胸部增大","Breast growth","胸部变大，甚至大到不合常理。","A chest that grows, even to absurd proportions.","x",3],["genital_growth","阴茎与睾丸增大","Penile & testicular growth","阴茎和睾丸变得更大更夸张。","A penis and testicles that grow far beyond normal.","x",3],["cum_inflation_m","精液灌胀（轻 / 中）","Cum inflation (light)","被灌入大量精液让腹部微微鼓起。","Being filled with so much semen that the belly swells.","h",3],["cum_inflation_x","精液灌胀（重 / 极）","Cum inflation (extreme)","被灌入夸张数量的精液直到全身膨胀。","Filled with an impossible amount of semen until bloated all over.","x",3],["extreme_pregnancy","极端孕期","Extreme pregnancy","怀上数量或体积夸张到不合常理的胎儿。","Pregnant with an absurd number or size of offspring.","x",3],["forced_growth","强制增大","Forced growth","被迫承受身体某部位不受控地长大。","Forced to endure a body part growing out of control.","x",3],["furry","兽人","Furry","拟人化的动物角色。","Anthropomorphic animal characters.","d",3],["ghost","幽灵","Ghost","曾经活过、如今没有实体的存在。","A once-living being that now has no physical body.","d",3],["body_growth","体型增大","Body growth","通过魔法或药物让身体变大。","Growing larger through magic or drugs.","x",3],["hyper_muscle","超肌肉增长","Hyper muscle growth","肌肉膨胀到夸张甚至不可能的程度。","Muscles swelling to absurd, impossible size.","x",3],["inflation_m","灌气或灌液（轻 / 中）","Inflation (light)","被灌入气体或液体，腹部圆润鼓起。","Filled with air or liquid until the belly rounds out.","h",3],["inflation_x","灌气或灌液（重 / 极）","Inflation (extreme)","被灌入夸张量的气体或液体，膨胀到荒唐尺寸。","Filled with an impossible amount of air or liquid until hugely swollen.","x",3],["giant","巨物癖","Giant fetish","对巨大得离谱的对象有好感。","Attracted to impossibly huge partners.","d",3],["mage","施法者","Spellcaster","场景中出现会魔法或精神操控的一方。","A partner who wields magic or mind control.","d",3],["mpreg","男性怀孕","Mpreg","男性一方怀孕，或场景中有怀孕的男性。","A man becoming pregnant or appearing pregnant.","x",3],["tiny","微物癖","Micro fetish","对微小得不可能存在的对象有好感。","Attracted to impossibly tiny partners.","d",3],["multi_breast","多乳","Multi-breasts","对拥有多对胸部的对象有好感。","Attracted to partners with more than one pair of breasts.","x",3],["muscle_growth","肌肉增长","Muscle growth","用魔法或药物让肌肉更快更强。","Using magic or drugs to grow stronger muscles.","x",3],["nipple_insert","乳头插入","Nipple insertion","把手指、玩具或阴茎插入乳头。","Inserting a finger, toy or penis into a nipple.","x",3],["oviposition","产卵","Oviposition","从身体孔穴排出卵。","Laying eggs through a body opening.","x",3],["burst","爆裂","Bursting","因过度膨胀而炸开或承受爆裂。","Bursting or enduring a body bursting from overfill.","x",3],["controllable_penis","可控阴茎","Controllable penis","阴茎能自行扭动、盘绕或张合。","A penis that can move, coil or open on its own.","d",3],["rubber_body","橡胶或凝胶体质","Rubber & gel body","对象由乳胶、橡胶或凝胶构成。","A partner made of rubber, latex or gel.","d",3],["sentient_penis","有意识阴茎","Sentient penis","出现有自我意识、能独立活动的阴茎。","A penis with a mind of its own that moves by itself.","x",3],["shrink","体型缩小","Shrinking","身体变小，甚至只有一英尺左右。","Shrinking down to about a foot tall.","x",3],["tentacles","触手","Tentacles","有自主意识的触手同时插入多处。","Living tentacles filling several holes at once.","x",3],["transformation","变形","Transformation","身体在过程中发生剧烈改变。","A body radically changing shape during play.","x",3],["coils","缠绕","Coiling","被长尾、蛇身或其他长体紧紧盘绕束缚。","Being tightly wrapped by a tail, snake body or other long form.","d",3]],["本类均为虚构或超现实幻想，只适合在成年人之间作为想象与角色扮演，不涉及现实中的非同意行为。","These are fictional or surreal fantasies for consensual adult imagination only, never real-world non-consent."]],
    ["vore","吞食与孕入","Vore & Impregnation",null,"被吞入、吸收或从体内孕入的超现实幻想。","Surreal fantasies of being swallowed, absorbed or drawn inside a body.",["Pet","Submissive","Brat"],[["absorb","吸收","Absorption","被吞入后与对方融为一体，或被体液溶解。","Merging with a predator or being dissolved by its fluids.","x",3],["alt_vore","另类吞食","Alternative vore","经口、生殖器、后穴之外的孔穴被吞入。","Being swallowed through an orifice other than mouth, genitals or anus.","x",3],["anal_vore","后穴吞食","Anal vore","被从后穴吞入体内。","Being swallowed in through the anus.","x",3],["penis_vore","阴茎吞食","Penis vore","被经由阴茎吞入，通常收进睾丸。","Being taken in through a penis, often into the testicles.","x",3],["digestion","消化","Digestion","猎物在体内被体液慢慢消化。","Prey being slowly digested inside the predator.","x",3],["expel","排出","Expulsion","被吞下、消化后再以排泄物形式排出。","Being swallowed, digested and expelled again.","x",3],["hard_vore","硬吞食","Hard vore","被咀嚼分块吞下，带着真实的肢体损伤。","Being chewed and swallowed in pieces with real damage.","x",3],["realistic_vore","拟真吞食","Realistic vore","按现实生理结构进行，通常偏硬吞食。","Vore that follows realistic anatomy, usually hard vore.","x",3],["soft_vore","软吞食","Soft vore","被整只吞下而几乎不受伤害。","Being swallowed whole with almost no harm.","x",3],["womb_vore","孕入","Womb vore","被经由阴道吞入子宫。","Being drawn in through the vagina into the womb.","x",3],["unreal_vore","不拟真吞食","Unrealistic vore","忽略现实生理结构，通常偏软吞食。","Vore that ignores realistic anatomy, usually soft.","x",3],["predator","吞食（捕食方）","Vore (predator)","在吞食或孕入情节中扮演吞入的一方。","Playing the one who swallows in a vore scene.","x",3],["prey","吞食（猎物）","Vore (prey)","在吞食情节中扮演被吞入的一方。","Playing the one swallowed in a vore scene.","x",3]],["纯幻想题材，现实中不可能发生；仅作为成年人之间合意的想象与角色扮演。","Pure fantasy that cannot happen in reality; consensual adult imagination and roleplay only."]],
    ["waste","排尿、排便与呕吐","Urine, Scat & Vomit",null,"排尿、排便、呕吐、放屁与如厕控制等身体代谢玩法。","Bodily waste play: urine, scat, vomiting, gas and toilet control.",["Pet","Submissive","Dominant"],[["diaper","尿布","Diapers","穿着尿布并可能弄脏，常与幼态或羞辱搭配。","Wearing and using a diaper, often with little-space or humiliation.","h",3],["fart","放屁","Farting","把放屁或夸张的气流声响带进场景。","Bringing farts or exaggerated gas sounds into play.","d",3],["excess_scat","超量排便","Excess scat","排出或取得不合常理的大量粪便。","Unrealistically large amounts of feces.","x",3],["excess_urine","超量排尿","Excess urine","排出或取得不合常理的大量尿液。","Unrealistically large amounts of urine.","x",3],["urine_mark","尿液标记","Urine marking","尿在对方身上，用气味标示归属。","Urinating on someone as a marking of ownership.","h",3],["urine_enema","尿液灌肠","Urine enema","用尿液作为灌肠液体。","Using urine as an enema liquid.","x",3],["toilet_control","如厕控制","Toilet control","由对方决定何时、何地、如何排泄。","Someone else decides when and how you may relieve yourself.","h",3],["scat_torture","排便折磨","Scat torment","用粪便或排便行为折磨不愿参与的一方。","Tormenting someone with feces or forced defecation.","x",3],["soiled","弄脏（排便）","Soiling","在内裤或衣物里排便弄脏。","Soiling underwear or clothes with feces.","x",3],["wet","湿身（排尿）","Wetting","尿在衣物里，或让对方尿在穿着上。","Peeing in clothes or on someone dressed.","h",3],["eat_scat","吞粪","Scat eating","用口吞食对方的粪便。","Eating a partner's feces.","x",3],["drink_urine","吞尿 / 圣水","Drinking urine","用口吞下尿液，或把尿淋在身上。","Drinking urine, or being rained on with it.","x",3],["eat_vomit","吞呕吐物","Swallowing vomit","用口吞下呕吐物。","Swallowing vomit.","x",3],["vomit","呕吐玩法","Vomit play","把呕吐或被吐在身上纳入性情境。","Bringing vomiting or being vomited on into play.","x",3]],["涉及排泄物务必做好卫生防护、清洁及健康确认；任何一方不适立即停止。","With waste play, use strict hygiene and health precautions; stop immediately if anyone is uncomfortable."]],
    ["torture","折磨与重度血腥","Torture & Bloodshed",["作为施加方","As giver","作为承受方","As receiver"],"重度疼痛、血腥、烧伤与身体改造等极限题材，全部为高风险幻想或重度实践。","Extreme themes: severe pain, blood, burns and body modification.",["Disciplinarian","Rigger","Dominant"],[["burning","烧灼","Burning","用高温物品在皮肤上制造灼烧感或灼伤。","Using high heat to create a burning sensation or burn.","x",3],["chest_torture","胸部折磨","Breast torture","对胸部或乳头施加长时间非性疼痛。","Prolonged non-sexual pain applied to the chest or nipples.","h",3],["genital_torture","生殖器折磨","Genital torture","对生殖器施加以疼痛为目的的刺激。","Stimulating the genitals purely to cause pain.","x",3],["non_sexual_pain","非性疼痛","Non-sexual pain","施加与性无关、也不带来快感的疼痛。","Pain given outside a sexual context and without pleasure.","h",3],["non_sexual_torment","非性折磨","Non-sexual torment","用非性手段长时间施加疼痛或精神施压。","Long, non-sexual infliction of pain or mental pressure.","x",3],["sexual_torture","性折磨","Sexual torture","带性意味的折磨或造成严重性层面伤害。","Torture with sexual meaning or serious sexual harm.","x",3],["impalement","贯穿","Impalement","物体从一个孔穴穿入、从另一处穿出。","An object entering one opening and exiting another.","x",3],["blood_drink","吞血","Blood drinking","用口吞下对方的血。","Drinking a partner's blood.","x",3],["mutilation","残损","Mutilation","切割、刺入或破坏身体造成不可逆损伤。","Cutting, piercing or damaging the body irreversibly.","x",3],["amputation","截除","Amputation","幻想去除身体某个部位。","Fantasy of removing a body part.","x",3],["castration","阉割","Castration","通过手术、药物或幻想让睾丸失效。","Surgery, drugs or fantasy to render the testicles ineffective.","x",3]],["本类多为高风险甚至可能造成永久伤害的项目，仅限充分知情同意的成年人；请先接受专业培训、做好无菌与急救准备。","Most items are high-risk and may cause permanent harm; for informed consenting adults only, with professional training, sterile equipment and first aid ready."]]
  ];

  var MERGED_ADDITIONS = {
    body: [
        ["circumcised","割礼包皮","Circumcised","偏爱环切过的阴茎。","Prefers a circumcised penis.","m",2],
        ["uncircumcised","未割包皮","Uncircumcised","偏爱未环切、包皮完整的阴茎。","Prefers an uncircumcised penis.","m",2],
        ["slender_fem","清瘦阴柔型","Slender feminine man","偏爱清瘦、线条柔和的女性化男性。","Attracted to a slender, softly feminine man.","m",3],
        ["twins","双胞胎","Twins","对长相相同的双胞胎或双人组合有幻想。","Drawn to identical twins or look-alike pairs.","d",3],
        ["very_heavy","极胖对象","Very heavy","偏爱体重远超常人的丰满对象。","Prefers a partner who is very heavy.","d",3],
        ["very_thin","极瘦骨感","Very thin","偏爱异常瘦削、骨感的对象。","Prefers an extremely thin, bony build.","d",3],
        ["very_muscular","极肌肉","Extremely muscular","偏爱肌肉发达得近乎夸张的对象。","Prefers an exaggeratedly muscular build.","d",3],
        ["butt_size","臀部尺寸偏好","Butt size","对臀部的大小与形状有明确偏好。","Has a clear preference for butt size and shape.","m",3],
        ["penis_size","阴茎尺寸偏好","Penis size","对阴茎的长度与粗细有明确偏好。","Has a clear preference for penis length and girth.","m",3],
        ["testicle_size","睾丸尺寸偏好","Testicle size","对睾丸的大小与饱满度有偏好。","Has a preference for testicle size and fullness.","m",3],
        ["smart","聪明机智","Sharp-witted","被聪明、机敏、会读空气的对象吸引。","Drawn to clever, quick and perceptive partners.","m",2],
        ["age_gap","年龄差","Age gap","喜欢双方存在明显年龄差的组合（均为成年人）。","Likes a noticeable age gap between adults.","d",2],
        ["interracial","跨族裔","Interracial","对不同族裔的伴侣有吸引力。","Attracted to partners of other ethnic backgrounds.","m",2],
        ["pregnant","孕期身体","Pregnant body","对怀孕中的身体有特别的喜爱。","Especially drawn to a pregnant body.","d",3]
    ],
    vanilla: [
        ["condom","安全套","Condom use","习惯或喜欢在插入时使用安全套。","Likes or prefers using condoms for penetration.","m",1],
        ["self_play","自我取悦","Solo play","喜欢在对方观看或指令下自我刺激。","Enjoys self-stimulation while watched or instructed.","m",2],
        ["ear_play","耳朵玩法","Ear play","吮吸、轻咬、吹气或低语，把耳朵当作敏感焦点。","Sucking, nibbling, breathing or whispering at the ears.","m",2],
        ["striptease","脱衣舞","Striptease","慢慢脱去衣物，或欣赏对方为你脱衣。","Slowly undressing, or watching a partner strip.","m",2],
        ["foot_play","足部玩法","Foot play","用脚或脚掌爱抚、摩擦甚至夹弄。","Using feet for caress, rubbing or a footjob.","m",2],
        ["penile_frottage","阴茎相互摩擦","Penile frottage","两根阴茎相互贴磨取乐。","Rubbing two penises together for pleasure.","d",3],
        ["gluteal_frottage","臀缝摩擦","Gluteal frottage","把阴茎夹在臀缝之间反复摩擦。","Sliding a penis between someone's buttocks.","d",3],
        ["tribadism","女女磨蹭（剪刀式）","Tribadism","用外阴相互摩擦，常见为剪刀式体位。","Vulva-to-vulva rubbing, often in a scissor position.","d",3],
        ["face_fuck","口部抽插","Face-fucking","扶住头部按节奏抽插口腔。","Holding the head and thrusting into the mouth.","h",3],
        ["docking","包皮对接","Docking","把阴茎送入对方包皮内。","Positioning a penis inside a partner's foreskin.","d",3],
        ["breeding","配种倾向","Breeding kink","以受孕或繁衍为主题的性幻想与互动。","Fantasies and play themed around impregnation.","h",3],
        ["quick_finish","早泄偏好","Quick finish","喜欢对方很快就结束，带着急切与失控感。","Enjoys a partner finishing fast and losing control.","d",3],
        ["contortion","柔术体态","Contortion","借高难度柔韧姿势获得刺激。","Using flexible, contorted poses for arousal.","d",3]
    ],
    bondage: [
        ["improvised","即兴绑缚","Improvised bondage","用领带、丝袜等非专用物品临时束缚。","Restraining with everyday items like ties or stockings.","m",1],
        ["plush_cuffs","毛绒拘束具","Plush cuffs","带软衬的拘束带，压迫感较轻。","Padded restraints that press gently on the skin.","m",1],
        ["ebi","海老缚","Ebi tie","日式绳缚，将身体向前折弯成虾形。","A Japanese tie bending the body forward like a shrimp.","h",3],
        ["reverse_ebi","逆海老缚","Reverse ebi tie","与海老缚相反，把身体向后折弯。","A Japanese tie bending the body backward.","h",3],
        ["one_leg","片足缚","One-leg tie","单脚站立、另一腿被高高吊起。","Balancing on one leg with the other hoisted high.","h",3],
        ["m_legs","M字开腿缚","M-legs tie","双腿向两侧打开固定成 M 字，羞耻感强烈。","Legs spread and tied open in an M shape.","h",3]
    ],
    toys: [
        ["egg_vagina","阴道内跳蛋","Internal egg vibrator","把跳蛋放入阴道内持续震动。","An egg vibrator worn inside the vagina.","d",2],
        ["egg_clit","阴蒂跳蛋","Clitoral egg vibrator","把跳蛋固定在阴蒂处持续刺激。","An egg vibrator fixed against the clitoris.","d",2],
        ["egg_anal","后穴跳蛋","Anal egg vibrator","把跳蛋放入后穴内持续震动。","An egg vibrator worn inside the anus.","d",2],
        ["egg_nipple","乳头跳蛋","Nipple vibrator","把小型震动器贴在乳头上。","A small vibrator placed on the nipples.","m",2],
        ["egg_penis","阴茎跳蛋","Penile vibrator","把跳蛋贴在阴茎上震动。","An egg vibrator pressed against the penis.","d",2],
        ["wand_vagina","阴道震动棒","Internal wand","把震动棒插入阴道使用。","A wand or massager inserted into the vagina.","d",2],
        ["wand_anal","肛门震动棒","Anal wand","把震动棒插入后穴，可刺激前列腺。","A vibrator inserted anally, possibly for prostate play.","d",3],
        ["anal_training","后穴扩张训练","Anal stretching","由小到大逐步适应更大的尺寸。","Slowly training the anus to take larger sizes.","d",2],
        ["enema","灌肠","Enema","用温水或液体清洁、充盈肠道。","Filling the bowel with water or other liquids.","h",3]
    ],
    sensory: [
        ["navel","肚脐玩法","Navel play","舔弄或刺激肚脐获得快感。","Licking or teasing the navel for pleasure.","m",3],
        ["smoke","烟味与吸烟","Smoke & smoking","被烟味、雾气或吸烟的姿态唤起。","Aroused by smoke, its scent or the act of smoking.","d",3],
        ["groin_scent","胯部嗅闻","Groin scent","迷恋胯部的气味与麝香感。","Drawn to the musk and scent of the groin.","d",3],
        ["food_play","食物玩法","Food play","把奶油、巧克力等食物带进场景。","Bringing cream, chocolate or other food into play.","m",2],
        ["unwashed","邋遢与不洁","Unwashed & messy","从汗湿、不修边幅的脏乱感中获得兴奋。","Excited by sweat, messiness or being unwashed.","d",3]
    ],
    impact: [
        ["long_whip","常规长鞭","Single-tail whip","用细长鞭梢抽击，痛感集中而尖锐。","A single-tail whip concentrating sharp sting on one spot.","h",3]
    ],
    pain: [
        ["nipple_pierce","乳头穿刺","Nipple piercing","用针刺穿乳头或乳房。","Piercing a nipple or breast with a needle.","x",3],
        ["clit_pierce","阴蒂穿刺","Clitoral piercing","用针刺穿阴蒂部位。","Piercing the clitoris with a needle.","x",3],
        ["labia_pierce","阴唇穿刺","Labia piercing","用针刺穿阴唇。","Piercing the labia with a needle.","x",3]
    ],
    electricity: [
        ["shock_clit","阴蒂电击","Clitoral e-stim","用专用电极刺激阴蒂。","Using dedicated electrodes on the clitoris.","x",3],
        ["shock_penis","阴茎电击","Penile e-stim","用专用电极刺激阴茎。","Using dedicated electrodes on the penis.","x",3],
        ["shock_urethra","尿道电击","Urethral e-stim","将专用电极探入尿道刺激。","Using a dedicated electrode inside the urethra.","x",3]
    ],
    protocol: [
        ["contest","调教竞赛","Training contest","比拼谁更会调教，或谁更能取悦主人。","Competing over who trains or pleases better.","d",3],
        ["contact_limit","行动限制令","Contact restriction","由对方规定你可以和谁有怎样的身体接触。","Being told with whom and how you may have physical contact.","d",3]
    ],
    humiliation: [
        ["cock_slap","阴茎拍打","Cock slapping","用阴茎拍打对方的脸或身体以羞辱。","Slapping a partner's face or body with a penis.","d",3],
        ["forced_nude","强制裸体","Forced nudity","被迫全裸，或被迫在他人面前裸露。","Being made to strip or stay naked in front of others.","h",3],
        ["extreme_hum","极端羞辱","Extreme humiliation","把羞辱推到濒临心理崩溃的强度。","Pushing humiliation to the edge of emotional collapse.","x",3]
    ],
    praise: [
        ["worship_hips","臀部崇拜","Butt worship","毫不掩饰地赞美、亲吻与关注臀部。","Openly admiring, kissing and worshipping someone's butt.","m",2],
        ["worship_genital","性器崇拜","Genital worship","以言语和口部动作崇拜生殖器。","Worshipping genitals with words and mouth.","m",2],
        ["worship_chest","胸部与乳首崇拜","Chest & nipple worship","把注意力集中在胸部与乳首的赞美和舔吻上。","Focusing praise and kisses on chest and nipples.","m",2],
        ["worship_muscle","肌肉崇拜","Muscle worship","欣赏、触摸并赞叹对方的肌肉线条。","Admiring, touching and praising a partner's muscles.","m",2],
        ["worship_foreskin","包皮崇拜","Foreskin worship","对包皮特别关注并乐意用口照顾。","Special attention and oral devotion to the foreskin.","d",3]
    ],
    public: [
        ["voyeur","窥视他人","Peeping at others","从偷看他人或看他人展示中获得快感。","Pleasure from secretly watching others or watching them show off.","d",3]
    ],
    pet: [
        ["pony","小马扮演","Pony play","进入小马的角色，接受训练、牵行与装饰。","Taking the role of a pony with tack, training and leading.","h",3]
    ],
    roleplay: [
        ["first_time","初体验扮演","First-time roleplay","扮演从未尝试过、第一次经历的模样。","Playing the nervous first-timer.","d",3],
        ["kidnap","绑架扮演","Kidnap roleplay","在合意剧本中上演掳走与拘禁。","Consensual scripted abduction and captivity.","h",3],
        ["gloryhole","隔板服务","Glory hole","隔着带孔的隔板为另一侧的人服务。","Serving someone through a partitioned wall with a hole.","h",3],
        ["feminization","女性化调教","Feminization","借服装、妆容与举止让对方呈现女性化气质。","Dressing and styling a partner in feminine ways.","d",3],
        ["caregiver","照护者与幼态（成年人）","Caregiver & little (adults)","成年人之间，一方以照护者姿态主导，另一方进入被照顾的幼态。","Between adults, one leads as caregiver while the other enters a cared-for little headspace.","d",3]
    ],
    edge: [
        ["fist_anal","后穴拳交","Anal fisting","用手甚至前臂进入后穴。","Inserting a hand or forearm into the anus.","x",3],
        ["fist_vaginal","阴道拳交","Vaginal fisting","用手进入阴道。","Inserting a hand into the vagina.","x",3],
        ["double_pen","双重插入","Double penetration","用两个物体同时插入同一孔穴。","Two objects entering one orifice at once.","h",3],
        ["triple_pen","三重以上插入","Triple+ penetration","三件或更多物体同时插入。","Three or more objects inserted at once.","x",3],
        ["gape","后穴张开","Gaping","抽离后让后穴保持一段时间张开。","Leaving the anus open for a while after removal.","x",3],
        ["prolapse","后穴脱垂","Prolapse","让后穴内壁黏膜翻出体外。","Letting anal tissue push out beyond the body.","x",3],
        ["breast_smother","胸部闷压","Breast smothering","用胸部压住口鼻、限制呼吸。","Covering the mouth and nose with the chest.","x",3],
        ["genital_smother","性器闷压","Genital smothering","用外阴或睾丸压住对方口鼻。","Pressing genitals over a partner's mouth and nose.","x",3],
        ["penis_in_penis","阴茎互插","Penis-in-penis","把阴茎插入另一根阴茎并抽动。","Inserting one penis into another.","x",3],
        ["sawhorse","三角木马","Triangular sawhorse","骑跨在三角木马上承受体重压迫。","Sitting on a triangular horse bearing your weight.","x",3],
        ["exhaustion","性耗竭","Sexual exhaustion","在酸痛疲惫中仍被要求继续。","Being pushed to continue despite soreness and exhaustion.","x",3]
    ],
    fluids: [
        ["bukkake","群体颜射","Bukkake","多人同时射在同一个人的脸部或身上。","Several people finishing on one person's face or body.","h",3],
        ["semen_bath","精液浴","Semen bath","用大量精液涂抹身体甚至浸泡其中。","Covering or bathing in a large amount of semen.","x",3],
        ["semen_enema","精液灌肠","Semen enema","用精液作为灌肠液体。","Using semen as an enema liquid.","x",3],
        ["semen_mark","精液标记","Semen marking","留下精液痕迹作为所有权的标记。","Leaving semen behind as a mark of ownership.","h",3],
        ["milking","榨精","Milking","用机械或手工持续刺激直到收集精液。","Collecting semen through prolonged manual or machine stimulation.","h",3],
        ["cum_clothes","射在衣物上","Cum on clothes","射在衣物上，或穿着被射过的衣物。","Finishing on clothes and wearing them afterwards.","d",3],
        ["excess_semen","过量精液","Excess semen","偏爱超乎常理的大量精液。","A preference for an unrealistically large amount of semen.","x",3],
        ["cum_overflow","口鼻溢精","Cum overflow","量或力度大到从口鼻溢出。","So much or so forceful that it spills from mouth or nose.","x",3],
        ["precum","过量前液","Excess precum","对大量、明显的前液有偏好。","Drawn to heavy, visible pre-cum.","d",3],
        ["reuse","接续使用","Repeated use","未清理就被同一人或另一人再次插入。","Being used again without cleaning up.","h",3],
        ["snowball","精液传递","Snowballing","口对口传递精液，或吻中喂回。","Passing semen mouth to mouth or in a kiss.","h",3],
        ["lactation","泌乳玩法","Lactation play","对泌乳、吸吮乳汁感兴趣。","Interest in milk, sucking or inducing lactation.","d",3],
        ["slime","混杂黏液","Slime & mess","在泥浆、黏液或大量液体中玩闹。","Play amid mud, slime or lots of slippery liquid.","d",3],
        ["menstrual","经血","Menstrual blood","把经血或经期性爱纳入场景。","Bringing menstrual blood or period sex into play.","h",3]
    ],
    taboo: [
        ["cuckold","绿帽情节","Cuckold","恋人被他人占有，自己旁观或知情。","A partner being taken by someone else while you watch or know.","h",3]
    ]
  };


  /* ===== 第三轮扩充：参考 99-归档《双方选择_分类整理》，去重后按本分类重新归类，双语说明为独立改写 ===== */
  var ARCHIVE_NEW_CATEGORIES = [["titles","称呼与自称","Names & Titles",["称呼对方","How I address","被对方称呼","How I'm addressed"],"称呼、头衔、自称，以及场景内外分别怎么叫。","Names, titles, self-forms and how you address each other in and out of scenes.",["Master","Submissive","Brat","Pet"],[["pet_names","亲昵称呼","Pet names","叫对方“宝贝”“老公”或“老婆”这类亲昵称呼。","Calling each other sweet names like “baby”, “hubby” or “wifey”.","m",1],["title_address","头衔称呼","Title address","用“主人”“Sir”“Mistress”等约定头衔称呼对方。","Addressing a partner with an agreed title such as Master, Sir or Mistress.","m",1],["honorific","尊称与官衔","Honorifics","用“陛下”“大人”等更有戏剧感的尊称。","Using theatrical honorifics such as “Your Majesty” or “my lord”.","d",2],["self_slave","自称奴隶","Self as slave","在场景里自称“奴隶”或“奴”。","Referring to yourself as a slave in scene.","d",2],["self_pet","自称宠物","Self as pet","自称“宠物”“小狗”或“小猫”。","Referring to yourself as a pet, puppy or kitten.","m",2],["self_servant","自称仆人","Self as servant","自称“仆人”“女仆”或“管家”。","Referring to yourself as a servant, maid or butler.","m",2],["third_person","第三人称自称","Third-person self","不用“我”，用角色名或“小X”称呼自己。","Avoiding “I” and calling yourself by your role name or nickname.","d",2],["no_first_person","不用第一人称","No “I”","整段时间都不许说“我”。","Not being allowed to say “I” for a set period.","d",3],["full_name","连名带姓称呼","Full-name address","被叫全名，或报上全名回应。","Being addressed by your full name, or answering with it.","m",1],["first_name","直呼名字","First-name basis","直接叫名字，不加额外头衔。","Simply using first names without titles.","m",1],["animal_call","被叫小动物","Called an animal","被叫“小狗”“小猫”等动物称谓。","Being called a puppy, kitten or other animal name.","m",2],["object_call","被叫物品","Called an object","被当成物品称呼，如“玩具”或“东西”。","Being addressed as an object such as “toy” or “thing”.","d",2],["title_only","只许叫头衔","Titles only","日常也只用头衔，不叫名字或昵称。","Using only titles, even in everyday life.","d",2],["title_text","文字里也保持头衔","Titles over text","发消息和留言时也沿用称呼。","Keeping the title in messages and notes.","m",2],["title_private","私下继续头衔","Titles in private","只有两个人时也不切回日常称呼。","Keeping the title even when the two of you are alone.","m",2],["daily_in_public","外人面前用日常称呼","Everyday names in public","有熟人在场时切回本名或普通昵称。","Switching back to ordinary names around other people.","m",1],["real_name","恢复本名","Called by real name","被直呼本名，带着距离感或提醒身份。","Being called by your real name to create distance or remind you of your place.","d",2],["no_pet_outside","场景外不用昵称","No pet names outside","亲昵称呼只留在场景里，平时不用。","Keeping pet names inside scenes only.","m",2]],null],["service","服务与礼仪","Service & Rituals",["作为支配方","As dominant","作为臣服方","As submissive"],"照顾起居、礼节、请示与日常仪式等服务型互动。","Service rituals, manners, requests and everyday care.",["Master","Submissive","Pet","Disciplinarian","Nurturer"],[["serve_drink","跪着递饮","Serving drinks kneeling","跪着把水或酒递给对方。","Handing over a drink while kneeling.","m",2],["serve_feed","跪着喂食","Feeding while kneeling","跪在一边喂对方吃东西。","Kneeling beside a partner to feed them.","m",2],["dress_service","侍奉穿脱衣","Dressing service","替对方更衣、系扣、穿鞋或脱下外套。","Helping a partner dress, button up or take off shoes.","m",1],["morning_clothes","晨间备衣","Laying out clothes","前一晚或清晨替对方备好当天衣物。","Laying out a partner's clothes for the day.","m",1],["bath_service","侍奉沐浴","Bathing service","替对方放水、擦背、洗头或擦干。","Running a bath, scrubbing a back or drying a partner off.","m",1],["bedtime_care","睡前照料","Bedtime care","盖毯、关灯、递水或揉肩哄睡。","Tucking in, dimming lights, bringing water or rubbing shoulders at bedtime.","m",1],["morning_greet","晨起请安","Morning greeting","早上用约定的姿势或问候开始一天。","Starting the day with an agreed greeting or posture.","m",2],["home_kneel","回家跪迎","Kneeling welcome","对方进门时跪下迎接，接过外套或包。","Kneeling to greet a partner at the door and take their coat or bag.","d",2],["kneel_report","跪着汇报","Kneeling report","跪着汇报今天做了什么、哪里没做好。","Giving a kneeling report of the day and where you fell short.","d",2],["door_ask","进门请示","Asking before entering","进门先问好，或请示是否允许进入、开口。","Greeting at the door and asking before entering or speaking.","m",2],["tomorrow_ask","请示明日安排","Asking about tomorrow","睡前请示第二天的安排或允许。","Asking before bed about tomorrow's plans or permissions.","m",1],["eat_ask","饮食先请示","Asking before eating","吃东西或点单前先征得同意。","Asking before eating or ordering anything.","d",2],["sit_ask","坐下先请示","Asking to sit","坐下、躺下或离开座位前先问一声。","Asking before sitting, lying down or leaving your seat.","d",2],["go_out_ask","出门先请示","Asking before going out","出门、买衣服或见人前先请示。","Asking before heading out, shopping or meeting people.","d",2],["prop_sort","清点与归位","Counting & putting away","结束或出门前清点道具、玩具并归位。","Counting and putting away gear and toys before leaving.","m",1],["arrive_msg","到场报平安","Arrival check-in","到达地点或到点后发消息报一声。","Sending a quick message when you arrive or at a set time.","m",1],["phone_away","短时收手机","Phone away for a while","约定时段里把手机交给对方保管。","Handing your phone over for an agreed stretch.","m",2],["sleep_pose","指定睡姿","Assigned sleeping position","按对方指定的姿势入睡或躺着。","Sleeping or lying in a position a partner chooses.","d",2]],null],["games","游戏与奖惩","Games & Rewards",["作为支配方","As dominant","作为臣服方","As submissive"],"骰子、纸牌、转盘、问答、积分与免罚等游戏化规则。","Dice, cards, wheels, questions, points and game-like rewards or penalties.",["Brat","Dominant","Submissive","Pet","Disciplinarian"],[["dice","掷骰子定任务","Dice decide","每个点数对应一项任务或道具。","Assigning a task or toy to each number on a die.","m",1],["draw_card","抽牌定项目","Draw a card","抽到哪张牌就执行哪张牌上的内容。","Drawing a card and doing whatever it says.","m",1],["paper_slips","抽纸条","Drawing slips","从纸条堆里抽一件事去做。","Pulling a task from a pile of paper slips.","m",1],["spin_wheel","转盘决定","Spinning a wheel","用转盘随机决定姿势、道具或惩罚。","Using a spinner to randomize positions, toys or punishments.","m",2],["envelope","指令信封","Instruction envelope","打开事先封好的信封，执行里面的指令。","Opening a sealed envelope and following the instruction inside.","m",3],["task_card","任务卡正反","Task card","翻到正面执行任务，翻到反面就跳过或换一项。","Executing a task on one side of the card, skipping or swapping on the other.","m",2],["rock_paper","猜拳定输赢","Rock-paper-scissors","用猜拳决定谁听谁的或接受惩罚。","Using rock-paper-scissors to decide who obeys or gets a penalty.","m",1],["board_penalty","飞行棋惩罚","Board-game penalties","边玩飞行棋边按格子接受惩罚或奖励。","Playing a board game where each square brings a reward or penalty.","m",3],["truth_question","真心话问答","Truth or answer","被问尖锐或羞耻的问题，必须诚实回答。","Being asked pointed or embarrassing questions that must be answered honestly.","m",2],["two_choices","二选一","Two choices","只能在两个选项里挑一个，不能都不要。","Being forced to pick between two options.","m",2],["music_switch","音乐停换动作","Musical switch","音乐一停就换姿势、换人，或在指定时间内完成任务。","Switching poses or partners when the music stops, or finishing a task before the timer.","m",2],["minute_task","限时一分钟","One-minute task","在一分钟里尽快完成指定动作。","Completing a set action within one minute.","m",2],["no_laugh","不许笑与禁声","No laughing or talking","被逗弄时不许笑、不许出声。","Being teased while staying silent and not laughing.","m",2],["balance_item","身体平衡物品","Balancing game","用身体平衡硬币、书本等物品移动。","Balancing coins or books on your body while moving.","m",3],["wrong_hand","只用非惯用手","Wrong-hand rule","整场或一局只用非惯用手做事。","Doing things with your non-dominant hand for a round.","m",3],["game_light","游戏红绿灯","Game traffic light","用红黄绿口令控制动作的快慢与暂停。","Red, yellow and green calls controlling speed and pauses in a game.","m",3],["points_redeem","积分兑奖","Redeeming points","攒够积分后兑换奖励、免罚或特权。","Saving points to redeem rewards, a penalty waived or a privilege.","m",1],["lose_points","扣分惩罚","Losing points","表现不好时扣掉积分或取消奖励。","Losing points or a reward for slipping up.","m",1],["free_pass","免罚卡","Penalty pass","有一张可以抵掉一次惩罚的卡。","Holding a one-time pass to cancel a penalty.","m",1],["no_stack","失败不叠加","No stacking","一次失败只加一项，不累计加码。","One failure adds only one item, with no stacking.","m",1],["do_again","重做一次","Do it again","没做好就重新做一遍，直到达标。","Repeating a failed task until it meets the standard.","m",2],["write_lines","罚抄与书面道歉","Lines & written apology","被罚抄写句子或写一段道歉。","Writing out lines or a written apology as punishment.","m",3],["spoken_sorry","口头赔罪","Spoken apology","用口头道歉或亲昵动作赔罪。","Apologizing out loud or with an agreed affectionate gesture.","m",1],["one_new_rule","一局只加一条规则","One new rule per round","每局只能新增一条规则，避免失控。","Adding only one rule per round to keep things manageable.","m",3]],null],["poses","姿势与展示","Poses & Display",["自己","Self","对方","Partner"],"跪、站、趴、展示、保持姿势和人形物件等身体姿态。","Kneeling, standing, presenting, holding poses and human-object poses.",["Rigger","Submissive","Pet","Brat","Dominant"],[["kneel","跪姿保持","Kneeling","跪着等待或保持一段时间。","Kneeling and holding still for a while.","m",1],["present_kneel","跪着展示","Kneeling presentation","跪着摆出展示身体的姿势。","Kneeling in a presenting pose.","d",2],["prostrate","拜伏","Prostrating","额头贴地、身体伏低行大礼。","Bowing low with your forehead to the floor.","d",3],["spread_kneel","分腿跪","Wide-knee kneel","双膝分开跪着，便于被观看。","Kneeling with knees wide apart to be looked at.","d",2],["face_down","趴下翘臀","Face down, hips up","趴下把臀部抬高展示。","Lying face down with your hips raised.","d",2],["lying_open","仰卧开腿","Lying legs open","仰面躺着，双腿打开。","Lying on your back with legs open.","d",2],["hands_head","双手抱头","Hands behind head","双手抱在脑后，挺胸站或跪好。","Standing or kneeling with hands behind your head.","m",1],["hands_back","手背后站好","Hands clasped behind back","标准站姿，双手交握在背后。","Standing at attention with hands clasped behind you.","m",1],["no_cover","不许遮挡","No covering up","被看时不许用手或衣物遮住身体。","Not being allowed to cover yourself with hands or clothes.","d",2],["mirror_pose","对镜摆姿势","Posing in the mirror","对着镜子摆好姿势展示自己。","Posing in front of a mirror to show yourself off.","d",2],["slow_turn","慢慢转身","Slow turn","被要求慢慢转身展示全身。","Turning slowly to show your whole body.","m",2],["catwalk","走秀展示","Catwalk","在对方眼前来回走步展示。","Walking back and forth like a runway model.","m",3],["show_back","展示背臀与腿","Show back & legs","转身展示后背、臀部或腿部线条。","Turning to show off your back, butt or legs.","m",2],["footstool","当脚凳","Footstool","跪下或趴下当对方的脚凳。","Kneeling or lying down as a footstool.","d",2],["tea_table","当茶几","Human tea table","保持姿势当茶几，承放杯子等物品。","Holding still as a table for cups or objects.","d",3],["mouth_carry","用嘴叼递物品","Carrying in mouth","用嘴叼着物品递给对方。","Carrying an item in your mouth and handing it over.","d",2],["crawl","爬行","Crawling","在房间里跪爬移动，或爬向对方。","Crawling around the room or toward a partner.","d",2],["chin_lap","枕膝等候","Head on lap","把下巴或头枕在对方的膝上等候。","Resting your chin or head on a partner's knee while waiting.","m",1],["wall_lean","靠墙站好","Against the wall","背靠墙站好，或被抵在墙边。","Standing with your back to the wall, or being pinned against it.","m",1],["head_press","按头低头","Head held down","被按住头低下，或抬起下巴看对方。","Having your head pressed down or lifted to look up.","d",2]],null],["places","场所与氛围","Places & Atmosphere",["自己","Self","对方","Partner"],"私密房间、车内、公共场所与灯光氛围。","Private rooms, cars, shared places and lighting moods.",["Dominant","Submissive","Pet","Brat"],[["hotel_room","酒店房间","Hotel room","在酒店房间里度过一段时间。","Spending time together in a hotel room.","m",1],["home_bath","家里卫生间","Home bathroom","在家里的浴室或卫生间里。","In the bathroom at home.","m",1],["curtain_gap","窗边拉帘","Curtain by the window","窗边只拉一半窗帘，或把窗帘留点缝。","Half-drawn curtains by the window.","d",2],["car_back","车后座","Back seat","在汽车后座亲密或听从指令。","Being intimate or taking orders on a car's back seat.","m",2],["tinted_car","贴膜车内","Tinted car","停在贴了深色车窗膜的车里。","Staying in a car with dark tinted windows.","d",3],["garage","地下车库","Underground parking","在地下车库的角落里。","In a corner of an underground parking garage.","d",3],["tent","露营帐篷","Camping tent","在露营帐篷里度过夜晚。","Spending a night in a camping tent.","m",2],["fitting_room","试衣间","Fitting room","在服装店的试衣间里。","Inside a clothing store fitting room.","d",3],["ktv_room","KTV 包厢","KTV room","在只有两个人的 KTV 包厢里。","In a private KTV room for two.","d",3],["cinema_back","电影院后排","Back row of the cinema","在电影院后排的座位。","In the back row of a movie theater.","d",3],["stairwell","楼梯间","Stairwell","在楼道或楼梯转角短暂停留。","A brief stop in a stairwell or corridor corner.","d",3],["restaurant_corner","餐厅角落","Restaurant corner","餐厅里不太被注意到的角落座位。","A tucked-away corner table in a restaurant.","d",2],["rooftop","天台","Rooftop","夜里到天台吹风、亲近。","Going up to a rooftop at night.","h",3],["night_club","夜店卡座","Nightclub booth","在夜店或酒吧的卡座里。","In a booth at a nightclub or bar.","d",3],["bookstore","书店角落","Bookstore corner","在书店最里面的角落。","In the back corner of a bookstore.","m",2],["bathhouse","洗浴包间","Bathhouse booth","在洗浴中心或汤泉的包间里。","In a private room at a bathhouse or spa.","d",3],["net_cafe","网吧小间","Internet café booth","在网吧或电竞馆的小包间里。","In a private booth at an internet café.","d",3],["mahjong_room","麻将包间","Mahjong room","在棋牌室或麻将包间里。","In a private mahjong or game room.","d",3],["warm_light","柔和暖灯","Soft warm light","只开暖黄色的床头灯或落地灯。","With only a warm bedside or floor lamp on.","m",1],["side_light","昏暗侧光","Dim side light","屋内昏暗，只从侧面打来一点光。","A dim room lit from the side.","m",1],["backlight","逆光剪影","Backlit silhouette","背后有光，只看得见身体轮廓。","Backlit so only your outline shows.","m",2],["color_light","彩色氛围灯","Colored ambient light","开着彩色灯带或霓虹氛围灯。","With colored LED strips or neon ambient light on.","m",1],["natural_light","自然窗光","Natural window light","白天拉开窗帘，让自然光落进来。","Daylight coming in through an open curtain.","m",1]],null],["positions","体位与节奏","Positions & Rhythm",["自己","Self","对方","Partner"],"常见体位、进入角度与双方配合的节奏。","Common positions, angles and shared rhythm.",["Nurturer","Dominant","Submissive","Pet"],[["missionary","传教士","Missionary","面对面，以最经典的姿势进行。","Face to face in the classic position.","m",1],["cowgirl","骑乘","Cowgirl","跨坐在对方身上自己控制节奏。","Straddling a partner and controlling the pace.","m",1],["doggy","后入","Doggy style","从背后进入，趴着或跪着。","Entering from behind, lying or kneeling.","m",1],["spooning","侧入","Spooning","两人侧躺，从背后贴近进入。","Lying on your sides and entering from behind.","m",1],["stand_leg","站立抬腿","Standing leg raise","一方站立，另一方抬起一条腿。","One standing while the other raises a leg.","m",2],["legs_shoulder","腿架肩上","Legs over shoulders","把双腿架到对方肩上。","Resting your legs over a partner's shoulders.","m",2],["front_mirror","对镜进行","Sex in front of the mirror","面对镜子，看着彼此的样子进行。","Watching each other in the mirror while going at it.","m",2],["bed_edge","床沿或桌边","Bed edge or table","靠在床沿、桌边或沙发边进行。","Using the edge of a bed, table or sofa.","m",2],["carry","站立抱起","Standing carry","被对方抱起来，脚不着地。","Being lifted off the ground and held up.","d",2],["hips_prop","垫高进入","Hips propped","在臀部下面垫一个枕头。","A pillow placed under the hips.","m",2],["stand_back","站立后入","Standing from behind","两人站着从背后进行。","Both standing, entering from behind.","m",2],["reverse_cowgirl","背对骑乘","Reverse cowgirl","背对对方坐上去。","Sitting on top facing away from your partner.","m",2],["seated_pair","坐着面对面","Seated face to face","面对面坐着，抱着彼此移动。","Sitting face to face and moving together.","m",1],["legs_together","并腿后入","Legs together","从背后进入，双腿并拢夹紧。","Entering from behind with your legs kept together.","m",2],["pace_sync","同步律动","Moving in sync","两个人用同一节奏一起动。","Both moving together on the same rhythm.","m",1],["take_turns","轮流带动节奏","Taking turns","一会儿你带，一会儿对方带。","You lead for a while, then your partner does.","m",1],["slow_grind","缓慢贴身研磨","Slow grinding","慢慢磨蹭，身体紧紧贴着。","Grinding slowly while staying pressed close.","m",1],["pause_joined","停下保持贴合","Pausing joined","停下来不动，只保持贴在一起。","Stopping all movement while staying joined.","m",2],["slow_fast","从慢到快","Slow to fast","先慢慢来，再逐渐加快。","Starting slow and gradually speeding up.","m",1],["music_rhythm","随音乐变速","Changing pace with music","随着音乐的快慢改变节奏。","Letting the music dictate the pace.","m",2],["oral_to_sex","口交后转性交","Oral then sex","先口交，再转换成插入式亲密。","Starting with oral and then moving to intercourse.","m",2],["oral_switch","性交与口交交替","Alternating oral","性交和口交来回切换。","Switching back and forth between intercourse and oral.","m",2]],null]];
  var ARCHIVE_ADDITIONS = {"clothing":[["open_cup_bra","开杯文胸","Open-cup bra","穿露出乳头的开杯内衣。","Wearing an open-cup bra that leaves the nipples bare.","m",2],["open_crotch","开裆内裤","Open-crotch panties","穿可直接进入的开裆内裤。","Wearing open-crotch panties for easy access.","d",2],["sheer_set","透视内衣套装","Sheer lingerie","薄纱透视的内衣套装。","A see-through sheer lingerie set.","d",2],["fishnet_body","网眼连身袜","Fishnet bodysuit","全身网眼袜或连身网衣。","A full-body fishnet bodysuit or tights.","d",2],["apron_only","只穿围裙","Only an apron","里面什么都不穿，只系一条围裙。","Wearing only an apron with nothing underneath.","d",3],["one_button","衬衫只扣一颗","One-button shirt","衬衫只扣一颗扣子，隐约露出身体。","A shirt fastened with just one button, hinting at what is underneath.","d",2],["torn_stockings","撕开的丝袜","Torn stockings","被撕开或事先剪开的丝袜。","Stockings torn open or pre-cut.","d",2],["wet_shirt","湿透的衬衫","Wet shirt","湿透后贴在身上的白衬衫。","A white shirt soaked through and clinging to the body.","m",2],["coat_empty","外衣里面空着","Coat with nothing underneath","外面穿正常外套，里面什么也不穿。","A normal coat worn with nothing underneath.","h",3]],"bodyart":[["body_paint","身体彩绘","Body painting","用可洗颜料在皮肤上画画或写字。","Painting or writing on the skin with washable paint.","m",2],["temp_tattoo","纹身贴","Temporary tattoo","贴可清洗的纹身贴纸。","Applying wash-off temporary tattoo stickers.","m",1],["shave","剃毛","Shaving","把体毛剃得干净光滑。","Shaving body hair completely smooth.","m",2],["trim_hair","修剪体毛","Trimming","把体毛修短修整齐，而不是全剃。","Trimming body hair neat and short instead of shaving it all.","m",1],["partner_makeup","对方选妆发","Partner styles your look","妆容、发型或唇色由对方来决定。","Letting a partner choose your makeup, hair and lip color.","m",2],["lip_color","互选唇色","Picking lip colors","替对方挑口红颜色并帮忙涂上。","Choosing each other's lipstick shade and applying it.","m",1]],"toys":[["wearable_vibe","内衣穿戴振动器","Wearable vibrator","固定在内衣里，走动时也能持续震动。","A vibrator fixed inside underwear, buzzing even while walking.","d",2],["finger_vibe","手指振动套","Finger vibrator","套在指尖上的迷你震动器。","A tiny vibrator worn on a fingertip.","m",1],["dual_vibe","内外双点振动","Dual vibrator","同时刺激内外两个位置。","Stimulating two spots inside and out at once.","d",2],["tail_plug","尾巴肛塞","Tail plug","带毛绒尾巴或造型尾巴的肛塞。","A plug with a fluffy or shaped tail attached.","d",2],["novelty_plug","异形肛塞","Novelty plug","造型夸张、形状特殊的肛塞。","A plug with an exaggerated or unusual shape.","m",2],["clit_sucker","吸吮刺激器","Suction toy","用吸吮或负压刺激阴蒂或乳头。","Using suction or gentle vacuum pressure on the clit or nipples.","d",2],["beads","拉珠","Anal beads","一颗颗放入、再一颗颗拉出的串珠。","A string of beads inserted and pulled out one by one.","d",2]],"sensory":[["warm_towel","热毛巾","Warm towel","用热毛巾敷在皮肤上，再慢慢擦过。","Pressing a warm towel to the skin and wiping slowly.","m",1],["ice_mouth","含冰再碰","Ice in mouth","含一口冰水或冰块后再亲吻、触碰对方。","Holding ice water or an ice cube in your mouth before kissing or touching.","d",2],["cool_gel","清凉膏","Cooling gel","涂抹薄荷类清凉膏，带来凉麻感。","Applying minty cooling gel for a cool, tingling feeling.","d",3],["blind_taste","蒙眼辨认","Blindfold guessing","蒙眼凭触感或气味猜正在接触自己的是什么。","Guessing by touch or smell what is touching you while blindfolded.","m",2],["blind_feed","蒙眼喂食","Blindfolded feeding","蒙眼被喂食，或蒙眼喂对方。","Being fed blindfolded, or feeding a blindfolded partner.","m",2],["mouth_feed","嘴对嘴喂食","Mouth-to-mouth feeding","用嘴把食物或饮品喂给对方。","Feeding a partner food or drink mouth to mouth.","m",2],["hair_tickle","头发扫身","Hair brushing","用发梢轻轻扫过皮肤。","Lightly brushing skin with the ends of your hair.","m",1],["ear_whisper","贴耳耳语","Whispering close","贴着耳朵用气声低语或吹气。","Whispering or breathing softly right against the ear.","m",1],["no_blocking","不许挡刺激","No blocking","被刺激时不许用手或身体躲开。","Not being allowed to block or dodge the stimulation.","d",2]],"impact":[["palm_thigh","掌拍大腿","Palm on thighs","用手掌抽拍大腿或腿侧。","Slapping the thighs or sides of the legs with a palm.","m",1],["palm_hand","打手心","Slap on palm","用手掌或戒尺打手心。","Slapping the palm with a hand or ruler.","m",2],["palm_sole","打脚底","Foot spanking","对脚底进行拍打。","Spanking the soles of the feet.","d",2],["wood_paddle","木拍与戒尺","Wooden paddle & ruler","用木拍或戒尺拍打，痛感扎实。","Using a wooden paddle or ruler for a solid, weighty sting.","d",2],["same_spot","同点连拍","Same-spot spanks","连续打在同一处，让热度叠加。","Striking the same spot repeatedly so the heat builds up.","d",2],["breath_spank","按呼吸节奏打","Spanks on the breath","跟着呼吸的节奏打，吸气或呼气时落下一记。","Landing each strike on the inhale or exhale.","d",3],["over_knee","过膝打臀","Over the knee","趴在对方膝上被打臀部。","Lying across a partner's lap to be spanked.","m",2],["wall_spank","扶墙挨打","Spanked against the wall","手扶墙、臀部后翘挨打。","Hands on the wall and hips pushed out to be spanked.","m",2],["hickey","留下吻痕","Hickey","在颈侧或锁骨留下吻痕。","Leaving a love bite on the neck or collarbone.","m",2],["mid_soothe","打中安抚","Soothing between strikes","每打几下就停下来抚摸、安抚。","Pausing to stroke and soothe after every few strikes.","m",2]],"bondage":[["wrist_front","腕缚在前","Wrists in front","双手在身前绑在一起。","Both wrists tied together in front of the body.","m",2],["finger_bind","分指绑","Finger separation","把手指分开逐指固定，或戴连指手套。","Separating and binding each finger, or wearing mitts.","d",3],["wrist_high","后高手缚","High wrists behind","双手在背后高举固定。","Wrists pulled high behind the back and fixed in place.","d",3],["elbow_tie","肘部并拢","Elbows together","双肘被并拢绑紧，胸部更挺。","Elbows bound together so the chest pushes forward.","d",3],["ankle_tie","踝缚","Ankles bound","脚踝并拢或交叉绑住。","Ankles tied together or crossed.","m",2],["spread_eagle","四肢展开","Spread-eagle","手脚分别固定在四角，身体完全打开。","Hands and feet fixed apart, opening the body completely.","d",2],["hogtie","手脚同绑","Hogtie","手脚在身后连在一起。","Wrists and ankles tied together behind the back.","h",3],["knee_tie","膝弯并绑","Knees tied with calves","小腿与大腿折起，并在膝弯处绑住。","Calves folded against the thighs and bound at the knees.","h",3],["chest_harness","胸缚","Chest harness","用绳索在胸口绑成便于牵引的胸带。","Rope shaped into a chest harness that is easy to lead by.","d",2],["silk_scarf","丝巾轻绑","Silk scarf","用丝巾或领带轻轻绑住手腕。","Loosely binding wrists with a silk scarf or tie.","m",1],["rope_walk","走绳","Walking rope","在限定的绳圈或绳索路径里活动。","Moving only inside a set rope loop or path.","m",3],["wrist_hoist","吊起双手","Wrists hoisted","双手被吊高在头顶上方。","Wrists pulled up and held above the head.","h",3],["bed_frame","固定在床栏","Tied to the bed","手腕或脚踝固定在床栏、床脚。","Wrists or ankles fixed to the bed frame or posts.","m",2],["straitjacket","拘束衣","Straitjacket","穿上把手臂固定在胸前的拘束衣。","Wearing a straitjacket that pins the arms across the chest.","h",3]],"vanilla":[["kneel_blow","跪着口交","Kneeling blowjob","跪着为对方口交。","Giving oral while kneeling.","m",2],["lying_back","仰躺被口","Lying back oral","仰躺着接受对方的口部侍奉。","Lying back and receiving oral.","m",2],["bed_edge_oral","床沿垂头","Head over the bed edge","躺到床沿，头垂在床边接受口交。","Lying with your head tipped over the edge of the bed for oral.","d",2],["under_desk","桌下含着","Under the desk","对方在桌边忙碌时，你在桌下用口侍奉。","Serving orally under the desk while a partner works at it.","d",3],["lick_only","只舔不含入","Licking only","只用舌头舔弄，不把性器含进嘴里。","Using only your tongue, without taking it into your mouth.","m",2],["tip_only","只含龟头","Tip only","只含住最前端，不急着深入。","Taking only the tip in your mouth without rushing deeper.","m",2],["from_below","从下往上舔","Licking upward","从根部或底部慢慢向上舔。","Licking slowly upward from the base.","m",2],["tip_swirl","舌尖打圈","Tongue circles","用舌尖绕着龟头或乳首打圈。","Drawing little circles with your tongue around the tip or nipples.","m",2],["eye_contact","对视口交","Eye-contact oral","口交时一直抬眼和对方对视。","Keeping eye contact while giving oral.","d",2],["blindfold_oral","蒙眼被口","Blindfolded oral","被蒙住眼睛接受口交，不知道下一秒会碰哪里。","Receiving oral blindfolded, not knowing where the next touch lands.","d",2]],"fluids":[["mouth_condom","用嘴取套","Removed with the mouth","结束后用嘴把安全套取下来。","Removing a condom with your mouth afterwards.","d",2],["hold_cum","内射后夹住","Held inside","内射后夹紧不让流出，保持一会儿。","Clenching after being filled so nothing leaks out for a while.","d",2],["clean_lick","事后舔净","Licking clean","事后用嘴把对方身上的体液清理干净。","Using your mouth to lick a partner clean afterwards.","d",2],["spit_after","含着再吐","Hold and spit","含在嘴里一会儿再吐出来。","Holding it in your mouth for a while before spitting it out.","d",2],["orgasm_leak","高潮失禁","Orgasm incontinence","高潮时失控漏尿或短暂失禁。","Losing control and leaking or briefly losing bladder control at climax.","h",3]],"care":[["next_day","次日问候","Next-day check-in","第二天发消息问候，确认对方的状态。","Sending a message the next day to check how your partner is doing.","m",1]],"public":[["heard_only","只被听见","Heard, not seen","在隔间或墙后被听见声音，但没被看见。","Being heard but not seen behind a partition or wall.","h",3],["door_ajar","门或窗帘留缝","Door left ajar","让门或窗帘留一条缝，可能被人瞥见。","Leaving a door or curtain slightly open where someone might glimpse in.","h",3]],"group":[["rotate_join","旁观者轮换加入","Watcher takes a turn","先旁观的人中途加入轮换。","The one watching joins in when it is their turn.","d",3],["turn_focus","三人轮流成为焦点","Taking turns as the focus","三个人轮流成为另外两人的关注中心。","Taking turns being the center of attention for the other two.","d",3],["two_focus","两人同时关注一人","Two focused on one","两个人同时照顾、关注同一个人。","Two partners focusing all their attention on one person at once.","d",3]],"roleplay":[["secretary_ot","秘书加班","Secretary overtime","留下来加班的秘书与上司。","A secretary staying late for overtime with the boss.","m",2],["landlord","房东与租客","Landlord & tenant","催租、查房或借住的房东与租客。","A landlord and tenant over rent, inspections or staying over.","m",2],["bodyguard","保镖与雇主","Bodyguard & employer","贴身保护的保镖与被保护的人。","A close-protection bodyguard and the person they guard.","m",2],["chauffeur","司机与乘客","Driver & passenger","专职司机与坐在后座的乘客。","A private chauffeur and the passenger in the back seat.","m",2],["examiner","考官与考生","Examiner & candidate","面试或考核的考官与应试的人。","An examiner and the candidate sitting the test or interview.","m",2],["ward_round","病房查房","Ward rounds","医生查房时的问诊与身体检查。","A doctor's ward-round questions and physical checks.","m",2],["masseur","上门按摩师","House-call masseur","上门服务、带着精油来的按摩师。","A masseur who comes to your door with oil and a table.","m",2],["patdown","搜身扮演","Pat-down search","被要求站好、举手接受搜身。","Being told to stand still and keep your hands up for a pat-down.","m",2],["interrogation","审讯气氛","Interrogation mood","灯光、冷桌与连环追问带来的压迫气氛。","A stark lamp, cold table and relentless questioning.","d",3],["captive","俘虏扮演","Captive & captor","被俘后听候处置的俘虏与看守者。","A captive awaiting orders and the one holding them.","d",3],["cop_arrest","警察与被捕","Cop & arrest","被拦下、戴上手铐带走。","Being stopped, cuffed and led away.","d",3],["prison_guard","囚犯与看守","Prisoner & guard","在牢房或看守所里的囚犯与狱警。","A prisoner and guard in a cell or lock-up.","d",3],["first_meet","假装初见","Pretend first meeting","假装彼此第一次见面的陌生人。","Pretending to be strangers meeting for the first time.","m",2],["midnight_guest","半夜来人","Late-night visitor","深夜有人敲响房门。","A knock at the door late at night.","d",2],["neighbor","邻居来借物","Neighbor borrowing","借口借东西上门的邻居。","A neighbor knocking to borrow something.","m",2],["blind_date","盲约","Blind date","第一次见面的相亲或约会对象。","A first meeting with a blind date.","m",2],["knight_noble","骑士与贵族","Knight & noble","宣誓效忠的骑士与被服侍的贵族。","A sworn knight and the noble they serve.","d",2],["auction","拍卖气氛","Auction","被展示、被竞价或等待被领走的拍卖会。","Being shown, bid on and waiting to be led away at an auction.","d",3],["drunk_act","清醒的醉酒扮演","Sober drunk roleplay","双方清醒，只演出醉后的黏人与放肆。","Both sober, acting out a clingy, uninhibited drunk.","m",2],["amnesia","失忆只记得你","Amnesia, only you","扮演失忆后只认得对方、只能依赖对方。","Playing someone who has lost their memory and only knows and relies on you.","d",3],["photographer","摄影师与模特","Photographer & model","被镜头引导姿势与表情的拍摄。","A shoot where the camera directs your poses and expressions.","m",2],["artist_model","画师与模特","Artist & model","为画师保持姿势当模特。","Holding a pose as a life model for an artist.","m",2],["tailor","裁缝量体","Tailor measuring","被量取胸围、腰围时的贴近与触碰。","The closeness of a tailor measuring your chest and waist.","m",2],["vampire","吸血鬼与猎物","Vampire & prey","夜里被吸血鬼盯上并吸食。","Being stalked and fed on by a vampire at night.","d",3],["living_doll","人偶扮演","Living doll","像人偶一样被摆放、穿戴与操控。","Being posed, dressed and moved like a doll.","d",3],["priest_sacrifice","祭司与献祭","Priest & sacrifice","在祭坛前被献上的仪式扮演。","A ritual roleplay of being offered at an altar.","d",3],["spy_meet","间谍接头","Spy rendezvous","在约定地点秘密接头，交换口令或情报。","A secret meeting to exchange passphrases or information.","m",3]],"edge":[["nose_hook","鼻钩","Nasal hook","用鼻钩勾住鼻孔并向后牵拉。","Hooking the nostrils with a nasal hook and pulling back.","x",3],["nose_clip_gag","口塞加鼻夹","Gag with nose clips","戴口塞的同时夹住鼻子，限制呼吸通道。","Wearing a gag while the nose is clipped shut, restricting the airway.","x",3]]};

  (function mergeArchive() {
    for (var ai = 0; ai < ARCHIVE_NEW_CATEGORIES.length; ai++) RAW.push(ARCHIVE_NEW_CATEGORIES[ai]);
    Object.keys(ARCHIVE_ADDITIONS).forEach(function (cid) {
      var cat = null;
      for (var i = 0; i < RAW.length; i++) { if (RAW[i][0] === cid) { cat = RAW[i]; break; } }
      if (!cat) throw new Error('archive: unknown category ' + cid);
      var have = {};
      for (var j = 0; j < cat[7].length; j++) have[cat[7][j][0]] = true;
      ARCHIVE_ADDITIONS[cid].forEach(function (t) {
        if (have[t[0]]) throw new Error('archive: duplicate item ' + cid + '.' + t[0]);
        have[t[0]] = true;
        cat[7].push(t);
      });
    });
  })();

  (function mergeMerged() {
    for (var mi = 0; mi < MERGED_NEW_CATEGORIES.length; mi++) RAW.push(MERGED_NEW_CATEGORIES[mi]);
    Object.keys(MERGED_ADDITIONS).forEach(function (cid) {
      var cat = null;
      for (var i = 0; i < RAW.length; i++) { if (RAW[i][0] === cid) { cat = RAW[i]; break; } }
      if (!cat) throw new Error('merge: unknown category ' + cid);
      var have = {};
      for (var j = 0; j < cat[7].length; j++) have[cat[7][j][0]] = true;
      MERGED_ADDITIONS[cid].forEach(function (t) {
        if (have[t[0]]) throw new Error('merge: duplicate item ' + cid + '.' + t[0]);
        have[t[0]] = true;
        cat[7].push(t);
      });
    });
  })();

  /* 把所有极端/重度项目合并到单独的「极限与极端玩法」分类（保留 edge 键，已有条目 id 不变） */
  (function foldExtreme() {
    var edge = null, torture = null;
    for (var i = 0; i < RAW.length; i++) {
      if (RAW[i][0] === 'edge') edge = RAW[i];
      if (RAW[i][0] === 'torture') torture = RAW[i];
    }
    if (!edge || !torture) throw new Error('foldExtreme: missing category');
    var have = {};
    for (var j = 0; j < edge[7].length; j++) have[edge[7][j][0]] = true;
    for (var k = 0; k < torture[7].length; k++) {
      var t = torture[7][k];
      if (have[t[0]]) throw new Error('foldExtreme: duplicate ' + t[0]);
      have[t[0]] = true;
      edge[7].push(t);
    }
    edge[1] = '极限与极端玩法';
    edge[2] = 'Extreme & Edge Play';
    edge[4] = '呼吸受限、见血、刀具、重度疼痛、折磨、身体改造等高风险与极端项目。';
    edge[5] = 'High-risk extreme play: breath play, blood, knives, severe pain, torture and body modification.';
    edge[6] = ['Disciplinarian', 'Rigger', 'Dominant', 'Brat'];
    edge[8] = ['本类多为高风险甚至可能造成永久伤害或致命后果的项目，仅限充分知情同意的成年人；请先接受专业培训并做好急救预案。', 'Most items are high-risk and may cause permanent harm or death; for informed consenting adults only, with training and a first-aid plan.'];
    RAW.splice(RAW.indexOf(torture), 1);
  })();

  function build() {
    var categories = [];
    var items = [];
    var itemById = {};
    var categoryById = {};
    for (var ci = 0; ci < RAW.length; ci++) {
      var r = RAW[ci];
      var f = r[3];
      var fields = f ? [{ zh: f[0], en: f[1] }, { zh: f[2], en: f[3] }] : [];
      var cat = {
        id: r[0],
        name: { zh: r[1], en: r[2] },
        fields: fields,
        desc: { zh: r[4], en: r[5] },
        arch: r[6].slice(),
        safety: r[8] ? { zh: r[8][0], en: r[8][1] } : null,
        items: []
      };
      for (var ii = 0; ii < r[7].length; ii++) {
        var t = r[7][ii];
        var item = {
          id: cat.id + '.' + t[0],
          catId: cat.id,
          order: items.length,
          name: { zh: t[1], en: t[2] },
          desc: { zh: t[3] || '', en: t[4] || '' },
          intensity: t[5] || 'm',
          tier: t[6] || 2,
          arch: cat.arch.slice()
        };
        cat.items.push(item);
        items.push(item);
        itemById[item.id] = item;
      }
      categories.push(cat);
      categoryById[cat.id] = cat;
    }
    return { categories: categories, items: items, itemById: itemById, categoryById: categoryById };
  }

  var built = build();
  var DATA = {
    version: 1,
    levels: LEVELS,
    intensity: INTENSITY,
    presets: PRESETS,
    roleTags: ROLE_TAGS,
    categories: built.categories,
    items: built.items,
    itemById: built.itemById,
    categoryById: built.categoryById
  };

  root.KXX_DATA = DATA;
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = DATA;
  }
})(typeof globalThis !== 'undefined' ? globalThis : this);