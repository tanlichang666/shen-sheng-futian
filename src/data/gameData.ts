export type BlessingId = 'zhanglao' | 'fugui' | 'kangning' | 'shoupo' | 'xiaofu';

export type NaturalEventType = 'water' | 'soil' | 'weed' | 'bug' | 'beast' | 'shade' | null;

export type SoilTier = 0 | 1 | 2; // 0=白土 ×1.0, 1=沃土 ×1.15, 2=黑土 ×1.3

export type IdentityRole = 'fuyou' | 'fushi' | 'yuangong' | 'fudao' | 'shuanghe';

export interface BlessingCharacter {
  id: BlessingId;
  name: string;
  familyTitle: string;
  blessing: string;
  blessingChar: string;
  causalRole: '因' | '果';
  rarity: 'SSR' | 'SR' | 'R' | 'N';
  probability: number; // percentage
  exchangeFuqi: number;
  roleTag: string;
  duty: string;
  quote: string;
  sprite: string;
  avatar: string;
  accentColor: string;
  badgeBg: string;
}

export const BLESSING_CHARACTERS: BlessingCharacter[] = [
  {
    id: 'zhanglao',
    name: '参长老',
    familyTitle: '参爷爷',
    blessing: '智慧',
    blessingChar: '智',
    causalRole: '果',
    rarity: 'SSR',
    probability: 8,
    exchangeFuqi: 120,
    roleTag: '一家之主 · 因果导师',
    duty: '开荒引路、永久主参镇守、前置因果微课主讲',
    quote: '先明因果，再种福田！个人主参田长上去的等级永远不清零，哪怕把福气值兑了礼，你的成长根基也稳稳在！',
    sprite: './assets/char-zhanglao.webp',
    avatar: './assets/avatar-zhanglao.webp',
    accentColor: '#A81F24',
    badgeBg: '#FCE8E8',
  },
  {
    id: 'fugui',
    name: '参富贵',
    familyTitle: '参爸爸',
    blessing: '富贵',
    blessingChar: '富',
    causalRole: '果',
    rarity: 'SR',
    probability: 17,
    exchangeFuqi: 50,
    roleTag: '松土驱兽大农师',
    duty: '轮作田松土深根、敲铃驱兽护田、长白山三级品控科普',
    quote: '野山参靠山林自然生长，咱绝不施肥、绝不打农药！每天勤松土、赶走馋嘴山雀，黑土越养越肥！',
    sprite: './assets/char-fugui.webp',
    avatar: './assets/avatar-fugui.webp',
    accentColor: '#9A5B22',
    badgeBg: '#F9EFE0',
  },
  {
    id: 'kangning',
    name: '参康宁',
    familyTitle: '参妈妈',
    blessing: '康宁',
    blessingChar: '宁',
    causalRole: '果',
    rarity: 'R',
    probability: 25,
    exchangeFuqi: 25,
    roleTag: '恩田浇水主理人',
    duty: '善缘露浇水润土、丰收估值入账、门店兑礼核销',
    quote: '一瓢长白山泉水，浇出全家平安顺遂。收获的福气值放心拿去门店换参茶，主参等级一分不掉！',
    sprite: './assets/char-kangning.webp',
    avatar: './assets/avatar-kangning.webp',
    accentColor: '#C27E2C',
    badgeBg: '#FDF3DF',
  },
  {
    id: 'shoupo',
    name: '参寿婆',
    familyTitle: '参奶奶',
    blessing: '长寿',
    blessingChar: '寿',
    causalRole: '果',
    rarity: 'R',
    probability: 20,
    exchangeFuqi: 30,
    roleTag: '银发代言 · 互助牵线',
    duty: '除草净心、捉虫觉察、老友互助守护、社区公益向导',
    quote: '咱们福田绝不偷菜！我帮老姐妹除草捉虫，你也帮我照看参苗，双方都长福气，心宽自然长寿！',
    sprite: './assets/char-shoupo.webp',
    avatar: './assets/avatar-shoupo.webp',
    accentColor: '#3F6A4A',
    badgeBg: '#E7F1E8',
  },
  {
    id: 'xiaofu',
    name: '参小福',
    familyTitle: '参娃',
    blessing: '好德',
    blessingChar: '德',
    causalRole: '因',
    rarity: 'N',
    probability: 30,
    exchangeFuqi: 20,
    roleTag: '播种使者 · 语音伴读',
    duty: '播撒发光参籽、全界面大字语音播报、一键呼叫专属福士',
    quote: '爷爷奶奶好呀！我是参小福！好德是五福之因，每天点一下，我陪您听一课、护块田、享五福！',
    sprite: './assets/char-xiaofu.webp',
    avatar: './assets/avatar-xiaofu.webp',
    accentColor: '#C42A2F',
    badgeBg: '#FDECEB',
  },
];

