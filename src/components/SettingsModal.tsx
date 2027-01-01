import React, { useState } from 'react';
import { IDENTITY_LEVELS, type IdentityRole, type TextScale } from '../data/gameData';
import type { GameState } from '../store/useGameState';
import {
  RefreshCw,
  Settings,
  Store,
  Type,
  Volume2,
  VolumeX,
  X,
  Zap,
} from 'lucide-react';
import { soundEngine } from '../utils/audio';

interface SettingsModalProps {
  state: GameState;
  onClose: () => void;
  onSetTextScale: (scale: TextScale) => void;
  onToggleVoice: () => void;
  onToggleSlowSpeech: () => void;
  onToggleStoreBound: () => void;
  onSetIdentity: (role: IdentityRole) => void;
  onSetPoolRatio: (ratio: 10 | 15 | 20) => void;
  onToggleDemoFast: () => void;
  onResetDemo: () => void;
  onNotify: (msg: string, type?: 'info' | 'success' | 'warn') => void;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({
  state,
  onClose,
  onSetTextScale,
  onToggleVoice,
  onToggleSlowSpeech,
  onToggleStoreBound,
  onSetIdentity,
  onSetPoolRatio,
  onToggleDemoFast,
  onResetDemo,
  onNotify,
}) => {
  const [handoverDone, setHandoverDone] = useState(false);
  const dynamicRate = (state.storePoolYuan / Math.max(1, state.storeTotalContribution)).toFixed(2);

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-[#1F1813]/72 p-0 sm:p-4 backdrop-blur-xs"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="animate-sheet-up w-full max-w-[440px] max-h-[88dvh] overflow-y-auto rounded-t-3xl sm:rounded-3xl scroll-card border-2 border-[#C89D53] p-4 space-y-4">
        <div className="sticky top-0 z-10 -mx-4 -mt-4 px-4 py-3.5 bg-[#FAF5EB]/96 border-b border-[#DEC9A2] flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Settings className="h-5 w-5 text-[#A81F24]" />
            <h3 className="font-serif-cn text-xl font-extrabold text-[#1F1813]">更多设置</h3>
          </div>
          <button
            type="button"
            onClick={() => {
              soundEngine.playTap();
              onClose();
            }}
            aria-label="关闭设置"
            className="rounded-full p-2 bg-[#EFE7D6] text-[#3E3024] active:scale-95"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* 1. 显示与语音（适老常用） */}
        <div className="rounded-2xl bg-white border border-[#DEC9A2] p-3.5 space-y-3">
          <div className="flex items-center gap-2 text-base font-extrabold text-[#1F1813]">
            <Type className="h-5 w-5 text-[#A81F24]" />
            <span>文字大小与语音</span>
          </div>

          <div className="grid grid-cols-3 gap-2">
            {(
              [
                { key: 'large' as const, label: '大字' },
                { key: 'xlarge' as const, label: '超大字' },
                { key: 'giant' as const, label: '巨字' },
              ]
            ).map((opt) => (
              <button
                key={opt.key}
                type="button"
                onClick={() => {
                  onSetTextScale(opt.key);
                  onNotify(`已切换为「${opt.label}」模式`, 'info');
                }}
                className={`rounded-xl py-2.5 text-sm font-extrabold border-2 transition active:scale-95 ${
                  state.textScale === opt.key
                    ? 'bg-[#A81F24] text-white border-[#A81F24]'
                    : 'bg-[#FAF5EB] text-[#3E3024] border-[#D4B47C]'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={onToggleVoice}
              className={`rounded-xl py-2.5 px-3 text-sm font-extrabold border-2 flex items-center justify-center gap-1.5 ${
                state.voiceOn
                  ? 'bg-[#E7F1E8] text-[#224B2D] border-[#2F5F3D]/60'
                  : 'bg-[#EFE6D4] text-[#6B5A48] border-[#C8B28E]'
              }`}
            >
              {state.voiceOn ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4" />}
              语音：{state.voiceOn ? '开启' : '关闭'}
            </button>
            <button
              type="button"
              onClick={onToggleSlowSpeech}
              className={`rounded-xl py-2.5 px-3 text-sm font-extrabold border-2 ${
                state.slowSpeech
                  ? 'bg-[#FFF3D8] text-[#7D4B0E] border-[#D59F43]'
                  : 'bg-[#FAF5EB] text-[#3E3024] border-[#D4B47C]'
              }`}
            >
              语速：{state.slowSpeech ? '温柔慢' : '正常'}
            </button>
          </div>
        </div>

        {/* 2. 演示 / 评审与门店后台（彻底隐藏在此二级弹窗内） */}
        <div className="rounded-2xl bg-[#F8F1E2] border border-dashed border-[#B68332]/70 p-3.5 space-y-3.5">
          <div className="text-sm font-extrabold text-[#7D4B0E]">
            以下为门店管理与演示评审选项（平时不对长辈展示）
          </div>

          {/* 门店绑定模拟开关 */}
          <div className="rounded-xl bg-white border border-[#DEC9A2] p-3 flex items-center justify-between gap-2">
            <div className="min-w-0">
              <div className="flex items-center gap-1.5 text-sm font-extrabold text-[#1F1813]">
                <Store className="h-4 w-4 text-[#2F5F3D]" />
                门店参田显示模拟
              </div>
              <div className="text-xs font-bold text-[#6B5847] mt-0.5">
                {state.storeBound ? `已绑定：${state.storeName}` : '未绑定门店（首页隐藏门店树）'}
              </div>
            </div>
            <button
              type="button"
              onClick={() => {
                onToggleStoreBound();
                onNotify(
                  state.storeBound
                    ? '已切换为「未绑定门店」，首页门店树已隐藏'
                    : `已切换为「已绑定：${state.storeName}」，首页已展示门店树`,
                  'info'
                );
              }}
              className={`shrink-0 rounded-xl px-3.5 py-2 text-xs font-extrabold border-2 active:scale-95 ${
                state.storeBound
                  ? 'bg-[#2F5F3D] text-white border-[#2F5F3D]'
                  : 'bg-[#EAE2D2] text-[#4A3B2E] border-[#C8B28E]'
              }`}
            >
              {state.storeBound ? '已绑定' : '未绑定'}
            </button>
          </div>

          {/* 五级身份视角切换 */}
          <div className="space-y-2">
            <div className="text-sm font-extrabold text-[#1F1813]">五级身份视角切换：</div>
            <div className="flex flex-wrap gap-1.5">
              {(Object.keys(IDENTITY_LEVELS) as IdentityRole[]).map((role) => (
                <button
                  key={role}
                  type="button"
                  onClick={() => {
                    onSetIdentity(role);
                    onNotify(`已切换身份：${IDENTITY_LEVELS[role].short}`, 'info');
                  }}
                  className={`rounded-full px-3 py-1.5 text-xs font-extrabold border-2 ${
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

          {/* 布施池比例热调 */}
          <div className="rounded-xl bg-white border border-[#DEC9A2] p-3 space-y-2">
            <div className="text-sm font-extrabold text-[#1F1813]">
              布施池比例热调（当前 {state.poolRatioPct}% · ¥{dynamicRate}/点）
            </div>
            <div className="grid grid-cols-3 gap-2">
              {([10, 15, 20] as const).map((r) => (
                <button
                  key={r}
                  type="button"
                  onClick={() => {
                    onSetPoolRatio(r);
                    onNotify(`布施池比例已调至 ${r}%`, 'success');
                  }}
                  className={`rounded-xl py-2 text-sm font-extrabold border-2 ${
                    state.poolRatioPct === r
                      ? 'bg-[#A81F24] text-white border-[#A81F24]'
                      : 'bg-[#FAF5EB] text-[#3E3024] border-[#D4B47C]'
                  }`}
                >
                  {r}%
                </button>
              ))}
            </div>
          </div>

          {/* 离职客资交接模拟 */}
          <button
            type="button"
            onClick={() => {
              soundEngine.playTap();
              setHandoverDone(true);
              onNotify('已模拟员工离职一键转派 18 位客资！', 'success');
            }}
            className="w-full rounded-xl bg-[#FCECEB] border border-[#C62B30]/45 py-2.5 text-sm font-extrabold text-[#961A1E] active:scale-95"
          >
            {handoverDone ? '✓ 客资交接模拟已完成' : '模拟员工离职一键客资交接'}
          </button>

          {/* 演示快进 & 重置 */}
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => {
                onToggleDemoFast();
                onNotify(state.demoFastMode ? '已切回常规生长速度' : '已开启演示快进模式', 'info');
              }}
              className="rounded-xl border-2 border-[#D59F43] bg-[#FFF3D8] py-2.5 text-sm font-extrabold text-[#7D4B0E] flex items-center justify-center gap-1"
            >
              <Zap className="h-4 w-4" />
              快进：{state.demoFastMode ? '开' : '关'}
            </button>
            <button
              type="button"
              onClick={() => {
                soundEngine.playTap();
                onResetDemo();
                onNotify('已重置演示数据！', 'info');
                onClose();
              }}
              className="rounded-xl border-2 border-[#C8B28E] bg-white py-2.5 text-sm font-extrabold text-[#4A3B2E] flex items-center justify-center gap-1"
            >
              <RefreshCw className="h-4 w-4" />
              重置数据
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
