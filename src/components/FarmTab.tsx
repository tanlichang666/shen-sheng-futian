import React, { useState } from 'react';
import {
  BLESSING_MAP,
  COURTYARD_DECORS,
  NATURAL_EVENTS,
  PRESET_GINSENG_NAMES,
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
  Droplets,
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
  onClaimFullAttendance,
  onRename,
  onNotify,
  onShowHatchModal,
}) => {
  const [selectedPlotId, setSelectedPlotId] = useState<number>(1);
  const [harvestModal, setHarvestModal] = useState<HarvestReport | null>(null);
  const [deedModalOpen, setDeedModalOpen] = useState(false);
  const [friendsModalOpen, setFriendsModalOpen] = useState(false);
  const [nurseryModalOpen, setNurseryModalOpen] = useState(false);
  const [lowDewModal, setLowDewModal] = useState(false);
  const [renameDraft, setRenameDraft] = useState(state.ginsengName);
  const [activeHelper, setActiveHelper] = useState<{ id: BlessingId; label: string; plotId: number } | null>(null);
  const [floatingEffect, setFloatingEffect] = useState<{ plotId: number; text: string; key: number } | null>(null);

  const selectedPlot = state.plots.find((p) => p.id === selectedPlotId) || state.plots[0];
  const { current: mainStage } = getMainStage(state.mainNutrientTotal);
  const canHatch = state.mainHatchProgress >= 100;

  // Daily 5-step simple summary
  const stepEntries = [
    { key: 'morningLesson', label: '听课', done: state.stepsDone.morningLesson, action: () => onNavigate('learn') },
    { key: 'guardField', label: '护田', done: state.stepsDone.guardField, action: () => setSelectedPlotId(1) },
    { key: 'dailyQuiz', label: '问答', done: state.stepsDone.dailyQuiz, action: () => onNavigate('learn') },
    { key: 'mutualHelp', label: '互助', done: state.stepsDone.mutualHelp, action: () => setFriendsModalOpen(true) },
    { key: 'eveningSign', label: '晚签', done: state.stepsDone.eveningSign, action: () => onNavigate('learn') },
  ];
  const doneCount = stepEntries.filter((s) => s.done).length;
  const nextStep = stepEntries.find((s) => !s.done);
  const unhelpedFriends = state.friends.filter((f) => !f.helpedToday).length;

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
      setFloatingEffect({ plotId, text: `✨ ${res.actionLabel}完成`, key: Date.now() });
      setTimeout(() => setActiveHelper((cur) => (cur?.plotId === plotId ? null : cur)), 2000);
    }
  };

  const triggerHarvest = (plotId: number) => {
    const report = onHarvest(plotId);
    if (report) setHarvestModal(report);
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

  return (
    <div className="space-y-4 pb-4">
      {/* 1. 今日一步指引（大字清晰，不堆字，零溢出） */}
      <section className="scroll-card rounded-3xl px-3.5 py-3 flex items-center justify-between gap-2">
        <div className="min-w-0 flex-1">
          <div className="text-base font-extrabold text-[#1F1813] whitespace-nowrap">
            今日功课：{doneCount} / 5
          </div>
          <div className="mt-1.5 flex gap-1.5 max-w-[175px]">
            {stepEntries.map((s) => (
              <span
                key={s.key}
                className={`h-3 flex-1 rounded-full ${s.done ? 'bg-[#2F5F3D]' : 'bg-[#E2D6BF]'}`}
              />
            ))}
          </div>
        </div>

        {doneCount === 5 && !state.fullAttendanceClaimed ? (
          <button
            type="button"
            onClick={onClaimFullAttendance}
            className="gold-btn animate-golden-pulse rounded-2xl px-3.5 py-2.5 text-base font-extrabold flex items-center gap-1 shrink-0 whitespace-nowrap active:scale-95"
          >
            <Gift className="h-5 w-5" />
            领福包
          </button>
        ) : nextStep ? (
          <button
            type="button"
            onClick={() => {
              soundEngine.playTap();
              nextStep.action();
            }}
            className="cinnabar-btn rounded-2xl px-3.5 py-2.5 text-base font-extrabold shrink-0 whitespace-nowrap active:scale-95"
          >
            去{nextStep.label} →
          </button>
        ) : (
          <span className="rounded-2xl bg-[#E7F1E8] px-3 py-2 text-base font-extrabold text-[#224B2D] shrink-0 whitespace-nowrap">
            ✓ 完成
          </span>
        )}
      </section>

      {/* 2. 永久个人主参田（大图清爽，一眼看真实水墨主参） */}
      <section className="relative overflow-hidden rounded-3xl border-2 border-[#C59B52]/70 shadow-md bg-[#F8F2E4]">
        <div
          className="absolute inset-0 bg-cover bg-top opacity-20 pointer-events-none"
          style={{ backgroundImage: 'url(./assets/scene-main.webp)' }}
        />
        <div className="absolute inset-0 bg-gradient-to-b from-[#FAF5EB]/82 via-[#FAF5EB]/58 to-[#F3E7CE]/96 pointer-events-none" />

        <div className="relative p-4">
          {/* Header: Name + Permanent Stamp + 地契 */}
          <div className="flex items-center justify-between gap-2">
            <div>
              <h2 className="font-serif-cn text-2xl font-extrabold text-[#1F1813] leading-tight">
                {state.ginsengName}
              </h2>
              <div className="mt-1 flex items-center gap-2 flex-wrap">
                <span className="rounded-full bg-[#2F5F3D] px-3 py-0.5 text-sm font-extrabold text-white whitespace-nowrap">
                  {mainStage.level}级 · 永不降级
                </span>
              </div>
            </div>

            <button
              type="button"
              onClick={() => {
                soundEngine.playTap();
                setRenameDraft(state.ginsengName);
                setDeedModalOpen(true);
              }}
              className="shrink-0 flex items-center gap-1.5 rounded-2xl bg-white/95 border-2 border-[#B68332] px-3.5 py-2 text-base font-extrabold text-[#7D4B0E] shadow-xs active:scale-95 whitespace-nowrap"
            >
              <ScrollText className="h-5 w-5 text-[#A81F24]" />
              地契
            </button>
          </div>

          {/* Center Stage: 参长老 + Big Main Ginseng */}
          <div className="relative mt-2 flex items-end justify-around min-h-[146px]">
            <img
              src="./assets/char-zhanglao.webp"
              alt="参长老"
              className="h-32 w-auto object-contain drop-shadow-md animate-bob shrink-0"
            />

            <button
              type="button"
              onClick={() => {
                soundEngine.playTap();
                if (canHatch) triggerHatch();
                else setDeedModalOpen(true);
              }}
              className="relative flex flex-col items-center active:scale-95 transition"
            >
              <GinsengPlantSvg stage={mainStage.level as 1 | 2 | 3 | 4 | 5} isMain size={146} />
              <div className="flex gap-1 -mt-1">
                {COURTYARD_DECORS.filter((d) => state.unlockedDecors.includes(d.id)).map((decor) => (
                  <span key={decor.id} className="text-xl" title={decor.name}>
                    {decor.emoji}
                  </span>
                ))}
              </div>
            </button>

            {activeHelper && (
              <div className="pointer-events-none absolute inset-x-0 bottom-0 z-20 flex justify-center animate-unfurl">
                <div className="flex items-center gap-2 rounded-2xl bg-white/96 border-2 border-[#C89238] px-4 py-2 shadow-lg">
                  <img
                    src={BLESSING_MAP[activeHelper.id].avatar}
                    alt=""
                    className="h-11 w-11 rounded-full border-2 border-[#B68332]"
                  />
                  <span className="text-base font-extrabold text-[#A81F24]">
                    {BLESSING_MAP[activeHelper.id].name}：{activeHelper.label}！
                  </span>
                </div>
              </div>
            )}
          </div>

          {/* Big Hatch Bar */}
          <div className="mt-3 rounded-2xl bg-white/92 border-2 border-[#D4A653]/60 p-3">
            <div className="flex items-center justify-between text-base font-extrabold text-[#2B231D] mb-1.5">
              <span>五福养分</span>
              <span className="text-[#A81F24]">{Math.min(100, state.mainHatchProgress)} / 100</span>
            </div>
            <div className="h-4 w-full overflow-hidden rounded-full bg-[#E8DEC9]">
              <div
                className="h-full rounded-full bg-gradient-to-r from-[#D59F43] to-[#C62B30] transition-all duration-500"
                style={{ width: `${Math.min(100, state.mainHatchProgress)}%` }}
              />
            </div>

            {canHatch && (
              <button
                type="button"
                onClick={triggerHatch}
                className="gold-btn animate-golden-pulse mt-3 w-full rounded-2xl py-3.5 text-xl font-extrabold flex items-center justify-center gap-2 active:scale-95"
              >
                <Sparkles className="h-6 w-6" />
                满啦！点我孵五福
              </button>
            )}
          </div>
        </div>
      </section>

      {/* 3. 我的参田（大图少字 · 点一下就操作） */}
      <section className="scroll-card rounded-3xl p-4 space-y-3.5">
        <div className="flex items-center justify-between">
          <h3 className="font-serif-cn text-2xl font-extrabold text-[#1F1813]">
            🌱 我的参田
          </h3>
          <span className="rounded-full bg-[#E7F1E8] px-3 py-1 text-sm font-extrabold text-[#224B2D]">
            自然种植 · 无农药
          </span>
        </div>

        {/* 2x3 Clean Big Plot Cards */}
        <div className="grid grid-cols-2 gap-3">
          {state.plots.map((plot) => {
            const isSelected = plot.id === selectedPlotId;
            const ev = plot.activeEvent ? NATURAL_EVENTS[plot.activeEvent] : null;
            const isFloatingHere = floatingEffect?.plotId === plot.id;

            if (!plot.unlocked) {
              return (
                <button
                  key={plot.id}
                  type="button"
                  onClick={() => handlePlotClick(plot)}
                  className={`rounded-2xl border-2 border-dashed p-3 text-center min-h-[152px] flex flex-col items-center justify-center gap-2 active:scale-95 ${
                    isSelected ? 'border-[#A81F24] bg-[#FDF5EC]' : 'border-[#C8B28E] bg-[#F5EFE3]'
                  }`}
                >
                  <Lock className="h-8 w-8 text-[#8C7050]" />
                  <div className="text-lg font-extrabold text-[#4A3B2E]">{plot.id}号新田</div>
                  <span className="rounded-full bg-[#A81F24]/12 px-3 py-1 text-sm font-extrabold text-[#A81F24]">
                    邀友解锁
                  </span>
                </button>
              );
            }

            return (
              <button
                key={plot.id}
                type="button"
                onClick={() => handlePlotClick(plot)}
                className={`relative rounded-2xl border-2 p-3 text-center min-h-[156px] flex flex-col items-center justify-between active:scale-[0.98] transition ${
                  plot.status === 'ready'
                    ? 'border-[#D59F43] bg-gradient-to-b from-[#FFF9E6] to-[#F7E6BC] animate-golden-pulse'
                    : isSelected
                      ? 'border-[#A81F24] bg-white ring-3 ring-[#A81F24]/20 shadow-md'
                      : 'border-[#D4B47C]/70 bg-white'
                }`}
              >
                {isFloatingHere && (
                  <span
                    key={floatingEffect.key}
                    className="pointer-events-none absolute left-1/2 top-1/2 z-20 whitespace-nowrap rounded-full bg-[#2F5F3D] px-3 py-1 text-sm font-extrabold text-white shadow animate-float-up"
                  >
                    {floatingEffect.text}
                  </span>
                )}

                {/* Top Status Tag: ONLY ONE clear short tag */}
                {plot.status === 'ready' ? (
                  <span className="rounded-full bg-[#C62B30] px-3 py-0.5 text-sm font-extrabold text-white shadow whitespace-nowrap">
                    ✨ 熟了！点收
                  </span>
                ) : plot.status === 'empty' ? (
                  <span className="rounded-full bg-[#EFE6D4] px-3 py-0.5 text-sm font-extrabold text-[#5C4529]">
                    空地 · 点播种
                  </span>
                ) : ev ? (
                  <span
                    className={`rounded-full px-3 py-0.5 text-sm font-extrabold whitespace-nowrap ${
                      ev.type === 'beast'
                        ? 'bg-[#B84A24] text-white animate-critter'
                        : 'bg-[#FFF2CC] text-[#7D4B0E] border border-[#D4A653]'
                    }`}
                  >
                    {ev.badgeEmoji} {ev.actionName.slice(-2)}
                  </span>
                ) : (
                  <span className="text-sm font-extrabold text-[#2F5F3D]">长势好</span>
                )}

                {/* Center Visual: Real Hand-Painted Botanical Ginseng */}
                {plot.status === 'empty' ? (
                  <div className="my-2 flex h-24 w-full items-center justify-center rounded-xl bg-gradient-to-b from-[#9A7752] to-[#745435] text-white text-base font-extrabold shadow-inner">
                    🌱 点下方播种
                  </div>
                ) : (
                  <div className="my-1">
                    <GinsengPlantSvg
                      stage={getPlotPlantStage(plot)}
                      isPremium={plot.seedType === 'premium'}
                      size={112}
                    />
                  </div>
                )}

                {/* Bottom: Big Plot # + Progress */}
                <div className="w-full flex items-center justify-between text-sm font-extrabold text-[#3E3024]">
                  <span>{plot.id}号田</span>
                  <span className="text-[#2F5F3D]">
                    {plot.status === 'empty'
                      ? '待种'
                      : plot.status === 'ready'
                        ? '已成熟'
                        : `${plot.dayCurrent}/7天`}
                  </span>
                </div>
              </button>
            );
          })}
        </div>

        {/* 4. 选中地块超大按钮区（一屏一步 · 只点一下！） */}
        <div className="rounded-2xl bg-[#FAF2E0] border-2 border-[#D4A653]/80 p-3.5 space-y-3">
          {!selectedPlot.unlocked ? (
            <button
              type="button"
              onClick={() => {
                const res = onInvite();
                onNotify(res.msg, 'success');
              }}
              className="cinnabar-btn w-full rounded-2xl py-4 text-xl font-extrabold flex items-center justify-center gap-2 active:scale-95"
            >
              <Users className="h-6 w-6" />
              邀亲友开荒（解锁{selectedPlot.id}号田）
            </button>
          ) : selectedPlot.status === 'ready' ? (
            <button
              type="button"
              onClick={() => triggerHarvest(selectedPlot.id)}
              className="gold-btn animate-golden-pulse w-full rounded-2xl py-4 text-2xl font-extrabold flex items-center justify-center gap-3 active:scale-95"
            >
              <img src="./assets/prop-basket.webp" alt="" className="h-9 w-9 object-contain" />
              收这株好参！
            </button>
          ) : selectedPlot.status === 'empty' ? (
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => {
                  const r = onSow(selectedPlot.id, 'normal');
                  onNotify(r.msg, r.ok ? 'success' : 'warn');
                }}
                className="pine-btn rounded-2xl py-3.5 px-2 flex flex-col items-center gap-1.5 active:scale-95"
              >
                <img src="./assets/prop-seed.webp" alt="" className="h-11 w-11 object-contain" />
                <span className="text-lg font-extrabold">播普通籽</span>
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
                className="gold-btn rounded-2xl py-3.5 px-2 flex flex-col items-center gap-1.5 active:scale-95"
              >
                <img src="./assets/prop-seed.webp" alt="" className="h-11 w-11 object-contain" />
                <span className="text-lg font-extrabold">高级籽({state.premiumSeedsReady})</span>
              </button>
            </div>
          ) : (
            <div className="space-y-3">
              {/* ONE GIANT PRIMARY CARE BUTTON */}
              {selectedPlot.activeEvent && (
                <button
                  type="button"
                  onClick={() => triggerCare(selectedPlot.id, selectedPlot.activeEvent!)}
                  className="cinnabar-btn w-full rounded-2xl py-3.5 px-4 flex items-center justify-between active:scale-95"
                >
                  <div className="flex items-center gap-3">
                    <img
                      src={NATURAL_EVENTS[selectedPlot.activeEvent].propImg}
                      alt=""
                      className="h-12 w-12 rounded-xl bg-white p-1 object-contain"
                    />
                    <span className="text-xl font-extrabold">
                      {selectedPlot.id}号田 · {NATURAL_EVENTS[selectedPlot.activeEvent].actionName}
                    </span>
                  </div>
                  <span className="rounded-xl bg-black/20 px-3 py-1.5 text-base font-extrabold whitespace-nowrap">
                    {state.familyUnlocked && !state.familyMembers[0].guardedToday
                      ? '免费'
                      : `-${NATURAL_EVENTS[selectedPlot.activeEvent].costDew}露`}
                  </span>
                </button>
              )}

              {/* 4 Big Clean Tool Buttons (2x2 Grid so ZERO squeezing!) */}
              <div className="grid grid-cols-2 gap-2.5">
                {[
                  { key: 'water' as const, label: '浇水', cost: '-5露', img: './assets/prop-watering.webp' },
                  { key: 'soil' as const, label: '松土', cost: '-8露', img: './assets/prop-shovel.webp' },
                  { key: 'weed' as const, label: '除草', cost: '-6露', img: './assets/prop-weeding.webp' },
                  { key: 'beast' as const, label: '驱兽', cost: '-8露', img: './assets/prop-bell.webp' },
                ].map((tool) => (
                  <button
                    key={tool.key}
                    type="button"
                    onClick={() => triggerCare(selectedPlot.id, tool.key)}
                    className="rounded-2xl bg-white border-2 border-[#D4B47C] py-2.5 px-3 flex items-center justify-between active:scale-95"
                  >
                    <div className="flex items-center gap-2">
                      <img src={tool.img} alt={tool.label} className="h-9 w-9 object-contain" />
                      <span className="text-lg font-extrabold text-[#1F1813]">{tool.label}</span>
                    </div>
                    <span className="text-sm font-extrabold text-[#7D4B0E]">{tool.cost}</span>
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
                  className="w-full rounded-2xl bg-[#E7F1E8] border-2 border-[#2F5F3D]/50 py-3 text-base font-extrabold text-[#224B2D] flex items-center justify-center gap-2 active:scale-95"
                >
                  <Droplets className="h-5 w-5" />
                  用春雨券催熟（剩 {state.springRainCoupons} 张）
                </button>
              )}
            </div>
          )}
        </div>
      </section>

      {/* 5. 两个大按钮：帮老友浇水 / 催芽高级籽 */}
      <section className="grid grid-cols-2 gap-3">
        <button
          type="button"
          onClick={() => {
            soundEngine.playTap();
            setFriendsModalOpen(true);
          }}
          className="relative scroll-card rounded-2xl py-4 px-3 flex flex-col items-center gap-1.5 active:scale-95"
        >
          {unhelpedFriends > 0 && (
            <span className="absolute -top-2 -right-2 flex h-7 w-7 items-center justify-center rounded-full bg-[#C62B30] text-sm font-extrabold text-white shadow">
              {unhelpedFriends}
            </span>
          )}
          <HeartHandshake className="h-8 w-8 text-[#2F5F3D]" />
          <span className="text-lg font-extrabold text-[#1F1813]">帮老友护田</span>
          <span className="text-sm font-bold text-[#2F5F3D]">+6 善缘露</span>
        </button>

        <button
          type="button"
          onClick={() => {
            soundEngine.playTap();
            setNurseryModalOpen(true);
          }}
          className="relative scroll-card rounded-2xl py-4 px-3 flex flex-col items-center gap-1.5 active:scale-95"
        >
          {state.premiumSeedsRaw > 0 && (
            <span className="absolute -top-2 -right-2 flex h-7 w-7 items-center justify-center rounded-full bg-[#B68332] text-sm font-extrabold text-white shadow">
              {state.premiumSeedsRaw}
            </span>
          )}
          <Sprout className="h-8 w-8 text-[#A81F24]" />
          <span className="text-lg font-extrabold text-[#1F1813]">高级籽催芽</span>
          <span className="text-sm font-bold text-[#8A4809]">养分加一半</span>
        </button>
      </section>

      {/* === 丰收大字喜报弹窗 === */}
      {harvestModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#1F1813]/72 p-4 backdrop-blur-xs">
          <div className="animate-unfurl w-full max-w-[400px] rounded-3xl scroll-card overflow-hidden border-2 border-[#D59F43] text-center">
            <div className="bg-gradient-to-r from-[#A81F24] to-[#C62B30] py-4 px-4 text-white">
              <div className="text-base font-bold text-[#FBE0A8]">🎉 丰收啦！</div>
              <h3 className="mt-1 font-serif-cn text-3xl font-extrabold">
                {harvestModal.grade.tier}品 · {harvestModal.grade.name}
              </h3>
            </div>
            <div className="p-5 space-y-4">
              <div className="flex justify-center">
                <GinsengPlantSvg
                  stage={harvestModal.grade.tier === '仙' ? 5 : 4}
                  isPremium={harvestModal.isPremium}
                  size={144}
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="rounded-2xl bg-[#FFF6E5] border-2 border-[#D4A653] p-3">
                  <div className="text-base font-bold text-[#7D4B0E]">得福气值</div>
                  <div className="text-3xl font-extrabold text-[#A81F24] mt-0.5">+{harvestModal.fuqiGained}</div>
                </div>
                <div className="rounded-2xl bg-[#EBF4EC] border-2 border-[#2F5F3D]/50 p-3">
                  <div className="text-base font-bold text-[#224B2D]">涨主参养分</div>
                  <div className="text-3xl font-extrabold text-[#2F5F3D] mt-0.5">+{harvestModal.nutrientGained}</div>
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
                className="cinnabar-btn w-full rounded-2xl py-4 text-xl font-extrabold active:scale-95"
              >
                {state.mainHatchProgress >= 100 ? '✨ 收下并孵新五福！' : '开心收下'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* === 电子恒产地契弹窗 === */}
      {deedModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#1F1813]/72 p-4 backdrop-blur-xs">
          <div className="animate-unfurl w-full max-w-[410px] max-h-[90dvh] overflow-y-auto rounded-3xl scroll-card border-2 border-[#B68332] p-5 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-serif-cn text-2xl font-extrabold text-[#A81F24]">📜 永久恒产地契</h3>
              <button type="button" onClick={() => setDeedModalOpen(false)} className="rounded-full p-2 bg-[#EFE7D6]">
                <X className="h-6 w-6" />
              </button>
            </div>

            <div className="rounded-2xl bg-[#FFF8EB] border-2 border-[#D4A653]/60 p-4 space-y-2 text-lg font-bold">
              <div>主参名字：<span className="text-[#A81F24]">{state.ginsengName}</span></div>
              <div>当前等级：<span className="text-[#2F5F3D]">{mainStage.level}级 · {mainStage.name}</span></div>
              <div>守护天数：<span className="text-[#1F1813]">{state.guardDays} 天</span></div>
              <div>归属门店：<span className="text-[#1F1813]">{state.storeName}</span></div>
            </div>

            <div className="rounded-2xl bg-[#EBF4EC] p-3 text-center text-base font-extrabold text-[#224B2D]">
              永不荒置 · 等级永不降 · 功德永留痕
            </div>

            <div>
              <div className="text-base font-extrabold mb-2">换个主参名字：</div>
              <div className="flex flex-wrap gap-2 mb-2.5">
                {PRESET_GINSENG_NAMES.slice(0, 4).map((p) => (
                  <button
                    key={p}
                    type="button"
                    onClick={() => setRenameDraft(p)}
                    className={`rounded-full px-3.5 py-1.5 text-base font-bold border-2 ${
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
                  className="flex-1 rounded-xl border-2 border-[#C89D53] bg-white px-3 py-2.5 text-lg font-bold"
                />
                <button
                  type="button"
                  onClick={() => {
                    onRename(renameDraft);
                    onNotify(`已改名为「${renameDraft}」`, 'success');
                  }}
                  className="pine-btn rounded-xl px-5 py-2.5 text-base font-extrabold"
                >
                  保存
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* === 帮老友护田弹窗 === */}
      {friendsModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#1F1813]/72 p-4 backdrop-blur-xs">
          <div className="animate-unfurl w-full max-w-[410px] rounded-3xl scroll-card border-2 border-[#2F5F3D] p-5 space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <img src="./assets/avatar-shoupo.webp" alt="参寿婆" className="h-12 w-12 rounded-full border-2 border-[#2F5F3D]" />
                <div>
                  <h3 className="font-serif-cn text-2xl font-extrabold text-[#1F1813]">帮老友护田</h3>
                  <div className="text-sm font-bold text-[#2F5F3D]">绝不偷菜，双方都长福气</div>
                </div>
              </div>
              <button type="button" onClick={() => setFriendsModalOpen(false)} className="rounded-full p-2 bg-[#EFE7D6]">
                <X className="h-6 w-6" />
              </button>
            </div>

            <div className="space-y-3">
              {state.friends.map((friend) => (
                <div key={friend.id} className="rounded-2xl bg-white border-2 border-[#DEC9A2] p-3.5 flex items-center justify-between gap-2">
                  <div>
                    <div className="text-lg font-extrabold text-[#1F1813]">{friend.name}</div>
                    <div className="text-sm font-bold text-[#7D4B0E]">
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
                    className={`shrink-0 rounded-2xl px-4 py-3 text-base font-extrabold active:scale-95 ${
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

      {/* === 参种培育台弹窗 === */}
      {nurseryModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#1F1813]/72 p-4 backdrop-blur-xs">
          <div className="animate-unfurl w-full max-w-[400px] rounded-3xl scroll-card border-2 border-[#C89238] p-5 space-y-4 text-center">
            <div className="flex items-center justify-between">
              <h3 className="font-serif-cn text-2xl font-extrabold text-[#1F1813]">🌱 高级参籽催芽</h3>
              <button type="button" onClick={() => setNurseryModalOpen(false)} className="rounded-full p-2 bg-[#EFE7D6]">
                <X className="h-6 w-6" />
              </button>
            </div>

            <img src="./assets/prop-seed.webp" alt="" className="h-20 mx-auto object-contain" />
            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-2xl bg-[#FFF6E5] border-2 border-[#D4A653] p-3">
                <div className="text-base font-bold text-[#7D4B0E]">待催芽</div>
                <div className="text-3xl font-extrabold text-[#A81F24]">{state.premiumSeedsRaw} 粒</div>
              </div>
              <div className="rounded-2xl bg-[#EBF4EC] border-2 border-[#2F5F3D]/50 p-3">
                <div className="text-base font-bold text-[#224B2D]">可直接播</div>
                <div className="text-3xl font-extrabold text-[#2F5F3D]">{state.premiumSeedsReady} 粒</div>
              </div>
            </div>

            <button
              type="button"
              disabled={state.premiumSeedsRaw <= 0}
              onClick={() => {
                const r = onGerminate();
                onNotify(r.msg, r.ok ? 'success' : 'warn');
              }}
              className={`w-full rounded-2xl py-4 text-xl font-extrabold ${
                state.premiumSeedsRaw > 0 ? 'gold-btn active:scale-95' : 'bg-[#E6DEC9] text-[#7D6C5A]'
              }`}
            >
              {state.premiumSeedsRaw > 0 ? '💧 花 10 露 · 催芽 1 粒' : '暂无待催芽高级籽'}
            </button>
          </div>
        </div>
      )}

      {/* === 善缘露不足弹窗 === */}
      {lowDewModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#1F1813]/72 p-4 backdrop-blur-xs">
          <div className="animate-unfurl w-full max-w-[390px] rounded-3xl scroll-card border-2 border-[#A81F24] p-5 text-center space-y-4">
            <img src="./assets/avatar-zhanglao.webp" alt="参长老" className="h-24 w-24 mx-auto rounded-full border-2 border-[#A81F24]" />
            <h3 className="font-serif-cn text-2xl font-extrabold text-[#A81F24]">善缘露不够啦</h3>
            <p className="text-lg font-bold text-[#3E3024]">听一小段课，或帮老友浇水就能领！</p>
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => {
                  setLowDewModal(false);
                  setFriendsModalOpen(true);
                }}
                className="pine-btn rounded-2xl py-3.5 text-lg font-extrabold"
              >
                帮老友领露
              </button>
              <button
                type="button"
                onClick={() => {
                  setLowDewModal(false);
                  onNavigate('learn');
                }}
                className="cinnabar-btn rounded-2xl py-3.5 text-lg font-extrabold"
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