export const BLESSING_MAP: Record<BlessingId, BlessingCharacter> = {
  zhanglao: BLESSING_CHARACTERS[0],
  fugui: BLESSING_CHARACTERS[1],
  kangning: BLESSING_CHARACTERS[2],
  shoupo: BLESSING_CHARACTERS[3],
  xiaofu: BLESSING_CHARACTERS[4],
};

export interface GinsengGrade {
  tier: '凡' | '普' | '珍' | '华' | '仙';
  name: string;
  rarityCode: 'N' | 'R' | 'SR' | 'SSR' | 'SP';
  minCare: number;
  requiresPremium?: boolean;
  fuqi: number;
  nutrient: number;
  desc: string;
  color: string;
  bg: string;
}

export const GINSENG_GRADES: GinsengGrade[] = [
  { tier: '仙', name: '百年金参', rarityCode: 'SP', minCare: 95, requiresPremium: true, fuqi: 150, nutrient: 120, desc: '高级参籽经善缘露催芽，悉心自然农法照料大成，金须满盈！', color: '#9E6A12', bg: '#FDF3D6' },
  { tier: '华', name: '野山参', rarityCode: 'SSR', minCare: 85, fuqi: 100, nutrient: 80, desc: '长白山林间自然吐纳，参芦清晰、须根匀称，珍稀上品！', color: '#A81F24', bg: '#FCE8E8' },
  { tier: '珍', name: '林下参', rarityCode: 'SR', minCare: 70, fuqi: 60, nutrient: 45, desc: '山风露水自然滋养，维护精心，品质上乘！', color: '#3F6A4A', bg: '#E7F1E8' },
  { tier: '普', name: '园参', rarityCode: 'R', minCare: 60, fuqi: 40, nutrient: 30, desc: '踏实耕耘、按时浇灌，结出饱满好参！', color: '#7D5A2A', bg: '#F7EFE2' },
  { tier: '凡', name: '家参', rarityCode: 'N', minCare: 0, fuqi: 30, nutrient: 20, desc: '初种有成，多多听课护田，下一茬更上一层楼！', color: '#6B5D52', bg: '#F2ECE3' },
];

export const SOIL_TIERS: Record<SoilTier, { name: string; multiplier: number; badge: string; soilClass: string }> = {
  0: { name: '白土', multiplier: 1.0, badge: '×1.0', soilClass: 'from-[#B89B74] to-[#987B56]' },
  1: { name: '沃土', multiplier: 1.15, badge: '×1.15', soilClass: 'from-[#8E6843] to-[#6E4D2D]' },
  2: { name: '长白黑土', multiplier: 1.3, badge: '×1.30', soilClass: 'from-[#563C27] to-[#3B2718]' },
};

export const MAIN_STAGE_NAMES = [
  { level: 1, name: '新芽初生', minNutrient: 0, desc: '实名开荒落根，立下恒产地契' },
  { level: 2, name: '三叶展翠', minNutrient: 100, desc: '枝叶舒展，晨露常润，渐入佳境' },
  { level: 3, name: '参花初绽', minNutrient: 240, desc: '清雅参花点点开，福泽初显' },
  { level: 4, name: '红果满枝', minNutrient: 420, desc: '长白红果莹润饱满，全家欢喜' },
  { level: 5, name: '百年金参', minNutrient: 650, desc: '根深叶茂、金光流转，五福恒昌' },
];

export interface NaturalEventInfo {
  type: Exclude<NaturalEventType, null>;
  label: string;
  actionName: string;
  costDew: number;
  careGain: number;
  growthGain: number;
  helperId: BlessingId;
  propImg: string;
  voiceLine: string;
  badgeEmoji: string;
}

