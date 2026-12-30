import React from 'react';
import { BLESSING_MAP } from '../data/gameData';
import type { HatchReport } from '../store/useGameState';
import { Sparkles, Volume2 } from 'lucide-react';
import { soundEngine, type VoiceClipId } from '../utils/audio';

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
  const clipId = `char_${report.charId}` as VoiceClipId;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#1F1813]/75 p-4 backdrop-blur-xs">
      <div className="animate-unfurl w-full max-w-[400px] rounded-3xl scroll-card overflow-hidden border-2 border-[#D59F43] text-center">
        <div className="bg-gradient-to-r from-[#A81F24] via-[#C93136] to-[#A81F24] py-4 px-4 text-white">
          <div className="text-base font-bold text-[#FCE4B3]">🎉 恭喜孵出新五福</div>
          <h3 className="mt-1 font-serif-cn text-3xl font-extrabold">
            {char.name} · {char.blessing}
          </h3>
        </div>

        <div className="p-5 space-y-4">
          <div className="flex justify-center">
            <div className="rounded-full bg-[#FFF7E2] p-4 border-2 border-[#D59F43]/70">
              <img src={char.sprite} alt={char.name} className="h-44 w-auto object-contain animate-bob" />
            </div>
          </div>

          <button
            type="button"
            onClick={() => soundEngine.playClip(clipId)}
            className="w-full rounded-2xl bg-[#FFF3D8] border-2 border-[#D4A653] py-3 text-lg font-extrabold text-[#7D4B0E] flex items-center justify-center gap-2 active:scale-95"
          >
            <Volume2 className="h-5 w-5 text-[#A81F24]" />
            再听{char.name}说话
          </button>

          <div className="grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={onClose}
              className="rounded-2xl bg-[#EFE6D4] py-3.5 text-lg font-extrabold text-[#3E3024]"
            >
              继续种参
            </button>
            <button
              type="button"
              onClick={() => {
                onClose();
                onGoBlessings();
              }}
              className="cinnabar-btn rounded-2xl py-3.5 text-lg font-extrabold flex items-center justify-center gap-1"
            >
              <Sparkles className="h-5 w-5" />
              看五福
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
