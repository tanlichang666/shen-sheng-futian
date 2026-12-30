import React, { useState } from 'react';
import {
  COURTYARD_DECORS,
  IDENTITY_LEVELS,
  STORE_GIFTS,
  type IdentityRole,
} from '../data/gameData';
import { getMainStage, type GameState } from '../store/useGameState';
import {
  BarChart3,
  Gift,
  Home,
  Mail,
  QrCode,
  RefreshCw,
  ShieldCheck,
  SlidersHorizontal,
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

  const idInfo = IDENTITY_LEVELS[state.identity];
  const { current: mainStage } = getMainStage(state.mainNutrientTotal);
  const dynamicRate = (state.storePoolYuan / Math.max(1, state.storeTotalContribution)).toFixed(2);

  return (
    <div className="space-y-3.5 pb-4">
      {/* 1. 实名身份卡 & 零现金防诈骗安心横幅 */}
      <section className="rounded-3xl bg-gradient-to-br from-[#A81F24] to-[#821519] p-4 text-white shadow-md space-y-3">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-3">
            <img
              src="./assets/avatar-xiaofu.webp"
              alt="头像"
              className="h-14 w-14 rounded-full border-2 border-[#F7DFAA] bg-[#FAF5EB]"
            />
            <div>
              <div className="flex items-center gap-1.5 flex-wrap">
                <span className="font-serif-cn text-xl font-bold">{idInfo.short}</span>
                <span className="rounded-full bg-white/20 px-2 py-0.5 text-xs font-bold">{idInfo.badge}</span>
              </div>
              <div className="text-xs text-[#FCE7C6] mt-0.5">
                实名直绑门店：{state.storeName} ｜ 主参「{state.ginsengName}」LV.{mainStage.level}
              </div>
            </div>
          </div>
        </div>

        {/* 5-Level Identity Demo Switcher */}
        <div className="rounded-2xl bg-black/15 p-2.5">
          <div className="text-[11px] text-[#FCE7C6] mb-1.5 font-bold">
            体验切换五级实名身份（演示各角色权限与工作台）：
          </div>
          <div className="flex flex-wrap gap-1.5">
            {(Object.keys(IDENTITY_LEVELS) as IdentityRole[]).map((role) => (
              <button
                key={role}
                type="button"
                onClick={() => {
                  onSetIdentity(role);
                  onNotify(`已切换为「${IDENTITY_LEVELS[role].label}」视角`, 'info');
                }}
                className={`rounded-full px-2.5 py-1 text-xs font-bold transition whitespace-nowrap ${
                  state.identity === role
                    ? 'bg-[#F7DFAA] text-[#7A1519]'
                    : 'bg-white/15 text-white'
                }`}
              >
                {IDENTITY_LEVELS[role].short}
              </button>
            ))}
          </div>
          <p className="mt-1.5 text-xs text-[#FFF3DC] leading-relaxed">{idInfo.desc}</p>
        </div>

        {/* Anti-Fraud Zero-Cash Pledge */}
        <div className="flex items-center gap-2 rounded-xl bg-white/15 px-3 py-2 text-xs">
          <ShieldCheck className="h-5 w-5 text-[#A7F3B8] shrink-0" />
          <span>一期严格零站内现金支付：所有兑换一律凭核销码到「{state.storeName}」免费领，绝不收您一分钱！</span>
        </div>
      </section>

      {/* 2. 门店「福田花坊」—— 免费到店核销 */}
      <section className="scroll-card rounded-3xl p-4 space-y-3">
        <div className="flex items-center justify-between gap-2">
          <div>
            <h3 className="font-serif-cn text-xl font-bold text-[#2B231D] flex items-center gap-1.5">
              <Gift className="h-5 w-5 text-[#A81F24]" />
              福田花坊 · 到店免费兑礼
            </h3>
            <p className="text-xs text-[#3F6A4A] font-bold">
              放心花福气值兑礼！您的永久主参等级永不降级
            </p>
          </div>
          <div className="text-right shrink-0 whitespace-nowrap">
            <div className="text-xs text-[#6B5847]">可用福气</div>
            <div className="text-xl font-extrabold text-[#A81F24]">{state.fuqi}</div>
          </div>
        </div>

        <div className="space-y-2.5">
          {STORE_GIFTS.map((gift) => {
            const canUseDazhuang = Boolean(gift.costDazhuang && state.dazhuangCount >= gift.costDazhuang);
            return (
              <div key={gift.id} className="rounded-2xl bg-white border border-[#DEC9A2] p-3 flex items-center gap-3">
                <img
                  src={gift.img}
                  alt={gift.name}
                  className="h-16 w-16 rounded-xl bg-[#FAF4E6] p-1 object-contain border border-[#E5D7BC] shrink-0"
                />
                <div className="flex-1 min-w-0">
                  <span className="inline-block rounded bg-[#FFF3D8] px-1.5 py-0.5 text-[11px] font-bold text-[#8E5611]">
                    {gift.tag}
                  </span>
                  <div className="font-bold text-base text-[#2B231D] mt-0.5 leading-snug">{gift.name}</div>
                  <div className="text-xs text-[#6B5847] mt-0.5 line-clamp-2">{gift.desc}</div>
                  <div className="mt-2 flex items-center justify-between gap-2">
                    <span className="text-sm font-extrabold text-[#A81F24]">
                      {gift.costDazhuang ? `1尊参大壮 或 ${gift.costFuqi}福气` : `${gift.costFuqi} 福气值`}
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        const r = onRedeemGift(gift.id, gift.name, gift.costFuqi, canUseDazhuang);
                        if (r.ok && r.code) {
                          setVoucherModal({ giftName: gift.name, code: r.code, store: state.storeName });
                        } else {
                          onNotify(r.msg, 'warn');
                        }
                      }}
                      className="cinnabar-btn rounded-xl px-3.5 py-1.5 text-xs font-bold shrink-0 active:scale-95"
                    >
                      {canUseDazhuang ? '用参大壮免费兑' : '免费兑换'}
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Recent Vouchers */}
        {state.redemptions.length > 0 && (
          <div className="rounded-2xl bg-[#EBF4EC] border border-[#3F6A4A]/40 p-3 space-y-1.5">
            <div className="text-xs font-bold text-[#264E30]">我的待核销凭证（到店出示给店员扫码）：</div>
            {state.redemptions.slice(0, 3).map((v) => (
              <button
                key={v.id}
                type="button"
                onClick={() => setVoucherModal({ giftName: v.giftName, code: v.code, store: v.store })}
                className="w-full rounded-xl bg-white px-3 py-2 flex items-center justify-between text-xs border border-[#C6DEC9]"
              >
                <span className="font-bold text-[#2B231D] truncate">{v.giftName}</span>
                <span className="font-mono font-bold text-[#A81F24] shrink-0 ml-2">{v.code} →</span>
              </button>
            ))}
          </div>
        )}

        {/* 福参贺卡入口 */}
        <button
          type="button"
          onClick={() => {
            soundEngine.playTap();
            setGiftCardOpen(true);
          }}
          className="gold-btn w-full rounded-2xl py-3 text-base font-bold flex items-center justify-center gap-2 active:scale-95"
        >
          <Mail className="h-5 w-5" />
          制作「福参贺卡」送亲友（到店免费领热参茶）
        </button>
      </section>

      {/* 3. 水墨庭院装扮（福气值趣味出口） */}
      <section className="scroll-card rounded-3xl p-4 space-y-3">
        <div>
          <h3 className="font-serif-cn text-xl font-bold text-[#2B231D] flex items-center gap-1.5">
            <Home className="h-5 w-5 text-[#B68332]" />
            水墨庭院装扮
          </h3>
          <p className="text-xs text-[#6B5847]">把永久主参田装点成雅致小院，还能永久提供收成加成！</p>
        </div>

        <div className="grid grid-cols-2 gap-2.5">
          {COURTYARD_DECORS.map((decor) => {
            const owned = state.unlockedDecors.includes(decor.id);
            return (
              <div key={decor.id} className="rounded-2xl bg-white border border-[#DEC9A2] p-3 flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between">
                    <span className="text-2xl">{decor.emoji}</span>
                    <span className="rounded-full bg-[#EBF4EC] px-2 py-0.5 text-[11px] font-bold text-[#2F5B3A]">
                      {decor.bonusText}
                    </span>
                  </div>
                  <div className="font-bold text-base text-[#2B231D] mt-1">{decor.name}</div>
                  <div className="text-xs text-[#6B5847] mt-0.5">{decor.desc}</div>
                </div>
                <button
                  type="button"
                  disabled={owned}
                  onClick={() => {
                    const r = onBuyDecor(decor.id);
                    onNotify(r.msg, r.ok ? 'success' : 'warn');
                  }}
                  className={`mt-2.5 w-full rounded-xl py-2 text-xs font-bold ${
                    owned ? 'bg-[#EAE3D5] text-[#7D6C5A]' : 'pine-btn active:scale-95'
                  }`}
                >
                  {owned ? '✓ 已安放庭院' : `${decor.costFuqi} 福气装扮`}
                </button>
              </div>
            );
          })}
        </div>
      </section>

      {/* 4. 家庭/家族主参田 + 子女「亲情代管」 */}
      <section className="scroll-card rounded-3xl p-4 space-y-3">
        <div className="flex items-center justify-between">
          <div>
            <span className="rounded-full bg-[#EBF4EC] px-2.5 py-0.5 text-xs font-bold text-[#2F5B3A]">
              进阶旁支 · 书香之家
            </span>
            <h3 className="mt-1 font-serif-cn text-xl font-bold text-[#2B231D] flex items-center gap-1.5">
              <Users className="h-5 w-5 text-[#3F6A4A]" />
              家庭主参田 & 亲情代管
            </h3>
          </div>
          <div className="text-right">
            <div className="text-xs text-[#6B5847]">叠加加速</div>
            <div className="text-lg font-extrabold text-[#3F6A4A]">+20%</div>
          </div>
        </div>

        <div className="space-y-1.5">
          {state.familyMembers.map((m) => (
            <div key={m.name} className="rounded-xl bg-white border border-[#E5D7BC] px-3 py-2 flex items-center justify-between gap-2 text-sm">
              <div className="min-w-0">
                <div className="font-bold text-[#2B231D]">{m.name}</div>
                <div className="text-xs text-[#6B5847]">{m.relation}</div>
              </div>
              <span className={`text-xs font-bold whitespace-nowrap shrink-0 ${m.guardedToday ? 'text-[#3F6A4A]' : 'text-[#A81F24]'}`}>
                {m.guardedToday ? '✓ 今日已共护' : '今日首护免露'}
              </span>
            </div>
          ))}
        </div>

        {/* 子女亲情代管开关 */}
        <div className="rounded-2xl bg-[#FFF8EB] border border-[#D4A653]/60 p-3 flex items-center justify-between gap-2">
          <div>
            <div className="font-bold text-sm text-[#2B231D]">👨‍👧 子女「亲情代管」模式</div>
            <div className="text-xs text-[#6B5847]">授权女儿小雨远程帮爸妈浇水、查核销码</div>
          </div>
          <button
            type="button"
            onClick={() => {
              onToggleDelegation();
              onNotify(state.familyDelegationOn ? '已关闭亲情代管' : '已开启子女「亲情代管」远程帮办！', 'success');
            }}
            className={`shrink-0 rounded-full px-4 py-2 text-xs font-bold transition ${
              state.familyDelegationOn ? 'bg-[#3F6A4A] text-white' : 'bg-[#E6DEC9] text-[#5C4B3B]'
            }`}
          >
            {state.familyDelegationOn ? '已开启 ✓' : '点我开启'}
          </button>
        </div>
      </section>

      {/* 5. 门店「可观测」后台管理入口（供评审/店长/福长预览！） */}
      <section className="scroll-card rounded-3xl p-4 space-y-3 border-2 border-[#3F6A4A]/40">
        <div className="flex items-center justify-between">
          <div>
            <span className="rounded-full bg-[#2B231D] px-2.5 py-0.5 text-xs font-bold text-[#F7DFAA]">
              店长 × 福长双核工作台（演示预览）
            </span>
            <h3 className="mt-1 font-serif-cn text-xl font-bold text-[#2B231D] flex items-center gap-1.5">
              <BarChart3 className="h-5 w-5 text-[#3F6A4A]" />
              门店「可观测」后台模拟
            </h3>
          </div>
          <button
            type="button"
            onClick={() => {
              soundEngine.playTap();
              setBackendOpen(!backendOpen);
            }}
            className="pine-btn rounded-xl px-3.5 py-2 text-xs font-bold"
          >
            {backendOpen ? '收起后台' : '打开工作台'}
          </button>
        </div>

        {backendOpen && (
          <div className="space-y-3 pt-1 animate-unfurl">
            {/* Live Pool Ratio Slider (10 / 15 / 20%) */}
            <div className="rounded-2xl bg-[#FFFDF8] border border-[#D4B47C] p-3 space-y-2">
              <div className="flex items-center justify-between text-sm font-bold">
                <span className="flex items-center gap-1 text-[#2B231D]">
                  <SlidersHorizontal className="h-4 w-4 text-[#A81F24]" />
                  调节门店布施池入池比例
                </span>
                <span className="text-[#A81F24]">当前 {state.poolRatioPct}%</span>
              </div>
              <div className="grid grid-cols-3 gap-2">
                {([10, 15, 20] as const).map((r) => (
                  <button
                    key={r}
                    type="button"
                    onClick={() => {
                      onSetPoolRatio(r);
                      onNotify(`已热调布施池比例为 ${r}%，动态汇率实时更新！`, 'success');
                    }}
                    className={`rounded-xl py-2 text-sm font-bold border ${
                      state.poolRatioPct === r
                        ? 'bg-[#A81F24] text-white border-[#A81F24]'
                        : 'bg-[#FAF4E6] text-[#5C4B3B] border-[#D4B47C]'
                    }`}
                  >
                    {r}% 入池
                  </button>
                ))}
              </div>
              <div className="text-xs text-[#4F3F32] bg-[#FAF4E8] rounded-xl p-2">
                实时测算：当期布施池 <strong>¥{state.storePoolYuan.toLocaleString()}</strong> ÷ 总贡献{' '}
                <strong>{state.storeTotalContribution.toLocaleString()} 点</strong> ＝ 动态汇率{' '}
                <strong className="text-[#A81F24]">¥{dynamicRate} / 点</strong>（已同步至门店树页！）
              </div>
            </div>

            {/* Key Observable Metrics */}
            <div className="grid grid-cols-2 gap-2 text-center">
              <div className="rounded-xl bg-[#EBF4EC] p-2.5">
                <div className="text-xs text-[#2F5B3A] whitespace-nowrap">60+ 上手达标率</div>
                <div className="text-xl font-extrabold text-[#264E30]">94.2%</div>
              </div>
              <div className="rounded-xl bg-[#FFF6E5] p-2.5">
                <div className="text-xs text-[#8A5B14] whitespace-nowrap">福友转福士率</div>
                <div className="text-xl font-extrabold text-[#A81F24]">41.8%</div>
              </div>
            </div>

            {/* Staff Resignation One-Click Handover Redline */}
            <div className="rounded-2xl bg-[#FCECEB] border border-[#C62B30]/35 p-3 space-y-2">
              <div className="text-sm font-bold text-[#961A1E]">商业红线：福士员工离职一键客资交接</div>
              <p className="text-xs text-[#6B3737]">
                个人与门店实名直绑；员工离职时，店长一键停权并将名下 18 位长辈防荒置守护任务无缝转派给新员工。
              </p>
              <button
                type="button"
                onClick={() => {
                  soundEngine.playTap();
                  setHandoverDone(true);
                  onNotify('已完成模拟离职停权与 18 位客资无缝转派！', 'success');
                }}
                className="w-full rounded-xl bg-[#A81F24] py-2 text-xs font-bold text-white active:scale-95"
              >
                {handoverDone ? '✓ 模拟交接完成（客资零流失）' : '模拟一键停权并转派客资'}
              </button>
            </div>
          </div>
        )}

        {/* Demo Controls Row */}
        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() => {
              onToggleDemoFast();
              onNotify(state.demoFastMode ? '已切回常规生长节奏' : '已开启「演示快进」模式！', 'info');
            }}
            className={`rounded-xl border py-2.5 px-2 text-xs font-bold ${
              state.demoFastMode
                ? 'bg-[#FFF3D8] border-[#D59F43] text-[#8E5611]'
                : 'bg-[#FAF4E8] border-[#C8B28E] text-[#6B5847]'
            }`}
          >
            ⚡ 演示快进：{state.demoFastMode ? '已开' : '已关'}
          </button>
          <button
            type="button"
            onClick={() => {
              soundEngine.playTap();
              onResetDemo();
              onNotify('已重置为初始演示状态！', 'info');
            }}
            className="rounded-xl border border-[#C8B28E] bg-[#FAF4E8] py-2.5 px-2 text-xs font-bold text-[#6B5847] flex items-center justify-center gap-1"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            重置演示数据
          </button>
        </div>
      </section>

      {/* Voucher Redemption Modal */}
      {voucherModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#2B231D]/70 p-4 backdrop-blur-xs">
          <div className="animate-unfurl w-full max-w-[390px] rounded-3xl scroll-card border-2 border-[#A81F24] p-5 text-center space-y-3.5">
            <div className="flex justify-end">
              <button type="button" onClick={() => setVoucherModal(null)} className="rounded-full p-1.5 bg-[#EFE7D6]">
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-[#FCECEB] text-[#A81F24]">
              <QrCode className="h-10 w-10" />
            </div>
            <div>
              <div className="text-xs font-bold text-[#3F6A4A]">零现金支付 · 归属门店免费领礼码</div>
              <h3 className="mt-1 font-serif-cn text-xl font-bold text-[#2B231D]">{voucherModal.giftName}</h3>
            </div>
            <div className="rounded-2xl bg-[#FFF6E5] border-2 border-dashed border-[#C89238] py-3 px-4">
              <div className="text-xs text-[#7D571D]">请向「{voucherModal.store}」店员出示核销码</div>
              <div className="mt-1 font-mono text-3xl font-extrabold tracking-widest text-[#A81F24]">
                {voucherModal.code}
              </div>
            </div>
            <div className="rounded-xl bg-[#EBF4EC] p-2.5 text-xs font-bold text-[#264E30]">
              ✓ 温馨提示：您的永久主参「{state.ginsengName}」依然稳居 LV.{mainStage.level}，纹丝不动！
            </div>
            <button
              type="button"
              onClick={() => setVoucherModal(null)}
              className="cinnabar-btn w-full rounded-2xl py-3 text-base font-bold"
            >
              收好凭证 · 返回
            </button>
          </div>
        </div>
      )}

      {/* 福参贺卡 Preview Modal */}
      {giftCardOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#2B231D]/75 p-4 backdrop-blur-xs">
          <div className="animate-unfurl w-full max-w-[390px] rounded-3xl overflow-hidden border-4 border-[#D59F43] bg-[#FFF8EB] shadow-2xl">
            <div className="bg-gradient-to-r from-[#A81F24] to-[#C62B30] p-4 text-center text-white relative">
              <button
                type="button"
                onClick={() => setGiftCardOpen(false)}
                className="absolute right-3 top-3 rounded-full bg-black/25 p-1.5 text-white"
              >
                <X className="h-5 w-5" />
              </button>
              <div className="text-xs text-[#FCE7C6]">长白山人参 · 参生福田 · 福参贺卡</div>
              <h3 className="mt-1 font-serif-cn text-2xl font-bold">送您一杯暖心长白山热参茶</h3>
            </div>
            <div className="p-4 text-center space-y-3">
              <img src="./assets/prop-tea.webp" alt="热参茶" className="h-24 mx-auto object-contain" />
              <p className="text-base font-bold text-[#2B231D] leading-relaxed">
                老友亲启：我在《参生福田》亲手种出好参，特赠您一张免费品茶卡！凭此卡到<strong>{state.storeName}</strong>免费喝热参茶，还能领一块自己的永久福田哦！
              </p>
              <div className="rounded-xl bg-white border border-[#D4A653] p-2.5 text-xs text-[#6B5847]">
                亲友核销即同步完成开荒与当地门店绑定 · 送礼即拉新
              </div>
              <button
                type="button"
                onClick={() => {
                  soundEngine.playCelebrate();
                  onNotify('福参贺卡已备好，截屏发微信即可赠老友到店免费喝热参茶！', 'success');
                  setGiftCardOpen(false);
                }}
                className="cinnabar-btn w-full rounded-2xl py-3 text-base font-bold"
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