export const NATURAL_EVENTS: Record<Exclude<NaturalEventType, null>, NaturalEventInfo> = {
  water: {
    type: 'water',
    label: '泥土微干',
    actionName: '山泉浇水',
    costDew: 5,
    careGain: 14,
    growthGain: 26,
    helperId: 'kangning',
    propImg: './assets/prop-watering.webp',
    voiceLine: '参康宁提来长白山泉水啦，细细一浇，参苗立刻精神起来！',
    badgeEmoji: '💧',
  },
  soil: {
    type: 'soil',
    label: '土壤略板结',
    actionName: '铁铲松土',
    costDew: 8,
    careGain: 18,
    growthGain: 28,
    helperId: 'fugui',
    propImg: './assets/prop-shovel.webp',
    voiceLine: '参富贵扛着小铁铲来深耕松土，透气长根，绝不施一点化肥！',
    badgeEmoji: '🪏',
  },
  weed: {
    type: 'weed',
    label: '田边长杂草',
    actionName: '竹篓除草',
    costDew: 6,
    careGain: 15,
    growthGain: 24,
    helperId: 'shoupo',
    propImg: './assets/prop-weeding.webp',
    voiceLine: '参寿婆带着除草竹篓来帮忙啦，除掉杂草就像清净内心！',
    badgeEmoji: '🌿',
  },
  bug: {
    type: 'bug',
    label: '叶下有小虫',
    actionName: '网兜捉虫',
    costDew: 6,
    careGain: 15,
    growthGain: 24,
    helperId: 'shoupo',
    propImg: './assets/prop-bugnet.webp',
    voiceLine: '手工网兜轻轻捉走小虫，绝不打一滴农药，干干净净长好参！',
    badgeEmoji: '🐛',
  },
  beast: {
    type: 'beast',
    label: '山雀松鼠来凑热闹',
    actionName: '摇铃驱兽',
    costDew: 8,
    careGain: 18,
    growthGain: 30,
    helperId: 'fugui',
    propImg: './assets/prop-bell.webp',
    voiceLine: '叮铃铃！摇响福铃温柔赶走馋嘴小松鼠，保护咱们野山参！',
    badgeEmoji: '🐿️',
  },
  shade: {
    type: 'shade',
    label: '午后日头足',
    actionName: '林荫遮阳',
    costDew: 5,
    careGain: 14,
    growthGain: 24,
    helperId: 'kangning',
    propImg: './assets/prop-watering.webp',
    voiceLine: '人参最爱半阴半阳的森林散射光，搭好林荫棚，长得最水灵！',
    badgeEmoji: '☀️',
  },
};

export const PRESET_GINSENG_NAMES = ['安康宝', '福禄参', '长寿苗', '全家福', '智慧参', '如意宝'];

export interface QuizItem {
  id: string;
  category: '福田心法' | '长白山人参百科';
  question: string;
  options: string[];
  answerIndex: number;
  explanation: string;
}

export const QUIZ_BANK: QuizItem[] = [
  {
    id: 'q1',
    category: '福田心法',
    question: '《参生福田》的“新五福”里，哪一福是根本的“因”，其余四福是“果”？',
    options: ['A. 好德（立德行善为因）', 'B. 富贵', 'C. 长寿'],
    answerIndex: 0,
    explanation: '答对啦！「好德」为因，富贵、康宁、长寿、智慧为果。德不配位必有灾殃，修行从好德用功！',
  },
  {
    id: 'q2',
    category: '长白山人参百科',
    question: '野山参在长白山林间自然生长，咱们的种参游戏采用什么护田方式？',
    options: ['A. 喷洒农药快速催长', 'B. 纯自然农法：浇水、遮阳、松土、除草、捉虫、驱兽', 'C. 大量施加化学肥料'],
    answerIndex: 1,
    explanation: '完全正确！长白山野山参崇尚自然无污染生长，游戏内全程自然农法，不出现化肥和农药！',
  },
  {
    id: 'q3',
    category: '福田心法',
    question: '把收获的福气值拿到门店兑换完参茶礼品后，个人主参田的等级会下降吗？',
    options: ['A. 会清零重来', 'B. 会降一级', 'C. 永远不降级！恒产三永久'],
    answerIndex: 2,
    explanation: '说得真准！有恒产才有恒心：个人主参田永不荒置、等级永不降、功德永留痕！',
  },
  {
    id: 'q4',
    category: '福田心法',
    question: '在《参生福田》里，去老友的参田拜访可以做什么？',
    options: ['A. 偷偷拔走老友的参', 'B. 帮老友浇水除草互助守护，双方都得福气', 'C. 只能干看着'],
    answerIndex: 1,
    explanation: '真棒！咱们彻底去掉“偷菜”，改为利他互助守护——你帮我护田、我帮你护田，越帮越有福！',
  },
  {
    id: 'q5',
    category: '长白山人参百科',
    question: '长白山人参官方红白商标由“一山、两气、三水”构成，其中“三水”指哪三条江？',
    options: ['A. 长江、黄河、珠江', 'B. 松花江、鸭绿江、图们江', 'C. 黑龙江、辽河、嫩江'],
    answerIndex: 1,
    explanation: '太厉害了！长白山天池孕育了松花江、鸭绿江、图们江三江之源，滋养出道地长白山人参！',
  },
  {
    id: 'q6',
    category: '福田心法',
    question: '每个月的哪一天是咱们《参生福田》的“福田节 / 福田感恩节”？',
    options: ['A. 每月 1 日', 'B. 每月 15 日', 'C. 每月 20 日（谐音 520 爱你）'],
    answerIndex: 2,
    explanation: '记牢啦！每月 20 日是福田感恩节，可以到归属门店聚一聚、凭福气值免费兑当月真参礼！',
  },
];

