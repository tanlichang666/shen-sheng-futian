import { useState, useEffect, useCallback } from 'react';
import {
  BLESSING_CHARACTERS,
  BLESSING_MAP,
  COURTYARD_DECORS,
  GINSENG_GRADES,
  INITIAL_FRIENDS,
  MAIN_STAGE_NAMES,
  NATURAL_EVENTS,
  SOIL_TIERS,
  type BlessingId,
  type FriendPlotDemo,
  type GinsengGrade,
  type IdentityRole,
  type NaturalEventType,
  type SoilTier,
  type TextScale,
} from '../data/gameData';
import { soundEngine, type VoiceClipId } from '../utils/audio';

export interface PlotState {
  id: number;
  unlocked: boolean;
  unlockNeedInvites: number;
  soilTier: SoilTier;
  harvestCount: number;
  status: 'empty' | 'growing' | 'ready';
  seedType: 'normal' | 'premium';
  progress: number; // 0..100
  careScore: number; // 0..100
  dayCurrent: number; // 1..7
  activeEvent: NaturalEventType;
  springRainUsed: boolean;
}

export interface HarvestReport {
  plotId: number;
  grade: GinsengGrade;
  soilName: string;
  soilMultiplier: number;
  storeAuraPct: number;
  decorBonusPct: number;
  fuqiGained: number;
  nutrientGained: number;
  familyBonusNutrient: number;
  isPremium: boolean;
}

export interface HatchReport {
  charId: BlessingId;
  isNew: boolean;
  wasPity: boolean;
}

export interface GameState {
  hasCompletedWelcome: boolean;
  ginsengName: string;
  giantText: boolean;
  textScale: TextScale;
  voiceOn: boolean;
  slowSpeech: boolean;
  demoFastMode: boolean;
  storeBound: boolean;
  identity: IdentityRole;
  familyDelegationOn: boolean;

  // Ledger A: Personal & Family Growth
  dew: number; // 善缘露
  fuqi: number; // 福气值（可消耗）
  dailyFreeFuqi: number; // max 30/day for free actions
  mainNutrientTotal: number; // 永久累计养分（绝不降级！）
  mainHatchProgress: number; // 0..100
  guardDays: number; // 参龄年轮
  springRainCoupons: number;
  premiumSeedsRaw: number; // 商业线获赠 · 待催芽
  premiumSeedsReady: number; // 已在培育台催芽
  invitesCount: number;
  plots: PlotState[];
  unlockedDecors: string[];

  // Five Blessings & Dazhuang
  blessingCards: Record<BlessingId, number>;
  pityCounter: number; // reaches 10 -> guaranteed SSR 参长老
  dazhuangCount: number;
  activeFormation: 'fulu' | 'kangning' | 'changshou';
  formationSlots: [BlessingId, BlessingId, BlessingId];

  // Daily 5-step Practice
  stepsDone: {
    morningLesson: boolean;
    guardField: boolean;
    dailyQuiz: boolean;
    mutualHelp: boolean;
    eveningSign: boolean;
  };
  fullAttendanceClaimed: boolean;
  prereqDone: boolean;
  completedLessonIds: string[];
  answeredQuizIds: string[];
  eveningNote: string;
  morningBellClaimed: boolean;
  communityJoined: boolean;
  banquetJoined: boolean;

  // Social & Store
  friends: FriendPlotDemo[];
  ordersClaimed: string[];
  redemptions: { id: string; giftName: string; code: string; time: string; store: string }[];
  wishTags: { id: string; author: string; text: string }[];
  meritLogs: { id: string; time: string; text: string; delta: string }[];

  // Family Field
  familyUnlocked: boolean;
  familyNutrient: number;
  familyMembers: { name: string; relation: string; guardedToday: boolean }[];

  // Ledger B: Store Commercial Pool
  storeName: string;
  storeTotem: string;
  poolRatioPct: 10 | 15 | 20;
  storePoolYuan: number;
  storeTotalContribution: number;
  myContribution: number;
  contributionLogs: { id: string; title: string; points: number; status: '已审批' | '实时入账'; time: string }[];
}

const STORAGE_KEY = 'shensheng_futian_v4_panoramic';

const EVENT_CYCLE: Exclude<NaturalEventType, null>[] = ['water', 'soil', 'weed', 'bug', 'beast', 'shade'];

function nowTimeStr() {
  const d = new Date();
  return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
}

