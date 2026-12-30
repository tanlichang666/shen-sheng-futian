import React from 'react';
import { BLESSING_MAP } from '../data/gameData';
import type { HatchReport } from '../store/useGameState';
import { Sparkles, Volume2 } from 'lucide-react';
import { soundEngine } from '../utils/audio';

interface HatchModalProps {
  report: HatchReport;
  onClose: () => void;
  onGoBlessings: () => void;
}

export const HatchCelebrateModal: React.FC<HatchModalProps> = ({
  report,
  onClose,
  onGoBlessings,
}) => {
  const char = BLESSING_MAP[report.charId];
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#2B231D]/75 p-4 backdrop-blur-xs">
      <div className="animate-unfurl w-full max-w-[400px] rounded-3xl scroll-card overflow-hidden border-2 border-[#D59F43] text-center">
        <div className="bg-gradient-to-r from-[#A81F24] via-[#C93136] to-[#A81F24] p-4 text-white">
          <div className="text-xs tracking-widest text-[#FCE4B3]">
            {report.wasPity ? '✨ 十次保底必出 · 智者降临 ✨' : '✨ 永久主参孵化喜报 ✨'}
          </div>
          <h3 className="mt-1 font-serif-cn text-2xl font-bold">
            喜得「{char.name} · {char.blessing}」
          </h3>
        </div>

        <div className="p-5 space-y-3.5">
          <div className="relative mx-auto flex justify-center">
            <div className="rounded-full bg-[#FFF7E2] p-4 border-2 border-[#D59F43]/70 shadow-inner">
              <img src={char.sprite} alt={char.name} className="h-44 w-auto object-contain animate-bob" />
            </div>
            <span
              className="absolute top-1 right-10 rounded-full px-3 py-1 text-sm font-extrabold text-white shadow"
              style={{ backgroundColor: char.accentColor }}
            >
              {char.rarity} · {report.isNew ? '新解锁!' : '再得+1'}
            </span>
          </div>

          <div className="rounded-2xl bg-[#FFF8EB] border border-[#D4A653]/60 p-3 text-sm text-[#3E2F23] leading-relaxed">
            “{char.quote}”
          </div>

          <button
            type="button"
            onClick={() => soundEngine.speak(char.quote)}
            className="w-full rounded-xl bg-[#FAF4E8] border border-[#D4B47C] py-2 text-sm font-bold text-[#7D5218] flex items-center justify-center gap-1.5"
          >
            <Volume2 className="h-4 w-4 text-[#A81F24]" />
            再听一句{char.name}寄语
          </button>

          <div className="grid grid-cols-2 gap-2.5 pt-1">
            <button
              type="button"
              onClick={onClose}
              className="rounded-2xl bg-[#EFE6D4] py-3 text-base font-bold text-[#4F3F32]"
            >
              继续种参
            </button>
            <button
              type="button"
              onClick={() => {
                onClose();
                onGoBlessings();
              }}
              className="cinnabar-btn rounded-2xl py-3 text-base font-bold flex items-center justify-center gap-1"
            >
              <Sparkles className="h-5 w-5" />
              去五福图鉴
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

interface XiaofuVoiceBallProps {
  voiceOn: boolean;
  onSpeakContext: () => void;
}

export const XiaofuVoiceBall: React.FC<XiaofuVoiceBallProps> = ({ voiceOn, onSpeakContext }) => {
  return (
    <button
      type="button"
      onClick={onSpeakContext}
      aria-label="参小福语音播报"
      className="fixed bottom-[82px] right-3 sm:right-[max(12px,calc(50%-220px))] z-30 flex items-center gap-1.5 rounded-full bg-[#FFFDF8]/95 border-2 border-[#C62B30] pl-1 pr-3 py-1 shadow-lg active:scale-95 transition"
    >
      <img
        src="./assets/avatar-xiaofu.webp"
        alt="参小福语音伴读"
        className="h-11 w-11 rounded-full border border-[#D4A653] object-cover"
      />
      <div className="text-left leading-tight">
        <div className="text-xs font-extrabold text-[#A81F24] flex items-center gap-1">
          <Volume2 className="h-3.5 w-3.5" />
          参小福播报
        </div>
        <div className="text-[10px] font-bold text-[#6B5847]">
          {voiceOn ? '点我听指引' : '已静音·点开启'}
        </div>
      </div>
    </button>
  );
};