export interface MiniLesson {
  id: string;
  title: string;
  speakerId: BlessingId;
  duration: string;
  dewReward: number;
  tag: string;
  paragraphs: string[];
  summary: string;
  isPrerequisite?: boolean;
}

export const MINI_LESSONS: MiniLesson[] = [
  {
    id: 'lesson-prereq',
    title: '必修前置微课：先明因果，再种福田',
    speakerId: 'zhanglao',
    duration: '1分钟读懂',
    dewReward: 30,
    tag: '新手必修 · 解锁启动包',
    isPrerequisite: true,
    paragraphs: [
      '「谁开荒、谁守护、谁播种、谁收获」——人生就像种一株长白山好参，急不得、假不得。',
      '咱们新五福把「好德」放在第一位：好德是因，富贵、康宁、长寿、智慧都是自然结出的果。',
      '所以护田用的「善缘露」不能靠乱点刷出来，要靠您每天静心听一节微课、做一件善事、帮老友护一块田来积攒。诚心一分，福报十分！',
    ],
    summary: '完成明理发心，获赠 30 滴「善缘露」启动福包！',
  },
  {
    id: 'lesson-2',
    title: '缘觉老师讲福田：有恒产，才有恒心',
    speakerId: 'zhanglao',
    duration: '每日一听',
    dewReward: 10,
    tag: '回家种田心法',
    paragraphs: [
      '很多长辈怕辛苦攒的分换完东西就没了。在《参生福田》，您实名领到的个人主参田是一辈子的「恒产地契」。',
      '福气值只管放心拿去门店换热参茶、换礼盒；主参长上去的年轮和等级纹丝不动，永远为您留着这份荣光！',
    ],
    summary: '学完本课，领 10 滴善缘露！',
  },
  {
    id: 'lesson-3',
    title: '五福小剧场：为什么不打农药才能长出野山参？',
    speakerId: 'fugui',
    duration: '长白山百科',
    dewReward: 10,
    tag: '五福 AI 小剧场',
    paragraphs: [
      '参小福问参爸爸：“爸爸，隔壁菜园都爱催肥，咱家参田怎么只松土、遮阳、摇铃赶小松鼠呀？”',
      '参富贵笑着说：“长白山森林里的野山参，全凭腐殖黑土、山泉露水和半阴散射光慢慢养。只有干净自然的土地，才能结出珍贵的林下参和野山参！”',
    ],
    summary: '学完本课，领 10 滴善缘露！',
  },
  {
    id: 'lesson-4',
    title: '参寿婆茶话：只守护、不偷菜，老邻居越走越亲',
    speakerId: 'shoupo',
    duration: '利他互助',
    dewReward: 10,
    tag: '长寿心法',
    paragraphs: [
      '年轻时候玩过偷菜，半夜定闹钟提心吊胆。咱们到了享福的年纪，种田图的是心安、开心、结善缘！',
      '每天去老姐妹的参田里顺手帮她浇浇水、捉捉虫，她开心、您也得福气，周末还能相约去门店喝杯热参茶！',
    ],
    summary: '学完本课，领 10 滴善缘露！',
  },
];