export function createInitialState(): GameState {
  return {
    hasCompletedWelcome: false,
    ginsengName: '安康宝',
    giantText: false,
    textScale: 'large',
    voiceOn: true,
    slowSpeech: true,
    demoFastMode: true,
    storeBound: true,
    identity: 'fushi',
    familyDelegationOn: false,

    dew: 45,
    fuqi: 320,
    dailyFreeFuqi: 10,
    mainNutrientTotal: 256, // LV.3 参花初绽
    mainHatchProgress: 82, // Just 1 harvest hits 100 -> instant hatch demo!
    guardDays: 18,
    springRainCoupons: 2,
    premiumSeedsRaw: 1,
    premiumSeedsReady: 1,
    invitesCount: 2,
    plots: [
      {
        id: 1,
        unlocked: true,
        unlockNeedInvites: 0,
        soilTier: 1, // 沃土
        harvestCount: 2,
        status: 'growing',
        seedType: 'premium',
        progress: 76,
        careScore: 84,
        dayCurrent: 5,
        activeEvent: 'water',
        springRainUsed: false,
      },
      {
        id: 2,
        unlocked: true,
        unlockNeedInvites: 1,
        soilTier: 0,
        harvestCount: 1,
        status: 'ready',
        seedType: 'normal',
        progress: 100,
        careScore: 88,
        dayCurrent: 7,
        activeEvent: null,
        springRainUsed: false,
      },
      {
        id: 3,
        unlocked: true,
        unlockNeedInvites: 2,
        soilTier: 0,
        harvestCount: 0,
        status: 'empty',
        seedType: 'normal',
        progress: 0,
        careScore: 50,
        dayCurrent: 0,
        activeEvent: null,
        springRainUsed: false,
      },
      {
        id: 4,
        unlocked: false,
        unlockNeedInvites: 3,
        soilTier: 0,
        harvestCount: 0,
        status: 'empty',
        seedType: 'normal',
        progress: 0,
        careScore: 50,
        dayCurrent: 0,
        activeEvent: null,
        springRainUsed: false,
      },
      {
        id: 5,
        unlocked: false,
        unlockNeedInvites: 6,
        soilTier: 0,
        harvestCount: 0,
        status: 'empty',
        seedType: 'normal',
        progress: 0,
        careScore: 50,
        dayCurrent: 0,
        activeEvent: null,
        springRainUsed: false,
      },
      {
        id: 6,
        unlocked: false,
        unlockNeedInvites: 10,
        soilTier: 0,
        harvestCount: 0,
        status: 'empty',
        seedType: 'normal',
        progress: 0,
        careScore: 50,
        dayCurrent: 0,
        activeEvent: null,
        springRainUsed: false,
      },
    ],
    unlockedDecors: ['stele'],

    blessingCards: {
      zhanglao: 0,
      fugui: 1,
      kangning: 2,
      shoupo: 1,
      xiaofu: 2,
    },
    pityCounter: 9, // Next hatch guarantees SSR 参长老 so user can synthesize 参大壮 immediately!
    dazhuangCount: 0,
    activeFormation: 'fulu',
    formationSlots: ['fugui', 'kangning', 'xiaofu'],

    stepsDone: {
      morningLesson: false,
      guardField: false,
      dailyQuiz: false,
      mutualHelp: false,
      eveningSign: false,
    },
    fullAttendanceClaimed: false,
    prereqDone: false,
    completedLessonIds: [],
    answeredQuizIds: [],
    eveningNote: '',
    morningBellClaimed: false,
    communityJoined: false,
    banquetJoined: false,

    friends: INITIAL_FRIENDS,
    ordersClaimed: [],
    redemptions: [],
    wishTags: [
      { id: 'w1', author: '陈阿姨', text: '愿全家老小平安康宁，岁岁欢喜' },
      { id: 'w2', author: '周叔', text: '种善因得善果，祈福门店红红火火' },
      { id: 'w3', author: '林大姐', text: '孙女健康成长，老伴腿脚硬朗' },
    ],
    meritLogs: [
      { id: 'm1', time: '昨日', text: '帮李桂兰阿姨除草护田', delta: '+5 善缘露' },
      { id: 'm2', time: '昨日', text: '收获 1 株「珍·林下参」灌注主参', delta: '+45 养分' },
      { id: 'm3', time: '3日前', text: '完成实名开荒，领取电子恒产地契', delta: '恒产永不降级' },
    ],

    familyUnlocked: true,
    familyNutrient: 168,
    familyMembers: [
      { name: '本人（户主）', relation: '二星福士', guardedToday: false },
      { name: '老伴 · 王秀梅', relation: '已绑定家人', guardedToday: true },
      { name: '女儿 · 小雨', relation: '亲情代管开启', guardedToday: true },
    ],

    storeName: '祈福新村门店',
    storeTotem: '仁义参',
    poolRatioPct: 15,
    storePoolYuan: 100000,
    storeTotalContribution: 10000,
    myContribution: 65,
    contributionLogs: [
      { id: 'c1', title: '完整参加《长白山人生科普会》', points: 50, status: '已审批', time: '12-26' },
      { id: 'c2', title: '配合福长组织社区捡垃圾公益活动', points: 15, status: '已审批', time: '12-28' },
    ],
  };
}

export function getMainStage(totalNutrient: number) {
  let current = MAIN_STAGE_NAMES[0];
  for (const s of MAIN_STAGE_NAMES) {
    if (totalNutrient >= s.minNutrient) current = s;
  }
  const next = MAIN_STAGE_NAMES.find((s) => s.level === current.level + 1) || null;
  return { current, next };
}

export function evaluateGrade(careScore: number, isPremium: boolean): GinsengGrade {
  if (isPremium && careScore >= 95) return GINSENG_GRADES[0]; // 仙·百年金参
  if (careScore >= 85) return GINSENG_GRADES[1]; // 华·野山参
  if (careScore >= 70) return GINSENG_GRADES[2]; // 珍·林下参
  if (careScore >= 60) return GINSENG_GRADES[3]; // 普·园参
  return GINSENG_GRADES[4]; // 凡·家参
}

