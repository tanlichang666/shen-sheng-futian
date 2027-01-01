import React, { useState } from 'react';
import { COURTYARD_DECORS, STORE_GIFTS } from '../data/gameData';
import { getMainStage, type GameState } from '../store/useGameState';
import {
  Gift,
  Home,
  Mail,
  QrCode,
  Settings,
  ShieldCheck,
  Users,
  X,
} from 'lucide-react';
import { soundEngine } from '../utils/audio';

interface MineTabProps {
  state: GameState;
  onBuyDecor: (id: string) => { ok: boolean; msg: string };
  onRedeemGift: (id: string, name: string, cost: number, useDazhuang?: boolean) => { ok: boolean; code?: string; msg: string };
  onToggleDelegation: () => void;
  onOpenSettings: () => void;
  onNotify: (msg: string, type?: 'info' | 'success' | 'warn') => void;
}

export const MineTab: React.FC<MineTabProps> = ({
  state,
  onBuyDecor,
  onRedeemGift,
  onToggleDelegation,
  onOpenSettings,
  onNotify,
}) => {
  const [voucherModal, setVoucherModal] = useState<{ giftName: string; code: string; store: string } | null>(null);
  const [giftCardOpen, setGiftCardOpen] = useState(false);

  const { current: mainStage } = getMainStage(state.mainNutrientTotal);

  return (
    <div className="space-y-4 pb-4">
      {/* 0. 简洁我的档案卡 + 低调右上角「更多设置」入口 */}
      <section className="scroll-card rounded-3xl p-4 flex items-center justify-between gap-2">
        <div className="flex items-center gap-3 min-w-0">
          <img
            src="./assets/avatar-zhanglao.webp"
            alt="参长老"
            className="h-14 w-14 rounded-full border-2 border-[#C89238] bg-[#FFF8EB] object-cover shrink-0"
          />
          <div className="min-w-0">
            <div className="font-serif-cn text-xl font-extrabold text-[#1F1813] truncate">
              {state.ginsengName} · {mainStage.level}级
            </div>
            <div className="text-xs font-bold text-[#2F5F3D] mt-0.5">
              已守护 {state.guardDays} 天 · 参大壮 {state.dazhuangCount} 尊
            </div>
          </div>
        </div>
        <button
          type="button"
          onClick={() => {
            soundEngine.playTap();
            onOpenSettings();
          }}
          aria-label="更多设置"
          className="shrink-0 flex items-center gap-1 rounded-full bg-[#EFE7D6] border border-[#D4B47C] px-2.5 py-1.5 text-xs font-extrabold text-[#5C442C] active:scale-95"
        >
          <Settings className="h-4 w-4" />
          <span>设置</span>
        </button>
      </section>

      {/* 1. 核心重点：到店免费领好礼（长辈一眼看到实惠！） */}
      <section className="scroll-card rounded-3xl p-4 space-y-3">
        <div className="flex items-center justify-between gap-2">
          <h2 className="font-serif-cn text-xl font-extrabold text-[#1F1813] flex items-center gap-1.5">
            <Gift className="h-5 w-5 text-[#A81F24]" />
            到店免费领礼
          </h2>
          <span className="rounded-full bg-[#FFF3DB] border-2 border-[#D59F43] px-2.5 py-0.5 text-sm font-extrabold text-[#8A4809] whitespace-nowrap">
            🏮 {state.fuqi} 福气
          </span>
        </div>

        <div className="flex items-center gap-2 rounded-2xl bg-[#EBF4EC] border border-[#2F5F3D]/40 px-3 py-2 text-sm font-extrabold text-[#224B2D]">
          <ShieldCheck className="h-5 w-5 shrink-0" />
          <span className="whitespace-nowrap">
            {state.storeBound ? '不花钱！凭码到店免费领好礼' : '不花钱！绑定门店即可免费领'}
          </span>
        </div>

        <div className="space-y-2.5">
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
              <div key={gift.id} className="rounded-2xl bg-white border-2 border-[#DEC9A2] p-3 space-y-2">
                <div className="flex items-center gap-3">
                  <img
                    src={gift.img}
                    alt={shortName}
                    className="h-14 w-14 rounded-xl bg-[#FAF4E6] p-1 object-contain border border-[#E5D7BC] shrink-0"
                  />
                  <div className="flex-1 min-w-0">
                    <div className="text-base font-extrabold text-[#1F1813] leading-snug">{shortName}</div>
                    <div className="text-sm font-extrabold text-[#A81F24] mt-0.5">
                      {gift.costDazhuang ? '1尊参大壮 免费兑' : `${gift.costFuqi} 福气值`}
                    </div>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    const r = onRedeemGift(gift.id, shortName, gift.costFuqi, canUseDazhuang);
                    if (r.ok && r.code) {
                      setVoucherModal({ giftName: shortName, code: r.code, store: state.storeBound ? state.storeName : '合作门店' });
                    } else {
                      onNotify(r.msg, 'warn');
                    }
                  }}
                  className="cinnabar-btn w-full rounded-xl py-2.5 text-base font-extrabold active:scale-95"
                >
                  免费领核销码
                </button>
              </div>
            );
          })}
        </div>

        {state.redemptions.length > 0 && (
          <div className="rounded-2xl bg-[#FFF8EB] border-2 border-[#D4A653] p-3 space-y-2">
            <div className="text-sm font-extrabold text-[#7D4B0E]">我的领礼核销码（点开给店员看）：</div>
            {state.redemptions.slice(0, 3).map((v) => (
              <button
                key={v.id}
                type="button"
                onClick={() => setVoucherModal({ giftName: v.giftName, code: v.code, store: v.store })}
                className="w-full rounded-xl bg-white px-3 py-2 flex items-center justify-between text-sm font-extrabold border border-[#D4B47C]"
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
          className="gold-btn w-full rounded-2xl py-3 text-base font-extrabold flex items-center justify-center gap-2 active:scale-95"
        >
          <Mail className="h-5 w-5" />
          送老友一张热参茶贺卡
        </button>
      </section>

      {/* 2. 装扮我的福田院子 */}
      <section className="scroll-card rounded-3xl p-4 space-y-3">
        <h3 className="font-serif-cn text-xl font-extrabold text-[#1F1813] flex items-center gap-1.5">
          <Home className="h-5 w-5 text-[#B68332]" />
          装扮我的福田院子
        </h3>
        <div className="grid grid-cols-2 gap-2.5">
          {COURTYARD_DECORS.map((decor) => {
            const owned = state.unlockedDecors.includes(decor.id);
            return (
              <div key={decor.id} className="rounded-2xl bg-white border-2 border-[#DEC9A2] p-2.5 text-center space-y-1.5">
                <div className="text-2xl">{decor.emoji}</div>
                <div className="text-base font-extrabold text-[#1F1813]">{decor.name}</div>
                <button
                  type="button"
                  disabled={owned}
                  onClick={() => {
                    const r = onBuyDecor(decor.id);
                    onNotify(r.msg, r.ok ? 'success' : 'warn');
                  }}
                  className={`w-full rounded-xl py-2 text-sm font-extrabold ${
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
      <section className="scroll-card rounded-3xl p-4 space-y-2.5">
        <h3 className="font-serif-cn text-xl font-extrabold text-[#1F1813] flex items-center gap-1.5">
          <Users className="h-5 w-5 text-[#2F5F3D]" />
          全家共护 · 亲情代管
        </h3>
        <div className="rounded-2xl bg-[#FFF8EB] border-2 border-[#D4A653]/70 p-3 flex items-center justify-between gap-2">
          <div className="min-w-0">
            <div className="text-base font-extrabold text-[#1F1813]">👨‍👧 让儿女远程帮操作</div>
            <div className="text-xs font-bold text-[#6B5847]">已绑定：老伴、女儿小雨</div>
          </div>
          <button
            type="button"
            onClick={() => {
              onToggleDelegation();
              onNotify(state.familyDelegationOn ? '已关闭亲情代管' : '已开启子女远程代管！', 'success');
            }}
            className={`shrink-0 rounded-2xl px-3.5 py-2 text-sm font-extrabold ${
              state.familyDelegationOn ? 'bg-[#2F5F3D] text-white' : 'bg-[#E6DEC9] text-[#3E3024]'
            }`}
          >
            {state.familyDelegationOn ? '已开启✓' : '开启'}
          </button>
        </div>
      </section>

      {/* 极低调底部二级设置入口（符合意见4：隐藏不常用专业设置） */}
      <div className="pt-1 pb-2 text-center">
        <button
          type="button"
          onClick={() => {
            soundEngine.playTap();
            onOpenSettings();
          }}
          className="inline-flex items-center gap-1.5 rounded-full px-4 py-1.5 text-xs font-bold text-[#7D6C5A] hover:text-[#4A3B2E] active:scale-95"
        >
          <Settings className="h-3.5 w-3.5" />
          <span>更多设置</span>
        </button>
      </div>

      {/* Big-Font Store Voucher Modal */}
      {voucherModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#1F1813]/75 p-4 backdrop-blur-xs">
          <div className="animate-unfurl w-full max-w-[390px] rounded-3xl scroll-card border-2 border-[#A81F24] p-5 text-center space-y-3.5">
            <div className="flex justify-end">
              <button type="button" onClick={() => setVoucherModal(null)} className="rounded-full p-2 bg-[#EFE7D6]">
                <X className="h-5 w-5" />
              </button>
            </div>
            <QrCode className="h-12 w-12 mx-auto text-[#A81F24]" />
            <h3 className="font-serif-cn text-xl font-extrabold text-[#1F1813]">{voucherModal.giftName}</h3>
            <div className="rounded-2xl bg-[#FFF6E5] border-2 border-dashed border-[#C89238] py-3.5 px-3">
              <div className="text-sm font-bold text-[#7D4B0E]">到「{voucherModal.store}」出示此码免费领</div>
              <div className="mt-1 font-mono text-2xl font-extrabold tracking-widest text-[#A81F24]">
                {voucherModal.code}
              </div>
            </div>
            <div className="rounded-2xl bg-[#EBF4EC] p-2.5 text-sm font-extrabold text-[#224B2D]">
              ✓ 主参「{state.ginsengName}」仍为 {mainStage.level}级，绝不降级！
            </div>
            <button
              type="button"
              onClick={() => setVoucherModal(null)}
              className="cinnabar-btn w-full rounded-2xl py-3 text-lg font-extrabold"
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
                <X className="h-5 w-5" />
              </button>
              <h3 className="font-serif-cn text-xl font-extrabold">请您免费喝长白山热参茶</h3>
            </div>
            <div className="p-4 text-center space-y-3.5">
              <img src="./assets/prop-tea.webp" alt="热参茶" className="h-22 mx-auto object-contain" />
              <p className="text-base font-extrabold text-[#1F1813] leading-relaxed">
                老友亲启：凭这张贺卡去「{state.storeBound ? state.storeName : '附近合作门店'}」，免费喝一杯热参茶，还能免费领一块自己的参田！
              </p>
              <button
                type="button"
                onClick={() => {
                  soundEngine.playCelebrate();
                  onNotify('请直接截屏发微信送给老友！', 'success');
                  setGiftCardOpen(false);
                }}
                className="cinnabar-btn w-full rounded-2xl py-3 text-lg font-extrabold"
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