export const EVENING_REFLECTION_PROMPTS = [
  '今天夸一夸老伴或孩子的一个优点',
  '给一位久未联系的老友发一句平安问候',
  '饭后陪家人散步二十分钟，说说开心事',
  '今天帮邻居或社区做了一件顺手的小善事',
  '感恩今天吃到的热乎饭菜与家人陪伴',
];

export interface CourtyardDecor {
  id: string;
  name: string;
  costFuqi: number;
  bonusText: string;
  bonusPct: number;
  emoji: string;
  desc: string;
}

export const COURTYARD_DECORS: CourtyardDecor[] = [
  { id: 'stele', name: '水墨功德碑', costFuqi: 60, bonusText: '收获养分 +5%', bonusPct: 5, emoji: '🪨', desc: '镌刻您的守护天数与善行功德，岁岁留痕' },
  { id: 'pavilion', name: '松风凉亭', costFuqi: 120, bonusText: '收获福气 +6%', bonusPct: 6, emoji: '🏯', desc: '长白山松下小憩品参茶，清雅古韵' },
  { id: 'lantern', name: '青石福灯', costFuqi: 80, bonusText: '主参护佑 +4%', bonusPct: 4, emoji: '🏮', desc: '夜色温润照参田，家宅康宁常安' },
  { id: 'wishtree', name: '红绳福签树', costFuqi: 100, bonusText: '五福福缘 +5%', bonusPct: 5, emoji: '🎋', desc: '满树朱红祈愿福签，迎风祈福家人安康' },
];

export interface StoreGiftItem {
  id: string;
  name: string;
  costFuqi: number;
  costDazhuang?: number;
  tag: string;
  stock: number;
  desc: string;
  img: string;
}

export const STORE_GIFTS: StoreGiftItem[] = [
  {
    id: 'gift-tea',
    name: '长白山热参茶 · 到店试饮杯',
    costFuqi: 50,
    tag: '最受欢迎 · 凭码免费领',
    stock: 46,
    desc: '归属门店茶桌现泡，参寿婆邀您和老姐妹来歇歇脚、喝杯暖茶',
    img: './assets/prop-tea.webp',
  },
  {
    id: 'gift-festival',
    name: '每月20日福田节 · 当月真参体验装',
    costFuqi: 120,
    tag: '每月20日福田节专享',
    stock: 28,
    desc: '线上种参、线下兑真实长白山鲜参体验礼，看得见摸得着',
    img: './assets/prop-basket.webp',
  },
  {
    id: 'gift-course',
    name: '「家庭 CEO」试听体验课（第1~2节）',
    costFuqi: 150,
    tag: '商学院成长课 · 零现金兑换',
    stock: 99,
    desc: '缘觉老师团队亲授家庭和睦与隔代亲子智慧，福气值直兑',
    img: './assets/prop-pouch.webp',
  },
  {
    id: 'gift-box',
    name: '长白山人参五福伴手礼盒 + IP 收藏摆件',
    costFuqi: 800,
    costDazhuang: 1,
    tag: '1尊参大壮直兑 · 10/20/25cm 手办档',
    stock: 12,
    desc: '集齐新五福合成 1 尊「参大壮」即可免费到店领取品牌重磅礼盒与定稿 IP 摆件',
    img: './assets/family-banner.webp',
  },
];

export interface FriendPlotDemo {
  id: string;
  name: string;
  relation: string;
  storeName: string;
  ginsengName: string;
  needEvent: Exclude<NaturalEventType, null>;
  helpedToday: boolean;
}

export const INITIAL_FRIENDS: FriendPlotDemo[] = [
  { id: 'f1', name: '李桂兰阿姨', relation: '同店茶友 · 祈福新村店', storeName: '祈福新村店', ginsengName: '平安参', needEvent: 'water', helpedToday: false },
  { id: 'f2', name: '王建国大叔', relation: '社区公益搭档', storeName: '祈福新村店', ginsengName: '长青宝', needEvent: 'weed', helpedToday: false },
  { id: 'f3', name: '张秀英大姐', relation: '老邻居 · 刚开荒', storeName: '祈福新村店', ginsengName: '喜乐苗', needEvent: 'bug', helpedToday: false },
];

export interface StoreRankItem {
  rank: number;
  name: string;
  totemName: string;
  stage: number;
  poolYuan: number;
  auraPct: number;
  members: number;
  isCurrent?: boolean;
}