export function useGameState() {
  const [state, setState] = useState<GameState>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        return { ...createInitialState(), ...parsed };
      }
    } catch {
      // ignore storage errors
    }
    return createInitialState();
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // ignore quota errors
    }
  }, [state]);

  useEffect(() => {
    const scale = state.textScale || (state.giantText ? 'giant' : 'large');
    document.documentElement.classList.toggle('xlarge-mode', scale === 'xlarge');
    document.documentElement.classList.toggle('giant-mode', scale === 'giant');
  }, [state.textScale, state.giantText]);

  useEffect(() => {
    soundEngine.voiceEnabled = state.voiceOn;
    soundEngine.slowSpeech = state.slowSpeech;
  }, [state.voiceOn, state.slowSpeech]);

  const resetDemo = useCallback(() => {
    const fresh = createInitialState();
    setState(fresh);
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {
      // ignore
    }
  }, []);

  const completeWelcome = useCallback((name: string) => {
    const clean = name.trim() || '安康宝';
    soundEngine.playCelebrate();
    setState((s) => ({
      ...s,
      hasCompletedWelcome: true,
      ginsengName: clean,
    }));
    soundEngine.playClip('start_farm');
  }, []);

  const renameGinseng = useCallback((name: string) => {
    const clean = name.trim();
    if (!clean) return;
    soundEngine.playTap();
    setState((s) => ({ ...s, ginsengName: clean }));
  }, []);

  const setTextScale = useCallback((scale: TextScale) => {
    soundEngine.playTap();
    setState((s) => ({ ...s, textScale: scale, giantText: scale === 'giant' }));
  }, []);

  const cycleTextScale = useCallback(() => {
    soundEngine.playTap();
    setState((s) => {
      const cur: TextScale = s.textScale || (s.giantText ? 'giant' : 'large');
      const next: TextScale = cur === 'large' ? 'xlarge' : cur === 'xlarge' ? 'giant' : 'large';
      return { ...s, textScale: next, giantText: next === 'giant' };
    });
  }, []);

  const toggleGiantText = useCallback(() => {
    cycleTextScale();
  }, [cycleTextScale]);

  const toggleStoreBound = useCallback(() => {
    soundEngine.playTap();
    setState((s) => ({ ...s, storeBound: !s.storeBound }));
  }, []);

  const toggleVoice = useCallback(() => {
    setState((s) => {
      const next = !s.voiceOn;
      soundEngine.voiceEnabled = next;
      if (!next) soundEngine.stopSpeech();
      else {
        soundEngine.playTap();
        soundEngine.playClip('guide_farm');
      }
      return { ...s, voiceOn: next };
    });
  }, []);

  const toggleSlowSpeech = useCallback(() => {
    setState((s) => {
      const next = !s.slowSpeech;
      soundEngine.slowSpeech = next;
      soundEngine.speak(next ? '已调成温柔慢语速。' : '已调成正常语速。');
      return { ...s, slowSpeech: next };
    });
  }, []);

  const toggleDemoFastMode = useCallback(() => {
    soundEngine.playTap();
    setState((s) => ({ ...s, demoFastMode: !s.demoFastMode }));
  }, []);

  const setIdentity = useCallback((role: IdentityRole) => {
    soundEngine.playTap();
    setState((s) => ({ ...s, identity: role }));
  }, []);

  const toggleFamilyDelegation = useCallback(() => {
    soundEngine.playTap();
    setState((s) => ({ ...s, familyDelegationOn: !s.familyDelegationOn }));
  }, []);

  // Germinate premium seed in 参种培育台
  const germinatePremiumSeed = useCallback((): { ok: boolean; msg: string } => {
    if (state.premiumSeedsRaw <= 0) return { ok: false, msg: '暂无待催芽的高级参籽，参加门店人参宴或订单即可获赠！' };
    if (state.dew < 10) return { ok: false, msg: '善缘露不足 10 滴，先去听课领善缘露吧！' };
    soundEngine.playWater();
    setState((s) => ({
      ...s,
      dew: s.dew - 10,
      premiumSeedsRaw: s.premiumSeedsRaw - 1,
      premiumSeedsReady: s.premiumSeedsReady + 1,
      meritLogs: [
        { id: `m-${Date.now()}`, time: nowTimeStr(), text: '在「参种培育台」用善缘露催芽 1 粒高级参籽', delta: '养分+50%' },
        ...s.meritLogs.slice(0, 14),
      ],
    }));
    soundEngine.playClip('germinate');
    return { ok: true, msg: '催芽成功！快去空参田播种吧。' };
  }, [state.dew, state.premiumSeedsRaw]);

  // Sow seed in an empty plot
  const sowPlot = useCallback((plotId: number, seedType: 'normal' | 'premium'): { ok: boolean; msg: string } => {
    const plot = state.plots.find((p) => p.id === plotId);
    if (!plot || !plot.unlocked || plot.status !== 'empty') {
      return { ok: false, msg: '请先选择一块空闲的轮作田哦！' };
    }
    if (seedType === 'premium' && state.premiumSeedsReady <= 0) {
      return { ok: false, msg: '请先在「参种培育台」催芽高级参籽！' };
    }
    soundEngine.playFarmCare();
    const firstEvent: Exclude<NaturalEventType, null> = seedType === 'premium' ? 'water' : EVENT_CYCLE[plotId % EVENT_CYCLE.length];
    setState((s) => ({
      ...s,
      premiumSeedsReady: seedType === 'premium' ? s.premiumSeedsReady - 1 : s.premiumSeedsReady,
      plots: s.plots.map((p) =>
        p.id === plotId
          ? {
              ...p,
              status: 'growing',
              seedType,
              progress: 24,
              careScore: seedType === 'premium' ? 78 : 65,
              dayCurrent: 1,
              activeEvent: firstEvent,
              springRainUsed: false,
            }
          : p
      ),
    }));
    soundEngine.playClip(seedType === 'premium' ? 'sow_premium' : 'sow_normal');
    return { ok: true, msg: `${plotId}号田已播好参籽！` };
  }, [state.plots, state.premiumSeedsReady]);

  // Care for a plot (natural farming — NO fertilizer, NO pesticide!)
  const carePlot = useCallback(
    (plotId: number, forcedAction?: Exclude<NaturalEventType, null>): { ok: boolean; msg: string; needDew?: boolean; helperId?: BlessingId; actionLabel?: string } => {
      const plot = state.plots.find((p) => p.id === plotId);
      if (!plot || !plot.unlocked) return { ok: false, msg: '这块田还没有开荒哦。' };
      if (plot.status === 'empty') return { ok: false, msg: '这块田还是空的，先点「播种」撒下参籽吧！' };
      if (plot.status === 'ready') return { ok: false, msg: '这株人参已经成熟啦，快点「采收」吧！' };

      const eventKey = forcedAction || plot.activeEvent || 'water';
      const ev = NATURAL_EVENTS[eventKey];
      // Family first guard free bonus!
      const isFamilyFirstFree = state.familyUnlocked && !state.familyMembers[0].guardedToday;
      const actualCost = isFamilyFirstFree ? 0 : ev.costDew;

      if (state.dew < actualCost) {
        soundEngine.playClip('low_dew');
        return { ok: false, needDew: true, msg: `善缘露不够啦，去听课或帮老友就能领！` };
      }

      if (eventKey === 'water' || eventKey === 'shade') soundEngine.playWater();
      else if (eventKey === 'beast') soundEngine.playBell();
      else soundEngine.playFarmCare();

      const progressStep = state.demoFastMode ? Math.max(ev.growthGain, 34) : ev.growthGain;
      const newProgress = Math.min(100, plot.progress + progressStep);
      const newCare = Math.min(100, plot.careScore + ev.careGain);
      const isReady = newProgress >= 100;
      const nextEvent: NaturalEventType = isReady
        ? null
        : EVENT_CYCLE[(EVENT_CYCLE.indexOf(eventKey) + 1 + plotId) % EVENT_CYCLE.length];

      setState((s) => {
        const updatedMembers = isFamilyFirstFree
          ? s.familyMembers.map((m, i) => (i === 0 ? { ...m, guardedToday: true } : m))
          : s.familyMembers;
        return {
          ...s,
          dew: s.dew - actualCost,
          stepsDone: { ...s.stepsDone, guardField: true },
          familyMembers: updatedMembers,
          plots: s.plots.map((p) =>
            p.id === plotId
              ? {
                  ...p,
                  progress: newProgress,
                  careScore: newCare,
                  dayCurrent: Math.min(7, Math.max(1, Math.ceil((newProgress / 100) * 7))),
                  status: isReady ? 'ready' : 'growing',
                  activeEvent: nextEvent,
                }
              : p
          ),
          meritLogs: [
            {
              id: `m-${Date.now()}`,
              time: nowTimeStr(),
              text: `${plotId}号田完成「${ev.actionName}」${isFamilyFirstFree ? '（家庭首护免露）' : ''}`,
              delta: `维护度 ${newCare}%`,
            },
            ...s.meritLogs.slice(0, 14),
          ],
        };
      });

      const careClipMap: Record<Exclude<NaturalEventType, null>, VoiceClipId> = {
        water: 'care_water',
        soil: 'care_soil',
        weed: 'care_weed',
        bug: 'care_bug',
        beast: 'care_beast',
        shade: 'care_shade',
      };
      soundEngine.playClip(isReady ? 'harvest' : careClipMap[eventKey]);

      return {
        ok: true,
        helperId: ev.helperId,
        actionLabel: ev.actionName,
        msg: isReady
          ? `${ev.actionName}完成！${plotId}号田已成熟，快去采收吧！`
          : `${ev.actionName}成功${isFamilyFirstFree ? '（全家共修首护免露！）' : `（-${actualCost} 善缘露）`}，维护度升至 ${newCare}%！`,
      };
    },
    [state.plots, state.dew, state.demoFastMode, state.familyUnlocked, state.familyMembers]
  );

  // Use Spring Rain Coupon (春雨加速券 -> shorten 20% / +28% progress)
  const useSpringRain = useCallback((plotId: number): { ok: boolean; msg: string } => {
    const plot = state.plots.find((p) => p.id === plotId);
    if (!plot || plot.status !== 'growing') return { ok: false, msg: '请选择生长中的参田使用春雨加速券。' };
    if (state.springRainCoupons <= 0) return { ok: false, msg: '春雨加速券已用完，接引亲友开荒即可再得！' };
    soundEngine.playWater();
    const newProgress = Math.min(100, plot.progress + 34);
    const isReady = newProgress >= 100;
    setState((s) => ({
      ...s,
      springRainCoupons: s.springRainCoupons - 1,
      plots: s.plots.map((p) =>
        p.id === plotId
          ? {
              ...p,
              progress: newProgress,
              careScore: Math.min(100, p.careScore + 8),
              dayCurrent: Math.min(7, Math.ceil((newProgress / 100) * 7)),
              status: isReady ? 'ready' : 'growing',
              activeEvent: isReady ? null : p.activeEvent,
              springRainUsed: true,
            }
          : p
      ),
    }));
    soundEngine.playClip('spring_rain');
    return { ok: true, msg: isReady ? '春雨润田，人参熟透啦！' : '春雨润田，参苗唰唰长！' };
  }, [state.plots, state.springRainCoupons]);

  // Harvest a ready plot!
  const harvestPlot = useCallback((plotId: number): HarvestReport | null => {
    const plot = state.plots.find((p) => p.id === plotId);
    if (!plot || plot.status !== 'ready') return null;

    const isPremium = plot.seedType === 'premium';
    const grade = evaluateGrade(plot.careScore, isPremium);
    const soil = SOIL_TIERS[plot.soilTier];
    const storeAuraPct = 3; // 祈福新村店 5阶 树荫光环 +3%
    const decorBonusPct = COURTYARD_DECORS.filter((d) => state.unlockedDecors.includes(d.id)).reduce(
      (sum, d) => sum + d.bonusPct,
      0
    );

    const totalMult = soil.multiplier * (1 + (storeAuraPct + decorBonusPct) / 100);
    const fuqiGained = Math.round(grade.fuqi * totalMult);
    const nutrientBase = isPremium ? Math.round(grade.nutrient * 1.5) : grade.nutrient;
    const nutrientGained = Math.round(nutrientBase * soil.multiplier);
    const familyBonusNutrient = state.familyUnlocked ? Math.round(nutrientGained * 0.2) : 0;

    soundEngine.playHarvest();

    setState((s) => {
      const nextHarvestCount = plot.harvestCount + 1;
      const upgradedSoil: SoilTier = nextHarvestCount >= 3 ? 2 : nextHarvestCount >= 1 ? 1 : 0;
      return {
        ...s,
        fuqi: s.fuqi + fuqiGained,
        mainNutrientTotal: s.mainNutrientTotal + nutrientGained,
        mainHatchProgress: Math.min(200, s.mainHatchProgress + nutrientGained),
        familyNutrient: s.familyNutrient + familyBonusNutrient,
        guardDays: s.guardDays + 1,
        plots: s.plots.map((p) =>
          p.id === plotId
            ? {
                ...p,
                status: 'empty',
                progress: 0,
                careScore: 55,
                dayCurrent: 0,
                activeEvent: null,
                harvestCount: nextHarvestCount,
                soilTier: upgradedSoil,
                seedType: 'normal',
                springRainUsed: false,
              }
            : p
        ),
        meritLogs: [
          {
            id: `m-${Date.now()}`,
            time: nowTimeStr(),
            text: `${plotId}号田丰收「${grade.tier}·${grade.name}」`,
            delta: `+${fuqiGained}福气 +${nutrientGained}养分`,
          },
          ...s.meritLogs.slice(0, 14),
        ],
      };
    });

    soundEngine.playClip('harvest');

    return {
      plotId,
      grade,
      soilName: soil.name,
      soilMultiplier: soil.multiplier,
      storeAuraPct,
      decorBonusPct,
      fuqiGained,
      nutrientGained,
      familyBonusNutrient,
      isPremium,
    };
  }, [state.plots, state.unlockedDecors, state.familyUnlocked, state.ginsengName]);

  // Hatch a New Five Blessing character from Main Ginseng (costs 100 mainHatchProgress; NEVER lowers permanent level!)
  const hatchBlessing = useCallback((): HatchReport | null => {
    if (state.mainHatchProgress < 100) return null;
    const nextPity = state.pityCounter + 1;
    let picked: BlessingId;
    let wasPity = false;

    if (nextPity >= 10) {
      picked = 'zhanglao';
      wasPity = true;
    } else {
      const r = Math.random() * 100;
      if (r < 8) picked = 'zhanglao';
      else if (r < 25) picked = 'fugui';
      else if (r < 45) picked = 'shoupo';
      else if (r < 70) picked = 'kangning';
      else picked = 'xiaofu';
    }

    const isNew = (state.blessingCards[picked] || 0) === 0;
    const char = BLESSING_MAP[picked];
    soundEngine.playCelebrate();

    setState((s) => ({
      ...s,
      mainHatchProgress: Math.max(0, s.mainHatchProgress - 100),
      pityCounter: picked === 'zhanglao' ? 0 : s.pityCounter + 1,
      blessingCards: {
        ...s.blessingCards,
        [picked]: (s.blessingCards[picked] || 0) + 1,
      },
      meritLogs: [
        {
          id: `m-${Date.now()}`,
          time: nowTimeStr(),
          text: `永久主参孵化出「${char.name} · ${char.blessing}」(${char.rarity})`,
          delta: isNew ? '新解锁!' : '+1 张',
        },
        ...s.meritLogs.slice(0, 14),
      ],
    }));

    soundEngine.playClip(`char_${picked}` as VoiceClipId);
    return { charId: picked, isNew, wasPity };
  }, [state.mainHatchProgress, state.pityCounter, state.blessingCards]);

  // Exchange duplicate card -> 福气值 (出口 A，绝不浪费!)
  const exchangeDuplicateCard = useCallback((charId: BlessingId): { ok: boolean; msg: string } => {
    const count = state.blessingCards[charId] || 0;
    if (count <= 1) return { ok: false, msg: '至少保留 1 张用于集齐五福哦！' };
    const char = BLESSING_MAP[charId];
    soundEngine.playHarvest();
    setState((s) => ({
      ...s,
      fuqi: s.fuqi + char.exchangeFuqi,
      blessingCards: { ...s.blessingCards, [charId]: s.blessingCards[charId] - 1 },
    }));
    soundEngine.playClip('harvest');
    return { ok: true, msg: `换得 +${char.exchangeFuqi} 福气值！` };
  }, [state.blessingCards]);

  // Synthesize 参大壮 when all 5 blessings collected (出口 B & C!)
  const synthesizeDazhuang = useCallback((): { ok: boolean; msg: string } => {
    const hasAll = BLESSING_CHARACTERS.every((c) => (state.blessingCards[c.id] || 0) >= 1);
    if (!hasAll) return { ok: false, msg: '还差部分五福参灵，继续灌注主参孵化吧！' };
    soundEngine.playCelebrate();
    setState((s) => ({
      ...s,
      dazhuangCount: s.dazhuangCount + 1,
      myContribution: s.myContribution + 30,
      blessingCards: {
        zhanglao: s.blessingCards.zhanglao - 1,
        fugui: s.blessingCards.fugui - 1,
        kangning: s.blessingCards.kangning - 1,
        shoupo: s.blessingCards.shoupo - 1,
        xiaofu: s.blessingCards.xiaofu - 1,
      },
      meritLogs: [
        { id: `m-${Date.now()}`, time: nowTimeStr(), text: '集齐新五福，合成 1 尊稀世「参大壮」', delta: '荣誉晋升!' },
        ...s.meritLogs.slice(0, 14),
      ],
    }));
    soundEngine.playClip('synth_dazhuang');
    return { ok: true, msg: '五福齐聚！合出 1 尊「参大壮」！' };
  }, [state.blessingCards]);

  // Invite a friend -> unlock next rotation plot + 春雨加速券 + 感恩养分 + 贡献值 (严禁现金返佣!)
  const inviteNewFriend = useCallback((): { ok: boolean; msg: string } => {
    const nextLocked = state.plots.find((p) => !p.unlocked);
    soundEngine.playCelebrate();
    setState((s) => {
      const nextInvites = s.invitesCount + 1;
      const unlockOne = nextLocked ? nextLocked.id : -1;
      return {
        ...s,
        invitesCount: nextInvites,
        springRainCoupons: s.springRainCoupons + 1,
        mainNutrientTotal: s.mainNutrientTotal + 15,
        mainHatchProgress: Math.min(200, s.mainHatchProgress + 15),
        myContribution: s.myContribution + 20,
        plots: s.plots.map((p) => (p.id === unlockOne ? { ...p, unlocked: true } : p)),
        contributionLogs: [
          { id: `c-${Date.now()}`, title: '接引 1 位亲友开荒并绑定当地门店', points: 20, status: '实时入账', time: nowTimeStr() },
          ...s.contributionLogs,
        ],
        meritLogs: [
          {
            id: `m-${Date.now()}`,
            time: nowTimeStr(),
            text: unlockOne > 0 ? `成功接引亲友开荒，解锁第 ${unlockOne} 块轮作田` : '成功接引亲友开荒，获得感恩养分与春雨券',
            delta: '+1春雨券 +15养分',
          },
          ...s.meritLogs.slice(0, 14),
        ],
      };
    });
    const msg = nextLocked
      ? `成功邀请亲友开荒！已解锁第 ${nextLocked.id} 块轮作田，获赠「春雨加速券×1」+ 15 感恩养分 + 20 贡献值！`
      : '成功邀请亲友开荒！获赠「春雨加速券×1」+ 15 感恩养分 + 20 贡献值！';
    soundEngine.playClip('invite_ok');
    return { ok: true, msg };
  }, [state.plots]);

  // Mutual help friend (NO STEALING! Both gain rewards!)
  const helpFriend = useCallback((friendId: string): { ok: boolean; msg: string } => {
    const f = state.friends.find((x) => x.id === friendId);
    if (!f || f.helpedToday) return { ok: false, msg: '今天已经帮这位老友护过田啦！' };
    soundEngine.playWater();
    const fuqiAdd = Math.min(5, Math.max(0, 30 - state.dailyFreeFuqi));
    setState((s) => ({
      ...s,
      dew: s.dew + 6,
      fuqi: s.fuqi + fuqiAdd,
      dailyFreeFuqi: s.dailyFreeFuqi + fuqiAdd,
      stepsDone: { ...s.stepsDone, mutualHelp: true },
      friends: s.friends.map((x) => (x.id === friendId ? { ...x, helpedToday: true } : x)),
      meritLogs: [
        { id: `m-${Date.now()}`, time: nowTimeStr(), text: `帮${f.name}守护「${f.ginsengName}」（利他互助）`, delta: `+6善缘露 +${fuqiAdd}福气` },
        ...s.meritLogs.slice(0, 14),
      ],
    }));
    soundEngine.playClip('help_friend');
    return { ok: true, msg: `帮${f.name}护田成功！+6 善缘露！` };
  }, [state.friends, state.dailyFreeFuqi]);

  // Complete a mini lesson
  const completeLesson = useCallback((lessonId: string, dewReward: number, isPrereq?: boolean) => {
    if (state.completedLessonIds.includes(lessonId)) return;
    soundEngine.playCelebrate();
    setState((s) => ({
      ...s,
      dew: s.dew + dewReward,
      prereqDone: isPrereq ? true : s.prereqDone,
      stepsDone: { ...s.stepsDone, morningLesson: true },
      completedLessonIds: [...s.completedLessonIds, lessonId],
      meritLogs: [
        { id: `m-${Date.now()}`, time: nowTimeStr(), text: isPrereq ? '完成《前置因果规律必修微课》' : '完成今日福田微课听讲', delta: `+${dewReward} 善缘露` },
        ...s.meritLogs.slice(0, 14),
      ],
    }));
    soundEngine.playClip('lesson_done');
  }, [state.completedLessonIds]);

  // Complete a quiz question
  const completeQuiz = useCallback((quizId: string) => {
    if (state.answeredQuizIds.includes(quizId)) return;
    soundEngine.playHarvest();
    const fuqiAdd = Math.min(5, Math.max(0, 30 - state.dailyFreeFuqi));
    setState((s) => ({
      ...s,
      dew: s.dew + 10,
      fuqi: s.fuqi + fuqiAdd,
      dailyFreeFuqi: s.dailyFreeFuqi + fuqiAdd,
      stepsDone: { ...s.stepsDone, dailyQuiz: true },
      answeredQuizIds: [...s.answeredQuizIds, quizId],
    }));
  }, [state.answeredQuizIds, state.dailyFreeFuqi]);

  // Evening reflection sign-in (生活化修行防腻味!)
  const submitEveningSign = useCallback((note: string) => {
    const clean = note.trim();
    if (!clean) return;
    soundEngine.playBell();
    const fuqiAdd = Math.min(5, Math.max(0, 30 - state.dailyFreeFuqi));
    setState((s) => ({
      ...s,
      dew: s.dew + 10,
      fuqi: s.fuqi + fuqiAdd,
      dailyFreeFuqi: s.dailyFreeFuqi + fuqiAdd,
      eveningNote: clean,
      stepsDone: { ...s.stepsDone, eveningSign: true },
      meritLogs: [
        { id: `m-${Date.now()}`, time: nowTimeStr(), text: `晚签写一善：${clean.slice(0, 18)}`, delta: '+10 善缘露' },
        ...s.meritLogs.slice(0, 14),
      ],
    }));
    soundEngine.playClip('evening_done');
  }, [state.dailyFreeFuqi]);

  // Claim 5/5 Full Attendance Fortune Pouch
  const claimFullAttendance = useCallback(() => {
    const all5 = Object.values(state.stepsDone).every(Boolean);
    if (!all5 || state.fullAttendanceClaimed) return;
    soundEngine.playCelebrate();
    setState((s) => ({
      ...s,
      dew: s.dew + 25,
      fuqi: s.fuqi + 20,
      mainNutrientTotal: s.mainNutrientTotal + 25,
      mainHatchProgress: Math.min(200, s.mainHatchProgress + 25),
      fullAttendanceClaimed: true,
    }));
    soundEngine.playClip('full_attend');
  }, [state.stepsDone, state.fullAttendanceClaimed]);

  // Claim Morning/Evening Bell Pouch (7:00 / 19:00)
  const claimMorningBell = useCallback(() => {
    if (state.morningBellClaimed) return;
    soundEngine.playBell();
    setState((s) => ({
      ...s,
      dew: s.dew + 15,
      fuqi: s.fuqi + 10,
      morningBellClaimed: true,
    }));
    soundEngine.playClip('bell_pouch');
  }, [state.morningBellClaimed]);

  // Hang wish tag on Store Main Tree
  const hangWishTag = useCallback((text: string) => {
    const clean = text.trim();
    if (!clean) return;
    soundEngine.playBell();
    setState((s) => ({
      ...s,
      dew: s.dew + 5,
      wishTags: [{ id: `w-${Date.now()}`, author: '我（祈福会员）', text: clean }, ...s.wishTags.slice(0, 9)],
    }));
    soundEngine.playClip('wish_tag');
  }, []);

  // Join Community Charity or Ginseng Banquet (offline O2O simulation)
  const joinOfflineEvent = useCallback((type: 'charity' | 'banquet') => {
    soundEngine.playCelebrate();
    if (type === 'charity' && !state.communityJoined) {
      setState((s) => ({
        ...s,
        communityJoined: true,
        dew: s.dew + 50,
        myContribution: s.myContribution + 25,
        contributionLogs: [
          { id: `c-${Date.now()}`, title: '社区捡垃圾志愿公益扫码签到', points: 25, status: '实时入账', time: nowTimeStr() },
          ...s.contributionLogs,
        ],
      }));
      soundEngine.playClip('lesson_done');
    } else if (type === 'banquet' && !state.banquetJoined) {
      setState((s) => ({
        ...s,
        banquetJoined: true,
        dew: s.dew + 40,
        premiumSeedsRaw: s.premiumSeedsRaw + 1,
        myContribution: s.myContribution + 50,
        contributionLogs: [
          { id: `c-${Date.now()}`, title: '参加门店长白山人参宴品鉴会', points: 50, status: '实时入账', time: nowTimeStr() },
          ...s.contributionLogs,
        ],
      }));
      soundEngine.playClip('harvest');
    }
  }, [state.communityJoined, state.banquetJoined]);

  // Claim Futian Order Board reward
  const claimOrder = useCallback((orderId: string, dewAdd: number, contribAdd: number, label: string) => {
    if (state.ordersClaimed.includes(orderId)) return;
    soundEngine.playHarvest();
    setState((s) => ({
      ...s,
      dew: s.dew + dewAdd,
      myContribution: s.myContribution + contribAdd,
      ordersClaimed: [...s.ordersClaimed, orderId],
      contributionLogs:
        contribAdd > 0
          ? [{ id: `c-${Date.now()}`, title: `完成福田订单：${label}`, points: contribAdd, status: '实时入账', time: nowTimeStr() }, ...s.contributionLogs]
          : s.contributionLogs,
    }));
    soundEngine.playClip('harvest');
  }, [state.ordersClaimed]);

  // Buy courtyard decor with 福气值 (Main Ginseng level NEVER drops!)
  const buyDecor = useCallback((decorId: string): { ok: boolean; msg: string } => {
    if (state.unlockedDecors.includes(decorId)) return { ok: false, msg: '已经装扮在您的福田庭院啦！' };
    const decor = COURTYARD_DECORS.find((d) => d.id === decorId);
    if (!decor) return { ok: false, msg: '未找到装扮。' };
    if (state.fuqi < decor.costFuqi) return { ok: false, msg: `福气值还差 ${decor.costFuqi - state.fuqi} 点哦！` };
    soundEngine.playCelebrate();
    setState((s) => ({
      ...s,
      fuqi: s.fuqi - decor.costFuqi,
      unlockedDecors: [...s.unlockedDecors, decorId],
    }));
    soundEngine.playClip('harvest');
    return { ok: true, msg: `已安放「${decor.name}」！` };
  }, [state.unlockedDecors, state.fuqi]);

  // Redeem store gift (ZERO cash payment, generates offline store pickup voucher!)
  const redeemGift = useCallback(
    (giftId: string, giftName: string, costFuqi: number, useDazhuang?: boolean): { ok: boolean; code?: string; msg: string } => {
      if (useDazhuang) {
        if (state.dazhuangCount < 1) return { ok: false, msg: '还没有合成「参大壮」，集齐新五福就能一键合成哦！' };
      } else if (state.fuqi < costFuqi) {
        return { ok: false, msg: `福气值还差 ${costFuqi - state.fuqi} 点，多收两茬好参就够啦！` };
      }
      const code = `CBS-${Math.floor(100000 + Math.random() * 900000)}`;
      soundEngine.playCelebrate();
      setState((s) => ({
        ...s,
        fuqi: useDazhuang ? s.fuqi : s.fuqi - costFuqi,
        dazhuangCount: useDazhuang ? s.dazhuangCount - 1 : s.dazhuangCount,
        redemptions: [
          { id: `r-${Date.now()}`, giftName, code, time: nowTimeStr(), store: s.storeName },
          ...s.redemptions,
        ],
      }));
      soundEngine.playClip('redeem_ok');
      return { ok: true, code, msg: `核销码 ${code} 已生成！` };
    },
    [state.fuqi, state.dazhuangCount, state.storeName]
  );

  // Set Formation
  const setFormation = useCallback((formation: 'fulu' | 'kangning' | 'changshou', slots: [BlessingId, BlessingId, BlessingId]) => {
    soundEngine.playTap();
    setState((s) => ({ ...s, activeFormation: formation, formationSlots: slots }));
  }, []);

  // Store Backend: adjust pool ratio (10 / 15 / 20%)
  const setPoolRatio = useCallback((ratio: 10 | 15 | 20) => {
    soundEngine.playTap();
    const baseRevenue = 666667; // so 15% = 100,000 yuan!
    setState((s) => ({
      ...s,
      poolRatioPct: ratio,
      storePoolYuan: Math.round((baseRevenue * ratio) / 100),
    }));
  }, []);

  return {
    state,
    resetDemo,
    completeWelcome,
    renameGinseng,
    toggleGiantText,
    setTextScale,
    cycleTextScale,
    toggleStoreBound,
    toggleVoice,
    toggleSlowSpeech,
    toggleDemoFastMode,
    setIdentity,
    toggleFamilyDelegation,
    germinatePremiumSeed,
    sowPlot,
    carePlot,
    useSpringRain,
    harvestPlot,
    hatchBlessing,
    exchangeDuplicateCard,
    synthesizeDazhuang,
    inviteNewFriend,
    helpFriend,
    completeLesson,
    completeQuiz,
    submitEveningSign,
    claimFullAttendance,
    claimMorningBell,
    hangWishTag,
    joinOfflineEvent,
    claimOrder,
    buyDecor,
    redeemGift,
    setFormation,
    setPoolRatio,
  };
}
