import React, { useState } from 'react';
import {
  BLESSING_CHARACTERS,
  BLESSING_MAP,
  FORMATION_PRESETS,
  type BlessingId,
} from '../data/gameData';
import type { GameState, HatchReport } from '../store/useGameState';
import { Share2, Sparkles, Volume2, X } from 'lucide-react';
import { soundEngine, type VoiceClipId } from '../utils/audio';

interface BlessingsTabProps {
  state: GameState;
  onHatch: () => HatchReport | null;
  onExchangeCard: (id: BlessingId) => { ok: boolean; msg: string };
  onSynthesize: () => { ok: boolean; msg: string };
  onSetFormation: (f: 'fulu' | 'kangning' | 'changshou', slots: [BlessingId, BlessingId, BlessingId]) => void;
  onShowHatchModal: (rep: HatchReport) => void;
  onNotify: (msg: string, type?: 'info' | 'success' | 'warn') => void;
}

export const BlessingsTab: React.FC<BlessingsTabProps> = ({
  state,
  onHatch,
  onExchangeCard,
  onSynthesize,
  onSetFormation,
  onShowHatchModal,
  onNotify,
}) => {
  const [posterOpen, setPosterOpen] = useState(false);

  const uniqueOwned = BLESSING_CHARACTERS.filter((c) => (state.blessingCards[c.id] || 0) > 0).length;
  const canSynthesize = uniqueOwned === 5;
  const canHatch = state.mainHatchProgress >= 100;
  const currentFormation =
    FORMATION_PRESETS.find((f) => f.id === state.activeFormation) || FORMATION_PRESETS[0];

  const handleHatch = () => {
    const rep = onHatch();
    if (rep) onShowHatchModal(rep);
    else onNotify('收一茬参攒满 100 养分就能孵啦！', 'info');
  };

  return (
    <div className="space-y-4 pb-4">
      {/* 1. 大字总览：集五福 · 合参大壮 */}
      <section className="scroll-card rounded-3xl p-4 space-y-3">
        <div className="flex items-center justify-between gap-2">
          <h2 className="font-serif-cn text-lg font-extrabold text-[#1F1813] whitespace-nowrap">
            🎴 五福家族 ({uniqueOwned}/5)
          </h2>
          <span className="rounded-full bg-[#FCECEB] border border-[#C62B30]/40 px-2.5 py-0.5 text-xs font-extrabold text-[#A81F24] whitespace-nowrap shrink-0">
            参大壮 {state.dazhuangCount} 尊
          </span>
        </div>

        <div className="rounded-2xl bg-[#FFF8EB] border border-[#D4A653]/60 py-2 px-3 text-center text-sm font-extrabold text-[#5C3F19] leading-snug">
          <div>好德为因</div>
          <div className="text-[#A81F24]">富贵 · 康宁 · 长寿 · 智慧</div>
        </div>

        {/* Hatch or Synthesize Giant CTA */}
        {canSynthesize ? (
          <button
            type="button"
            onClick={() => {
              const r = onSynthesize();
              onNotify(r.msg, r.ok ? 'success' : 'warn');
            }}
            className="cinnabar-btn animate-golden-pulse w-full rounded-2xl py-4 text-xl font-extrabold flex items-center justify-center gap-2 active:scale-95"
          >
            <Sparkles className="h-6 w-6" />
            🔥 五福齐聚！合成「参大壮」
          </button>
        ) : (
          <button
            type="button"
            onClick={handleHatch}
            className={`w-full rounded-2xl py-4 text-xl font-extrabold flex items-center justify-center gap-2 active:scale-95 ${
              canHatch ? 'gold-btn animate-golden-pulse' : 'bg-[#EAE2D2] text-[#6B5A48]'
            }`}
          >
            <Sparkles className="h-6 w-6" />
            {canHatch ? '✨ 点我孵化新五福！' : `养分 ${Math.min(100, state.mainHatchProgress)}/100（满100可孵）`}
          </button>
        )}
      </section>

      {/* 2. 5 位五福大字大图角色卡（少字 · 真人配音！） */}
      <section className="grid grid-cols-2 gap-3">
        {BLESSING_CHARACTERS.map((char) => {
          const count = state.blessingCards[char.id] || 0;
          const owned = count > 0;
          const voiceClip = `char_${char.id}` as VoiceClipId;

          return (
            <div
              key={char.id}
              className={`scroll-card rounded-3xl p-3 flex flex-col items-center justify-between text-center ${
                owned ? 'border-[#C89D53]' : 'opacity-85 border-dashed border-[#CBBBA0]'
              }`}
            >
              <div className="w-full flex items-center justify-between">
                <span
                  className="rounded-full px-2.5 py-0.5 text-sm font-extrabold text-white"
                  style={{ backgroundColor: char.accentColor }}
                >
                  {char.blessing}
                </span>
                <span
                  className={`text-sm font-extrabold ${
                    owned ? 'text-[#2F5F3D]' : 'text-[#8C7B68]'
                  }`}
                >
                  {owned ? `×${count}` : '未有'}
                </span>
              </div>

              <img
                src={char.sprite}
                alt={char.name}
                onClick={() => soundEngine.playClip(voiceClip)}
                className={`my-2 h-36 w-auto object-contain cursor-pointer active:scale-95 transition ${
                  owned ? '' : 'grayscale opacity-50'
                }`}
              />

              <div className="font-serif-cn text-xl font-extrabold text-[#1F1813]">{char.name}</div>

              <div className="mt-2.5 w-full space-y-2">
                <button
                  type="button"
                  onClick={() => soundEngine.playClip(voiceClip)}
                  className="w-full rounded-xl bg-[#FAF2E0] border border-[#D4B47C] py-2 text-sm font-extrabold text-[#7D4B0E] flex items-center justify-center gap-1 active:scale-95"
                >
                  <Volume2 className="h-4 w-4 text-[#A81F24]" />
                  听TA说话
                </button>

                {count > 1 && (
                  <button
                    type="button"
                    onClick={() => {
                      const r = onExchangeCard(char.id);
                      onNotify(r.msg, r.ok ? 'success' : 'info');
                    }}
                    className="w-full rounded-xl bg-[#FFF3D8] border-2 border-[#D4A653] py-2 text-sm font-extrabold text-[#8A4809] active:scale-95"
                  >
                    多余换+{char.exchangeFuqi}福气
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </section>

      {/* 3. 五福参阵 · 发微信群大字海报 */}
      <section className="scroll-card rounded-3xl p-4 space-y-3">
        <h3 className="font-serif-cn text-2xl font-extrabold text-[#1F1813]">🎋 五福参阵</h3>

        <div className="grid grid-cols-3 gap-2">
          {FORMATION_PRESETS.map((preset) => (
            <button
              key={preset.id}
              type="button"
              onClick={() =>
                onSetFormation(preset.id, [
                  preset.slots[0].defaultChar,
                  preset.slots[1].defaultChar,
                  preset.slots[2].defaultChar,
                ])
              }
              className={`rounded-2xl py-2.5 text-base font-extrabold border-2 ${
                state.activeFormation === preset.id
                  ? 'bg-[#A81F24] text-white border-[#A81F24]'
                  : 'bg-white text-[#3E3024] border-[#D4B47C]'
              }`}
            >
              {preset.name.slice(-3)}
            </button>
          ))}
        </div>

        <div className="rounded-2xl border-2 border-[#C89D53]/70 bg-gradient-to-b from-[#FAF3E3] to-[#EFE4CC] p-3.5 text-center">
          <div className="grid grid-cols-3 items-end gap-1">
            {[1, 0, 2].map((slotIdx) => {
              const charId = state.formationSlots[slotIdx] || currentFormation.slots[slotIdx].defaultChar;
              const char = BLESSING_MAP[charId];
              return (
                <div key={slotIdx} className="flex flex-col items-center">
                  <img
                    src={char.sprite}
                    alt={char.name}
                    className={`${slotIdx === 0 ? 'h-32' : 'h-24'} w-auto object-contain drop-shadow`}
                  />
                  <span className="mt-1 text-sm font-extrabold text-[#4A351D]">{char.name}</span>
                </div>
              );
            })}
          </div>
        </div>

        <button
          type="button"
          onClick={() => {
            soundEngine.playTap();
            setPosterOpen(true);
          }}
          className="pine-btn w-full rounded-2xl py-3.5 text-lg font-extrabold flex items-center justify-center gap-2 active:scale-95"
        >
          <Share2 className="h-5 w-5" />
          生成大字海报 · 发给家人
        </button>
      </section>

      {/* Poster Modal */}
      {posterOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#1F1813]/75 p-4 backdrop-blur-xs">
          <div className="animate-unfurl w-full max-w-[390px] rounded-3xl overflow-hidden border-4 border-[#D59F43] bg-[#FAF4E6] shadow-2xl">
            <div className="bg-[#A81F24] p-4 text-center text-white relative">
              <button
                type="button"
                onClick={() => setPosterOpen(false)}
                className="absolute right-3 top-3 rounded-full bg-black/25 p-1.5 text-white"
              >
                <X className="h-6 w-6" />
              </button>
              <h3 className="font-serif-cn text-2xl font-extrabold">我的「{state.ginsengName}」福田</h3>
              <p className="text-base font-bold text-[#FCEBC9] mt-1">已集齐 {uniqueOwned}/5 新五福</p>
            </div>
            <div className="p-4 text-center space-y-3">
              <img src="./assets/family-banner.webp" alt="全家福" className="w-full rounded-2xl border-2 border-[#D4A653]" />
              <div className="text-lg font-extrabold text-[#A81F24]">{currentFormation.name}</div>
              <div className="text-base font-bold text-[#3E3024]">邀您一起免费种好参、到店喝热参茶！</div>
              <button
                type="button"
                onClick={() => {
                  onNotify('请直接截屏发到微信群给老伴和儿女！', 'success');
                  setPosterOpen(false);
                }}
                className="cinnabar-btn w-full rounded-2xl py-3.5 text-lg font-extrabold"
              >
                截屏发微信 · 返回
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