export const STORE_LEADERBOARD: StoreRankItem[] = [
  { rank: 1, name: '天河旗舰总店', totemName: '厚德参', stage: 6, poolYuan: 138000, auraPct: 4, members: 412 },
  { rank: 2, name: '祈福新村门店', totemName: '仁义参', stage: 5, poolYuan: 100000, auraPct: 3, members: 326, isCurrent: true },
  { rank: 3, name: '番禺广场体验馆', totemName: '康宁参', stage: 4, poolYuan: 76000, auraPct: 2, members: 248 },
  { rank: 4, name: '长春吉林大路店', totemName: '长白元参', stage: 4, poolYuan: 69000, auraPct: 2, members: 219 },
];

export const IDENTITY_LEVELS: Record<IdentityRole, { label: string; short: string; badge: string; desc: string; privileges: string[] }> = {
  fuyou: {
    label: '福友（入门会员）',
    short: 'LV2 福友',
    badge: '入门成长',
    desc: '种轮作田、永久主参田、听课兑礼，修完核心课即可转身「福士」',
    privileges: ['永久个人主参田（永不降级）', '轮作田自然农法养成', '福气值到店免费兑参茶与试听课'],
  },
  fushi: {
    label: '二星福士（核心基石）',
    short: '二星福士',
    badge: '已转身 · 家族+贡献双开',
    desc: '“做福士，种福田，得幸福”——已开启家族参田资格与布施池贡献值账户',
    privileges: ['全部福友权益 + 开通家庭主参田资格', '开启账本 B 商业贡献值看板', '享「家庭 CEO」课程专属福利'],
  },
  yuangong: {
    label: '金牌守护福士（门店员工）',
    short: '福士员工',
    badge: '门店在职 · 工作台',
    desc: '帮名下长辈防荒置护田、扫码核销、邀约门店人参宴品鉴会',
    privileges: ['查看分派客户防荒置预警', '扫码核销与活动善缘露发放', '红线：离职即一键交接客资'],
  },
  fudao: {
    label: '资深福导（外部合伙人）',
    short: '资深福导',
    badge: '独立开荒推广',
    desc: '外部市场独立开荒裂变，培育福友转身福士，按当期贡献值动态汇率参与布施池分配',
    privileges: ['专属合伙人开荒推广码', '跨区引荐自动归属当地门店（防冲突）', '按月透明查看贡献值分配额度'],
  },
  shuanghe: {
    label: '店长 × 福长（门店双主官）',
    short: '店长/福长',
    badge: '门店可观测后台',
    desc: '店长管经营（录单/布施池比例/审批），福长管成长（开课/公益/文化落地）',
    privileges: ['实时调节布施池入池比例（10%~20%）', '一键发布人参宴/社区公益签到码', '查看 60+ 适老达标率与全国门店主参榜'],
  },
};

export interface FormationPreset {
  id: 'fulu' | 'kangning' | 'changshou';
  name: string;
  subtitle: string;
  slots: { role: string; defaultChar: BlessingId }[];
  blessingQuote: string;
}

export const FORMATION_PRESETS: FormationPreset[] = [
  {
    id: 'fulu',
    name: '五福福禄阵',
    subtitle: '好德生财 · 家业兴旺',
    slots: [
      { role: '主参位', defaultChar: 'zhanglao' },
      { role: '左辅位', defaultChar: 'fugui' },
      { role: '右配位', defaultChar: 'xiaofu' },
    ],
    blessingQuote: '智慧掌舵、实干创富、好德传家，福禄绵长！',
  },
  {
    id: 'kangning',
    name: '家宅康宁阵',
    subtitle: '和气致祥 · 平安顺遂',
    slots: [
      { role: '主参位', defaultChar: 'kangning' },
      { role: '左辅位', defaultChar: 'shoupo' },
      { role: '右配位', defaultChar: 'xiaofu' },
    ],
    blessingQuote: '晨露润心、笑口常开、老少同乐，家宅康宁！',
  },
  {
    id: 'changshou',
    name: '松鹤长寿阵',
    subtitle: '心宽体健 · 岁岁常青',
    slots: [
      { role: '主参位', defaultChar: 'shoupo' },
      { role: '左辅位', defaultChar: 'zhanglao' },
      { role: '右配位', defaultChar: 'kangning' },
    ],
    blessingQuote: '利他护田、宽心自在、百年参龄，福寿双全！',
  },
];
