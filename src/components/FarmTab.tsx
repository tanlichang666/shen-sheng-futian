import React, { useState } from 'react';
import {
  BLESSING_MAP,
  COURTYARD_DECORS,
  NATURAL_EVENTS,
  PRESET_GINSENG_NAMES,
  SOIL_TIERS,
  type BlessingId,
  type NaturalEventType,
} from '../data/gameData';
import {
  getMainStage,
  type GameState,
  type HarvestReport,
  type HatchReport,
  type PlotState,
} from '../store/useGameState';
import { GinsengPlantSvg } from './GinsengPlantSvg';
import {
  CheckCircle2,
  ClipboardList,
  Droplets,
  Flame,
  Gift,
  HeartHandshake,
  Lock,
  ScrollText,
  Sparkles,
  Sprout,
  Users,
  X,
} from 'lucide-react';
import { soundEngine } from '../utils/audio';

interface FarmTabProps {
  state: GameState;
  onNavigate: (tab: 'farm' | 'store' | 'blessings' | 'learn' | 'mine') => void;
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
  onClaimOrder: (id: string, dew: number, contrib: number, label: string) => void;
  onClaimFullAttendance: () => void;
  onRename: (name: string) => void;
  onNotify: (msg: string, type?: 'info' | 'success' | 'warn') => void;
  onShowHatchModal: (report: HatchReport) => void;
}

