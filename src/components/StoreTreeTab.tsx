import React, { useState } from 'react';
import { STORE_LEADERBOARD } from '../data/gameData';
import type { GameState } from '../store/useGameState';
import { Bell, ChevronDown, ChevronUp, Heart, Store, Trophy } from 'lucide-react';
import { soundEngine } from '../utils/audio';

interface StoreTreeTabProps {
  state: GameState;
  onClaimBell: () => void;
  onHangWish: (text: string) => void;
  onOpenSettings: () => void;
  onNotify: (msg: string, type?: 'info' | 'success' | 'warn') => void;
}

const PRESET_WISHES = [
  '愿全家老小平安康宁',
  '祝儿孙顺顺利利',
  '愿门店红红火火',
  '心宽体健享五福',
];

export const StoreTreeTab: React.FC<StoreTreeTabProps> = ({
  state,
  onClaimBell,
  onHangWish,
  onOpenSettings,
  onNotify,
}) => {
  const [wishOpen, setWishOpen] = useState(false);
  const [wishInput, setWishInput] = useState(PRESET_WISHES[0]);
  const [poolOpen, setPoolOpen] = useState(false);

  if (!state.storeBound) {
    return (
      <div className="space-y-4 pb-4">
        <section className="scroll-card rounded-3xl p-6 text-center space-y-3">
          <Store className="h-14 w-14 mx-auto text-[#8C7050]" />
          <h2 className="font-serif-cn text-2xl font-extrabold text-[#1F1813]">暂未绑定门店</h2>
          <p className="text-base font-bold text-[#5C4529] leading-relaxed">
            绑定附近的合作门店后，即可点亮门店大榕树、挂福签并享收成加成！
          </p>
          <button
            type="button"
            onClick={onOpenSettings}
            className="pine-btn rounded-2xl px-6 py-3 text-base font-extrabold active:scale-95"
          >
            前往设置查看模拟开关
          </button>
        </section>
      </div>
    );
  }

  const dynamicRate = state.storePoolYuan / Math.max(1, state.storeTotalContribution);
  const myEstYuan = Math.round(state.myContribution * dynamicRate);

  return (
    <div className="space-y-4 pb-4">
      {/* 1. 门店大榕树大图舞台 */}
      <section className="rounded-3xl border-2 border-[#2F5F3D]/55 bg-gradient-to-b from-[#EBF4EC] via-[#F9F5E8] to-[#EFE5CE] shadow-md p-4 space-y-3">
        <div className="flex items-center justify-between gap-2">
          <div className="min-w-0">
            <h2 className="font-serif-cn text-xl font-extrabold text-[#1F1813] truncate">
              🌳 {state.storeName}
            </h2>
            <div className="mt-1 inline-block rounded-full bg-[#2F5F3D] px-2.5 py-0.5 text-xs font-extrabold text-white">
              门店主参「{state.storeTotem}」· 收成+3%
            </div>
          </div>
          <span className="seal-stamp rounded-2xl px-2.5 py-1.5 text-center shrink-0">
            <div className="text-sm font-extrabold leading-none">第2名</div>
          </span>
        </div>

        <div className="rounded-2xl bg-[#FCF8EE] border-2 border-[#D4B47C]/55 p-3 flex items-end justify-around gap-1">
          <img
            src="./assets/store-tree.webp"
            alt="门店主参村头大榕树"
            className="h-42 w-auto object-contain animate-sway drop-shadow-sm shrink-0"
          />
          <img src="./assets/char-shoupo.webp" alt="参寿婆" className="h-30 w-auto object-contain shrink-0" />
        </div>

        <div className="grid grid-cols-2 gap-2.5">
          <button
            type="button"
            onClick={() => {
              soundEngine.playTap();
              setWishOpen(!wishOpen);
            }}
            className="cinnabar-btn rounded-2xl py-2.5 px-2 flex flex-col items-center justify-center active:scale-95"
          >
            <span className="flex items-center gap-1 text-base font-extrabold whitespace-nowrap">
              <Heart className="h-4 w-4 shrink-0" />
              挂福签
            </span>
            <span className="text-xs font-bold text-[#FDE8BD]">+5 善缘露</span>
          </button>
          <button
            type="button"
            disabled={state.morningBellClaimed}
            onClick={() => {
              onClaimBell();
              onNotify('领到福包：+15 露 +10 福气！', 'success');
            }}
            className={`rounded-2xl py-2.5 px-2 flex flex-col items-center justify-center active:scale-95 ${
              state.morningBellClaimed ? 'bg-[#E5DEC9] text-[#7D6C5A]' : 'gold-btn animate-golden-pulse'
            }`}
          >
            <span className="flex items-center gap-1 text-base font-extrabold whitespace-nowrap">
              <Bell className="h-4 w-4 shrink-0" />
              {state.morningBellClaimed ? '已领福包' : '领福包'}
            </span>
            <span className="text-xs font-bold opacity-95">
              {state.morningBellClaimed ? '明日再来' : '+15露 +10福气'}
            </span>
          </button>
        </div>

        {wishOpen && (
          <div className="rounded-2xl bg-[#FFF8EB] border-2 border-[#D4A653] p-3 space-y-2.5 animate-unfurl">
            <div className="text-sm font-extrabold text-[#A81F24]">点一句祝福挂上大树：</div>
            <div className="grid grid-cols-2 gap-2">
              {PRESET_WISHES.map((w) => (
                <button
                  key={w}
                  type="button"
                  onClick={() => setWishInput(w)}
                  className={`rounded-xl py-2 px-2 text-xs font-bold border-2 ${
                    wishInput === w ? 'bg-[#A81F24] text-white border-[#A81F24]' : 'bg-white text-[#3E3024] border-[#D4B47C]'
                  }`}
                >
                  {w}
                </button>
              ))}
            </div>
            <button
              type="button"
              onClick={() => {
                onHangWish(wishInput);
                setWishOpen(false);
                onNotify('朱红福签已挂上大树，+5 善缘露！', 'success');
              }}
              className="cinnabar-btn w-full rounded-2xl py-2.5 text-base font-extrabold"
            >
              🎋 确认挂上这句福签
            </button>
          </div>
        )}

        <div className="space-y-2">
          {state.wishTags.slice(0, 2).map((tag) => (
            <div
              key={tag.id}
              className="rounded-2xl bg-[#FCECEB] border border-[#C62B30]/35 px-3 py-2 text-sm font-bold text-[#7D181C]"
            >
              🎋 {tag.author}：{tag.text}
            </div>
          ))}
        </div>
      </section>

      {/* 2. 全国门店主参榜 */}
      <section className="scroll-card rounded-3xl p-4 space-y-3">
        <h3 className="font-serif-cn text-xl font-extrabold text-[#1F1813] flex items-center gap-2">
          <Trophy className="h-5 w-5 text-[#B68332]" />
          全国门店主参榜
        </h3>
        <div className="space-y-2">
          {STORE_LEADERBOARD.slice(0, 3).map((st) => (
            <div
              key={st.name}
              className={`rounded-2xl p-3 border-2 flex items-center justify-between gap-2 ${
                st.isCurrent ? 'bg-[#FFF6E5] border-[#D59F43]' : 'bg-white border-[#E5D7BC]'
              }`}
            >
              <div className="flex items-center gap-2 min-w-0">
                <span className="text-xl shrink-0">{st.rank === 1 ? '🏆' : st.rank === 2 ? '🥈' : '🥉'}</span>
                <div className="min-w-0">
                  <div className="text-base font-extrabold text-[#1F1813] truncate">{st.name}</div>
                  <div className="text-xs font-bold text-[#2F5F3D]">
                    「{st.totemName}」 · 全店收成+{st.auraPct}%
                  </div>
                </div>
              </div>
              {st.isCurrent && (
                <span className="rounded-full bg-[#A81F24] px-2.5 py-0.5 text-xs font-extrabold text-white shrink-0">
                  本店
                </span>
              )}
            </div>
          ))}
        </div>
      </section>

      {/* 3. 低调折叠贡献明细（不打扰普通长辈，福士/店长需要时点开） */}
      {state.identity !== 'fuyou' && (
        <section className="rounded-2xl bg-[#FAF5EB]/70 border border-[#DEC9A2] px-3.5 py-2.5">
          <button
            type="button"
            onClick={() => {
              soundEngine.playTap();
              setPoolOpen(!poolOpen);
            }}
            className="w-full flex items-center justify-between text-left"
          >
            <span className="text-xs font-bold text-[#6B5847]">
              门店布施池与我的贡献（{state.myContribution}点）
            </span>
            {poolOpen ? <ChevronUp className="h-4 w-4 text-[#7D4B0E]" /> : <ChevronDown className="h-4 w-4 text-[#7D4B0E]" />}
          </button>

          {poolOpen && (
            <div className="mt-2.5 pt-2.5 border-t border-[#E5D7BC] space-y-2 animate-unfurl">
              <div className="grid grid-cols-2 gap-2.5 text-center">
                <div className="rounded-xl bg-white border border-[#D4A653] p-2.5">
                  <div className="text-xs font-bold text-[#7D4B0E]">当期池({state.poolRatioPct}%)</div>
                  <div className="text-lg font-extrabold text-[#A81F24]">
                    ¥{(state.storePoolYuan / 10000).toFixed(1)}万
                  </div>
                </div>
                <div className="rounded-xl bg-white border border-[#2F5F3D]/40 p-2.5">
                  <div className="text-xs font-bold text-[#224B2D]">参考折算</div>
                  <div className="text-lg font-extrabold text-[#2F5F3D]">
                    ¥{myEstYuan}
                  </div>
                </div>
              </div>
              <p className="text-xs font-bold text-[#5C4529] leading-relaxed">
                听科普会、带新客、做公益都算贡献；比例热调已收拢至「我的 → 设置」。
              </p>
            </div>
          )}
        </section>
      )}
    </div>
  );
};
