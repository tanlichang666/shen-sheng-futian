import React, { useState } from 'react';
import {
  BLESSING_MAP,
  COURTYARD_DECORS,
  MINI_LESSONS,
  NATURAL_EVENTS,
  PRESET_GINSENG_NAMES,
  type BlessingId,
  type MiniLesson,
  type NaturalEventType,
} from '../data/gameData';
import {
  getMainStage,
  type GameState,
  type HarvestReport,
  type HatchReport,
  type PlotState,
} from '../store/useGameState';
import { GINSENG_STATE_GALLERY, GinsengPlantSvg } from './GinsengPlantSvg';
import {
  BookOpen,
  Check,
  Droplets,
  HeartHandshake,
  LayoutGrid,
  Lock,
  ScrollText,
  Sparkles,
  Sprout,
  Users,
  Volume2,
  X,
} from 'lucide-react';
import { soundEngine, type VoiceClipId } from '../utils/audio';

interface FarmTabProps {
  state: GameState;
  onNavigate: (tab: 'farm' | 'store' | 'blessings' | 'learn' | 'mine') => void;
  onOpenCourse: (lesson: MiniLesson) => void;
  onSow: (plotId: number, seedType: 'normal' | 'premium') => { ok: boolean; msg: string };
  onCare: (plotId: number, action?: Exclude<NaturalEventType, null>) => {
    ok: boolean;
    msg: string;
    needDew?: boolean;
    helperId?: BlessingId;
    actionLabel?: string;
  };
  onSpringRain: (plotId: number) => { ok: boolean; msg: string };
  onHarvest: (plotId: number) => HarvestReport | null;
  onHatch: () => HatchReport | null;
  onGerminate: () => { ok: boolean; msg: string };
  onInvite: () => { ok: boolean; msg: string };
  onHelpFriend: (friendId: string) => { ok: boolean; msg: string };
  onClaimFullAttendance: () => void;
  onRename: (name: string) => void;
  onNotify: (msg: string, type?: 'info' | 'success' | 'warn') => void;
  onShowHatchModal: (report: HatchReport) => void;
}

const CHAR_LINES: Record<BlessingId, string> = {
  zhanglao: '先明因果，主参根基稳稳在，等级永不降！',
  fugui: '我勤松土赶山雀，咱们绝不施化肥、绝不打农药！',
  kangning: '一瓢长白山泉水，浇出全家平安康宁！',
  shoupo: '来喝杯热参茶，帮老友护护田，双方都得福！',
  xiaofu: '爷爷奶奶好呀！点一下参苗，我陪您种好参！',
};

const EVENT_SHORT_TAG: Record<Exclude<NaturalEventType, null>, { icon: string; text: string; cls: string }> = {
  water: { icon: '💧', text: '缺水', cls: 'bg-[#1D6DA1] text-white' },
  shade: { icon: '☀️', text: '需荫', cls: 'bg-[#C46B11] text-white' },
  weed: { icon: '🌿', text: '长草', cls: 'bg-[#366B36] text-white' },
  bug: { icon: '🐛', text: '有虫', cls: 'bg-[#B33919] text-white' },
  beast: { icon: '🐿️', text: '驱兽', cls: 'bg-[#8F3319] text-white animate-critter' },
  soil: { icon: '🪏', text: '松土', cls: 'bg-[#7A5128] text-white' },
};

function getTimeGreeting(): string {
  const h = new Date().getHours();
  if (h < 11) return '早上好，该去种参啦！';
  if (h < 14) return '中午好，看看参苗渴没渴？';
  if (h < 18) return '下午好，陪五福护护田吧！';
  return '晚上好，听一节老师心法吧！';
}

