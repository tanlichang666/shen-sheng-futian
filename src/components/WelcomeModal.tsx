import React, { useState } from 'react';
import { PRESET_GINSENG_NAMES } from '../data/gameData';
import { Sparkles, ShieldCheck, Volume2 } from 'lucide-react';
import { soundEngine } from '../utils/audio';

interface WelcomeModalProps {
  initialName: string;
  onStart: (name: string) => void;
}

export const WelcomeModal: React.FC<WelcomeModalProps> = ({ initialName, onStart }) => {
  const [name, setName] = useState(initialName);

  const playWelcomeVoice = () => {
    soundEngine.speak(
      '爷爷奶奶您好呀！欢迎来到长白山人参参生福田！在这里，全程免费不收一分钱，您给自己的永久主参起个好听的名字，每天点一下浇浇水、听听课，就能集五福、去门店免费领热参茶和好礼！'
    );
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#2B231D]/70 p-3 backdrop-blur-xs">
      <div className="animate-unfurl w-full max-w-[420px] max-h-[92dvh] overflow-y-auto rounded-3xl scroll-card border-2 border-[#B68332]/60">
        {/* Header Red Ribbon + Official Logo */}
        <div className="relative bg-gradient-to-b from-[#A81F24] to-[#8C171B] px-4 pt-3.5 pb-2.5 text-center text-[#FFFDF8]">
          <div className="flex items-center justify-center gap-2.5">
            <img
              src="./assets/logo-seal.png"
              alt="长白山人参"
              className="h-9 w-9 rounded-lg bg-white p-0.5 shadow shrink-0"
            />
            <div className="text-left">
              <div className="text-xs tracking-widest text-[#F7DFAA]">长白山人参 × 回家种田</div>
              <h1 className="font-serif-cn text-xl font-bold tracking-wider whitespace-nowrap">参生福田 · 初版体验</h1>
            </div>
          </div>
          <p className="mt-1 text-xs text-[#FCEBC9]">做福士，种福田，得幸福 ｜ 种五福人参，享五福人生</p>
        </div>

        {/* Family Ink Painting */}
        <div className="relative bg-[#FAF5EB]">
          <img
            src="./assets/family-banner.webp"
            alt="五福参灵家族全家福"
            className="w-full h-36 object-cover object-center border-b border-[#B68332]/30"
          />
          <button
            type="button"
            onClick={playWelcomeVoice}
            className="absolute bottom-2 right-2 flex items-center gap-1.5 rounded-full bg-[#FFFDF8]/95 px-3 py-1 text-xs font-bold text-[#A81F24] shadow-md border border-[#A81F24]/30 active:scale-95"
          >
            <Volume2 className="h-4 w-4" />
            听参小福介绍
          </button>
        </div>

        {/* Naming + Permanent Deed Pledge */}
        <div className="p-3.5 space-y-2.5">
          <div className="rounded-2xl bg-[#FFF8EB] border border-[#D4A653]/45 p-2.5">
            <div className="flex items-center gap-2 font-bold text-[#A81F24] text-sm">
              <span className="seal-stamp inline-flex h-5 w-5 items-center justify-center rounded text-xs shrink-0">恒</span>
              免费领取您的电子《福田恒产地契》
            </div>
            <p className="mt-1 text-xs leading-relaxed text-[#4F3F32]">
              实名开荒即送永久个人主参田：<strong>永不荒置、等级永不降、功德永留痕</strong>！福气值去门店换完参茶礼品，主参等级依然纹丝不动。
            </p>
          </div>

          <div>
            <label className="block text-sm font-bold text-[#2B231D] mb-1.5">
              给您的永久主参起个吉利名字（点一下直接选）：
            </label>
            <div className="flex flex-wrap gap-1.5 mb-2">
              {PRESET_GINSENG_NAMES.map((preset) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => {
                    soundEngine.playTap();
                    setName(preset);
                  }}
                  className={`rounded-full px-3 py-1 text-sm font-bold border transition active:scale-95 ${
                    name === preset
                      ? 'bg-[#A81F24] text-white border-[#A81F24]'
                      : 'bg-[#FFFDF8] text-[#4A3A2D] border-[#C9A86B]/60'
                  }`}
                >
                  {preset}
                </button>
              ))}
            </div>
            <input
              type="text"
              maxLength={8}
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="也可以自己输入名字"
              className="w-full rounded-xl border-2 border-[#C89D53]/60 bg-white px-3 py-2 text-base font-bold text-[#2B231D] focus:border-[#A81F24] focus:outline-none"
            />
          </div>

          <div className="flex items-center gap-2 rounded-xl bg-[#EBF4EC] px-2.5 py-2 text-xs text-[#2E5438]">
            <ShieldCheck className="h-4 w-4 shrink-0 text-[#3F6A4A]" />
            <span>适老安心：全程零线上收费、无偷菜无农药，所有礼遇均凭码到店免费领。</span>
          </div>

          <button
            type="button"
            onClick={() => onStart(name)}
            className="cinnabar-btn w-full rounded-2xl py-3 text-lg font-bold tracking-wider flex items-center justify-center gap-2 active:scale-[0.98] transition"
          >
            <Sparkles className="h-5 w-5" />
            开启我的福田
          </button>
        </div>
      </div>
    </div>
  );
};
