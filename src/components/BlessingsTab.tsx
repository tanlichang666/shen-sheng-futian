import React, { useState } from 'react';
import {
  BLESSING_CHARACTERS,
  BLESSING_MAP,
  FORMATION_PRESETS,
  type BlessingCharacter,
  type BlessingId,
} from '../data/gameData';
import type { GameState, HatchReport } from '../store/useGameState';
import { Award, Flame, Share2, Sparkles, Volume2, X } from 'lucide-react';
import { soundEngine } from '../utils/audio';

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
  const [inspectChar, setInspectChar] = useState<BlessingCharacter | null>(null);
  const [posterOpen, setPosterOpen] = useState(false);

  const uniqueOwned = BLESSING_CHARACTERS.filter((c) => (state.blessingCards[c.id] || 0) > 0).length;
  const canSynthesize = uniqueOwned === 5;
  const canHatch = state.mainHatchProgress >= 100;
  const pityLeft = Math.max(1, 10 - state.pityCounter);

  const currentFormation =
    FORMATION_PRESETS.find((f) => f.id === state.activeFormation) || FORMATION_PRESETS[0];

  const handleHatch = () => {
    const rep = onHatch();
    if (rep) onShowHatchModal(rep);
    else onNotify('主参养分满 100 即可孵化一位新五福参灵，快去收一茬参吧！', 'info');
  };

  return (
    <div className="space-y-3.5 pb-4">
      {/* 1. 新五福因果总览 & 孵化入口 */}
      <section className="scroll-card rounded-3xl p-4 space-y-3">
        <div className="flex items-start justify-between gap-2">
          <div>
            <span className="seal-stamp rounded px-2 py-0.5 text-xs font-bold">新五福体系</span>
            <h2 className="mt-1 font-serif-cn text-2xl font-bold text-[#2B231D]">
              五福参灵家族图鉴 ({uniqueOwned}/5)
            </h2>
          </div>
          <div className="text-right">
            <div className="text-xs text-[#6B5847]">已有参大壮</div>
            <div className="text-xl font-extrabold text-[#A81F24]">{state.dazhuangCount} 尊</div>
          </div>
        </div>

        {/* Causal Pill Chain: 好德(因) → 富贵·康宁·长寿·智慧(果) */}
        <div className="rounded-2xl bg-[#FFF8EB] border border-[#D4A653]/55 p-3">
          <div className="flex items-center justify-center flex-wrap gap-1.5 text-xs font-bold">
            <span className="rounded-full bg-[#A81F24] px-2.5 py-1 text-white">好德（因）</span>
            <span className="text-[#B68332]">──▶</span>
            {['富贵', '康宁', '长寿', '智慧'].map((w) => (
              <span key={w} className="rounded-full bg-[#EFE5CF] border border-[#C89F57]/60 px-2.5 py-1 text-[#5C3F19]">
                {w}
              </span>
            ))}
            <span className="text-[11px] text-[#7D571D]">（四果）</span>
          </div>
          <p className="mt-1.5 text-center text-xs text-[#6B5847]">
            以「智慧」替代忌讳旧词 · 德不配位必有灾殃，修行从「好德」用功
          </p>
        </div>

        {/* Hatch Bar + 10-pull SSR Pity */}
        <div className="rounded-2xl bg-[#FAF4E8] border border-[#DEC9A2] p-3 space-y-2">
          <div className="flex items-center justify-between text-sm font-bold">
            <span>主参孵化养分：{Math.min(100, state.mainHatchProgress)} / 100</span>
            <span className="text-xs text-[#A81F24]">
              距保底 SSR 参长老仅差 {pityLeft} 次
            </span>
          </div>
          <div className="h-3 w-full overflow-hidden rounded-full bg-[#E6DAC4]">
            <div
              className="h-full rounded-full bg-gradient-to-r from-[#D59F43] to-[#C62B30] transition-all duration-500"
              style={{ width: `${Math.min(100, state.mainHatchProgress)}%` }}
            />
          </div>
          <button
            type="button"
            onClick={handleHatch}
            className={`w-full rounded-2xl py-3 text-base font-bold flex items-center justify-center gap-1.5 transition active:scale-[0.98] ${
              canHatch ? 'gold-btn animate-golden-pulse' : 'bg-[#EAE2D2] text-[#7D6C5A]'
            }`}
          >
            <Sparkles className="h-5 w-5 shrink-0" />
            <span>{canHatch ? '✨ 立即孵化 1 位新五福参灵！' : '满 100 养分即可孵化新五福'}</span>
          </button>
        </div>
      </section>

      {/* 2. 五福参灵 5 张正式 2D 水墨角色卡 */}
      <section className="grid grid-cols-2 gap-2.5">
        {BLESSING_CHARACTERS.map((char) => {
          const count = state.blessingCards[char.id] || 0;
          const owned = count > 0;
          return (
            <div
              key={char.id}
              className={`scroll-card rounded-2xl p-3 flex flex-col justify-between transition ${
                owned ? 'border-[#C89D53]/70' : 'opacity-85 border-dashed border-[#CBBBA0]'
              }`}
            >
              <button
                type="button"
                onClick={() => {
                  soundEngine.playTap();
                  setInspectChar(char);
                }}
                className="text-left"
              >
                <div className="flex items-center justify-between gap-1">
                  <span
                    className="rounded-md px-2 py-0.5 text-xs font-extrabold text-white"
                    style={{ backgroundColor: char.accentColor }}
                  >
                    {char.rarity} · {char.blessing}
                  </span>
                  <span
                    className={`rounded-full px-2 py-0.5 text-xs font-bold ${
                      owned ? 'bg-[#E7F1E8] text-[#2F5B3A]' : 'bg-[#EFE7D6] text-[#857560]'
                    }`}
                  >
                    {owned ? `已有 ×${count}` : '待孵化'}
                  </span>
                </div>

                <div className="relative my-2 flex justify-center">
                  <img
                    src={char.sprite}
                    alt={char.name}
                    className={`h-32 w-auto object-contain transition ${owned ? '' : 'grayscale opacity-55'}`}
                  />
                </div>

                <div className="text-center">
                  <div className="font-serif-cn text-lg font-bold text-[#2B231D]">
                    {char.name}
                    <span className="ml-1 text-xs font-sans font-normal text-[#6B5847]">({char.familyTitle})</span>
                  </div>
                  <div className="text-xs text-[#6B5847] mt-0.5 line-clamp-1">{char.roleTag}</div>
                </div>
              </button>

              {/* Exit A: Exchange duplicate card for 福气值 */}
              <div className="mt-2.5 pt-2 border-t border-[#EAE0CE]">
                {count > 1 ? (
                  <button
                    type="button"
                    onClick={() => {
                      const r = onExchangeCard(char.id);
                      onNotify(r.msg, r.ok ? 'success' : 'info');
                    }}
                    className="w-full rounded-xl bg-[#FFF3D8] border border-[#D4A653] py-2 text-xs font-bold text-[#8E5611] active:scale-95"
                  >
                    多余 1 张换 +{char.exchangeFuqi} 福气
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => {
                      soundEngine.speak(char.quote);
                      setInspectChar(char);
                    }}
                    className="w-full rounded-xl bg-[#FAF4E8] py-2 text-xs font-bold text-[#5C4B3B] flex items-center justify-center gap-1 active:scale-95"
                  >
                    <Volume2 className="h-3.5 w-3.5 text-[#A81F24]" />
                    听{char.name}说一句
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </section>

      {/* 3. 出口 B & C：集齐合成「参大壮」+ IP 手办与联合创始人荣誉晋升 */}
      <section className="rounded-3xl border-2 border-[#C62B30]/50 bg-gradient-to-b from-[#FFF8EC] to-[#FCEEE3] p-4 space-y-3 shadow-sm">
        <div className="flex items-center gap-2">
          <span className="seal-stamp h-9 w-9 rounded-xl flex items-center justify-center text-lg font-bold">壮</span>
          <div>
            <h3 className="font-serif-cn text-xl font-bold text-[#A81F24]">集五福 · 合成稀世「参大壮」</h3>
            <p className="text-xs text-[#6B4A35]">阶段终极目标 · 10/20/25公分定稿 IP 手办 + 荣誉晋升</p>
          </div>
        </div>

        <div className="space-y-2 text-sm text-[#4A372A]">
          <div className="rounded-xl bg-white/85 p-2.5 border border-[#E5C898] flex items-start gap-2">
            <Flame className="h-5 w-5 text-[#C62B30] shrink-0 mt-0.5" />
            <div>
              <strong>1 尊参大壮直兑：</strong>等价 800 福气值品牌实物礼盒 + 获赠定稿五福收藏摆件（10/20/25cm 档位）！
            </div>
          </div>
          <div className="rounded-xl bg-white/85 p-2.5 border border-[#E5C898] flex items-start gap-2">
            <Award className="h-5 w-5 text-[#B68332] shrink-0 mt-0.5" />
            <div>
              <strong>荣誉晋升出口：</strong>五福集满并达标，逐级授予门店「联合创始人 / 联合股东」荣誉称号；攒 3~5 尊冲刺年度长白山溯源游！
            </div>
          </div>
        </div>

        <button
          type="button"
          disabled={!canSynthesize}
          onClick={() => {
            const r = onSynthesize();
            onNotify(r.msg, r.ok ? 'success' : 'warn');
          }}
          className={`w-full rounded-2xl py-3.5 text-lg font-bold flex items-center justify-center gap-2 transition active:scale-[0.98] ${
            canSynthesize ? 'cinnabar-btn animate-golden-pulse' : 'bg-[#E8DFCE] text-[#857560]'
          }`}
        >
          <Sparkles className="h-5 w-5" />
          {canSynthesize ? '🔥 五福齐聚！一键合成「参大壮」' : `还差 ${5 - uniqueOwned} 位五福即可合成参大壮`}
        </button>
      </section>

      {/* 4. 五福参阵（主参 + 辅参 + 配参 摆阵与大字海报分享） */}
      <section className="scroll-card rounded-3xl p-4 space-y-3">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="font-serif-cn text-xl font-bold text-[#2B231D]">🎋 五福参阵 · 水墨摆阵</h3>
            <p className="text-xs text-[#6B5847]">挑选心仪阵法，一键生成大字参田海报发家族微信群</p>
          </div>
        </div>

        {/* Formation Selector */}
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
              className={`rounded-xl py-2 px-1.5 text-center border text-xs font-bold transition ${
                state.activeFormation === preset.id
                  ? 'bg-[#A81F24] text-white border-[#A81F24]'
                  : 'bg-[#FFFDF8] text-[#5C4B3B] border-[#D4B47C]'
              }`}
            >
              <div>{preset.name}</div>
              <div className="text-[10px] opacity-85 mt-0.5">{preset.subtitle.split('·')[0]}</div>
            </button>
          ))}
        </div>

        {/* Ink-Scroll Formation Stage */}
        <div className="relative overflow-hidden rounded-2xl border-2 border-[#C89D53]/70 bg-gradient-to-b from-[#FAF3E3] to-[#EFE4CC] p-3.5 text-center">
          <div className="font-serif-cn text-lg font-bold text-[#A81F24]">{currentFormation.name}</div>
          <div className="text-xs text-[#6B5847] mb-2">{currentFormation.blessingQuote}</div>

          <div className="grid grid-cols-3 items-end gap-2 pt-1">
            {[1, 0, 2].map((slotIdx) => {
              const charId = state.formationSlots[slotIdx] || currentFormation.slots[slotIdx].defaultChar;
              const char = BLESSING_MAP[charId];
              const isCenter = slotIdx === 0;
              return (
                <div key={slotIdx} className="flex flex-col items-center">
                  <img
                    src={char.sprite}
                    alt={char.name}
                    className={`${isCenter ? 'h-32' : 'h-24'} w-auto object-contain drop-shadow`}
                  />
                  <span className="mt-1 rounded-full bg-[#FFFDF8] border border-[#C89D53] px-2 py-0.5 text-[11px] font-bold text-[#5C4529]">
                    {currentFormation.slots[slotIdx].role} · {char.name}
                  </span>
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
            soundEngine.speak('水墨大字参田海报已经为您铺开啦！长按或截屏就能直接发给老伴和儿女看！');
          }}
          className="pine-btn w-full rounded-2xl py-3 text-base font-bold flex items-center justify-center gap-2 active:scale-95"
        >
          <Share2 className="h-5 w-5" />
          一键生成大字水墨参田海报（转微信群）
        </button>
      </section>

      {/* Character Story Modal */}
      {inspectChar && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#2B231D]/65 p-4 backdrop-blur-xs">
          <div className="animate-unfurl w-full max-w-[400px] rounded-3xl scroll-card border-2 border-[#C89D53] p-4 space-y-3">
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-2">
                <span
                  className="rounded-lg px-2.5 py-1 text-xs font-extrabold text-white"
                  style={{ backgroundColor: inspectChar.accentColor }}
                >
                  新五福 · {inspectChar.blessing} ({inspectChar.rarity})
                </span>
              </div>
              <button type="button" onClick={() => setInspectChar(null)} className="rounded-full p-2 bg-[#EFE7D6]">
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="flex items-center gap-3">
              <img src={inspectChar.sprite} alt={inspectChar.name} className="h-36 w-auto object-contain shrink-0" />
              <div className="space-y-1.5">
                <h3 className="font-serif-cn text-2xl font-bold text-[#2B231D]">
                  {inspectChar.name}
                  <span className="block text-sm font-sans font-bold text-[#8A5B14]">{inspectChar.familyTitle} · {inspectChar.roleTag}</span>
                </h3>
                <p className="text-xs text-[#5C4B3B] leading-relaxed">{inspectChar.duty}</p>
                <div className="text-xs font-bold text-[#3F6A4A]">
                  孵化概率 {inspectChar.probability}% ｜ 单卡可换 {inspectChar.exchangeFuqi} 福气值
                </div>
              </div>
            </div>
            <div className="rounded-2xl bg-[#FFF8EB] border border-[#D4A653]/60 p-3 text-sm text-[#3E2F23] leading-relaxed">
              “{inspectChar.quote}”
            </div>
            <button
              type="button"
              onClick={() => soundEngine.speak(inspectChar.quote)}
              className="cinnabar-btn w-full rounded-2xl py-3 text-base font-bold flex items-center justify-center gap-2"
            >
              <Volume2 className="h-5 w-5" />
              语音朗读{inspectChar.name}寄语
            </button>
          </div>
        </div>
      )}

      {/* Shareable Giant-Text Ink Poster Modal */}
      {posterOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#2B231D]/75 p-4 backdrop-blur-xs overflow-y-auto">
          <div className="animate-unfurl w-full max-w-[390px] rounded-3xl overflow-hidden border-4 border-[#D59F43] bg-[#FAF4E6] shadow-2xl my-auto">
            <div className="bg-[#A81F24] p-4 text-center text-white relative">
              <button
                type="button"
                onClick={() => setPosterOpen(false)}
                className="absolute right-3 top-3 rounded-full bg-black/25 p-1.5 text-white"
              >
                <X className="h-5 w-5" />
              </button>
              <div className="text-xs tracking-widest text-[#FCE4B3]">长白山人参 × 回家种田</div>
              <h3 className="font-serif-cn text-2xl font-bold mt-1">我的「{state.ginsengName}」福田画卷</h3>
              <p className="text-sm text-[#FCEBC9] mt-0.5">已悉心守护 {state.guardDays} 天 · 集齐 {uniqueOwned}/5 新五福</p>
            </div>
            <div className="p-4 text-center space-y-3">
              <img src="./assets/family-banner.webp" alt="五福全家福" className="w-full rounded-2xl border-2 border-[#D4A653]/60 shadow" />
              <div className="rounded-2xl bg-white border border-[#DEC9A2] p-3">
                <div className="font-serif-cn text-xl font-bold text-[#A81F24]">{currentFormation.name}</div>
                <p className="text-sm text-[#4F3F32] mt-1">{currentFormation.blessingQuote}</p>
              </div>
              <div className="flex items-center justify-between rounded-2xl bg-[#FFF6E5] border border-[#D4A653] p-3 text-left">
                <div>
                  <div className="text-base font-bold text-[#2B231D]">邀您一起免费种福田</div>
                  <div className="text-xs text-[#6B5847]">归属门店：{state.storeName} · 到店免费领参茶</div>
                </div>
                <img src="./assets/logo-seal.png" alt="印章" className="h-12 w-12 rounded-lg bg-white p-1 border border-[#A81F24]/30" />
              </div>
              <button
                type="button"
                onClick={() => {
                  soundEngine.playTap();
                  onNotify('请直接截屏发到微信家族群，邀亲友一起帮爸妈种福田！', 'success');
                  setPosterOpen(false);
                }}
                className="cinnabar-btn w-full rounded-2xl py-3 text-base font-bold"
              >
                截屏分享给亲友 · 返回福田
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
