import React, { useState } from 'react';
import { Volume2, Sparkles } from 'lucide-react';
import { soundEngine } from '../utils/audio';

interface WelcomeModalProps {
  initialName: string;
  onStart: (name: string) => void;
}

const SIMPLE_NAMES = ['安康宝', '福禄参', '长寿苗', '全家福'];

export const WelcomeModal: React.FC<WelcomeModalProps> = ({ initialName, onStart }) => {
  const [name, setName] = useState(SIMPLE_NAMES.includes(initialName) ? initialName : '安康宝');

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#1F1813]/72 p-3 backdrop-blur-xs">
      <div className="animate-unfurl w-full max-w-[430px] max-h-[94dvh] overflow-y-auto rounded-3xl scroll-card border-2 border-[#C89238]">
        {/* Big Clear Title Banner */}
        <div className="bg-gradient-to-b from-[#B32126] to-[#8F171B] px-4 py-4 text-center text-white">
          <div className="flex items-center justify-center gap-3">
            <img
              src="./assets/logo-seal.png"
              alt="长白山人参"
              className="h-11 w-11 rounded-xl bg-white p-0.5 shadow shrink-0"
            />
            <div className="text-left">
              <h1 className="font-serif-cn text-3xl font-extrabold tracking-wider leading-none">
                参生福田
              </h1>
              <p className="mt-1 text-base font-bold text-[#FDE8BD]">
                免费种好参 · 到店领参茶
              </p>
            </div>
          </div>
        </div>

        {/* Big Family Painting + Big Voice Button */}
        <div className="relative bg-[#FAF5EB]">
          <img
            src="./assets/family-banner.webp"
            alt="五福参灵家族"
            className="w-full h-44 object-cover object-center border-b-2 border-[#D4B47C]/50"
          />
          <button
            type="button"
            onClick={() => soundEngine.playClip('welcome')}
            className="absolute bottom-3 right-3 flex items-center gap-2 rounded-full bg-[#FFFDF8] px-4 py-2 text-base font-extrabold text-[#A81F24] shadow-lg border-2 border-[#A81F24]/50 active:scale-95"
          >
            <Volume2 className="h-5 w-5" />
            听语音介绍
          </button>
        </div>

        {/* Super Clean 1-Tap Name Picker + Giant CTA */}
        <div className="p-4 space-y-4">
          <div>
            <div className="text-lg font-extrabold text-[#1F1813] text-center mb-2.5">
              给您的主参选个好名字：
            </div>
            <div className="grid grid-cols-2 gap-2.5">
              {SIMPLE_NAMES.map((preset) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => {
                    soundEngine.playTap();
                    setName(preset);
                  }}
                  className={`rounded-2xl py-3 text-xl font-extrabold border-2 transition active:scale-95 ${
                    name === preset
                      ? 'bg-[#A81F24] text-white border-[#A81F24] shadow-md'
                      : 'bg-white text-[#2B231D] border-[#C9A86B]'
                  }`}
                >
                  {name === preset ? '✓ ' : ''}
                  {preset}
                </button>
              ))}
            </div>
          </div>

          <div className="rounded-2xl bg-[#EBF4EC] border border-[#3F6A4A]/40 py-2.5 px-3 text-center text-base font-extrabold text-[#224B2D] whitespace-nowrap">
            ✓ 全程免费 · 主参永不降级
          </div>

          <button
            type="button"
            onClick={() => onStart(name)}
            className="cinnabar-btn w-full rounded-2xl py-4 text-2xl font-extrabold tracking-wider flex items-center justify-center gap-2 active:scale-[0.98]"
          >
            <Sparkles className="h-6 w-6" />
            开始种参
          </button>
        </div>
      </div>
    </div>
  );
};