export const FarmTab: React.FC<FarmTabProps> = ({
  state,
  onNavigate,
  onSow,
  onCare,
  onSpringRain,
  onHarvest,
  onHatch,
  onGerminate,
  onInvite,
  onHelpFriend,
  onClaimOrder,
  onClaimFullAttendance,
  onRename,
  onNotify,
  onShowHatchModal,
}) => {
  const [selectedPlotId, setSelectedPlotId] = useState<number>(1);
  const [harvestModal, setHarvestModal] = useState<HarvestReport | null>(null);
  const [deedModalOpen, setDeedModalOpen] = useState(false);
  const [friendsModalOpen, setFriendsModalOpen] = useState(false);
  const [ordersModalOpen, setOrdersModalOpen] = useState(false);
  const [nurseryModalOpen, setNurseryModalOpen] = useState(false);
  const [lowDewModal, setLowDewModal] = useState(false);
  const [renameDraft, setRenameDraft] = useState(state.ginsengName);
  const [activeHelper, setActiveHelper] = useState<{ id: BlessingId; label: string; plotId: number } | null>(null);
  const [floatingEffect, setFloatingEffect] = useState<{ plotId: number; text: string; key: number } | null>(null);

  const selectedPlot = state.plots.find((p) => p.id === selectedPlotId) || state.plots[0];
  const { current: mainStage, next: nextMainStage } = getMainStage(state.mainNutrientTotal);
  const canHatch = state.mainHatchProgress >= 100;

  // Daily 5-step practice summary
  const stepEntries = [
    { key: 'morningLesson', label: '晨课', done: state.stepsDone.morningLesson, action: () => onNavigate('learn'), cta: '去听一课领善缘露' },
    { key: 'guardField', label: '护田', done: state.stepsDone.guardField, action: () => setSelectedPlotId(1), cta: '点下方浇水护田' },
    { key: 'dailyQuiz', label: '问答', done: state.stepsDone.dailyQuiz, action: () => onNavigate('learn'), cta: '答一题大字问答' },
    { key: 'mutualHelp', label: '互助', done: state.stepsDone.mutualHelp, action: () => setFriendsModalOpen(true), cta: '帮老友护块田' },
    { key: 'eveningSign', label: '晚签', done: state.stepsDone.eveningSign, action: () => onNavigate('learn'), cta: '写今日善行一句' },
  ];
  const doneCount = stepEntries.filter((s) => s.done).length;
  const nextStep = stepEntries.find((s) => !s.done);

  const triggerCare = (plotId: number, action?: Exclude<NaturalEventType, null>) => {
    const res = onCare(plotId, action);
    if (!res.ok) {
      if (res.needDew) setLowDewModal(true);
      else onNotify(res.msg, 'warn');
      return;
    }
    onNotify(res.msg, 'success');
    if (res.helperId) {
      setActiveHelper({ id: res.helperId, label: res.actionLabel || '自然护田', plotId });
      setFloatingEffect({ plotId, text: `✨ ${res.actionLabel} +维护度`, key: Date.now() });
      setTimeout(() => setActiveHelper((cur) => (cur?.plotId === plotId ? null : cur)), 2100);
    }
  };

  const triggerHarvest = (plotId: number) => {
    const report = onHarvest(plotId);
    if (report) {
      setHarvestModal(report);
    }
  };

  const handlePlotClick = (plot: PlotState) => {
    soundEngine.playTap();
    setSelectedPlotId(plot.id);
    if (plot.unlocked && plot.status === 'ready') {
      triggerHarvest(plot.id);
    }
  };

  const triggerHatch = () => {
    const rep = onHatch();
    if (rep) onShowHatchModal(rep);
  };

  const getPlotPlantStage = (plot: PlotState): 1 | 2 | 3 | 4 | 5 => {
    if (plot.status === 'ready') return plot.seedType === 'premium' && plot.careScore >= 95 ? 5 : 4;
    if (plot.progress >= 75) return 3;
    if (plot.progress >= 40) return 2;
    return 1;
  };

  const unhelpedFriends = state.friends.filter((f) => !f.helpedToday).length;
  const activeOrders = [
    {
      id: 'ord-spirit',
      tag: '参灵订单 · 参康宁派发',
      title: '完成 1 次自然农法护田（浇水/松土/除草均可）',
      ready: state.stepsDone.guardField,
      dew: 12,
      contrib: 0,
      rewardText: '+12 善缘露 · 提升五福好感',
    },
    {
      id: 'ord-store',
      tag: '门店订单 · 祈福新村店',
      title: '帮 1 位同店老友护田，传递福田善缘',
      ready: state.stepsDone.mutualHelp,
      dew: 15,
      contrib: 15,
      rewardText: '+15 善缘露 +15 贡献值',
    },
    {
      id: 'ord-family',
      tag: '家庭订单 · 全家共修',
      title: '听完 1 节因果微课并和家人分享一句心得',
      ready: state.stepsDone.morningLesson,
      dew: 15,
      contrib: 10,
      rewardText: '+15 善缘露 +10 贡献值',
    },
  ];
  const claimableOrdersCount = activeOrders.filter((o) => o.ready && !state.ordersClaimed.includes(o.id)).length;

  return (
    <div className="space-y-3.5 pb-4">
      {/* 1. 每日修行五步曲 · 一屏一步引导条 */}
      <section className="scroll-card rounded-2xl p-3">
        <div className="flex items-center justify-between gap-2 flex-wrap">
          <div className="flex items-center gap-1.5 shrink-0">
            <span className="seal-stamp inline-flex h-6 px-2 items-center justify-center rounded text-xs font-bold whitespace-nowrap">
              五步曲
            </span>
            <span className="font-bold text-[#2B231D] text-sm whitespace-nowrap">
              今日修行 {doneCount}/5
            </span>
          </div>
          {doneCount === 5 && !state.fullAttendanceClaimed ? (
            <button
              type="button"
              onClick={onClaimFullAttendance}
              className="gold-btn animate-golden-pulse rounded-full px-3 py-1 text-xs font-bold flex items-center gap-1 whitespace-nowrap active:scale-95"
            >
              <Gift className="h-4 w-4" />
              领满勤福包!
            </button>
          ) : nextStep ? (
            <button
              type="button"
              onClick={() => {
                soundEngine.playTap();
                nextStep.action();
              }}
              className="rounded-full bg-[#A81F24]/10 border border-[#A81F24]/30 px-2.5 py-1 text-xs font-bold text-[#A81F24] whitespace-nowrap active:scale-95"
            >
              {nextStep.cta} →
            </button>
          ) : (
            <span className="rounded-full bg-[#E7F1E8] px-3 py-1 text-xs font-bold text-[#2F5B3A] whitespace-nowrap">
              ✓ 今日大圆满
            </span>
          )}
        </div>

        {/* 5-segment large progress bar */}
        <div className="mt-2.5 grid grid-cols-5 gap-1.5">
          {stepEntries.map((s) => (
            <button
              key={s.key}
              type="button"
              onClick={() => {
                soundEngine.playTap();
                s.action();
              }}
              className={`rounded-xl py-1.5 text-center border text-xs font-bold transition active:scale-95 ${
                s.done
                  ? 'bg-[#3F6A4A] text-white border-[#3F6A4A]'
                  : 'bg-[#FFFDF8] text-[#6B5847] border-[#D4B47C]/55'
              }`}
            >
              {s.done ? '✓ ' : ''}
              {s.label}
            </button>
          ))}
        </div>
      </section>

      {/* 2. 永久个人主参田 · 水墨长白山庭院舞台 */}
      <section className="relative overflow-hidden rounded-3xl border-2 border-[#C59B52]/55 shadow-md bg-[#F6EFE0]">
        {/* Atmospheric Ink-Wash Backdrop */}
        <div
          className="absolute inset-0 bg-cover bg-top opacity-45 pointer-events-none"
          style={{ backgroundImage: 'url(./assets/scene-main.webp)' }}
        />
        <div className="absolute inset-0 bg-gradient-to-b from-[#FAF5EB]/65 via-[#FAF5EB]/40 to-[#F3E7CE]/95 pointer-events-none" />

        <div className="relative p-3.5">
          {/* Main Ginseng Header Row */}
          <div className="flex items-start justify-between gap-2">
            <div>
              <div className="flex items-center gap-1.5 flex-wrap">
                <span className="seal-stamp rounded px-2 py-0.5 text-xs font-bold">永久主参</span>
                <span className="rounded-full bg-[#3F6A4A]/90 px-2.5 py-0.5 text-xs font-bold text-white">
                  LV.{mainStage.level} · {mainStage.name}
                </span>
                <span className="rounded-full bg-[#FFFDF8]/90 border border-[#C59B52]/50 px-2 py-0.5 text-xs font-bold text-[#7A541B]">
                  参龄 {state.guardDays} 天
                </span>
              </div>
              <h2 className="mt-1 font-serif-cn text-xl font-bold text-[#2B231D] flex items-center gap-1.5">
                我的「{state.ginsengName}」
                <span className="text-xs font-sans font-bold text-[#3F6A4A] bg-[#E7F1E8] px-2 py-0.5 rounded-full">
                  永不降级
                </span>
              </h2>
            </div>

            <button
              type="button"
              onClick={() => {
                soundEngine.playTap();
                setRenameDraft(state.ginsengName);
                setDeedModalOpen(true);
              }}
              className="shrink-0 flex items-center gap-1 rounded-xl bg-[#FFFDF8]/95 border border-[#B68332]/60 px-2.5 py-2 text-xs font-bold text-[#7D5218] shadow-xs active:scale-95"
            >
              <ScrollText className="h-4 w-4 text-[#A81F24]" />
              恒产地契
            </button>
          </div>

          {/* Center Stage: 参长老 + Animated Main Ginseng + Unlocked Courtyard Decors */}
          <div className="relative mt-2 flex items-end justify-between gap-1 min-h-[140px]">
            {/* Left: 参长老镇守 */}
            <div className="flex flex-col items-center w-20 shrink-0">
              <img
                src="./assets/char-zhanglao.webp"
                alt="参长老镇守主参"
                className="h-24 w-auto object-contain drop-shadow-md animate-bob"
              />
              <span className="mt-0.5 rounded-full bg-[#A81F24]/90 px-1.5 py-0.5 text-[10px] font-bold text-white shadow-xs whitespace-nowrap">
                参长老镇守
              </span>
            </div>

            {/* Center: Permanent Main Ginseng in Stone Planter */}
            <button
              type="button"
              onClick={() => {
                soundEngine.playTap();
                if (canHatch) triggerHatch();
                else setDeedModalOpen(true);
              }}
              className="relative flex flex-col items-center flex-1 min-w-0 group active:scale-95 transition"
              aria-label="查看我的永久主参"
            >
              <div className="relative">
                <GinsengPlantSvg stage={mainStage.level as 1 | 2 | 3 | 4 | 5} isMain size={104} />
                {canHatch && (
                  <span className="absolute -top-2 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full bg-[#C62B30] px-2.5 py-0.5 text-xs font-bold text-white shadow animate-bounce">
                    ✨ 点我孵五福!
                  </span>
                )}
              </div>
              <div className="-mt-2.5 rounded-full bg-gradient-to-r from-[#8E7B64] via-[#A9967D] to-[#8E7B64] px-3 py-1 text-[11px] font-bold text-[#FFFDF8] border border-[#6E5D49] shadow whitespace-nowrap">
                累计 {state.mainNutrientTotal} 养分
              </div>
            </button>

            {/* Right: Unlocked Courtyard Decors + Quick Store Tree */}
            <div className="flex flex-col items-end gap-1.5 w-20 shrink-0">
              <div className="flex flex-wrap justify-end gap-1">
                {COURTYARD_DECORS.filter((d) => state.unlockedDecors.includes(d.id)).map((decor) => (
                  <span
                    key={decor.id}
                    title={decor.name}
                    className="inline-flex items-center gap-0.5 rounded-lg bg-[#FFFDF8]/92 border border-[#C89F57]/55 px-1.5 py-0.5 text-xs font-bold text-[#5E4527] shadow-xs"
                  >
                    <span>{decor.emoji}</span>
                  </span>
                ))}
              </div>
              <button
                type="button"
                onClick={() => {
                  soundEngine.playTap();
                  onNavigate('store');
                }}
                className="rounded-xl bg-[#3F6A4A]/95 px-2 py-1.5 text-[11px] font-bold text-white shadow active:scale-95 text-center leading-tight whitespace-nowrap"
              >
                🌳 门店树<br />
                <span className="text-[10px] text-[#D7F0DC]">收成+3%</span>
              </button>
            </div>

            {/* Active Helper Pop-in when watering/caring */}
            {activeHelper && (
              <div className="pointer-events-none absolute inset-x-0 bottom-0 z-20 flex items-center justify-center animate-unfurl">
                <div className="flex items-center gap-2 rounded-2xl bg-[#FFFDF8]/95 border-2 border-[#C89238] px-3 py-1.5 shadow-lg">
                  <img
                    src={BLESSING_MAP[activeHelper.id].avatar}
                    alt={BLESSING_MAP[activeHelper.id].name}
                    className="h-10 w-10 rounded-full border border-[#B68332]"
                  />
                  <div className="text-left">
                    <div className="text-xs font-bold text-[#A81F24]">
                      {BLESSING_MAP[activeHelper.id].name}来帮忙啦！
                    </div>
                    <div className="text-xs text-[#4E3D2E]">{activeHelper.label} · 自然农法护佑</div>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Hatch Nutrient Progress Bar */}
          <div className="mt-3 rounded-2xl bg-[#FFFDF8]/92 border border-[#D4A653]/50 p-2.5">
            <div className="flex items-center justify-between text-sm font-bold mb-1">
              <span className="text-[#5C4529]">
                五福孵化养分：{Math.min(100, state.mainHatchProgress)} / 100
              </span>
              <span className="text-xs text-[#8C6422]">
                {nextMainStage ? `距 LV.${nextMainStage.level} 还差 ${Math.max(0, nextMainStage.minNutrient - state.mainNutrientTotal)} 养分` : '已达最高五阶百年金参!'}
              </span>
            </div>
            <div className="h-3.5 w-full overflow-hidden rounded-full bg-[#EAE0CE] border border-[#D4B47C]/50">
              <div
                className="h-full rounded-full bg-gradient-to-r from-[#D59F43] via-[#E5B857] to-[#C62B30] transition-all duration-500"
                style={{ width: `${Math.min(100, state.mainHatchProgress)}%` }}
              />
            </div>

            {canHatch && (
              <button
                type="button"
                onClick={triggerHatch}
                className="gold-btn animate-golden-pulse mt-2.5 w-full rounded-xl py-3 text-lg font-bold flex items-center justify-center gap-2 active:scale-[0.98]"
              >
                <Sparkles className="h-5 w-5" />
                养分满额！立即孵化新五福参灵
              </button>
            )}
          </div>
        </div>
      </section>

      {/* 3. 轮作田（6 块地块 · 自然农法无施肥无农药） */}
      <section className="scroll-card rounded-3xl p-3.5">
        <div className="flex items-center justify-between gap-2 mb-2.5">
          <div>
            <h3 className="font-serif-cn text-xl font-bold text-[#2B231D] flex items-center gap-1.5">
              🌱 我的轮作参田
              <span className="text-xs font-sans font-bold text-[#3F6A4A] bg-[#E7F1E8] px-2 py-0.5 rounded-full">
                纯自然农法 · 无农药化肥
              </span>
            </h3>
            <p className="text-xs text-[#6B5847] mt-0.5">
              点一下参田选中，再点下方大按钮照料或采收（成熟直接点一下即丰收！）
            </p>
          </div>
        </div>

        {/* 2x3 Plot Grid — Big Tap Targets for Seniors */}
        <div className="grid grid-cols-2 gap-2.5">
          {state.plots.map((plot) => {
            const isSelected = plot.id === selectedPlotId;
            const soil = SOIL_TIERS[plot.soilTier];
            const ev = plot.activeEvent ? NATURAL_EVENTS[plot.activeEvent] : null;
            const isFloatingHere = floatingEffect?.plotId === plot.id;

            if (!plot.unlocked) {
              return (
                <button
                  key={plot.id}
                  type="button"
                  onClick={() => handlePlotClick(plot)}
                  className={`relative rounded-2xl border-2 border-dashed p-3 text-center transition min-h-[146px] flex flex-col items-center justify-center gap-1.5 active:scale-95 ${
                    isSelected
                      ? 'border-[#A81F24] bg-[#FDF5EC]'
                      : 'border-[#C8B28E] bg-[#F5EFE3]/80'
                  }`}
                >
                  <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#E6DAC4] text-[#7D664B]">
                    <Lock className="h-5 w-5" />
                  </div>
                  <div className="font-bold text-sm text-[#5C4B3B]">{plot.id}号未开荒地</div>
                  <div className="text-xs text-[#8C7050]">接引亲友开荒解锁</div>
                  <span className="rounded-full bg-[#A81F24]/10 px-2.5 py-0.5 text-xs font-bold text-[#A81F24]">
                    点我邀友开荒
                  </span>
                </button>
              );
            }

            return (
              <button
                key={plot.id}
                type="button"
                onClick={() => handlePlotClick(plot)}
                className={`relative rounded-2xl border-2 p-2.5 text-left transition min-h-[148px] flex flex-col justify-between overflow-hidden active:scale-[0.98] ${
                  plot.status === 'ready'
                    ? 'border-[#D59F43] bg-gradient-to-b from-[#FFF9E6] to-[#F7E8C3] animate-golden-pulse'
                    : isSelected
                      ? 'border-[#A81F24] bg-[#FFFDF8] ring-2 ring-[#A81F24]/20 shadow-md'
                      : 'border-[#D4B47C]/55 bg-[#FFFDF8]'
                }`}
              >
                {/* Floating Care Effect */}
                {isFloatingHere && (
                  <span
                    key={floatingEffect.key}
                    className="pointer-events-none absolute left-1/2 top-1/2 z-20 whitespace-nowrap rounded-full bg-[#3F6A4A] px-2.5 py-1 text-xs font-bold text-white shadow animate-float-up"
                  >
                    {floatingEffect.text}
                  </span>
                )}

                {/* Top row: Plot # + Soil Tier */}
                <div className="flex items-center justify-between gap-1">
                  <span className="text-xs font-bold text-[#5C4B3B]">
                    {plot.id}号田
                    {plot.seedType === 'premium' && plot.status !== 'empty' && (
                      <span className="ml-1 rounded bg-[#B68332] px-1 py-0.5 text-[10px] text-white">高级籽</span>
                    )}
                  </span>
                  <span className="rounded-md bg-[#EFE6D4] px-1.5 py-0.5 text-[11px] font-bold text-[#6E5334]">
                    {soil.name} {soil.badge}
                  </span>
                </div>

                {/* Middle: Raised Soil Bed + Plant / Empty / Event */}
                <div className="relative my-1 flex flex-col items-center justify-center">
                  {plot.status === 'empty' ? (
                    <div className={`w-full rounded-xl bg-gradient-to-b ${soil.soilClass} py-5 text-center text-[#FFF8EC] shadow-inner`}>
                      <div className="text-sm font-bold">空闲参田</div>
                      <div className="text-xs opacity-90 mt-0.5">点下方「播种」</div>
                    </div>
                  ) : (
                    <div className="relative flex flex-col items-center w-full">
                      {/* Active Natural Event Bubble */}
                      {plot.status === 'ready' ? (
                        <span className="mb-0.5 rounded-full bg-[#C62B30] px-2.5 py-0.5 text-xs font-bold text-white shadow">
                          ✨ 熟透！点我采收
                        </span>
                      ) : ev ? (
                        <span
                          className={`mb-0.5 rounded-full px-2 py-0.5 text-xs font-bold shadow-xs ${
                            ev.type === 'beast'
                              ? 'bg-[#B84A24] text-white animate-critter'
                              : 'bg-[#FFF3D1] text-[#8A5410] border border-[#D4A653]'
                          }`}
                        >
                          {ev.badgeEmoji} {ev.label}
                        </span>
                      ) : null}

                      <GinsengPlantSvg
                        stage={getPlotPlantStage(plot)}
                        isPremium={plot.seedType === 'premium'}
                        size={74}
                      />
                      <div className={`-mt-2 h-3 w-4/5 rounded-full bg-gradient-to-r ${soil.soilClass} opacity-85`} />
                    </div>
                  )}
                </div>

                {/* Bottom Status Line */}
                {plot.status !== 'empty' ? (
                  <div className="space-y-1">
                    <div className="flex items-center justify-between text-[11px] font-bold">
                      <span className="text-[#5C4B3B]">
                        {plot.status === 'ready' ? '已成熟（7/7天）' : `第 ${plot.dayCurrent}/7 天`}
                      </span>
                      <span className="text-[#3F6A4A]">维护 {plot.careScore}%</span>
                    </div>
                    <div className="h-2 w-full overflow-hidden rounded-full bg-[#EAE0CE]">
                      <div
                        className={`h-full rounded-full transition-all duration-300 ${
                          plot.status === 'ready' ? 'bg-[#C62B30]' : 'bg-[#4E8258]'
                        }`}
                        style={{ width: `${plot.progress}%` }}
                      />
                    </div>
                  </div>
                ) : (
                  <div className="text-center text-xs font-bold text-[#A81F24]">
                    {isSelected ? '● 已选中，点下方播种' : '点一下选中播种'}
                  </div>
                )}
              </button>
            );
          })}
        </div>

        {/* 4. Selected Plot Action Dock — Giant Single-Tap Buttons with Hand-Painted Ink Props! */}
        <div className="mt-3.5 rounded-2xl bg-[#FAF3E3] border-2 border-[#D4A653]/60 p-3">
          {!selectedPlot.unlocked ? (
            <div className="space-y-2.5 text-center">
              <div className="font-bold text-base text-[#2B231D]">
                解锁第 {selectedPlot.id} 块轮作田 · 裂变开荒越护越富
              </div>
              <p className="text-sm text-[#5C4B3B]">
                每接引 1 位亲友开荒：解锁新参田 + 赠<strong>春雨加速券×1</strong>（缩短生长期 20%）+ 新人首茬 10% 感恩养分！
                <span className="block text-xs text-[#3F6A4A] mt-0.5">（只发游戏内资源，严禁现金返佣）</span>
              </p>
              <button
                type="button"
                onClick={() => {
                  const res = onInvite();
                  onNotify(res.msg, 'success');
                }}
                className="cinnabar-btn w-full rounded-2xl py-3.5 text-lg font-bold flex items-center justify-center gap-2 active:scale-[0.98]"
              >
                <Users className="h-5 w-5" />
                模拟邀 1 位亲友开荒（立即解锁体验）
              </button>
            </div>
          ) : selectedPlot.status === 'ready' ? (
            <div className="space-y-2 text-center">
              <div className="font-bold text-base text-[#A81F24]">
                🎉 {selectedPlot.id}号田人参已成熟红果！维护度 {selectedPlot.careScore}%
              </div>
              <button
                type="button"
                onClick={() => triggerHarvest(selectedPlot.id)}
                className="gold-btn animate-golden-pulse w-full rounded-2xl py-3.5 text-xl font-bold flex items-center justify-center gap-2.5 active:scale-[0.98]"
              >
                <img src="./assets/prop-basket.webp" alt="" className="h-8 w-8 object-contain" />
                一键采收 · 估值入账
              </button>
            </div>
          ) : selectedPlot.status === 'empty' ? (
            <div className="space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="font-bold text-base text-[#2B231D]">
                  给 {selectedPlot.id}号田 播种参籽：
                </span>
                <button
                  type="button"
                  onClick={() => setNurseryModalOpen(true)}
                  className="text-xs font-bold text-[#A81F24] underline"
                >
                  去参种培育台（待催芽 {state.premiumSeedsRaw}）
                </button>
              </div>
              <div className="grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => {
                    const r = onSow(selectedPlot.id, 'normal');
                    onNotify(r.msg, r.ok ? 'success' : 'warn');
                  }}
                  className="pine-btn rounded-2xl p-3 flex flex-col items-center gap-1 active:scale-95"
                >
                  <img src="./assets/prop-seed.webp" alt="" className="h-10 w-10 object-contain" />
                  <span className="text-base font-bold">播标准参籽</span>
                  <span className="text-xs text-[#DDF2E1]">零门槛 · 免费播</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    if (state.premiumSeedsReady <= 0) {
                      setNurseryModalOpen(true);
                      return;
                    }
                    const r = onSow(selectedPlot.id, 'premium');
                    onNotify(r.msg, r.ok ? 'success' : 'warn');
                  }}
                  className="gold-btn rounded-2xl p-3 flex flex-col items-center gap-1 active:scale-95"
                >
                  <img src="./assets/prop-seed.webp" alt="" className="h-10 w-10 object-contain drop-shadow" />
                  <span className="text-base font-bold">播高级参籽 ({state.premiumSeedsReady})</span>
                  <span className="text-xs text-[#FFF6DC]">养分+50% · 易出金参</span>
                </button>
              </div>
            </div>
          ) : (
            /* Growing Plot: Big recommended single-tap care button + 3 quick natural tools */
            <div className="space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <span className="font-bold text-base text-[#2B231D]">
                  照料 {selectedPlot.id}号田（自然农法）
                </span>
                {state.familyUnlocked && !state.familyMembers[0].guardedToday && (
                  <span className="rounded-full bg-[#3F6A4A] px-2.5 py-0.5 text-xs font-bold text-white">
                    🎁 家庭今日首护免露!
                  </span>
                )}
              </div>

              {/* Primary 1-tap Recommended Action */}
              {selectedPlot.activeEvent && (
                <button
                  type="button"
                  onClick={() => triggerCare(selectedPlot.id, selectedPlot.activeEvent!)}
                  className="cinnabar-btn w-full rounded-2xl py-3 px-4 flex items-center justify-between active:scale-[0.98]"
                >
                  <div className="flex items-center gap-2.5">
                    <img
                      src={NATURAL_EVENTS[selectedPlot.activeEvent].propImg}
                      alt=""
                      className="h-11 w-11 rounded-xl bg-[#FFFDF8]/90 p-1 object-contain"
                    />
                    <div className="text-left">
                      <div className="text-lg font-bold leading-tight">
                        一键{NATURAL_EVENTS[selectedPlot.activeEvent].actionName}
                      </div>
                      <div className="text-xs text-[#FCE7C6]">
                        解决「{NATURAL_EVENTS[selectedPlot.activeEvent].label}」· 维护度+{NATURAL_EVENTS[selectedPlot.activeEvent].careGain}%
                      </div>
                    </div>
                  </div>
                  <span className="rounded-xl bg-black/20 px-2.5 py-1.5 text-sm font-bold whitespace-nowrap">
                    {state.familyUnlocked && !state.familyMembers[0].guardedToday
                      ? '免露'
                      : `-${NATURAL_EVENTS[selectedPlot.activeEvent].costDew} 露`}
                  </span>
                </button>
              )}

              {/* 4 Hand-Painted Natural Farm Tool Buttons */}
              <div className="grid grid-cols-4 gap-2">
                <button
                  type="button"
                  onClick={() => triggerCare(selectedPlot.id, 'water')}
                  className="rounded-xl bg-[#FFFDF8] border border-[#D4B47C]/70 py-2 px-1 flex flex-col items-center gap-1 active:scale-95"
                >
                  <img src="./assets/prop-watering.webp" alt="浇水" className="h-9 w-9 object-contain" />
                  <span className="text-xs font-bold text-[#2B231D]">浇水</span>
                  <span className="text-[11px] text-[#3B73A8] font-bold">-5露</span>
                </button>
                <button
                  type="button"
                  onClick={() => triggerCare(selectedPlot.id, 'soil')}
                  className="rounded-xl bg-[#FFFDF8] border border-[#D4B47C]/70 py-2 px-1 flex flex-col items-center gap-1 active:scale-95"
                >
                  <img src="./assets/prop-shovel.webp" alt="松土" className="h-9 w-9 object-contain" />
                  <span className="text-xs font-bold text-[#2B231D]">松土</span>
                  <span className="text-[11px] text-[#9A5B22] font-bold">-8露</span>
                </button>
                <button
                  type="button"
                  onClick={() => triggerCare(selectedPlot.id, 'weed')}
                  className="rounded-xl bg-[#FFFDF8] border border-[#D4B47C]/70 py-2 px-1 flex flex-col items-center gap-1 active:scale-95"
                >
                  <img src="./assets/prop-weeding.webp" alt="除草" className="h-9 w-9 object-contain" />
                  <span className="text-xs font-bold text-[#2B231D]">除草</span>
                  <span className="text-[11px] text-[#3F6A4A] font-bold">-6露</span>
                </button>
                <button
                  type="button"
                  onClick={() => triggerCare(selectedPlot.id, 'beast')}
                  className="rounded-xl bg-[#FFFDF8] border border-[#D4B47C]/70 py-2 px-1 flex flex-col items-center gap-1 active:scale-95"
                >
                  <img src="./assets/prop-bell.webp" alt="驱兽" className="h-9 w-9 object-contain" />
                  <span className="text-xs font-bold text-[#2B231D]">驱兽</span>
                  <span className="text-[11px] text-[#A81F24] font-bold">-8露</span>
                </button>
              </div>

              {/* Spring Rain Accelerator Coupon Row */}
              <div className="flex items-center justify-between gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => {
                    const r = onSpringRain(selectedPlot.id);
                    onNotify(r.msg, r.ok ? 'success' : 'warn');
                  }}
                  className="flex-1 rounded-xl bg-[#E7F1E8] border border-[#3F6A4A]/40 py-2 px-3 text-sm font-bold text-[#2B5836] flex items-center justify-center gap-1.5 active:scale-95"
                >
                  <Droplets className="h-4 w-4" />
                  用春雨加速券 ({state.springRainCoupons}张 · 缩短20%)
                </button>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* 5. 三大轻互动入口：老友互助 / 福田订单板 / 参种培育台 */}
      <section className="grid grid-cols-3 gap-2.5">
        <button
          type="button"
          onClick={() => {
            soundEngine.playTap();
            setFriendsModalOpen(true);
          }}
          className="relative scroll-card rounded-2xl p-3 flex flex-col items-center text-center gap-1 active:scale-95"
        >
          {unhelpedFriends > 0 && (
            <span className="absolute -top-1.5 -right-1.5 flex h-6 w-6 items-center justify-center rounded-full bg-[#C62B30] text-xs font-bold text-white shadow">
              {unhelpedFriends}
            </span>
          )}
          <HeartHandshake className="h-7 w-7 text-[#3F6A4A]" />
          <span className="text-sm font-bold text-[#2B231D]">老友互助</span>
          <span className="text-[11px] text-[#6B5847]">不偷菜 · 领露</span>
        </button>

        <button
          type="button"
          onClick={() => {
            soundEngine.playTap();
            setOrdersModalOpen(true);
          }}
          className="relative scroll-card rounded-2xl p-3 flex flex-col items-center text-center gap-1 active:scale-95"
        >
          {claimableOrdersCount > 0 && (
            <span className="absolute -top-1.5 -right-1.5 flex h-6 w-6 items-center justify-center rounded-full bg-[#C62B30] text-xs font-bold text-white shadow">
              {claimableOrdersCount}
            </span>
          )}
          <ClipboardList className="h-7 w-7 text-[#B68332]" />
          <span className="text-sm font-bold text-[#2B231D]">福田订单板</span>
          <span className="text-[11px] text-[#6B5847]">门店/参灵任务</span>
        </button>

        <button
          type="button"
          onClick={() => {
            soundEngine.playTap();
            setNurseryModalOpen(true);
          }}
          className="relative scroll-card rounded-2xl p-3 flex flex-col items-center text-center gap-1 active:scale-95"
        >
          {state.premiumSeedsRaw > 0 && (
            <span className="absolute -top-1.5 -right-1.5 flex h-6 w-6 items-center justify-center rounded-full bg-[#B68332] text-xs font-bold text-white shadow">
              {state.premiumSeedsRaw}
            </span>
          )}
          <Sprout className="h-7 w-7 text-[#A81F24]" />
          <span className="text-sm font-bold text-[#2B231D]">参种培育台</span>
          <span className="text-[11px] text-[#6B5847]">高级籽催芽</span>
        </button>
      </section>

      {/* === MODAL 1: 丰收五档参品估值报告 === */}
      {harvestModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#2B231D]/65 p-4 backdrop-blur-xs">
          <div className="animate-unfurl w-full max-w-[400px] rounded-3xl scroll-card overflow-hidden border-2 border-[#D59F43]">
            <div className="bg-gradient-to-r from-[#A81F24] via-[#C62B30] to-[#A81F24] p-4 text-center text-white">
              <div className="text-xs tracking-widest text-[#FBE0A8]">五档参品 · 丰收估值</div>
              <h3 className="mt-1 font-serif-cn text-2xl font-bold">
                喜获「{harvestModal.grade.tier}品 · {harvestModal.grade.name}」
              </h3>
            </div>
            <div className="p-4 space-y-3 text-center">
              <div className="flex justify-center">
                <div className="relative rounded-full bg-[#FFF7E2] p-3 border-2 border-[#D59F43]/50">
                  <GinsengPlantSvg stage={harvestModal.grade.tier === '仙' ? 5 : 4} isPremium={harvestModal.isPremium} size={104} />
                  <span
                    className="absolute -right-2 -top-1 rounded-full px-2.5 py-0.5 text-xs font-bold text-white shadow"
                    style={{ backgroundColor: harvestModal.grade.color }}
                  >
                    {harvestModal.grade.rarityCode}
                  </span>
                </div>
              </div>
              <p className="text-sm text-[#4F3F32] leading-relaxed">{harvestModal.grade.desc}</p>

              <div className="grid grid-cols-2 gap-2.5">
                <div className="rounded-2xl bg-[#FFF6E5] border border-[#D4A653]/50 p-3">
                  <div className="text-xs text-[#8A611E] font-bold">入账可用福气值</div>
                  <div className="text-2xl font-extrabold text-[#A81F24] mt-0.5">+{harvestModal.fuqiGained}</div>
                  <div className="text-[11px] text-[#6B5847]">可到门店兑参茶礼品</div>
                </div>
                <div className="rounded-2xl bg-[#EBF4EC] border border-[#3F6A4A]/40 p-3">
                  <div className="text-xs text-[#2F5B3A] font-bold">灌注永久主参养分</div>
                  <div className="text-2xl font-extrabold text-[#3F6A4A] mt-0.5">+{harvestModal.nutrientGained}</div>
                  <div className="text-[11px] text-[#4C6852]">永久升级 · 孵化五福</div>
                </div>
              </div>

              <div className="rounded-xl bg-[#F7F1E4] p-2.5 text-xs text-[#5C4B3B] text-left space-y-1">
                <div>• 田块肥力加成：{harvestModal.soilName}（×{harvestModal.soilMultiplier}）</div>
                <div>• 门店主参树荫光环：+{harvestModal.storeAuraPct}% ｜ 庭院装扮：+{harvestModal.decorBonusPct}%</div>
                {harvestModal.familyBonusNutrient > 0 && (
                  <div className="text-[#3F6A4A] font-bold">
                    • 家庭参田额外叠加：+{harvestModal.familyBonusNutrient} 家族养分（系统赠送，不扣个人！）
                  </div>
                )}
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
                className="cinnabar-btn w-full rounded-2xl py-3.5 text-lg font-bold active:scale-95"
              >
                {state.mainHatchProgress >= 100 ? '✨ 收下并立即孵化新五福！' : '开心收下'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* === MODAL 2: 电子《福田恒产地契》 === */}
      {deedModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#2B231D]/65 p-4 backdrop-blur-xs overflow-y-auto">
          <div className="animate-unfurl w-full max-w-[420px] rounded-3xl scroll-card border-2 border-[#B68332] p-4 space-y-3.5 my-auto">
            <div className="flex items-center justify-between border-b border-[#D4B47C]/50 pb-2.5">
              <div className="flex items-center gap-2">
                <span className="seal-stamp h-8 w-8 rounded-lg flex items-center justify-center font-bold text-base">恒</span>
                <div>
                  <h3 className="font-serif-cn text-xl font-bold text-[#A81F24]">福田恒产电子地契</h3>
                  <div className="text-xs text-[#6B5847]">有恒产，才有恒心 · 实名永久留痕</div>
                </div>
              </div>
              <button type="button" onClick={() => setDeedModalOpen(false)} className="rounded-full p-2 bg-[#EFE7D6]">
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="rounded-2xl bg-[#FFF8EB] border border-[#D4A653]/50 p-3 space-y-1.5 text-sm">
              <div className="flex justify-between">
                <span className="text-[#6B5847]">主参大名：</span>
                <span className="font-bold text-[#2B231D]">「{state.ginsengName}」</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#6B5847]">永久成长阶位：</span>
                <span className="font-bold text-[#3F6A4A]">LV.{mainStage.level} {mainStage.name}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#6B5847]">参龄年轮：</span>
                <span className="font-bold text-[#A81F24]">已悉心守护 {state.guardDays} 天</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#6B5847]">归属门店：</span>
                <span className="font-bold text-[#2B231D]">{state.storeName}</span>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-2 text-center">
              {['永不荒置', '等级永不降', '功德永留痕'].map((pledge) => (
                <div key={pledge} className="rounded-xl bg-[#A81F24]/8 border border-[#A81F24]/25 py-2 px-1">
                  <div className="font-serif-cn font-bold text-sm text-[#A81F24]">{pledge}</div>
                </div>
              ))}
            </div>

            {/* Rename Ginseng */}
            <div>
              <label className="text-sm font-bold text-[#2B231D] block mb-1.5">给主参改个新名字：</label>
              <div className="flex flex-wrap gap-1.5 mb-2">
                {PRESET_GINSENG_NAMES.map((p) => (
                  <button
                    key={p}
                    type="button"
                    onClick={() => setRenameDraft(p)}
                    className={`rounded-full px-2.5 py-1 text-xs font-bold border ${
                      renameDraft === p ? 'bg-[#A81F24] text-white border-[#A81F24]' : 'bg-white text-[#5C4B3B] border-[#D4B47C]'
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
                  className="flex-1 rounded-xl border border-[#C89D53] bg-white px-3 py-2 text-base font-bold"
                />
                <button
                  type="button"
                  onClick={() => {
                    onRename(renameDraft);
                    onNotify(`主参已更名为「${renameDraft}」！`, 'success');
                  }}
                  className="pine-btn rounded-xl px-4 py-2 text-sm font-bold"
                >
                  保存
                </button>
              </div>
            </div>

            {/* Merit Records */}
            <div>
              <div className="text-sm font-bold text-[#2B231D] mb-1.5">近期功德留痕记录：</div>
              <div className="max-h-36 overflow-y-auto space-y-1.5 pr-1">
                {state.meritLogs.map((log) => (
                  <div key={log.id} className="flex items-center justify-between rounded-xl bg-white/80 px-3 py-2 text-xs border border-[#E5D7BC]">
                    <span className="text-[#4F3F32]">{log.time} · {log.text}</span>
                    <span className="font-bold text-[#3F6A4A] shrink-0 ml-2">{log.delta}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* === MODAL 3: 老友利他互助守护（绝不偷菜!） === */}
      {friendsModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#2B231D]/65 p-4 backdrop-blur-xs">
          <div className="animate-unfurl w-full max-w-[420px] rounded-3xl scroll-card border-2 border-[#3F6A4A]/60 p-4 space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <img src="./assets/avatar-shoupo.webp" alt="参寿婆" className="h-11 w-11 rounded-full border-2 border-[#3F6A4A]" />
                <div>
                  <h3 className="font-serif-cn text-xl font-bold text-[#2B231D]">老友互助护田</h3>
                  <p className="text-xs text-[#3F6A4A] font-bold">绝不偷菜！帮老友守护，双方都长福气</p>
                </div>
              </div>
              <button type="button" onClick={() => setFriendsModalOpen(false)} className="rounded-full p-2 bg-[#EFE7D6]">
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="space-y-2.5">
              {state.friends.map((friend) => {
                const ev = NATURAL_EVENTS[friend.needEvent];
                return (
                  <div key={friend.id} className="rounded-2xl bg-white border border-[#DEC9A2] p-3 flex items-center justify-between gap-2">
                    <div>
                      <div className="font-bold text-base text-[#2B231D]">{friend.name}</div>
                      <div className="text-xs text-[#6B5847]">{friend.relation}</div>
                      <div className="mt-1 text-xs font-bold text-[#9A5B22]">
                        参苗「{friend.ginsengName}」：{ev.badgeEmoji} {ev.label}
                      </div>
                    </div>
                    <button
                      type="button"
                      disabled={friend.helpedToday}
                      onClick={() => {
                        const r = onHelpFriend(friend.id);
                        onNotify(r.msg, r.ok ? 'success' : 'info');
                      }}
                      className={`shrink-0 rounded-xl px-3.5 py-2.5 text-sm font-bold transition active:scale-95 ${
                        friend.helpedToday
                          ? 'bg-[#EAE3D5] text-[#8C7B68]'
                          : 'pine-btn'
                      }`}
                    >
                      {friend.helpedToday ? '✓ 已守护' : `帮TA${ev.actionName.slice(-2)}\n+6露`}
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* === MODAL 4: 福田订单板 === */}
      {ordersModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#2B231D]/65 p-4 backdrop-blur-xs">
          <div className="animate-unfurl w-full max-w-[420px] rounded-3xl scroll-card border-2 border-[#B68332] p-4 space-y-3">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-serif-cn text-xl font-bold text-[#2B231D]">📋 福田订单板</h3>
                <p className="text-xs text-[#6B5847]">每日轻松完成参灵与门店订单，领善缘露与贡献值</p>
              </div>
              <button type="button" onClick={() => setOrdersModalOpen(false)} className="rounded-full p-2 bg-[#EFE7D6]">
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="space-y-2.5">
              {activeOrders.map((ord) => {
                const claimed = state.ordersClaimed.includes(ord.id);
                return (
                  <div key={ord.id} className="rounded-2xl bg-white border border-[#DEC9A2] p-3 space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="rounded-full bg-[#FFF3D8] px-2.5 py-0.5 text-xs font-bold text-[#9A6017]">
                        {ord.tag}
                      </span>
                      <span className="text-xs font-bold text-[#3F6A4A]">{ord.rewardText}</span>
                    </div>
                    <div className="text-sm font-bold text-[#2B231D]">{ord.title}</div>
                    <button
                      type="button"
                      disabled={claimed || !ord.ready}
                      onClick={() => {
                        onClaimOrder(ord.id, ord.dew, ord.contrib, ord.tag);
                        onNotify(`已领取「${ord.tag}」奖励！`, 'success');
                      }}
                      className={`w-full rounded-xl py-2.5 text-sm font-bold transition ${
                        claimed
                          ? 'bg-[#EAE3D5] text-[#8C7B68]'
                          : ord.ready
                            ? 'gold-btn active:scale-95'
                            : 'bg-[#F5EFE3] text-[#8B765D] border border-[#DAC6A4]'
                      }`}
                    >
                      {claimed ? '✓ 已领奖' : ord.ready ? '✨ 一键领奖' : '完成对应小步骤后即可领奖'}
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* === MODAL 5: 参种培育台（高级参籽催芽） === */}
      {nurseryModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#2B231D]/65 p-4 backdrop-blur-xs">
          <div className="animate-unfurl w-full max-w-[410px] rounded-3xl scroll-card border-2 border-[#C89238] p-4 space-y-3.5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <img src="./assets/prop-seed.webp" alt="" className="h-10 w-10 object-contain" />
                <div>
                  <h3 className="font-serif-cn text-xl font-bold text-[#2B231D]">参种培育台</h3>
                  <p className="text-xs text-[#6B5847]">高级参籽经善缘露催芽后播种，品质大增</p>
                </div>
              </div>
              <button type="button" onClick={() => setNurseryModalOpen(false)} className="rounded-full p-2 bg-[#EFE7D6]">
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-2.5 text-center">
              <div className="rounded-2xl bg-[#FFF7E6] border border-[#D4A653]/50 p-3">
                <div className="text-xs text-[#7D571D] font-bold">待催芽高级籽</div>
                <div className="text-2xl font-extrabold text-[#A81F24] mt-0.5">{state.premiumSeedsRaw} 粒</div>
              </div>
              <div className="rounded-2xl bg-[#EBF4EC] border border-[#3F6A4A]/40 p-3">
                <div className="text-xs text-[#2F5B3A] font-bold">已催芽可直接播</div>
                <div className="text-2xl font-extrabold text-[#3F6A4A] mt-0.5">{state.premiumSeedsReady} 粒</div>
              </div>
            </div>

            <div className="rounded-xl bg-[#FAF3E3] p-3 text-sm text-[#4F3F32] space-y-1">
              <div className="font-bold text-[#A81F24] flex items-center gap-1">
                <Flame className="h-4 w-4" /> 催芽两大好处：
              </div>
              <div>1. 成熟收获养分额外 <strong>+50%</strong>，可冲刺最高「仙品·百年金参」！</div>
              <div>2. 显著提高主参孵化稀缺 SSR「参长老」的缘分！</div>
              <div className="text-xs text-[#6B5847] pt-1">提示：普通参籽免培育零门槛；高级参籽可通过门店人参宴获赠。</div>
            </div>

            <button
              type="button"
              disabled={state.premiumSeedsRaw <= 0}
              onClick={() => {
                const r = onGerminate();
                onNotify(r.msg, r.ok ? 'success' : 'warn');
              }}
              className={`w-full rounded-2xl py-3.5 text-lg font-bold transition ${
                state.premiumSeedsRaw > 0 ? 'gold-btn active:scale-95' : 'bg-[#E6DEC9] text-[#8C7B68]'
              }`}
            >
              {state.premiumSeedsRaw > 0 ? '💧 消耗 10 善缘露 · 立即催芽 1 粒' : '暂无待催芽高级籽（可去听课页参加人参宴领）'}
            </button>
          </div>
        </div>
      )}

      {/* === MODAL 6: 善缘露不足 · 暖心引导去听课 === */}
      {lowDewModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#2B231D]/65 p-4 backdrop-blur-xs">
          <div className="animate-unfurl w-full max-w-[390px] rounded-3xl scroll-card border-2 border-[#A81F24] p-5 text-center space-y-3.5">
            <img src="./assets/avatar-zhanglao.webp" alt="参长老" className="h-20 w-20 mx-auto rounded-full border-2 border-[#A81F24]" />
            <h3 className="font-serif-cn text-xl font-bold text-[#A81F24]">善缘露不足啦</h3>
            <p className="text-base text-[#4F3F32] leading-relaxed">
              参长老说：“好参靠诚心养，<strong>听 1 节因果微课</strong>或<strong>帮老友护块田</strong>，马上就能领到满满的善缘露！”
            </p>
            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => {
                  setLowDewModal(false);
                  setFriendsModalOpen(true);
                }}
                className="pine-btn rounded-xl py-3 text-base font-bold"
              >
                帮老友领露
              </button>
              <button
                type="button"
                onClick={() => {
                  setLowDewModal(false);
                  onNavigate('learn');
                }}
                className="cinnabar-btn rounded-xl py-3 text-base font-bold flex items-center justify-center gap-1"
              >
                <CheckCircle2 className="h-5 w-5" />
                去听课领露
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
