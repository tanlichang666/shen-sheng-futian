import React, { useState } from 'react';
import {
  COURTYARD_DECORS,
  IDENTITY_LEVELS,
  STORE_GIFTS,
  type IdentityRole,
} from '../data/gameData';
import { getMainStage, type GameState } from '../store/useGameState';
import {
  ChevronDown,
  ChevronUp,
  Gift,
  Home,
  Mail,
  QrCode,
  RefreshCw,
  ShieldCheck,
  Users,
  X,
} from 'lucide-react';
import { soundEngine } from '../utils/audio';

interface MineTabProps {
  state: GameState;
  onSetIdentity: (role: IdentityRole) => void;
  onBuyDecor: (id: string) => { ok: boolean; msg: string };
  onRedeemGift: (id: string, name: string, cost: number, useDazhuang?: boolean) => { ok: boolean; code?: string; msg: string };
  onToggleDelegation: () => void;
  onSetPoolRatio: (ratio: 10 | 15 | 20) => void;
  onToggleDemoFast: () => void;
  onResetDemo: () => void;
  onNotify: (msg: string, type?: 'info' | 'success' | 'warn') => void;
}

export const MineTab: React.FC<MineTabProps> = ({
  state,
  onSetIdentity,
  onBuyDecor,
  onRedeemGift,
  onToggleDelegation,
  onSetPoolRatio,
  onToggleDemoFast,
  onResetDemo,
  onNotify,
}) => {
  const [voucherModal, setVoucherModal] = useState<{ giftName: string; code: string; store: string } | null>(null);
  const [giftCardOpen, setGiftCardOpen] = useState(false);
  const [backendOpen, setBackendOpen] = useState(false);
  const [handoverDone, setHandoverDone] = useState(false);

  const { current: mainStage } = getMainStage(state.mainNutrientTotal);
  const dynamicRate = (state.storePoolYuan / Math.max(1, state.storeTotalContribution)).toFixed(2);

  return (
    <div className="space-y-4 pb-4">
      {/* 1. 福田花坊 · 到店免费领好礼（放最上面，长辈一眼就看到实惠！） */}
      <section className="scroll-card rounded-3xl p-4 space-y-3.5">
        <div className="flex items-center justify-between gap-2">
          <h2 className="font-serif-cn text-2xl font-extrabold text-[#1F1813] flex items-center gap-1.5">
            <Gift className="h-6 w-6 text-[#A81F24]" />
            到店免费领礼
          </h2>
          <span className="rounded-full bg-[#FFF3DB] border-2 border-[#D59F43] px-3 py-1 text-base font-extrabold text-[#8A4809] whitespace-nowrap">
            🏮 {state.fuqi} 福气
          </span>
        </div>

        <div className="flex items-center gap-2 rounded-2xl bg-[#EBF4EC] border border-[#2F5F3D]/40 px-3.5 py-2.5 text-base font-extrabold text-[#224B2D]">
          <ShieldCheck className="h-6 w-6 shrink-0" />
          <span>不花一分钱！凭码去{state.storeName}免费领</span>
        </div>

        <div className="space-y-3">
          {STORE_GIFTS.map((gift) => {
            const canUseDazhuang = Boolean(gift.costDazhuang && state.dazhuangCount >= gift.costDazhuang);
            const shortName =
              gift.id === 'gift-tea'
                ? '长白山热参茶（1杯）'
                : gift.id === 'gift-festival'
                  ? '20日福田节真参礼'
                  : gift.id === 'gift-course'
                    ? '家庭好课试听券'
                    : '五福大礼盒 + 摆件';

            return (
              <div key={gift.id} className="rounded-2xl bg-white border-2 border-[#DEC9A2] p-3.5 space-y-2.5">
                <div className="flex items-center gap-3">
                  <img
                    src={gift.img}
                    alt={shortName}
                    className="h-16 w-16 rounded-xl bg-[#FAF4E6] p-1 object-contain border border-[#E5D7BC] shrink-0"
                  />
                  <div className="flex-1 min-w-0">
                    <div className="text-lg font-extrabold text-[#1F1813] leading-snug">{shortName}</div>
                    <div className="text-base font-extrabold text-[#A81F24] mt-0.5">
                      {gift.costDazhuang ? '1尊参大壮 免费兑' : `${gift.costFuqi} 福气值`}
                    </div>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    const r = onRedeemGift(gift.id, shortName, gift.costFuqi, canUseDazhuang);
                    if (r.ok && r.code) {
                      setVoucherModal({ giftName: shortName, code: r.code, store: state.storeName });
                    } else {
                      onNotify(r.msg, 'warn');
                    }
                  }}
                  className="cinnabar-btn w-full rounded-xl py-3 text-lg font-extrabold active:scale-95"
                >
                  免费领核销码
                </button>
              </div>
            );
          })}
        </div>

        {state.redemptions.length > 0 && (
          <div className="rounded-2xl bg-[#FFF8EB] border-2 border-[#D4A653] p-3 space-y-2">
            <div className="text-base font-extrabold text-[#7D4B0E]">我的领礼核销码（点开给店员看）：</div>
            {state.redemptions.slice(0, 3).map((v) => (
              <button
                key={v.id}
                type="button"
                onClick={() => setVoucherModal({ giftName: v.giftName, code: v.code, store: v.store })}
                className="w-full rounded-xl bg-white px-3.5 py-2.5 flex items-center justify-between text-base font-extrabold border border-[#D4B47C]"
              >
                <span className="truncate text-[#1F1813]">{v.giftName}</span>
                <span className="font-mono text-[#A81F24] shrink-0 ml-2">{v.code}</span>
              </button>
            ))}
          </div>
        )}

        <button
          type="button"
          onClick={() => {
            soundEngine.playTap();
            setGiftCardOpen(true);
          }}
          className="gold-btn w-full rounded-2xl py-3.5 text-lg font-extrabold flex items-center justify-center gap-2 active:scale-95"
        >
          <Mail className="h-5 w-5" />
          送老友一张热参茶贺卡
        </button>
      </section>

      {/* 2. 装扮我的小院 */}
      <section className="scroll-card rounded-3xl p-4 space-y-3">
        <h3 className="font-serif-cn text-2xl font-extrabold text-[#1F1813] flex items-center gap-1.5">
          <Home className="h-6 w-6 text-[#B68332]" />
          装扮我的福田院子
        </h3>
        <div className="grid grid-cols-2 gap-3">
          {COURTYARD_DECORS.map((decor) => {
            const owned = state.unlockedDecors.includes(decor.id);
            return (
              <div key={decor.id} className="rounded-2xl bg-white border-2 border-[#DEC9A2] p-3 text-center space-y-2">
                <div className="text-3xl">{decor.emoji}</div>
                <div className="text-lg font-extrabold text-[#1F1813]">{decor.name}</div>
                <button
                  type="button"
                  disabled={owned}
                  onClick={() => {
                    const r = onBuyDecor(decor.id);
                    onNotify(r.msg, r.ok ? 'success' : 'warn');
                  }}
                  className={`w-full rounded-xl py-2.5 text-base font-extrabold ${
                    owned ? 'bg-[#EAE3D5] text-[#7D6C5A]' : 'pine-btn active:scale-95'
                  }`}
                >
                  {owned ? '✓ 已安放' : `${decor.costFuqi}福气换`}
                </button>
              </div>
            );
          })}
        </div>
      </section>

      {/* 3. 全家共护与子女亲情代管 */}
      <section className="scroll-card rounded-3xl p-4 space-y-3">
        <h3 className="font-serif-cn text-2xl font-extrabold text-[#1F1813] flex items-center gap-1.5">
          <Users className="h-6 w-6 text-[#2F5F3D]" />
          全家共护 · 亲情代管
        </h3>
        <div className="rounded-2xl bg-[#FFF8EB] border-2 border-[#D4A653]/70 p-3.5 flex items-center justify-between gap-2">
          <div>
            <div className="text-lg font-extrabold text-[#1F1813]">👨‍👧 让儿女远程帮操作</div>
            <div className="text-sm font-bold text-[#6B5847]">已绑定：老伴、女儿小雨</div>
          </div>
          <button
            type="button"
            onClick={() => {
              onToggleDelegation();
              onNotify(state.familyDelegationOn ? '已关闭亲情代管' : '已开启子女远程代管！', 'success');
            }}
            className={`shrink-0 rounded-2xl px-4 py-2.5 text-base font-extrabold ${
              state.familyDelegationOn ? 'bg-[#2F5F3D] text-white' : 'bg-[#E6DEC9] text-[#3E3024]'
            }`}
          >
            {state.familyDelegationOn ? '已开启✓' : '开启'}
          </button>
        </div>
      </section>

      {/* 4. 项目组演示与门店后台（默认折叠，完全不打扰长辈，方便白总/志毅/项目组评审！） */}
      <section className="scroll-card rounded-3xl p-4 border-2 border-[#C8B28E]">
        <button
          type="button"
          onClick={() => {
            soundEngine.playTap();
            setBackendOpen(!backendOpen);
          }}
          className="w-full flex items-center justify-between text-left"
        >
          <span className="text-lg font-extrabold text-[#4A3B2E]">
            🛠️ 项目组演示 / 门店后台模拟
          </span>
          {backendOpen ? <ChevronUp className="h-6 w-6 text-[#6B5847]" /> : <ChevronDown className="h-6 w-6 text-[#6B5847]" />}
        </button>

        {backendOpen && (
          <div className="mt-4 pt-3 border-t border-[#E5D7BC] space-y-3.5 animate-unfurl">
            {/* 5-Role Switcher */}
            <div>
              <div className="text-base font-extrabold text-[#1F1813] mb-2">五级身份视角切换：</div>
              <div className="flex flex-wrap gap-2">
                {(Object.keys(IDENTITY_LEVELS) as IdentityRole[]).map((role) => (
                  <button
                    key={role}
                    type="button"
                    onClick={() => {
                      onSetIdentity(role);
                      onNotify(`已切换：${IDENTITY_LEVELS[role].short}`, 'info');
                    }}
                    className={`rounded-full px-3.5 py-1.5 text-sm font-extrabold border-2 ${
                      state.identity === role
                        ? 'bg-[#A81F24] text-white border-[#A81F24]'
                        : 'bg-white text-[#3E3024] border-[#D4B47C]'
                    }`}
                  >
                    {IDENTITY_LEVELS[role].short}
                  </button>
                ))}
              </div>
            </div>

            {/* Pool Ratio Hot-Tune */}
            <div className="rounded-2xl bg-white border-2 border-[#D4B47C] p-3 space-y-2.5">
              <div className="text-base font-extrabold text-[#1F1813]">
                布施池比例热调（当前 {state.poolRatioPct}% · 汇率 ¥{dynamicRate}/点）
              </div>
              <div className="grid grid-cols-3 gap-2">
                {([10, 15, 20] as const).map((r) => (
                  <button
                    key={r}
                    type="button"
                    onClick={() => {
                      onSetPoolRatio(r);
                      onNotify(`已调为 ${r}% 入池！`, 'success');
                    }}
                    className={`rounded-xl py-2.5 text-base font-extrabold border-2 ${
                      state.poolRatioPct === r
                        ? 'bg-[#A81F24] text-white border-[#A81F24]'
                        : 'bg-[#FAF4E6] text-[#3E3024] border-[#D4B47C]'
                    }`}
                  >
                    {r}%
                  </button>
                ))}
              </div>
            </div>

            {/* Staff Resignation Handover */}
            <button
              type="button"
              onClick={() => {
                soundEngine.playTap();
                setHandoverDone(true);
                onNotify('已模拟员工离职一键转派 18 位客资！', 'success');
              }}
              className="w-full rounded-2xl bg-[#FCECEB] border-2 border-[#C62B30]/40 py-3 text-base font-extrabold text-[#961A1E]"
            >
              {handoverDone ? '✓ 客资交接模拟完成' : '模拟员工离职一键客资交接'}
            </button>

            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => {
                  onToggleDemoFast();
                  onNotify(state.demoFastMode ? '已切回常规生长速度' : '已开启演示快进', 'info');
                }}
                className="rounded-2xl border-2 border-[#D59F43] bg-[#FFF3D8] py-3 text-base font-extrabold text-[#7D4B0E]"
              >
                快进：{state.demoFastMode ? '开' : '关'}
              </button>
              <button
                type="button"
                onClick={() => {
                  soundEngine.playTap();
                  onResetDemo();
                  onNotify('已重置演示数据！', 'info');
                }}
                className="rounded-2xl border-2 border-[#C8B28E] bg-[#FAF4E8] py-3 text-base font-extrabold text-[#4A3B2E] flex items-center justify-center gap-1"
              >
                <RefreshCw className="h-4 w-4" />
                重置演示
              </button>
            </div>
          </div>
        )}
      </section>

      {/* Big-Font Store Voucher Modal */}
      {voucherModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#1F1813]/75 p-4 backdrop-blur-xs">
          <div className="animate-unfurl w-full max-w-[390px] rounded-3xl scroll-card border-2 border-[#A81F24] p-5 text-center space-y-4">
            <div className="flex justify-end">
              <button type="button" onClick={() => setVoucherModal(null)} className="rounded-full p-2 bg-[#EFE7D6]">
                <X className="h-6 w-6" />
              </button>
            </div>
            <QrCode className="h-14 w-14 mx-auto text-[#A81F24]" />
            <h3 className="font-serif-cn text-2xl font-extrabold text-[#1F1813]">{voucherModal.giftName}</h3>
            <div className="rounded-2xl bg-[#FFF6E5] border-2 border-dashed border-[#C89238] py-4 px-3">
              <div className="text-base font-bold text-[#7D4B0E]">到「{voucherModal.store}」出示此码免费领</div>
              <div className="mt-1 font-mono text-3xl font-extrabold tracking-widest text-[#A81F24]">
                {voucherModal.code}
              </div>
            </div>
            <div className="rounded-2xl bg-[#EBF4EC] p-3 text-base font-extrabold text-[#224B2D]">
              ✓ 主参「{state.ginsengName}」仍为 {mainStage.level}级，绝不降级！
            </div>
            <button
              type="button"
              onClick={() => setVoucherModal(null)}
              className="cinnabar-btn w-full rounded-2xl py-3.5 text-xl font-extrabold"
            >
              收好凭证
            </button>
          </div>
        </div>
      )}

      {/* Big-Font Gift Card Modal */}
      {giftCardOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#1F1813]/75 p-4 backdrop-blur-xs">
          <div className="animate-unfurl w-full max-w-[390px] rounded-3xl overflow-hidden border-4 border-[#D59F43] bg-[#FFF8EB] shadow-2xl">
            <div className="bg-[#A81F24] p-4 text-center text-white relative">
              <button
                type="button"
                onClick={() => setGiftCardOpen(false)}
                className="absolute right-3 top-3 rounded-full bg-black/25 p-1.5 text-white"
              >
                <X className="h-6 w-6" />
              </button>
              <h3 className="font-serif-cn text-2xl font-extrabold">请您免费喝长白山热参茶</h3>
            </div>
            <div className="p-5 text-center space-y-4">
              <img src="./assets/prop-tea.webp" alt="热参茶" className="h-24 mx-auto object-contain" />
              <p className="text-lg font-extrabold text-[#1F1813] leading-relaxed">
                老友亲启：凭这张贺卡去「{state.storeName}」，免费喝一杯热参茶，还能免费领一块自己的参田！
              </p>
              <button
                type="button"
                onClick={() => {
                  soundEngine.playCelebrate();
                  onNotify('请直接截屏发微信送给老友！', 'success');
                  setGiftCardOpen(false);
                }}
                className="cinnabar-btn w-full rounded-2xl py-3.5 text-xl font-extrabold"
              >
                截屏送给老友
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