export const FarmTab: React.FC<FarmTabProps> = ({
  state,
  onNavigate,
  onOpenCourse,
  onSow,
  onCare,
  onSpringRain,
  onHarvest,
  onHatch,
  onGerminate,
  onInvite,
  onHelpFriend,
  onClaimFullAttendance,
  onRename,
  onNotify,
  onShowHatchModal,
}) => {
  const [selectedPlotId, setSelectedPlotId] = useState<number>(1);
  const [plotSheetOpen, setPlotSheetOpen] = useState(false);
  const [allPlotsOpen, setAllPlotsOpen] = useState(false);
  const [harvestModal, setHarvestModal] = useState<HarvestReport | null>(null);
  const [deedModalOpen, setDeedModalOpen] = useState(false);
  const [friendsModalOpen, setFriendsModalOpen] = useState(false);
  const [nurseryModalOpen, setNurseryModalOpen] = useState(false);
  const [lowDewModal, setLowDewModal] = useState(false);
  const [renameDraft, setRenameDraft] = useState(state.ginsengName);
  const [activeBubble, setActiveBubble] = useState<{ id: BlessingId; text: string; key: number } | null>(null);
  const [floatingEffect, setFloatingEffect] = useState<{ plotId: number; text: string; key: number } | null>(null);

  const selectedPlot = state.plots.find((p) => p.id === selectedPlotId) || state.plots[0];
  const { current: mainStage } = getMainStage(state.mainNutrientTotal);
  const canHatch = state.mainHatchProgress >= 100;
  const frontPlots = state.plots.slice(0, 3); // 1号、2号、3号 前景主打轮作田
  const readyPlot = state.plots.find((p) => p.unlocked && p.status === 'ready');
  const thirstyOrEventPlot = state.plots.find((p) => p.unlocked && p.status === 'growing' && p.activeEvent);
  const emptyPlot = state.plots.find((p) => p.unlocked && p.status === 'empty');
  const unhelpedFriends = state.friends.filter((f) => !f.helpedToday).length;

  const getPlotPlantStage = (plot: PlotState): 1 | 2 | 3 | 4 | 5 => {
    if (plot.status === 'ready') return plot.seedType === 'premium' && plot.careScore >= 95 ? 5 : 4;
    if (plot.progress >= 75) return 3;
    if (plot.progress >= 40) return 2;
    return 1;
  };

  // Speak & pop comic speech bubble for any animated IP character
  const tapCharacter = (charId: BlessingId) => {
    soundEngine.playTap();
    soundEngine.playClip(`char_${charId}` as VoiceClipId);
    const idKey = Date.now();
    setActiveBubble({ id: charId, text: CHAR_LINES[charId], key: idKey });
    window.setTimeout(() => {
      setActiveBubble((cur) => (cur?.key === idKey ? null : cur));
    }, 3800);
  };

  const triggerCare = (plotId: number, action?: Exclude<NaturalEventType, null>) => {
    const res = onCare(plotId, action);
    if (!res.ok) {
      if (res.needDew) {
        setPlotSheetOpen(false);
        setLowDewModal(true);
      } else {
        onNotify(res.msg, 'warn');
      }
      return;
    }
    onNotify(res.msg, 'success');
    const key = Date.now();
    setFloatingEffect({ plotId, text: `✨ ${res.actionLabel}完成`, key });
    if (res.helperId) {
      setActiveBubble({
        id: res.helperId,
        text: `${res.actionLabel}好啦！长白山自然农法真精神！`,
        key,
      });
      window.setTimeout(() => {
        setActiveBubble((cur) => (cur?.key === key ? null : cur));
      }, 2800);
    }
    window.setTimeout(() => {
      setFloatingEffect((cur) => (cur?.key === key ? null : cur));
    }, 1600);
  };

  const triggerHarvest = (plotId: number) => {
    const report = onHarvest(plotId);
    if (report) {
      setPlotSheetOpen(false);
      setAllPlotsOpen(false);
      setHarvestModal(report);
    }
  };

  const handlePlotTap = (plot: PlotState) => {
    soundEngine.playTap();
    setSelectedPlotId(plot.id);
    if (plot.unlocked && plot.status === 'ready') {
      triggerHarvest(plot.id);
      return;
    }
    setAllPlotsOpen(false);
    setPlotSheetOpen(true);
  };

  const triggerHatch = () => {
    const rep = onHatch();
    if (rep) onShowHatchModal(rep);
  };

  // 6-step overview flow matching 缘觉老师 reference mockup (晨课 → 播种 → 浇水 → 松土 → 除草 → 收获)
  const hasGrowing = state.plots.some((p) => p.unlocked && p.status !== 'empty');
  const hasHarvestedAny = state.plots.some((p) => p.harvestCount > 0);
  const doneMorning = state.stepsDone.morningLesson;
  const doneSow = hasGrowing || hasHarvestedAny;
  const doneWater = state.stepsDone.guardField;
  const doneSoil = state.meritLogs.some((m) => !m.time.includes('昨日') && !m.time.includes('日前') && m.text.includes('松土'));
  const doneWeed = state.meritLogs.some((m) => !m.time.includes('昨日') && !m.time.includes('日前') && (m.text.includes('除草') || m.text.includes('捉虫')));
  const doneHarvest = state.meritLogs.some((m) => !m.time.includes('昨日') && !m.time.includes('日前') && m.text.includes('丰收'));

  const sixSteps = [
    { num: 1, label: '晨课', done: doneMorning, onClick: () => onOpenCourse(MINI_LESSONS[1]) },
    {
      num: 2,
      label: '播种',
      done: doneSow,
      onClick: () => {
        setSelectedPlotId(emptyPlot ? emptyPlot.id : 3);
        setPlotSheetOpen(true);
      },
    },
    {
      num: 3,
      label: '浇水',
      done: doneWater,
      onClick: () => {
        setSelectedPlotId(thirstyOrEventPlot ? thirstyOrEventPlot.id : 1);
        setPlotSheetOpen(true);
      },
    },
    {
      num: 4,
      label: '松土',
      done: doneSoil,
      onClick: () => {
        setSelectedPlotId(1);
        setPlotSheetOpen(true);
      },
    },
    {
      num: 5,
      label: '除草',
      done: doneWeed,
      onClick: () => {
        setSelectedPlotId(1);
        setPlotSheetOpen(true);
      },
    },
    {
      num: 6,
      label: '收获',
      done: doneHarvest,
      onClick: () => {
        if (readyPlot) triggerHarvest(readyPlot.id);
        else setAllPlotsOpen(true);
      },
    },
  ];
  const firstPendingIdx = sixSteps.findIndex((s) => !s.done);
  const activeStepNum = firstPendingIdx >= 0 ? sixSteps[firstPendingIdx].num : 6;

  // Smart single giant vermilion CTA matching mockup
  const primaryGuide = (() => {
    if (!doneMorning) {
      return {
        title: getTimeGreeting(),
        sub: '听缘觉老师晨课，领 +20 善缘露。',
        cta: '听晨课，领善缘露',
        icon: <BookOpen className="h-5 w-5 shrink-0" />,
        action: () => onOpenCourse(MINI_LESSONS[1]), // direct launch 缘觉老师真人原声第1讲!
      };
    }
    if (readyPlot) {
      return {
        title: `${readyPlot.id}号田人参熟透啦！`,
        sub: '点下面收好参，涨福气和永久等级。',
        cta: `采收 ${readyPlot.id}号田好参`,
        icon: <Sparkles className="h-5 w-5 shrink-0" />,
        action: () => triggerHarvest(readyPlot.id),
      };
    }
    if (canHatch) {
      return {
        title: '五福养分攒满啦！',
        sub: '快来主参台孵化新的五福参灵吧！',
        cta: '点我孵化新五福',
        icon: <Sparkles className="h-5 w-5 shrink-0" />,
        action: triggerHatch,
      };
    }
    if (thirstyOrEventPlot && thirstyOrEventPlot.activeEvent) {
      const ev = NATURAL_EVENTS[thirstyOrEventPlot.activeEvent];
      return {
        title: `${thirstyOrEventPlot.id}号田${ev.label}啦`,
        sub: `用自然农法${ev.actionName}，养出上品好参。`,
        cta: `去给${thirstyOrEventPlot.id}号田${ev.actionName}`,
        icon: <Droplets className="h-5 w-5 shrink-0" />,
        action: () => {
          setSelectedPlotId(thirstyOrEventPlot.id);
          setPlotSheetOpen(true);
        },
      };
    }
    if (Object.values(state.stepsDone).every(Boolean) && !state.fullAttendanceClaimed) {
      return {
        title: '今日五步全勤达成！',
        sub: '快领 +25 善缘露、+20 福气全勤包！',
        cta: '开心领全勤福包',
        icon: <Sparkles className="h-5 w-5 shrink-0" />,
        action: onClaimFullAttendance,
      };
    }
    return {
      title: '参田打理得真精神！',
      sub: '去听下一节老师原声课或帮老友护田吧。',
      cta: '继续听缘觉老师讲课',
      icon: <BookOpen className="h-5 w-5 shrink-0" />,
      action: () => onNavigate('learn'),
    };
  })();

  const bubbleCharPos: Record<BlessingId, string> = {
    zhanglao: 'left-2 top-[27%]',
    shoupo: 'right-2 top-[24%]',
    fugui: 'left-2 top-[49%]',
    kangning: 'right-2 top-[45%]',
    xiaofu: 'left-1/2 -translate-x-1/2 top-[47%]',
  };

  const quickTopCls =
    state.textScale === 'giant'
      ? 'top-[122px]'
      : state.textScale === 'xlarge'
        ? 'top-[112px]'
        : 'top-[102px]';
  const storeTopCls =
    state.textScale === 'giant'
      ? 'top-[120px]'
      : state.textScale === 'xlarge'
        ? 'top-[110px]'
        : 'top-[100px]';
  const plaqueTopCls =
    state.textScale === 'giant'
      ? 'top-[158px]'
      : state.textScale === 'xlarge'
        ? 'top-[148px]'
        : 'top-[140px]';

  return (
    <div className="relative w-full min-h-[calc(100dvh-2px)] flex flex-col justify-between overflow-hidden select-none">
      {/* === 1. Full-Bleed Clean 2D Ink-Wash Changbai Courtyard Panorama === */}
      <img
        src="./assets/scene-courtyard-bg.webp"
        alt="长白山参生福田全景"
        draggable={false}
        className="pointer-events-none absolute inset-0 h-full w-full object-cover object-top"
      />

      {/* Soft top sky fade so the floating minimal header bar stays razor-sharp */}
      <div className="pointer-events-none absolute inset-x-0 top-0 h-32 bg-gradient-to-b from-[#FAF4E6]/92 via-[#FAF4E6]/45 to-transparent" />

      {/* Subtle drifting ink clouds in upper Changbai sky */}
      <div className="pointer-events-none absolute left-[12%] top-[12%] w-24 h-7 rounded-full bg-white/45 blur-md animate-cloud" />
      <div
        className="pointer-events-none absolute right-[18%] top-[15%] w-28 h-8 rounded-full bg-white/40 blur-md animate-cloud"
        style={{ animationDelay: '4s' }}
      />

      {/* === 2. Interactive Panoramic Stage (occupies top-to-mid viewport cleanly) === */}
      <div className="relative z-10 flex-1 min-h-[430px] pb-[4px]">
        {/* === Secondary Focus: Store Main Banyan Tree (ONLY visible when storeBound === true!) === */}
        {state.storeBound && (
          <button
            type="button"
            onClick={() => {
              soundEngine.playTap();
              onNavigate('store');
            }}
            aria-label={`进入${state.storeName}门店参田`}
            className={`absolute right-[2%] ${storeTopCls} z-20 flex flex-col items-center group active:scale-95 transition`}
          >
            <img
              src="./assets/store-tree.webp"
              alt="门店主参大榕树"
              draggable={false}
              className="w-[88px] h-auto object-contain animate-sway drop-shadow-md"
            />
            <span className="-mt-2 rounded-lg bg-[#FFF9EC]/96 border-2 border-[#2F5F3D] px-1.5 py-0.5 text-[0.6rem] font-extrabold text-[#1E462A] shadow-md whitespace-nowrap">
              🌳 {state.storeName.replace(/新村门店$/, '店').replace(/门店$/, '店')}
            </span>
          </button>
        )}

        {/* === Quick Side Pills: 全部6块参田 & 帮老友护田 (side-by-side so ZERO overlap!) === */}
        <div className={`absolute left-2 ${quickTopCls} z-20 flex flex-row items-center gap-1.5`}>
          <button
            type="button"
            onClick={() => {
              soundEngine.playTap();
              setAllPlotsOpen(true);
            }}
            className="flex items-center gap-1 rounded-full bg-[#FFF9EC]/95 border-2 border-[#B68332] px-2 py-0.5 text-[0.64rem] font-extrabold text-[#5C3A14] shadow-md active:scale-95 whitespace-nowrap"
          >
            <LayoutGrid className="h-3.5 w-3.5 text-[#A81F24] shrink-0" />
            <span>全部6块田</span>
          </button>

          <button
            type="button"
            onClick={() => {
              soundEngine.playTap();
              setFriendsModalOpen(true);
            }}
            className="relative flex items-center gap-1 rounded-full bg-[#EDF6EE]/96 border-2 border-[#2F5F3D]/80 px-2 py-0.5 text-[0.64rem] font-extrabold text-[#1F4A2B] shadow-md active:scale-95 whitespace-nowrap"
          >
            <HeartHandshake className="h-3.5 w-3.5 text-[#2F5F3D] shrink-0" />
            <span>帮老友</span>
            {unhelpedFriends > 0 && (
              <span className="flex h-4 min-w-4 items-center justify-center rounded-full bg-[#C62B30] px-1 text-[0.58rem] font-extrabold text-white">
                {unhelpedFriends}
              </span>
            )}
          </button>
        </div>

        {/* === Primary C-Position Focus: Permanent Main Ginseng Plaque === */}
        <button
          type="button"
          onClick={() => {
            soundEngine.playTap();
            if (canHatch) triggerHatch();
            else {
              setRenameDraft(state.ginsengName);
              setDeedModalOpen(true);
            }
          }}
          className={`absolute left-2 ${plaqueTopCls} z-[25] max-w-[162px] rounded-2xl parchment-glass px-2.5 py-1.5 text-left active:scale-95 transition`}
        >
          <div className="flex items-center gap-1 text-[0.68rem] font-extrabold text-[#1F1813] leading-tight whitespace-nowrap">
            <span>主参·{state.ginsengName}</span>
            <span className="rounded bg-[#2F5F3D] px-1 py-px text-[0.56rem] text-white">
              {mainStage.level}级
            </span>
          </div>
          <div className="mt-0.5 flex items-center justify-between text-[0.6rem] font-extrabold text-[#7D4B0E] whitespace-nowrap">
            <span>{canHatch ? '✨ 满啦点我孵!' : `养分 ${Math.min(100, state.mainHatchProgress)}/100`}</span>
          </div>
          <div className="mt-0.5 h-2 w-full overflow-hidden rounded-full bg-[#E6DAC2]">
            <div
              className="h-full rounded-full bg-gradient-to-r from-[#D8A143] to-[#C62B30] transition-all duration-500"
              style={{ width: `${Math.min(100, state.mainHatchProgress)}%` }}
            />
          </div>
        </button>

        {/* === Central Stone Platform Living Permanent Main Ginseng === */}
        <button
          type="button"
          onClick={() => {
            soundEngine.playTap();
            if (canHatch) triggerHatch();
            else {
              setRenameDraft(state.ginsengName);
              setDeedModalOpen(true);
            }
          }}
          aria-label={`主参田 ${state.ginsengName}，点击查看恒产地契或孵化五福`}
          className="absolute left-1/2 -translate-x-1/2 top-[38.5%] z-10 flex flex-col items-center active:scale-95 transition"
        >
          <div className="relative">
            {/* Soft golden sparkles around permanent main ginseng */}
            <span className="animate-sparkle pointer-events-none absolute -left-2 top-8 h-2 w-2 rounded-full bg-[#FBE28A] shadow-[0_0_8px_#FBE28A]" />
            <span
              className="animate-sparkle pointer-events-none absolute right-0 top-5 h-2.5 w-2.5 rounded-full bg-[#FFE8A3] shadow-[0_0_8px_#FFE8A3]"
              style={{ animationDelay: '1.1s' }}
            />
            <span
              className="animate-sparkle pointer-events-none absolute left-6 top-2 h-1.5 w-1.5 rounded-full bg-[#FFF2C2]"
              style={{ animationDelay: '2s' }}
            />
            <GinsengPlantSvg stage={mainStage.level as 1 | 2 | 3 | 4 | 5} isMain size={114} />
          </div>
        </button>

        {/* === Animated IP Character 1: 参长老 (beside central stone platform) === */}
        <button
          type="button"
          onClick={() => tapCharacter('zhanglao')}
          aria-label="点击和参长老对话"
          className="absolute left-[10%] top-[44%] z-20 flex flex-col items-center active:scale-95"
        >
          <img
            src="./assets/char-zhanglao.webp"
            alt="参长老"
            draggable={false}
            className="h-[96px] w-auto object-contain animate-elder drop-shadow-[0_6px_8px_rgba(30,20,10,0.28)]"
          />
          <span className="pointer-events-none -mt-2 h-2.5 w-12 rounded-full bg-[#3A2714]/22 blur-[2px]" />
        </button>

        {/* === Animated IP Character 2: 参寿婆 (on right elevated wooden deck, clear of store tree label!) === */}
        <button
          type="button"
          onClick={() => tapCharacter('shoupo')}
          aria-label="点击和参寿婆对话"
          className="absolute right-[6%] top-[42%] z-10 flex flex-col items-center active:scale-95"
        >
          <img
            src="./assets/char-shoupo.webp"
            alt="参寿婆"
            draggable={false}
            className="h-[80px] w-auto object-contain animate-shoupo drop-shadow-[0_5px_7px_rgba(30,20,10,0.26)]"
          />
          <span className="pointer-events-none -mt-2 h-2 w-10 rounded-full bg-[#3A2714]/20 blur-[2px]" />
        </button>

        {/* === Animated IP Character 3: 参富贵 (left courtyard strolling + shovel) === */}
        <button
          type="button"
          onClick={() => tapCharacter('fugui')}
          aria-label="点击和参富贵对话"
          className="absolute left-[1%] top-[58.5%] z-20 flex flex-col items-center active:scale-95"
        >
          <img
            src="./assets/char-fugui.webp"
            alt="参富贵"
            draggable={false}
            className="h-[82px] w-auto object-contain animate-fugui drop-shadow-[0_5px_7px_rgba(30,20,10,0.28)]"
          />
        </button>

        {/* === Animated IP Character 4: 参康宁 (right courtyard watering + animated droplets!) === */}
        <button
          type="button"
          onClick={() => tapCharacter('kangning')}
          aria-label="点击和参康宁对话"
          className="absolute right-[1%] top-[56.5%] z-20 flex flex-col items-center active:scale-95"
        >
          <div className="relative">
            <img
              src="./assets/char-kangning.webp"
              alt="参康宁"
              draggable={false}
              className="h-[84px] w-auto object-contain animate-kangning drop-shadow-[0_5px_7px_rgba(30,20,10,0.28)]"
            />
            {/* Gentle sparkling watering droplets floating toward foreground bed */}
            <span className="pointer-events-none animate-droplet absolute left-2 top-11 h-2 w-2 rounded-full bg-[#5BB7E5]/90" />
            <span
              className="pointer-events-none animate-droplet absolute left-4 top-13 h-1.5 w-1.5 rounded-full bg-[#92D8FA]/95"
              style={{ animationDelay: '0.65s' }}
            />
            <span
              className="pointer-events-none animate-droplet absolute left-1 top-14 h-1.5 w-1.5 rounded-full bg-[#5BB7E5]/85"
              style={{ animationDelay: '1.2s' }}
            />
          </div>
        </button>

        {/* === Animated IP Character 5: 参小福 (foreground cheerful hopping mascot) === */}
        <button
          type="button"
          onClick={() => tapCharacter('xiaofu')}
          aria-label="点击和参小福对话"
          className="absolute left-1/2 -translate-x-1/2 top-[57%] z-20 flex flex-col items-center active:scale-95"
        >
          <img
            src="./assets/char-xiaofu.webp"
            alt="参小福"
            draggable={false}
            className="h-[74px] w-auto object-contain animate-xiaofu drop-shadow-[0_5px_7px_rgba(30,20,10,0.28)]"
          />
        </button>

        {/* === Active Character Speech Bubble (big crisp ink font + voice replay) === */}
        {activeBubble && (
          <div
            key={activeBubble.key}
            className={`absolute z-30 max-w-[235px] animate-unfurl ${bubbleCharPos[activeBubble.id]}`}
          >
            <div className="rounded-2xl bg-[#FFFDF8] border-2 border-[#A81F24] px-3 py-2 shadow-xl">
              <div className="flex items-center gap-1.5 text-[0.72rem] font-extrabold text-[#A81F24]">
                <Volume2 className="h-3.5 w-3.5 shrink-0" />
                <span>{BLESSING_MAP[activeBubble.id].name}</span>
              </div>
              <p className="mt-0.5 text-[0.75rem] font-bold leading-snug text-[#1F1813]">
                {activeBubble.text}
              </p>
            </div>
          </div>
        )}

        {/* === Foreground 3 Prominent Personal Rotation Beds (1号 / 2号 / 3号 轮作参田) === */}
        <div className="absolute inset-x-2 bottom-[6px] z-20 grid grid-cols-3 gap-2">
          {frontPlots.map((plot) => {
            const evTag = plot.activeEvent ? EVENT_SHORT_TAG[plot.activeEvent] : null;
            const isFloating = floatingEffect?.plotId === plot.id;
            const bedVariant =
              plot.status === 'ready'
                ? 'wood-bed-ready animate-golden-pulse'
                : plot.status === 'empty'
                  ? 'wood-bed-empty'
                  : plot.activeEvent === 'water' || plot.activeEvent === 'shade'
                    ? 'wood-bed-dry'
                    : '';

            return (
              <button
                key={plot.id}
                type="button"
                onClick={() => handlePlotTap(plot)}
                className={`relative wood-bed ${bedVariant} rounded-2xl px-1 pt-2.5 pb-1.5 flex flex-col items-center justify-end min-h-[112px] active:scale-[0.96] transition`}
              >
                {isFloating && (
                  <span
                    key={floatingEffect.key}
                    className="pointer-events-none absolute left-1/2 -top-2 z-30 whitespace-nowrap rounded-full bg-[#2F5F3D] px-2.5 py-0.5 text-xs font-extrabold text-white shadow-lg animate-float-up"
                  >
                    {floatingEffect.text}
                  </span>
                )}

                {/* ONE unmistakable high-contrast status pill above the seedling */}
                <div className="absolute -top-3.5 left-1/2 -translate-x-1/2 z-20 whitespace-nowrap">
                  {plot.status === 'ready' ? (
                    <span className="rounded-full bg-[#C62B30] border border-[#FCE4B3] px-2 py-0.5 text-[0.62rem] font-extrabold text-white shadow">
                      ✨ 熟了点收
                    </span>
                  ) : plot.status === 'empty' ? (
                    <span className="rounded-full bg-[#FFF7E6] border border-[#B68332] px-2 py-0.5 text-[0.62rem] font-extrabold text-[#6E4412] shadow">
                      空地·播种
                    </span>
                  ) : evTag ? (
                    <span className={`rounded-full px-2 py-0.5 text-[0.62rem] font-extrabold shadow ${evTag.cls}`}>
                      {evTag.icon} {evTag.text}
                    </span>
                  ) : (
                    <span className="rounded-full bg-[#2F5F3D] px-2 py-0.5 text-[0.62rem] font-extrabold text-white shadow">
                      长势好
                    </span>
                  )}
                </div>

                {/* State-Specific Hand-Painted Ink Ginseng */}
                <div className="flex-1 flex items-center justify-center">
                  {plot.status === 'empty' ? (
                    <div className="flex flex-col items-center justify-center text-[#FFF3D8]">
                      <Sprout className="h-8 w-8 text-[#E8D5A8]" />
                      <span className="text-[0.62rem] font-extrabold mt-0.5 whitespace-nowrap">点我播种</span>
                    </div>
                  ) : (
                    <GinsengPlantSvg
                      stage={getPlotPlantStage(plot)}
                      event={plot.activeEvent}
                      isPremium={plot.seedType === 'premium'}
                      size={74}
                    />
                  )}
                </div>

                {/* Crisp plot number strip */}
                <div className="w-full rounded-lg bg-black/42 py-0.5 text-center text-[0.62rem] font-extrabold text-[#FFF9EE] whitespace-nowrap">
                  {plot.id}号{plot.status === 'growing' ? `·${plot.dayCurrent}/7天` : '田'}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* === 3. Bottom Floating Parchment Action Card (matches 缘觉老师 ref mockup + BIGGER text!) === */}
      <div className="relative z-20 px-2.5 pt-1 pb-[78px]">
        <div className="parchment-glass rounded-3xl px-3 py-2.5 space-y-2">
          {/* Greeting Row with 参小福 Avatar */}
          <div className="flex items-center gap-2.5">
            <img
              src="./assets/avatar-xiaofu.webp"
              alt="参小福"
              onClick={() => tapCharacter('xiaofu')}
              className="h-12 w-12 rounded-full border-2 border-[#C89238] bg-[#FFF8EB] object-cover shrink-0 shadow cursor-pointer active:scale-95"
            />
            <div className="min-w-0 flex-1">
              <div className="text-base font-extrabold text-[#1F1813] leading-tight">
                {primaryGuide.title}
              </div>
              <div className="mt-0.5 text-xs font-bold text-[#5C442C] leading-snug">
                {primaryGuide.sub}
              </div>
            </div>
          </div>

          {/* 6-Step Horizontal Flow Strip (晨课 → 播种 → 浇水 → 松土 → 除草 → 收获) */}
          <div className="relative flex items-start justify-between px-0.5 pt-0.5">
            {/* Connecting track line */}
            <div className="pointer-events-none absolute left-4 right-4 top-[13px] h-[2px] bg-[#D6C3A1]" />
            {sixSteps.map((step) => {
              const isCurrent = step.num === activeStepNum && !step.done;
              return (
                <button
                  key={step.num}
                  type="button"
                  onClick={() => {
                    soundEngine.playTap();
                    step.onClick();
                  }}
                  className="relative z-10 flex flex-col items-center gap-1 min-w-0 flex-1 active:scale-95"
                >
                  <span
                    className={`flex h-6 w-6 items-center justify-center rounded-full text-[0.7rem] font-extrabold border transition ${
                      step.done
                        ? 'bg-[#2F5F3D] border-[#2F5F3D] text-white'
                        : isCurrent
                          ? 'bg-[#C62B30] border-[#A81F24] text-white ring-3 ring-[#C62B30]/25'
                          : 'bg-[#FFFDF8] border-[#C8B08A] text-[#5C4529]'
                    }`}
                  >
                    {step.done ? <Check className="h-3.5 w-3.5 stroke-[3]" /> : step.num}
                  </span>
                  <span
                    className={`text-[0.68rem] font-extrabold whitespace-nowrap leading-none ${
                      isCurrent ? 'text-[#A81F24]' : step.done ? 'text-[#224B2D]' : 'text-[#4A3B2E]'
                    }`}
                  >
                    {step.label}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Single Giant Vermilion CTA Button */}
          <button
            type="button"
            onClick={() => {
              soundEngine.playTap();
              primaryGuide.action();
            }}
            className="cinnabar-btn w-full rounded-2xl py-3 text-base font-extrabold tracking-wide flex items-center justify-center gap-2 active:scale-[0.98]"
          >
            {primaryGuide.icon}
            <span>{primaryGuide.cta}</span>
          </button>
        </div>
      </div>

      {/* ============================================================ */}
      {/* === Secondary Interactive Drawers & Modals (Zero Clutter) === */}
      {/* ============================================================ */}

      {/* 1. Single Plot Action Drawer (农事互动抽屉) */}
      {plotSheetOpen && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-[#1F1813]/68 backdrop-blur-xs"
          onClick={(e) => {
            if (e.target === e.currentTarget) setPlotSheetOpen(false);
          }}
        >
          <div className="animate-sheet-up w-full max-w-[460px] max-h-[85dvh] overflow-y-auto rounded-t-3xl scroll-card border-t-4 border-[#C89238] p-4 space-y-3.5">
            <div className="flex items-center justify-between gap-2">
              <div>
                <h3 className="font-serif-cn text-xl font-extrabold text-[#1F1813]">
                  {selectedPlot.id}号轮作参田
                </h3>
                <div className="text-xs font-extrabold text-[#2F5F3D]">
                  自然农法 · 无化肥无农药 ·{' '}
                  {selectedPlot.status === 'empty'
                    ? '空地待播'
                    : selectedPlot.status === 'ready'
                      ? '已成熟可收'
                      : `第 ${selectedPlot.dayCurrent}/7 天 · 维护度 ${selectedPlot.careScore}%`}
                </div>
              </div>
              <button
                type="button"
                onClick={() => setPlotSheetOpen(false)}
                className="rounded-full bg-[#EFE7D6] p-2 active:scale-95"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Plot status closeup with our NEW ink-wash ginseng status artwork */}
            <div className="rounded-2xl bg-[#FAF2E0] border-2 border-[#D4A653]/70 p-3 flex items-center gap-3">
              <div className="shrink-0 rounded-2xl bg-white/90 p-1.5 border border-[#DEC9A2]">
                {selectedPlot.status === 'empty' ? (
                  <div className="h-[92px] w-[92px] flex items-center justify-center rounded-xl bg-gradient-to-b from-[#9A7752] to-[#6E4D2D] text-white text-sm font-extrabold">
                    空地
                  </div>
                ) : (
                  <GinsengPlantSvg
                    stage={getPlotPlantStage(selectedPlot)}
                    event={selectedPlot.activeEvent}
                    isPremium={selectedPlot.seedType === 'premium'}
                    size={92}
                  />
                )}
              </div>
              <div className="min-w-0 flex-1 space-y-1">
                <div className="text-base font-extrabold text-[#A81F24]">
                  {selectedPlot.status === 'empty'
                    ? '快撒下一粒长白山参籽吧！'
                    : selectedPlot.status === 'ready'
                      ? '红果满枝，可以采收啦！'
                      : selectedPlot.activeEvent
                        ? `状态：${NATURAL_EVENTS[selectedPlot.activeEvent].label}`
                        : '长势水灵，继续保持！'}
                </div>
                <div className="text-xs font-bold text-[#4A3B2E] leading-relaxed">
                  {selectedPlot.status === 'growing' && selectedPlot.activeEvent
                    ? `点下面「${NATURAL_EVENTS[selectedPlot.activeEvent].actionName}」，帮它长得更茁壮。`
                    : '收成后福气可免费兑热参茶，养分永久喂养主参！'}
                </div>
              </div>
            </div>

            {!selectedPlot.unlocked ? (
              <button
                type="button"
                onClick={() => {
                  const res = onInvite();
                  onNotify(res.msg, 'success');
                }}
                className="cinnabar-btn w-full rounded-2xl py-3.5 text-base font-extrabold flex items-center justify-center gap-2 active:scale-95"
              >
                <Users className="h-5 w-5" />
                邀亲友开荒（解锁{selectedPlot.id}号田）
              </button>
            ) : selectedPlot.status === 'ready' ? (
              <button
                type="button"
                onClick={() => triggerHarvest(selectedPlot.id)}
                className="gold-btn animate-golden-pulse w-full rounded-2xl py-3.5 text-lg font-extrabold flex items-center justify-center gap-2 active:scale-95"
              >
                <img src="./assets/prop-basket.webp" alt="" className="h-8 w-8 object-contain" />
                采收这株好参！
              </button>
            ) : selectedPlot.status === 'empty' ? (
              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => {
                    const r = onSow(selectedPlot.id, 'normal');
                    onNotify(r.msg, r.ok ? 'success' : 'warn');
                  }}
                  className="pine-btn rounded-2xl py-3 px-2 flex flex-col items-center gap-1 active:scale-95"
                >
                  <img src="./assets/prop-seed.webp" alt="" className="h-10 w-10 object-contain" />
                  <span className="text-base font-extrabold">播普通籽</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    if (state.premiumSeedsReady <= 0) {
                      setPlotSheetOpen(false);
                      setNurseryModalOpen(true);
                      return;
                    }
                    const r = onSow(selectedPlot.id, 'premium');
                    onNotify(r.msg, r.ok ? 'success' : 'warn');
                  }}
                  className="gold-btn rounded-2xl py-3 px-2 flex flex-col items-center gap-1 active:scale-95"
                >
                  <img src="./assets/prop-seed.webp" alt="" className="h-10 w-10 object-contain" />
                  <span className="text-base font-extrabold">高级籽({state.premiumSeedsReady})</span>
                </button>
              </div>
            ) : (
              <div className="space-y-2.5">
                {selectedPlot.activeEvent && (
                  <button
                    type="button"
                    onClick={() => triggerCare(selectedPlot.id, selectedPlot.activeEvent!)}
                    className="cinnabar-btn w-full rounded-2xl py-3 px-3.5 flex items-center justify-between gap-2 active:scale-95"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <img
                        src={NATURAL_EVENTS[selectedPlot.activeEvent].propImg}
                        alt=""
                        className="h-10 w-10 rounded-xl bg-white p-1 object-contain shrink-0"
                      />
                      <span className="text-base font-extrabold truncate">
                        立刻{NATURAL_EVENTS[selectedPlot.activeEvent].actionName}
                      </span>
                    </div>
                    <span className="rounded-xl bg-black/22 px-2.5 py-1 text-xs font-extrabold whitespace-nowrap shrink-0">
                      {state.familyUnlocked && !state.familyMembers[0].guardedToday
                        ? '首护免费'
                        : `-${NATURAL_EVENTS[selectedPlot.activeEvent].costDew}露`}
                    </span>
                  </button>
                )}

                <div className="grid grid-cols-3 gap-2">
                  {[
                    { key: 'water' as const, label: '浇水', img: './assets/prop-watering.webp' },
                    { key: 'shade' as const, label: '遮阳', img: './assets/prop-tea.webp' },
                    { key: 'soil' as const, label: '松土', img: './assets/prop-shovel.webp' },
                    { key: 'weed' as const, label: '除草', img: './assets/prop-weeding.webp' },
                    { key: 'bug' as const, label: '捉虫', img: './assets/prop-bugnet.webp' },
                    { key: 'beast' as const, label: '驱兽', img: './assets/prop-bell.webp' },
                  ].map((tool) => (
                    <button
                      key={tool.key}
                      type="button"
                      onClick={() => triggerCare(selectedPlot.id, tool.key)}
                      className="rounded-2xl bg-white border-2 border-[#D4B47C] py-2 px-1 flex flex-col items-center gap-0.5 active:scale-95"
                    >
                      <img src={tool.img} alt={tool.label} className="h-8 w-8 object-contain" />
                      <span className="text-xs font-extrabold text-[#1F1813]">{tool.label}</span>
                    </button>
                  ))}
                </div>

                {state.springRainCoupons > 0 && (
                  <button
                    type="button"
                    onClick={() => {
                      const r = onSpringRain(selectedPlot.id);
                      onNotify(r.msg, r.ok ? 'success' : 'warn');
                    }}
                    className="w-full rounded-2xl bg-[#E7F1E8] border-2 border-[#2F5F3D]/55 py-2.5 text-sm font-extrabold text-[#224B2D] flex items-center justify-center gap-1.5 active:scale-95"
                  >
                    <Droplets className="h-4 w-4" />
                    用春雨券催熟（剩 {state.springRainCoupons} 张）
                  </button>
                )}
              </div>
            )}
          </div>
        </div>
      )}

      {/* 2. All 6 Plots Overview + Ginseng Status Visual Legend Drawer */}
      {allPlotsOpen && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-[#1F1813]/72 backdrop-blur-xs"
          onClick={(e) => {
            if (e.target === e.currentTarget) setAllPlotsOpen(false);
          }}
        >
          <div className="animate-sheet-up w-full max-w-[460px] max-h-[88dvh] overflow-y-auto rounded-t-3xl scroll-card border-t-4 border-[#C89238] p-4 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-serif-cn text-xl font-extrabold text-[#1F1813]">🌱 全部 6 块轮作参田</h3>
              <button
                type="button"
                onClick={() => setAllPlotsOpen(false)}
                className="rounded-full bg-[#EFE7D6] p-2"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              {state.plots.map((plot) => {
                if (!plot.unlocked) {
                  return (
                    <button
                      key={plot.id}
                      type="button"
                      onClick={() => handlePlotTap(plot)}
                      className="rounded-2xl border-2 border-dashed border-[#C8B28E] bg-[#F5EFE3] p-3 min-h-[138px] flex flex-col items-center justify-center gap-1.5 active:scale-95"
                    >
                      <Lock className="h-6 w-6 text-[#8C7050]" />
                      <div className="text-base font-extrabold text-[#4A3B2E]">{plot.id}号新田</div>
                      <span className="rounded-full bg-[#A81F24]/12 px-2.5 py-0.5 text-xs font-extrabold text-[#A81F24]">
                        邀友解锁
                      </span>
                    </button>
                  );
                }
                const ev = plot.activeEvent ? NATURAL_EVENTS[plot.activeEvent] : null;
                return (
                  <button
                    key={plot.id}
                    type="button"
                    onClick={() => handlePlotTap(plot)}
                    className={`rounded-2xl border-2 p-2.5 flex flex-col items-center justify-between min-h-[138px] active:scale-[0.97] ${
                      plot.status === 'ready'
                        ? 'border-[#D59F43] bg-[#FFF8E3]'
                        : 'border-[#D4B47C] bg-white'
                    }`}
                  >
                    <span className="rounded-full bg-[#FAF2E0] px-2 py-0.5 text-xs font-extrabold text-[#7D4B0E]">
                      {plot.status === 'ready'
                        ? '✨ 熟了点收'
                        : plot.status === 'empty'
                          ? '空地·播种'
                          : ev
                            ? `${ev.badgeEmoji} ${ev.actionName.slice(-2)}`
                            : '长势好'}
                    </span>
                    {plot.status === 'empty' ? (
                      <div className="my-2 flex h-16 w-full items-center justify-center rounded-xl bg-gradient-to-b from-[#9A7752] to-[#745435] text-xs font-extrabold text-white">
                        点我播种
                      </div>
                    ) : (
                      <GinsengPlantSvg
                        stage={getPlotPlantStage(plot)}
                        event={plot.activeEvent}
                        isPremium={plot.seedType === 'premium'}
                        size={86}
                      />
                    )}
                    <div className="text-xs font-extrabold text-[#3E3024]">
                      {plot.id}号田 ·{' '}
                      {plot.status === 'empty'
                        ? '待种'
                        : plot.status === 'ready'
                          ? '可采收'
                          : `${plot.dayCurrent}/7天`}
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Quick actions: 高级籽催芽 */}
            <button
              type="button"
              onClick={() => {
                setAllPlotsOpen(false);
                setNurseryModalOpen(true);
              }}
              className="w-full rounded-2xl bg-[#FFF6E5] border-2 border-[#D4A653] py-2.5 px-3 flex items-center justify-between text-sm font-extrabold text-[#7D4B0E]"
            >
              <span className="flex items-center gap-1.5">
                <Sprout className="h-4 w-4 text-[#A81F24]" />
                高级参籽催芽台（待催芽 {state.premiumSeedsRaw} 粒）
              </span>
              <span>去催芽 →</span>
            </button>

            {/* Visual Guide Strip showcasing ALL 5 new ink-wash ginseng status illustrations */}
            <div className="rounded-2xl bg-[#F9F3E5] border border-[#DEC9A2] p-3 space-y-2">
              <div className="text-xs font-extrabold text-[#5C3F19]">参苗状态一眼看懂（纯自然农法）</div>
              <div className="grid grid-cols-5 gap-1.5 text-center">
                {GINSENG_STATE_GALLERY.map((item) => (
                  <div key={item.key} className="rounded-xl bg-white border border-[#E5D7BC] p-1">
                    <img src={item.img} alt={item.label} className="mx-auto h-11 w-11 object-contain" />
                    <div className="mt-0.5 text-[0.58rem] font-extrabold text-[#3E3024] leading-tight">
                      {item.action}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 3. Harvest Celebration Modal */}
      {harvestModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#1F1813]/72 p-4 backdrop-blur-xs">
          <div className="animate-unfurl w-full max-w-[390px] rounded-3xl scroll-card overflow-hidden border-2 border-[#D59F43] text-center">
            <div className="bg-gradient-to-r from-[#A81F24] to-[#C62B30] py-3.5 px-4 text-white">
              <div className="text-sm font-bold text-[#FBE0A8]">🎉 丰收喜报！</div>
              <h3 className="mt-0.5 font-serif-cn text-2xl font-extrabold">
                {harvestModal.grade.tier}品 · {harvestModal.grade.name}
              </h3>
            </div>
            <div className="p-4 space-y-3.5">
              <div className="flex justify-center">
                <GinsengPlantSvg
                  stage={harvestModal.grade.tier === '仙' ? 5 : 4}
                  isPremium={harvestModal.isPremium}
                  size={132}
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="rounded-2xl bg-[#FFF6E5] border-2 border-[#D4A653] p-2.5">
                  <div className="text-sm font-bold text-[#7D4B0E]">得福气值</div>
                  <div className="text-2xl font-extrabold text-[#A81F24]">+{harvestModal.fuqiGained}</div>
                </div>
                <div className="rounded-2xl bg-[#EBF4EC] border-2 border-[#2F5F3D]/50 p-2.5">
                  <div className="text-sm font-bold text-[#224B2D]">涨主参养分</div>
                  <div className="text-2xl font-extrabold text-[#2F5F3D]">+{harvestModal.nutrientGained}</div>
                </div>
              </div>

              <button
                type="button"
                onClick={() => {
                  soundEngine.playTap();
                  setHarvestModal(null);
                  if (state.mainHatchProgress >= 100) {
                    const rep = onHatch();
                    if (rep) onShowHatchModal(rep);
                  }
                }}
                className="cinnabar-btn w-full rounded-2xl py-3.5 text-lg font-extrabold active:scale-95"
              >
                {state.mainHatchProgress >= 100 ? '✨ 收下并孵新五福！' : '开心收下'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 4. Permanent Main Ginseng Deed Modal */}
      {deedModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#1F1813]/72 p-4 backdrop-blur-xs"
          onClick={(e) => {
            if (e.target === e.currentTarget) setDeedModalOpen(false);
          }}
        >
          <div className="animate-unfurl w-full max-w-[400px] max-h-[88dvh] overflow-y-auto rounded-3xl scroll-card border-2 border-[#B68332] p-4 space-y-3.5">
            <div className="flex items-center justify-between">
              <h3 className="font-serif-cn text-xl font-extrabold text-[#A81F24] flex items-center gap-1.5">
                <ScrollText className="h-5 w-5" />
                永久恒产地契
              </h3>
              <button type="button" onClick={() => setDeedModalOpen(false)} className="rounded-full p-2 bg-[#EFE7D6]">
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="rounded-2xl bg-[#FFF8EB] border-2 border-[#D4A653]/60 p-3.5 space-y-1.5 text-base font-bold">
              <div>主参名字：<span className="text-[#A81F24]">{state.ginsengName}</span></div>
              <div>当前等级：<span className="text-[#2F5F3D]">{mainStage.level}级 · {mainStage.name}</span></div>
              <div>守护天数：<span>{state.guardDays} 天</span></div>
              {state.storeBound && <div>归属门店：<span>{state.storeName}</span></div>}
              {state.unlockedDecors.length > 0 && (
                <div className="pt-1 flex items-center gap-1.5 text-sm">
                  庭院装扮：
                  {COURTYARD_DECORS.filter((d) => state.unlockedDecors.includes(d.id)).map((d) => (
                    <span key={d.id} title={d.name}>{d.emoji}{d.name}</span>
                  ))}
                </div>
              )}
            </div>

            <div className="rounded-2xl bg-[#EBF4EC] p-2.5 text-center text-sm font-extrabold text-[#224B2D]">
              永不荒置 · 等级永不降 · 功德永留痕
            </div>

            <div>
              <div className="text-sm font-extrabold mb-2">换个主参名字：</div>
              <div className="flex flex-wrap gap-1.5 mb-2">
                {PRESET_GINSENG_NAMES.slice(0, 4).map((p) => (
                  <button
                    key={p}
                    type="button"
                    onClick={() => setRenameDraft(p)}
                    className={`rounded-full px-3 py-1 text-sm font-bold border-2 ${
                      renameDraft === p ? 'bg-[#A81F24] text-white border-[#A81F24]' : 'bg-white text-[#3E3024] border-[#D4B47C]'
                    }`}
                  >
                    {p}
                  </button>
                ))}
              </div>
              <div className="flex gap-2">
                <input
                  type="text"
                  maxLength={8}
                  value={renameDraft}
                  onChange={(e) => setRenameDraft(e.target.value)}
                  className="flex-1 min-w-0 rounded-xl border-2 border-[#C89D53] bg-white px-3 py-2 text-base font-bold"
                />
                <button
                  type="button"
                  onClick={() => {
                    onRename(renameDraft);
                    onNotify(`已改名为「${renameDraft}」`, 'success');
                  }}
                  className="pine-btn rounded-xl px-4 py-2 text-sm font-extrabold shrink-0"
                >
                  保存
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 5. Mutual Help Friends Modal */}
      {friendsModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#1F1813]/72 p-4 backdrop-blur-xs"
          onClick={(e) => {
            if (e.target === e.currentTarget) setFriendsModalOpen(false);
          }}
        >
          <div className="animate-unfurl w-full max-w-[400px] rounded-3xl scroll-card border-2 border-[#2F5F3D] p-4 space-y-3.5">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <img src="./assets/avatar-shoupo.webp" alt="参寿婆" className="h-11 w-11 rounded-full border-2 border-[#2F5F3D]" />
                <div>
                  <h3 className="font-serif-cn text-xl font-extrabold text-[#1F1813]">帮老友护田</h3>
                  <div className="text-xs font-bold text-[#2F5F3D]">绝不偷菜，双方都长福气</div>
                </div>
              </div>
              <button type="button" onClick={() => setFriendsModalOpen(false)} className="rounded-full p-2 bg-[#EFE7D6]">
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="space-y-2.5">
              {state.friends.map((friend) => (
                <div key={friend.id} className="rounded-2xl bg-white border-2 border-[#DEC9A2] p-3 flex items-center justify-between gap-2">
                  <div className="min-w-0">
                    <div className="text-base font-extrabold text-[#1F1813] truncate">{friend.name}</div>
                    <div className="text-xs font-bold text-[#7D4B0E]">
                      {NATURAL_EVENTS[friend.needEvent].badgeEmoji} 需要{NATURAL_EVENTS[friend.needEvent].actionName.slice(-2)}
                    </div>
                  </div>
                  <button
                    type="button"
                    disabled={friend.helpedToday}
                    onClick={() => {
                      const r = onHelpFriend(friend.id);
                      onNotify(r.msg, r.ok ? 'success' : 'info');
                    }}
                    className={`shrink-0 rounded-xl px-3.5 py-2.5 text-sm font-extrabold active:scale-95 ${
                      friend.helpedToday ? 'bg-[#EAE3D5] text-[#8C7B68]' : 'pine-btn'
                    }`}
                  >
                    {friend.helpedToday ? '✓ 已帮' : '帮TA +6露'}
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* 6. Premium Seed Nursery Modal */}
      {nurseryModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#1F1813]/72 p-4 backdrop-blur-xs"
          onClick={(e) => {
            if (e.target === e.currentTarget) setNurseryModalOpen(false);
          }}
        >
          <div className="animate-unfurl w-full max-w-[380px] rounded-3xl scroll-card border-2 border-[#C89238] p-4 space-y-3.5 text-center">
            <div className="flex items-center justify-between">
              <h3 className="font-serif-cn text-xl font-extrabold text-[#1F1813]">🌱 高级参籽催芽</h3>
              <button type="button" onClick={() => setNurseryModalOpen(false)} className="rounded-full p-2 bg-[#EFE7D6]">
                <X className="h-5 w-5" />
              </button>
            </div>
            <img src="./assets/prop-seed.webp" alt="" className="h-18 mx-auto object-contain" />
            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-2xl bg-[#FFF6E5] border-2 border-[#D4A653] p-2.5">
                <div className="text-sm font-bold text-[#7D4B0E]">待催芽</div>
                <div className="text-2xl font-extrabold text-[#A81F24]">{state.premiumSeedsRaw} 粒</div>
              </div>
              <div className="rounded-2xl bg-[#EBF4EC] border-2 border-[#2F5F3D]/50 p-2.5">
                <div className="text-sm font-bold text-[#224B2D]">可直接播</div>
                <div className="text-2xl font-extrabold text-[#2F5F3D]">{state.premiumSeedsReady} 粒</div>
              </div>
            </div>
            <button
              type="button"
              disabled={state.premiumSeedsRaw <= 0}
              onClick={() => {
                const r = onGerminate();
                onNotify(r.msg, r.ok ? 'success' : 'warn');
              }}
              className={`w-full rounded-2xl py-3.5 text-base font-extrabold ${
                state.premiumSeedsRaw > 0 ? 'gold-btn active:scale-95' : 'bg-[#E6DEC9] text-[#7D6C5A]'
              }`}
            >
              {state.premiumSeedsRaw > 0 ? '💧 花 10 露 · 催芽 1 粒' : '暂无待催芽高级籽'}
            </button>
          </div>
        </div>
      )}

      {/* 7. Low Dew Modal */}
      {lowDewModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#1F1813]/72 p-4 backdrop-blur-xs"
          onClick={(e) => {
            if (e.target === e.currentTarget) setLowDewModal(false);
          }}
        >
          <div className="animate-unfurl w-full max-w-[380px] rounded-3xl scroll-card border-2 border-[#A81F24] p-5 text-center space-y-3.5">
            <img src="./assets/avatar-zhanglao.webp" alt="参长老" className="h-22 w-22 mx-auto rounded-full border-2 border-[#A81F24]" />
            <h3 className="font-serif-cn text-xl font-extrabold text-[#A81F24]">善缘露不够啦</h3>
            <p className="text-base font-bold text-[#3E3024]">听一节老师原声课，或帮老友护田就能领！</p>
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => {
                  setLowDewModal(false);
                  setFriendsModalOpen(true);
                }}
                className="pine-btn rounded-2xl py-3 text-base font-extrabold"
              >
                帮老友领露
              </button>
              <button
                type="button"
                onClick={() => {
                  setLowDewModal(false);
                  onOpenCourse(MINI_LESSONS[1]);
                }}
                className="cinnabar-btn rounded-2xl py-3 text-base font-extrabold"
              >
                去听课领露
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
