import React, { useState } from 'react';
import { STORE_LEADERBOARD } from '../data/gameData';
import type { GameState } from '../store/useGameState';
import { Bell, CheckCircle2, Coins, Heart, Sparkles, Trophy, TrendingUp } from 'lucide-react';
import { soundEngine } from '../utils/audio';

interface StoreTreeTabProps {
  state: GameState;
  onClaimBell: () => void;
  onHangWish: (text: string) => void;
  onNotify: (msg: string, type?: 'info' | 'success' | 'warn') => void;
}

const PRESET_WISHES = [
  '愿全家老小平安康宁',
  '祝儿孙学业事业顺遂',
  '愿门店红红火火，大家共荣',
  '心宽体健，天天种福田',
];

export const StoreTreeTab: React.FC<StoreTreeTabProps> = ({
  state,
  onClaimBell,
  onHangWish,
  onNotify,
}) => {
  const [rankTab, setRankTab] = useState<'store' | 'harvest' | 'family'>('store');
  const [wishOpen, setWishOpen] = useState(false);
  const [wishInput, setWishInput] = useState(PRESET_WISHES[0]);
  const [showContribDetail, setShowContribDetail] = useState(false);

  const dynamicRate = state.storePoolYuan / Math.max(1, state.storeTotalContribution);
  const myEstYuan = Math.round(state.myContribution * dynamicRate);

  return (
    <div className="space-y-3.5 pb-4">
      {/* 1. 门店主参「村头大榕树」视觉展示 */}
      <section className="relative overflow-hidden rounded-3xl border-2 border-[#3F6A4A]/55 bg-gradient-to-b from-[#EDF4EC] via-[#F7F3E6] to-[#EFE5CE] shadow-md p-4">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <span className="inline-flex items-center gap-1 rounded-full bg-[#3F6A4A] px-2.5 py-0.5 text-xs font-bold text-white whitespace-nowrap">
              🌳 独立商业展示 · 村头大榕树
            </span>
            <h2 className="mt-1.5 font-serif-cn text-xl font-bold text-[#2B231D] leading-snug">
              {state.storeName} ·「{state.storeTotem}」
            </h2>
            <p className="text-xs text-[#4F5F4B] mt-0.5 font-bold">
              布施分配越多，门店主参越茁壮！全店一荣俱荣
            </p>
          </div>
          <span className="seal-stamp rounded-xl px-2.5 py-1.5 text-center leading-tight shrink-0 whitespace-nowrap">
            <div className="text-[11px] opacity-90">全国榜</div>
            <div className="text-sm font-bold">第2名</div>
          </span>
        </div>

        {/* Store Main Tree Illustration + Hanging Red Wish Tags */}
        <div className="relative my-3 rounded-2xl bg-[#FFFDF8]/85 border border-[#C6B48E]/60 p-3 overflow-hidden">
          <div className="flex items-center justify-between gap-3">
            {/* Lush SVG Store Banyan-Ginseng Totem */}
            <div className="relative flex-1 flex flex-col items-center">
              <svg width="168" height="132" viewBox="0 0 180 140" fill="none" className="animate-sway">
                <circle cx="90" cy="56" r="52" fill="#D5E8D4" fillOpacity="0.6" />
                <ellipse cx="90" cy="126" rx="58" ry="10" fill="#7D6244" fillOpacity="0.28" />
                {/* Trunk */}
                <path d="M78 122 C82 98, 82 82, 84 62 L96 62 C98 82, 98 98, 102 122 Z" fill="#8B633C" stroke="#573B21" strokeWidth="2.2" />
                <path d="M84 82 C70 72, 62 66, 54 62" stroke="#6E4B2B" strokeWidth="4" strokeLinecap="round" />
                <path d="M96 80 C110 70, 118 64, 128 60" stroke="#6E4B2B" strokeWidth="4" strokeLinecap="round" />
                {/* Lush Canopy */}
                <circle cx="90" cy="48" r="34" fill="#467652" stroke="#2D5236" strokeWidth="2" />
                <circle cx="58" cy="58" r="24" fill="#588B63" stroke="#2D5236" strokeWidth="2" />
                <circle cx="122" cy="58" r="24" fill="#588B63" stroke="#2D5236" strokeWidth="2" />
                <circle cx="76" cy="34" r="20" fill="#6BA172" />
                <circle cx="106" cy="36" r="18" fill="#6BA172" />
                {/* Red Ginseng Fruit Clusters & Hanging Red Wish Ribbons */}
                <rect x="48" y="70" width="9" height="22" rx="3" fill="#C62B30" stroke="#F8D98E" strokeWidth="1.2" />
                <rect x="122" y="68" width="9" height="22" rx="3" fill="#C62B30" stroke="#F8D98E" strokeWidth="1.2" />
                <rect x="68" y="64" width="8" height="20" rx="3" fill="#D4353A" stroke="#F8D98E" strokeWidth="1.1" />
                <circle cx="90" cy="24" r="5" fill="#D9363B" />
                <circle cx="83" cy="29" r="4.5" fill="#C62B30" />
                <circle cx="97" cy="29" r="4.5" fill="#C62B30" />
              </svg>
              <div className="text-xs font-bold text-[#2F5B3A] bg-[#E7F1E8] px-3 py-1 rounded-full">
                布施繁茂 5 阶 · 326 位本店会员共护
              </div>
            </div>

            <div className="w-24 flex flex-col items-center shrink-0">
              <img src="./assets/char-shoupo.webp" alt="参寿婆" className="h-28 object-contain" />
              <span className="text-[11px] font-bold text-[#3F6A4A] bg-white/90 px-2 py-0.5 rounded-full border border-[#3F6A4A]/30">
                参寿婆迎客
              </span>
            </div>
          </div>

          {/* Store Aura Banner */}
          <div className="mt-3 rounded-xl bg-[#E7F1E8] border border-[#3F6A4A]/35 p-2.5 flex items-center justify-between gap-2">
            <div>
              <div className="text-sm font-bold text-[#264E30]">✨ 全店树荫光环生效中</div>
              <div className="text-xs text-[#3D6346]">本店会员轮作收成 <strong>+3%</strong> ｜ 到店兑礼享 <strong>95折</strong>（全店普惠）</div>
            </div>
          </div>

          {/* Action Buttons: Hang Wish Tag & Morning/Evening Bell */}
          <div className="mt-3 grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={() => {
                soundEngine.playTap();
                setWishOpen(!wishOpen);
              }}
              className="cinnabar-btn rounded-xl py-3 px-2 text-sm font-bold flex items-center justify-center gap-1.5 active:scale-95"
            >
              <Heart className="h-4 w-4" />
              挂朱红福签 (+5露)
            </button>
            <button
              type="button"
              disabled={state.morningBellClaimed}
              onClick={() => {
                onClaimBell();
                onNotify('晨钟晚钟定时福包已领：+15 善缘露 +10 福气值！', 'success');
              }}
              className={`rounded-xl py-3 px-2 text-sm font-bold flex items-center justify-center gap-1.5 active:scale-95 ${
                state.morningBellClaimed
                  ? 'bg-[#E5DEC9] text-[#857560]'
                  : 'gold-btn animate-golden-pulse'
              }`}
            >
              <Bell className="h-4 w-4" />
              {state.morningBellClaimed ? '✓ 今日钟福已领' : '晨钟晚钟领福包'}
            </button>
          </div>

          {/* Wish Tag Drawer */}
          {wishOpen && (
            <div className="mt-3 rounded-2xl bg-[#FFF8EB] border border-[#D4A653]/60 p-3 space-y-2 animate-unfurl">
              <div className="text-sm font-bold text-[#A81F24]">选一句祝福挂到本店「{state.storeTotem}」枝头：</div>
              <div className="flex flex-wrap gap-1.5">
                {PRESET_WISHES.map((w) => (
                  <button
                    key={w}
                    type="button"
                    onClick={() => setWishInput(w)}
                    className={`rounded-full px-2.5 py-1 text-xs font-bold border ${
                      wishInput === w ? 'bg-[#A81F24] text-white border-[#A81F24]' : 'bg-white text-[#5C4B3B] border-[#D4B47C]'
                    }`}
                  >
                    {w}
                  </button>
                ))}
              </div>
              <div className="flex gap-2">
                <input
                  type="text"
                  maxLength={24}
                  value={wishInput}
                  onChange={(e) => setWishInput(e.target.value)}
                  className="flex-1 rounded-xl border border-[#C89D53] bg-white px-3 py-2 text-sm font-bold"
                />
                <button
                  type="button"
                  onClick={() => {
                    onHangWish(wishInput);
                    setWishOpen(false);
                    onNotify('福签已高高挂上门店大榕树，+5 善缘露！', 'success');
                  }}
                  className="cinnabar-btn rounded-xl px-4 py-2 text-sm font-bold shrink-0"
                >
                  挂上
                </button>
              </div>
            </div>
          )}

          {/* Scrolling Recent Wish Tags */}
          <div className="mt-2.5 flex gap-2 overflow-x-auto no-scrollbar pb-0.5">
            {state.wishTags.map((tag) => (
              <div
                key={tag.id}
                className="shrink-0 rounded-xl bg-[#FCECEB] border border-[#C62B30]/30 px-2.5 py-1.5 text-xs text-[#8C1B20]"
              >
                <span className="font-bold">🎋 {tag.author}：</span>
                <span>{tag.text}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 2. 账本 B · 公共布施可分配池 & 个人贡献值看板 */}
      <section className="scroll-card rounded-3xl p-4 space-y-3">
        <div className="flex items-center justify-between">
          <div>
            <span className="rounded-full bg-[#B68332]/15 px-2.5 py-0.5 text-xs font-bold text-[#8A5B14]">
              账本 B · 独立经营线（与成长线互不消耗）
            </span>
            <h3 className="mt-1 font-serif-cn text-xl font-bold text-[#2B231D] flex items-center gap-1.5">
              <Coins className="h-5 w-5 text-[#B68332]" />
              门店公共布施池与我的贡献值
            </h3>
          </div>
        </div>

        {/* Formula Visualization */}
        <div className="grid grid-cols-3 gap-2 text-center">
          <div className="rounded-2xl bg-[#FFF7E6] border border-[#D4A653]/50 p-2.5">
            <div className="text-[11px] font-bold text-[#7D571D]">本期布施池({state.poolRatioPct}%)</div>
            <div className="text-lg font-extrabold text-[#A81F24] mt-0.5">
              ¥{(state.storePoolYuan / 10000).toFixed(1)}万
            </div>
          </div>
          <div className="rounded-2xl bg-[#FAF4E8] border border-[#D4B47C]/50 p-2.5">
            <div className="text-[11px] font-bold text-[#6B5847]">当期动态汇率</div>
            <div className="text-lg font-extrabold text-[#2B231D] mt-0.5">
              ¥{dynamicRate.toFixed(1)}/点
            </div>
          </div>
          <div className="rounded-2xl bg-[#EBF4EC] border border-[#3F6A4A]/40 p-2.5">
            <div className="text-[11px] font-bold text-[#2F5B3A]">我的参考额度</div>
            <div className="text-lg font-extrabold text-[#3F6A4A] mt-0.5">¥{myEstYuan}</div>
          </div>
        </div>

        <div className="rounded-2xl bg-[#FAF5EB] border border-[#E0CEAC] p-3 text-sm space-y-1">
          <div className="flex items-center justify-between font-bold">
            <span>我的本期贡献值：</span>
            <span className="text-[#A81F24] text-lg">{state.myContribution} 点</span>
          </div>
          <p className="text-xs text-[#6B5847] leading-relaxed">
            <strong>公允透明规则：</strong>不做“成交一单就拿一单”的即时返佣；按<strong>「当期布施池 ÷ 全员总贡献值」每月统一分配一次</strong>——听科普会、带新客、做公益都计贡献，池里有多少分多少！
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            soundEngine.playTap();
            setShowContribDetail(!showContribDetail);
          }}
          className="w-full rounded-xl bg-[#FFFDF8] border border-[#C89D53]/60 py-2.5 text-sm font-bold text-[#7D5218] flex items-center justify-center gap-1.5"
        >
          <TrendingUp className="h-4 w-4" />
          {showContribDetail ? '收起贡献明细与审批记录 ▲' : '查看我的贡献明细与审批记录 ▼'}
        </button>

        {showContribDetail && (
          <div className="space-y-2 animate-unfurl">
            {state.contributionLogs.map((item) => (
              <div key={item.id} className="rounded-xl bg-white border border-[#E6D8BC] p-2.5 flex items-center justify-between gap-2">
                <div>
                  <div className="text-sm font-bold text-[#2B231D]">{item.title}</div>
                  <div className="text-xs text-[#7D6B59]">{item.time} · {item.status}</div>
                </div>
                <span className="rounded-full bg-[#EBF4EC] px-2.5 py-1 text-sm font-bold text-[#3F6A4A] shrink-0">
                  +{item.points} 点
                </span>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* 3. 多维荣誉排行榜（只比布施、守护与丰收，不涉现金） */}
      <section className="scroll-card rounded-3xl p-4 space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="font-serif-cn text-xl font-bold text-[#2B231D] flex items-center gap-1.5">
            <Trophy className="h-5 w-5 text-[#B68332]" />
            福田光荣榜
          </h3>
          <span className="text-xs text-[#6B5847]">良性共修榜</span>
        </div>

        <div className="grid grid-cols-3 gap-1.5 rounded-2xl bg-[#EFE6D4] p-1">
          {[
            { id: 'store', label: '门店主参榜' },
            { id: 'harvest', label: '本店守护榜' },
            { id: 'family', label: '五福家族榜' },
          ].map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => {
                soundEngine.playTap();
                setRankTab(t.id as 'store' | 'harvest' | 'family');
              }}
              className={`rounded-xl py-2 text-xs font-bold transition ${
                rankTab === t.id ? 'bg-[#A81F24] text-white shadow' : 'text-[#5C4B3B]'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        {rankTab === 'store' && (
          <div className="space-y-2">
            {STORE_LEADERBOARD.map((st) => (
              <div
                key={st.name}
                className={`rounded-2xl p-3 border flex items-center justify-between gap-2 ${
                  st.isCurrent
                    ? 'bg-[#FFF6E5] border-2 border-[#D59F43]'
                    : 'bg-white border-[#E5D7BC]'
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <span className="text-xl w-7 text-center font-bold">
                    {st.rank === 1 ? '🏆' : st.rank === 2 ? '🥈' : st.rank === 3 ? '🥉' : st.rank}
                  </span>
                  <div>
                    <div className="font-bold text-base text-[#2B231D] flex items-center gap-1.5">
                      {st.name}
                      {st.isCurrent && (
                        <span className="rounded bg-[#A81F24] px-1.5 py-0.5 text-[10px] text-white">本店</span>
                      )}
                    </div>
                    <div className="text-xs text-[#6B5847]">
                      主参「{st.totemName}」{st.stage}阶 · 树荫+{st.auraPct}% · {st.members}人
                    </div>
                  </div>
                </div>
                <div className="text-right shrink-0">
                  <div className="text-xs text-[#8A611E]">当期布施池</div>
                  <div className="text-sm font-extrabold text-[#A81F24]">
                    ¥{(st.isCurrent ? state.storePoolYuan : st.poolYuan).toLocaleString()}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {rankTab === 'harvest' && (
          <div className="space-y-2">
            {[
              { rank: 1, name: '李桂兰阿姨', days: 42, score: 620, tag: '金牌守护者' },
              { rank: 2, name: '王建国大叔', days: 35, score: 540, tag: '社区公益模范' },
              { rank: 3, name: `我（${state.ginsengName}）`, days: state.guardDays, score: state.mainNutrientTotal, tag: '持续精进中', me: true },
            ].map((u) => (
              <div
                key={u.name}
                className={`rounded-2xl p-3 border flex items-center justify-between ${
                  u.me ? 'bg-[#FFF6E5] border-2 border-[#D59F43]' : 'bg-white border-[#E5D7BC]'
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <span className="text-xl w-7 text-center">{u.rank === 1 ? '🥇' : u.rank === 2 ? '🥈' : '🥉'}</span>
                  <div>
                    <div className="font-bold text-base text-[#2B231D]">{u.name}</div>
                    <div className="text-xs text-[#6B5847]">守护 {u.days} 天 · {u.tag}</div>
                  </div>
                </div>
                <div className="font-extrabold text-[#3F6A4A]">{u.score} 养分</div>
              </div>
            ))}
          </div>
        )}

        {rankTab === 'family' && (
          <div className="space-y-2">
            {[
              { rank: 1, name: '陈氏和顺之家', tier: '五福之家', members: 5, score: 1280 },
              { rank: 2, name: '林氏书香之家', tier: '孝亲之家', members: 4, score: 860 },
              { rank: 3, name: '我的温馨小家', tier: '书香之家', members: state.familyMembers.length, score: state.familyNutrient, me: true },
            ].map((f) => (
              <div
                key={f.name}
                className={`rounded-2xl p-3 border flex items-center justify-between ${
                  f.me ? 'bg-[#EBF4EC] border-2 border-[#3F6A4A]' : 'bg-white border-[#E5D7BC]'
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <span className="text-xl w-7 text-center">{f.rank === 1 ? '👑' : f.rank === 2 ? '🥈' : '🌿'}</span>
                  <div>
                    <div className="font-bold text-base text-[#2B231D]">{f.name}</div>
                    <div className="text-xs text-[#6B5847]">{f.tier} · {f.members}位家人共育</div>
                  </div>
                </div>
                <div className="font-extrabold text-[#A81F24]">{f.score} 家族养分</div>
              </div>
            ))}
          </div>
        )}

        <div className="flex items-center gap-2 rounded-xl bg-[#FAF4E8] p-2.5 text-xs text-[#6B5847]">
          <CheckCircle2 className="h-4 w-4 text-[#3F6A4A] shrink-0" />
          <span>每月 20 日「福田节」举办门店聚餐与颁奖；年终评选全国标杆门店与「五福家庭」！</span>
        </div>
      </section>
    </div>
  );
};
